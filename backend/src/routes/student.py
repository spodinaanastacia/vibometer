import asyncio
import json
import urllib.parse
import urllib.request
from datetime import date as datetime_date
from typing import List, Optional
from uuid import UUID

from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel

from src.config import YANDEX_CLIENT_ID, YANDEX_CLIENT_SECRET
from src.database import execute_query
from src.schemas import (
    EventShortInfo,
    RateStandRequest,
    StandResponse,
    StudentAuthRequest,
    StudentAuthResponse,
    StudentProfileResponse,
    StudentProfileUpdateRequest,
)

from src.routes.organizer import ws_manager


router = APIRouter(prefix="/api/v1/student", tags=["Student Module"])


class YandexAuthPayload(BaseModel):
    code: str
    event_id: str | None = None
    newsletter_consent: bool = False


# =====================================================================
# 1. ВИТРИНА МЕРОПРИЯТИЙ (UC-СТУД-1)
# =====================================================================
@router.get("/events", response_model=List[EventShortInfo])
def get_events_showcase():
    query = """
        SELECT id, name, description, date, location,
               CASE 
                   WHEN id = '22222222-2222-2222-2222-222222222222' OR date = CURRENT_DATE THEN 'Текущее'
                   WHEN date > CURRENT_DATE THEN 'Предстоящее'
                   ELSE 'Завершено'
               END as status
        FROM moodmape.event
        ORDER BY date DESC;
    """
    return execute_query(query, fetch_all=True)


# =====================================================================
# 2. АВТОРИЗАЦИЯ ЧЕРЕЗ ЯНДЕКС ID (строго выше /auth/{event_id}!)
# =====================================================================
@router.post("/auth/yandex")
def auth_with_yandex(payload: YandexAuthPayload):
    token_data = urllib.parse.urlencode({
        "grant_type": "authorization_code",
        "code": payload.code,
        "client_id": YANDEX_CLIENT_ID,
        "client_secret": YANDEX_CLIENT_SECRET,
    }).encode("utf-8")

    token_url = "https://" + "oauth.yandex.ru/token"
    try:
        req = urllib.request.Request(token_url, data=token_data, method="POST")
        with urllib.request.urlopen(req, timeout=10) as resp:
            token_json = json.loads(resp.read().decode("utf-8"))
        access_token = token_json.get("access_token")
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Не удалось получить токен Яндекс ID: {str(e)}")

    if not access_token:
        raise HTTPException(status_code=400, detail="Яндекс не вернул токен доступа")

    info_url = "https://" + "login.yandex.ru/info?format=json"
    try:
        info_req = urllib.request.Request(
            info_url,
            headers={"Authorization": f"OAuth {access_token}"}
        )
        with urllib.request.urlopen(info_req, timeout=10) as resp:
            user_info = json.loads(resp.read().decode("utf-8"))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Ошибка получения данных профиля Яндекс: {str(e)}")

    email_clean = (user_info.get("default_email") or "").strip().lower()
    if not email_clean:
        raise HTTPException(status_code=400, detail="В аккаунте Яндекс не указан email")

    ya_first_name = user_info.get("first_name")
    ya_last_name = user_info.get("last_name")

    student = execute_query(
        "SELECT id, first_name, last_name, middle_name FROM moodmape.student WHERE email = %s;",
        (email_clean,),
        fetch=True
    )

    if not student:
        student = execute_query(
            """
            INSERT INTO moodmape.student (email, email_verified, first_name, last_name, newsletter_consent)
            VALUES (%s, TRUE, %s, %s, %s)
            RETURNING id, email, email_verified, first_name, last_name, middle_name;
            """,
            (email_clean, ya_first_name, ya_last_name, payload.newsletter_consent),
            fetch=True
        )
    else:
        student = execute_query(
            """
            UPDATE moodmape.student
            SET email_verified = TRUE,
                first_name = COALESCE(NULLIF(first_name, ''), %s),
                last_name = COALESCE(NULLIF(last_name, ''), %s),
                updated_at = CURRENT_TIMESTAMP
            WHERE id = %s
            RETURNING id, email, email_verified, first_name, last_name, middle_name;
            """,
            (ya_first_name, ya_last_name, str(student["id"])),
            fetch=True
        )

    event_student_id = None
    if payload.event_id and payload.event_id != "undefined":
        event = execute_query("SELECT date FROM moodmape.event WHERE id = %s;", (str(payload.event_id),), fetch=True)
        if not event:
            raise HTTPException(status_code=404, detail="Мероприятие не найдено")
        if str(payload.event_id) != "22222222-2222-2222-2222-222222222222" and event["date"] != datetime_date.today():
            raise HTTPException(status_code=400, detail="Взаимодействие с мероприятием доступно только в день его проведения")

        link = execute_query(
            """
            INSERT INTO moodmape.event_student (student_id, event_id)
            VALUES (%s, %s)
            ON CONFLICT (student_id, event_id)
            DO UPDATE SET student_id = EXCLUDED.student_id
            RETURNING id;
            """,
            (str(student["id"]), str(payload.event_id)),
            fetch=True
        )
        event_student_id = link["id"]

    return {
        "student": student,
        "event_student_id": event_student_id
    }


