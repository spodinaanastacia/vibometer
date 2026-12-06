from fastapi import APIRouter, HTTPException, status, Query
from uuid import UUID
from typing import List, Optional
from datetime import date as datetime_date
from src.database import execute_query
from src.schemas import EventShortInfo, StudentAuthRequest, StudentAuthResponse, StandResponse, RateStandRequest
from src.schemas import (
    EventShortInfo, StudentAuthRequest, StudentAuthResponse, 
    StandResponse, RateStandRequest, StudentProfileResponse, StudentProfileUpdateRequest
)
import json
import urllib.request
import urllib.parse
from pydantic import BaseModel
from src.config import YANDEX_CLIENT_ID, YANDEX_CLIENT_SECRET, YANDEX_REDIRECT_URI


router = APIRouter(prefix="/api/v1/student", tags=["Student Module"])

# =====================================================================
# 1. ВИТРИНА: Получение списка мероприятий (UC-0)
# =====================================================================
@router.get("/events", response_model=List[EventShortInfo])
def get_events_showcase(status_filter: Optional[str] = Query("Все", description="Фильтр: Все, Текущие, Предстоящие, Завершенные")):
    """
    Возвращает список всех мероприятий для главной страницы-витрины.
    Статус вычисляется на лету на основе текущей даты компьютера.
    """
    # Запрос, который вычисляет статус мероприятия на основе текущей даты
    query = """
        SELECT id, name, description, date, location,
            CASE 
                WHEN id = '22222222-2222-2222-2222-222222222222' OR date = CURRENT_DATE THEN 'Текущее'
                WHEN date > CURRENT_DATE THEN 'Предстоящее'
                ELSE 'Завершено'
            END as calculated_status

        FROM moodmape.event
        ORDER BY date ASC;
    """
    
    rows = execute_query(query, fetch_all=True)
    events = []
    
    for row in rows:
        event_status = row['calculated_status']
        
        # Применяем фильтр фронтенда, если выбран не "Все"
        if status_filter != "Все" and status_filter != event_status:
            continue
            
        events.append(EventShortInfo(
            id=row['id'],
            name=row['name'],
            description=row['description'],
            date=row['date'],
            location=row['location'],
            status=event_status
        ))
        
    return events


# =====================================================================
# 2. АВТОРИЗАЦИЯ / РЕГИСТРАЦИЯ: Вход студента на мероприятие (UC-1, UC-2)
# =====================================================================
@router.post("/auth/{event_id}", response_model=StudentAuthResponse)
def student_auth(event_id: UUID, payload: StudentAuthRequest):
    """
    Вход студента на конкретное мероприятие.
    Проверяет, активно ли оно сегодня. Регистрирует email или находит существующий.
    """
    # 1. Проверяем, существует ли мероприятие и проходит ли оно сегодня (BACK 4)
    event_query = "SELECT date FROM moodmape.event WHERE id = %s;"
    event = execute_query(event_query, (str(event_id),), fetch=True)
    
    if not event:
        raise HTTPException(status_code=404, detail="Мероприятие не найдено")
        
    # Сравниваем дату мероприятия с сегодняшним днем
    if str(event_id) != '22222222-2222-2222-2222-222222222222' and event['date'] != datetime_date.today():
        raise HTTPException(
            status_code=400, 
            detail="Взаимодействие с мероприятием доступно только в день его проведения"
    )


    email_clean = payload.email.strip().lower()
    is_new_student = False

    # 2. Ищем студента по email на нашем "складе" (BACK 2)
    student_query = "SELECT id FROM moodmape.student WHERE email = %s;"
    student = execute_query(student_query, (email_clean,), fetch=True)
    
    if not student:
        # Если студента нет — создаем новую запись
        insert_student_query = """
            INSERT INTO moodmape.student (email, newsletter_consent) 
            VALUES (%s, %s) RETURNING id;
        """
        student = execute_query(insert_student_query, (email_clean, payload.newsletter_consent), fetch=True)
        is_new_student = True
    
    student_id = student['id']

    # 3. Привязываем студента к текущему мероприятию (BACK 1, BACK 3)
    # Используем ON CONFLICT DO UPDATE, чтобы не плодить дубликаты, если студент заходит повторно
    link_query = """
        INSERT INTO moodmape.event_student (student_id, event_id)
        VALUES (%s, %s)
        ON CONFLICT (student_id, event_id) 
        DO UPDATE SET student_id = EXCLUDED.student_id  -- фиктивное обновление, чтобы просто получить ID
        RETURNING id;
    """
    event_student = execute_query(link_query, (str(student_id), str(event_id)), fetch=True)
    event_student_id = event_student['id']

    # Возвращаем красивый ответ фронтенду
    return StudentAuthResponse(
        student_id=student_id,
        event_student_id=event_student_id,
        email=email_clean,
        is_new=is_new_student
    )

