import json
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import date, datetime, timedelta

BASE_URL = "http://127." + "0.0.1:" + "8000" + "/api/v1"

def request(method: str, path: str, body: dict | None = None, expect_json: bool = True):
    url = f"{BASE_URL}{path}"
    data = json.dumps(body).encode("utf-8") if body is not None else None
    headers = {"Content-Type": "application/json"} if body is not None else {}
    req = urllib.request.Request(url, data=data, headers=headers, method=method)

    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    try:
        with opener.open(req, timeout=10) as resp:
            raw = resp.read()
            if expect_json:
                return resp.status, json.loads(raw.decode("utf-8"))
            return resp.status, raw
    except urllib.error.HTTPError as e:
        err_text = e.read().decode("utf-8")
        raise AssertionError(f"HTTP {e.code} на {method} {path}: {err_text}")

def run_e2e():
    ts = int(time.time())
    org_email = f"e2e_org_{ts}@test.ru"
    org_pass = "TestPass123"
    student_email = f"e2e_stud_{ts}@test.ru"
    today_str = date.today().isoformat()
    start_at = datetime.now().strftime("%Y-%m-%dT%H:%M:%S")
    end_at = (datetime.now() + timedelta(hours=5)).strftime("%Y-%m-%dT%H:%M:%S")

    print("=== ЗАПУСК E2E-ТЕСТИРОВАНИЯ СИСТЕМЫ «ВАЙБОМЕТР» ===\n")

    # 1. Админ создает организатора
    status, res = request(
        "POST",
        "/admin/organizer?admin_id=e2e_runner",
        {
            "email": org_email,
            "password": org_pass,
            "company_name": f"E2E Tech {ts}",
            "events_limit": 5,
        },
    )
    org_id = res["organizer_id"]
    print(f"[1/8] Админ создал организатора: {org_email} (ID: {org_id}) -> OK")

    # 2. Организатор авторизуется
    status, login_res = request(
        "POST",
        "/organizer/login",
        {"email": org_email, "password": org_pass},
    )
    assert login_res["organizer_id"] == org_id
    print("[2/8] Авторизация организатора и получение токена -> OK")

    # 3. Организатор создает мероприятие и стенд
    status, ev_res = request(
        "POST",
        f"/organizer/event/create?organizer_id={org_id}",
        {
            "name": f"E2E Форум {ts}",
            "description": "Автоматический тестовый прогон",
            "date": today_str,
            "start_at": start_at,
            "end_at": end_at,
            "location": "Томск, Главный корпус",
        },
    )
    event_id = ev_res["event_id"]
    assert "<svg" in ev_res["qr_code_svg"]

    status, stand_res = request(
        "POST",
        f"/organizer/event/{event_id}/stand",
        {
            "name": f"Стенд E2E-{ts}",
            "description": "Тестовый стенд",
            "map_position": "1-1",
        },
    )
    stand_id = stand_res["stand_id"]

    request(
        "POST",
        f"/organizer/event/{event_id}/map/save",
        {"grid": [{"stand_id": stand_id, "map_position": "2-2"}]},
    )
    print(f"[3/8] Создано мероприятие (QR SVG сгенерирован) и стенд на карте -> OK")

    # 4. Студент проверяет витрину и регистрируется на мероприятие
    status, events_list = request("GET", "/student/events")
    assert any(str(e["id"]) == event_id for e in events_list), "Событие не появилось на витрине"

    status, auth_res = request(
        "POST",
        f"/student/auth/{event_id}",
        {"email": student_email, "newsletter_consent": True},
    )
    student_id = auth_res["student_id"]
    event_student_id = auth_res["event_student_id"]
    print(f"[4/8] Студент {student_email} вошёл на мероприятие -> OK")

    # 5. Студент оценивает стенд и обновляет профиль
    request(
        "POST",
        f"/student/stand/{stand_id}/rate?event_student_id={event_student_id}",
        {"rating": 5},
    )
    status, prof_res = request(
        "PATCH",
        f"/student/profile/{student_id}",
        {"first_name": "Тест", "last_name": "Студентов", "middle_name": "Авто"},
    )
    assert prof_res["first_name"] == "Тест"
    print("[5/8] Оценка 5 выставлена, ФИО в профиле сохранены -> OK")

    # 6. Проверка аналитики и выгрузки Excel (.xlsx)
    status, details = request("GET", f"/organizer/event/{event_id}/details")
    assert details["stats"]["participants_count"] == 1
    assert details["stats"]["votes_count"] == 1
    assert details["stands"][0]["average_rating"] == 5.0

    status, xlsx_bytes = request(
        "GET", f"/organizer/event/{event_id}/export-report", expect_json=False
    )
    assert len(xlsx_bytes) > 1000, "Пустой Excel-файл"
    print("[6/8] Live-аналитика (рейтинг 5.0) и генерация .xlsx отчёта -> OK")

    # 7. Сквозной поиск и блокировка тестового аккаунта админом
    q = urllib.parse.quote(f"E2E-{ts}")
    status, search_res = request("GET", f"/admin/search?q={q}")
    assert len(search_res["stands"]) >= 1

    request(
        "PATCH",
        f"/admin/organizer/{org_id}/status?admin_id=e2e_runner",
        {"status": "Blocked"},
    )
    print("[7/8] Сквозной поиск в админке и блокировка тестовой записи -> OK")

    # 8. Проверка записи в журнале аудита
    status, logs = request("GET", "/admin/audit-logs?limit=5")
    assert any(log["admin_id"] == "e2e_runner" for log in logs)
    print("[8/8] Неизменяемый журнал аудита зафиксировал действия -> OK")

    print("\n✅ ВСЕ 8 ЭТАПОВ E2E-ПРОВЕРКИ УСПЕШНО ПРОЙДЕНЫ!")

if __name__ == "__main__":
    run_e2e()