# =====================================================================
# 3. ВХОД СТУДЕНТА НА МЕРОПРИЯТИЕ ПО EMAIL
# =====================================================================
@router.post("/auth/{event_id}", response_model=StudentAuthResponse)
def student_auth(event_id: UUID, payload: StudentAuthRequest):
    event = execute_query("SELECT date FROM moodmape.event WHERE id = %s;", (str(event_id),), fetch=True)
    if not event:
        raise HTTPException(status_code=404, detail="Мероприятие не найдено")

    if str(event_id) != "22222222-2222-2222-2222-222222222222" and event["date"] != datetime_date.today():
        raise HTTPException(
            status_code=400,
            detail="Взаимодействие с мероприятием доступно только в день его проведения"
        )

    email_clean = payload.email.strip().lower()
    student = execute_query("SELECT id FROM moodmape.student WHERE email = %s;", (email_clean,), fetch=True)
    is_new = False

    if not student:
        is_new = True
        student = execute_query(
            """
            INSERT INTO moodmape.student (email, newsletter_consent)
            VALUES (%s, %s)
            RETURNING id;
            """,
            (email_clean, payload.newsletter_consent),
            fetch=True
        )

    link = execute_query(
        """
        INSERT INTO moodmape.event_student (student_id, event_id)
        VALUES (%s, %s)
        ON CONFLICT (student_id, event_id)
        DO UPDATE SET student_id = EXCLUDED.student_id
        RETURNING id;
        """,
        (str(student["id"]), str(event_id)),
        fetch=True
    )

    return StudentAuthResponse(
        student_id=student["id"],
        event_student_id=link["id"],
        email=email_clean,
        is_new=is_new
    )


# =====================================================================
# 4. ПРЯМАЯ РЕГИСТРАЦИЯ СТУДЕНТА ИЗ ПРОФИЛЯ
# =====================================================================
@router.post("/register", response_model=StudentProfileResponse)
def register_student_direct(payload: StudentAuthRequest):
    email_clean = payload.email.strip().lower()
    if not email_clean or "@" not in email_clean:
        raise HTTPException(status_code=400, detail="Укажите корректный адрес электронной почты")

    existing = execute_query(
        "SELECT id, email, email_verified, last_name, first_name, middle_name FROM moodmape.student WHERE email = %s;",
        (email_clean,),
        fetch=True
    )
    if existing:
        return existing

    created = execute_query(
        """
        INSERT INTO moodmape.student (email, newsletter_consent)
        VALUES (%s, %s)
        RETURNING id, email, email_verified, last_name, first_name, middle_name;
        """,
        (email_clean, payload.newsletter_consent),
        fetch=True
    )
    return created