# =====================================================================
# 3. КАРТА: Получение информации о мероприятии и его стендах (UC-4, BACK 5, 6, 7, 9, 10)
# =====================================================================
@router.get("/event/{event_id}/stands", response_model=List[StandResponse])
def get_event_stands_and_map(event_id: UUID, event_student_id: UUID):
    """
    Возвращает список всех стендов мероприятия с координатами для карты,
    актуальной средней оценкой и оценкой, которую выставил именно этот студент.
    """
    # 1. Сначала проверим, существует ли вообще такая регистрация студента
    check_student = "SELECT id FROM moodmape.event_student WHERE id = %s AND event_id = %s;"
    if not execute_query(check_student, (str(event_student_id), str(event_id)), fetch=True):
        raise HTTPException(status_code=403, detail="Доступ запрещен. Студент не зарегистрирован на этом мероприятии.")

    # 2. Мощный SQL-запрос, который собирает всё:
    # - информацию о стендах
    # - высчитывает СРЕДНЮЮ оценку каждого стенда (ROUND до 2 знаков после запятой)
    # - подтягивает ЛИЧНУЮ оценку текущего студента, если она есть
    query = """
        SELECT 
            s.id, 
            s.name, 
            s.description, 
            s.logo, 
            s.map_position,
            ROUND(AVG(r_all.rating), 2) as average_rating,
            r_my.rating as my_rating
        FROM moodmape.stand s
        LEFT JOIN moodmape.rating r_all ON s.id = r_all.stand_id
        LEFT JOIN moodmape.rating r_my ON s.id = r_my.stand_id AND r_my.event_student_id = %s
        WHERE s.event_id = %s
        GROUP BY s.id, r_my.rating
        ORDER BY s.name ASC;
    """
    
    rows = execute_query(query, (str(event_student_id), str(event_id)), fetch_all=True)
    
    stands = []
    for row in rows:
        stands.append(StandResponse(
            id=row['id'],
            name=row['name'],
            description=row['description'],
            logo=row['logo'],
            map_position=row['map_position'],
            average_rating=float(row['average_rating']) if row['average_rating'] else None,
            my_rating=row['my_rating']
        ))
        
    return stands


# =====================================================================
# 4. ГОЛОСОВАНИЕ: Выставление оценки стенду (UC-3, BACK 8)
# =====================================================================
@router.post("/stand/{stand_id}/rate", status_code=status.HTTP_201_CREATED)
async def rate_stand(stand_id: UUID, event_student_id: UUID, payload: RateStandRequest):
    """
    Принимает оценку от 1 до 5. Проверяет, что студент еще не голосовал за этот стенд
    и что стенд принадлежит тому же мероприятию, на котором студент авторизован.
    """
    # 1. Валидация самой оценки (по ТЗ строго от 1 до 5)
    if payload.rating < 1 or payload.rating > 5:
        raise HTTPException(status_code=400, detail="Оценка должна быть целым числом в диапазоне от 1 до 5")

    # 2. Проверяем, существует ли стенд и к какому мероприятию он относится
    stand_query = "SELECT event_id FROM moodmape.stand WHERE id = %s;"
    stand = execute_query(stand_query, (str(stand_id),), fetch=True)
    if not stand:
        raise HTTPException(status_code=404, detail="Указанный стенд не найден")

    # 3. Проверяем, что студент зарегистрирован ИМЕННО на этом мероприятии
    check_match = "SELECT id FROM moodmape.event_student WHERE id = %s AND event_id = %s;"
    if not execute_query(check_match, (str(event_student_id), str(stand['event_id'])), fetch=True):
        raise HTTPException(status_code=400, detail="Стенд не принадлежит текущему мероприятию студента")

    # 4. Проверяем, не голосовал ли студент за этот стенд ранее
    check_vote = "SELECT id FROM moodmape.rating WHERE event_student_id = %s AND stand_id = %s;"
    if execute_query(check_vote, (str(event_student_id), str(stand_id)), fetch=True):
        raise HTTPException(status_code=400, detail="Вы уже выставили оценку этому стенду")

    # 5. Сохраняем оценку в базу данных
    insert_rating = """
        INSERT INTO moodmape.rating (event_student_id, stand_id, rating)
        VALUES (%s, %s, %s);
    """
    execute_query(insert_rating, (str(event_student_id), str(stand_id), payload.rating))
    
    # --- ДОБАВЛЯЕМ МАГИЮ REAL-TIME ОБНОВЛЕНИЯ ---
    # Импортируем менеджер из роутов организатора прямо здесь, чтобы избежать циклического импорта
    from src.routes.organizer import ws_manager
    import asyncio
    
    # Запускаем фоновую рассылку обновления для всех экранов трансляций этого ивента
    asyncio.create_task(ws_manager.broadcast_event_update(str(stand['event_id'])))
    # ---------------------------------------------

    return {"status": "success", "message": "Оценка успешно сохранена"}

# =====================================================================
# 5. ПРОФИЛЬ: Получение и обновление личных данных студента (FRONT-5)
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
    # Проверяем текущие данные студента и статус подтверждения почты
    check_query = "SELECT email, email_verified FROM moodmape.student WHERE id = %s;"
    current = execute_query(check_query, (str(student_id),), fetch=True)
    if not current:
        raise HTTPException(status_code=404, detail="Студент не найден")

    new_email = current["email"]
    if payload.email and not current["email_verified"]:
        email_clean = payload.email.strip().lower()
        # Проверяем, не занят ли новый email другим пользователем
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

# =====================================================================
# 6. ПРЯМАЯ РЕГИСТРАЦИЯ СТУДЕНТА ИЗ ПРОФИЛЯ (без привязки к мероприятию)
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


class YandexAuthPayload(BaseModel):
    code: str
    event_id: Optional[UUID] = None
    newsletter_consent: bool = False


@router.post("/auth/yandex")
def auth_with_yandex(payload: YandexAuthPayload):
    # 1. Обмениваем code от Яндекса на access_token
    token_data = urllib.parse.urlencode({
        "grant_type": "authorization_code",
        "code": payload.code,
        "client_id": YANDEX_CLIENT_ID,
        "client_secret": YANDEX_CLIENT_SECRET,
    }).encode("utf-8")

    try:
        req = urllib.request.Request("https://yandex.ru", data=token_data, method="POST")
        with urllib.request.urlopen(req, timeout=10) as resp:
            token_json = json.loads(resp.read().decode("utf-8"))
        access_token = token_json.get("access_token")
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Не удалось получить токен Яндекс ID: {str(e)}")

    if not access_token:
        raise HTTPException(status_code=400, detail="Яндекс не вернул токен доступа")

    # 2. Запрашиваем email, имя и фамилию пользователя из Яндекс ID
    try:
        info_req = urllib.request.Request(
            "https://yandex.ru",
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

    # 3. Создаём или обновляем студента в БД (почта сразу подтверждена!)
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
    # 4. Если вход шёл со страницы конкретного мероприятия — сразу привязываем к нему
    if payload.event_id:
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