# =====================================================================
# 5. КАТАЛОГ СТЕНДОВ И КАРТА МЕРОПРИЯТИЯ
# =====================================================================
@router.get("/event/{event_id}/stands", response_model=List[StandResponse])
def get_event_stands(event_id: UUID, event_student_id: Optional[UUID] = None):
    query = """
        SELECT s.id, s.name, s.description, s.logo, s.map_position,
               ROUND(AVG(r.rating), 2) as average_rating,
               (SELECT rating FROM moodmape.rating WHERE stand_id = s.id AND event_student_id = %s) as my_rating
        FROM moodmape.stand s
        LEFT JOIN moodmape.rating r ON s.id = r.stand_id
        WHERE s.event_id = %s
        GROUP BY s.id
        ORDER BY s.map_position ASC, s.name ASC;
    """
    stands = execute_query(query, (str(event_student_id) if event_student_id else None, str(event_id)), fetch_all=True)
    return [
        {
            **st,
            "average_rating": float(st["average_rating"]) if st["average_rating"] is not None else None
        }
        for st in stands
    ]


# =====================================================================
# 6. ОЦЕНКА СТЕНДА
# =====================================================================
@router.post("/stand/{stand_id}/rate", status_code=status.HTTP_201_CREATED)
async def rate_stand(stand_id: UUID, event_student_id: UUID, payload: RateStandRequest):
    if payload.rating < 1 or payload.rating > 5:
        raise HTTPException(status_code=400, detail="Оценка должна быть от 1 до 5")

    stand = execute_query("SELECT event_id FROM moodmape.stand WHERE id = %s;", (str(stand_id),), fetch=True)
    if not stand:
        raise HTTPException(status_code=404, detail="Стенд не найден")

    existing = execute_query(
        "SELECT id FROM moodmape.rating WHERE stand_id = %s AND event_student_id = %s;",
        (str(stand_id), str(event_student_id)),
        fetch=True
    )
    if existing:
        raise HTTPException(status_code=400, detail="Вы уже выставили оценку этому стенду")

    execute_query(
        """
        INSERT INTO moodmape.rating (event_student_id, stand_id, rating)
        VALUES (%s, %s, %s);
        """,
        (str(event_student_id), str(stand_id), payload.rating)
    )

    asyncio.create_task(ws_manager.broadcast_event_update(str(stand["event_id"])))
    return {"status": "success", "message": "Оценка сохранена"}


# =====================================================================
# 7. ПРОФИЛЬ СТУДЕНТА
# =====================================================================
@router.get("/profile/{student_id}", response_model=StudentProfileResponse)
def get_student_profile(student_id: UUID):
    query = """
        SELECT id, email, email_verified, last_name, first_name, middle_name
        FROM moodmape.student
        WHERE id = %s;
    """
    student = execute_query(query, (str(student_id),), fetch=True)
    if not student:
        raise HTTPException(status_code=404, detail="Студент не найден")
    return student


@router.patch("/profile/{student_id}", response_model=StudentProfileResponse)
def update_student_profile(student_id: UUID, payload: StudentProfileUpdateRequest):
    check_query = "SELECT email, email_verified FROM moodmape.student WHERE id = %s;"
    current = execute_query(check_query, (str(student_id),), fetch=True)
    if not current:
        raise HTTPException(status_code=404, detail="Студент не найден")

    new_email = current["email"]
    if payload.email and not current["email_verified"]:
        email_clean = payload.email.strip().lower()
        dup = execute_query(
            "SELECT id FROM moodmape.student WHERE email = %s AND id != %s;",
            (email_clean, str(student_id)),
            fetch=True
        )
        if dup:
            raise HTTPException(status_code=400, detail="Этот email уже используется другим участником")
        new_email = email_clean

    update_query = """
        UPDATE moodmape.student
        SET email = %s,
            last_name = %s,
            first_name = %s,
            middle_name = %s,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = %s
        RETURNING id, email, email_verified, last_name, first_name, middle_name;
    """
    updated = execute_query(
        update_query,
        (
            new_email,
            payload.last_name.strip() if payload.last_name else None,
            payload.first_name.strip() if payload.first_name else None,
            payload.middle_name.strip() if payload.middle_name else None,
            str(student_id),
        ),
        fetch=True
    )
    return updated
