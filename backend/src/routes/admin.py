from fastapi import APIRouter, HTTPException, status, Query
from uuid import UUID, uuid4
from src.database import execute_query
from src.schemas import AdminCreateOrganizerRequest, AdminUpdateStatusRequest, AdminManualEditRequest

router = APIRouter(prefix="/api/v1/admin", tags=["Admin Module"])

# Вспомогательная функция принудительного логирования (BACK 17)
def write_audit_log(admin_id: str, action: str, table: str, target_id: UUID, old_val: str = None, new_val: str = None):
    query = """
        INSERT INTO moodmape.audit_log (admin_id, action_type, target_table, target_id, old_value, new_value)
        VALUES (%s, %s, %s, %s, %s, %s);
    """
    execute_query(query, (admin_id, action, table, str(target_id), str(old_val), str(new_val)))


# =====================================================================
# 1. ОРГАНИЗАТОРЫ: Регистрация и управление доступом (UC-АДМ-1, BACK 16)
# =====================================================================
@router.post("/organizer", status_code=status.HTTP_201_CREATED)
def create_organizer(payload: AdminCreateOrganizerRequest, admin_id: str = "superadmin"):
    """Создает учетную запись нового Организатора с лимитом мероприятий и пишет лог."""
    email_clean = payload.email.strip().lower()
    
    # Проверяем уникальность
    if execute_query("SELECT id FROM moodmape.organizer WHERE email = %s;", (email_clean,), fetch=True):
        raise HTTPException(status_code=400, detail="Пользователь с таким Email уже зарегистрирован в Системе")

    new_id = uuid4()
    query = """
        INSERT INTO moodmape.organizer (id, email, password_hash, company_name, status, events_limit)
        VALUES (%s, %s, %s, %s, 'Active', %s) RETURNING id;
    """
    execute_query(query, (str(new_id), email_clean, payload.password, payload.company_name, payload.events_limit))
    
    # Записываем в лог аудита
    write_audit_log(admin_id, "CREATE", "organizer", new_id, None, f"email={email_clean}, limit={payload.events_limit}")
    
    return {"status": "success", "organizer_id": new_id, "message": "Организатор создан"}


@router.patch("/organizer/{organizer_id}/status")
def change_organizer_status(organizer_id: UUID, payload: AdminUpdateStatusRequest, admin_id: str = "superadmin"):
    """Блокировка или разблокировка Организатора (Active / Blocked)."""
    if payload.status not in ["Active", "Blocked"]:
        raise HTTPException(status_code=400, detail="Статус должен быть Active или Blocked")

    old_data = execute_query("SELECT status FROM moodmape.organizer WHERE id = %s;", (str(organizer_id),), fetch=True)
    if not old_data:
        raise HTTPException(status_code=404, detail="Организатор не найден")

    execute_query("UPDATE moodmape.organizer SET status = %s WHERE id = %s;", (payload.status, str(organizer_id)))
    write_audit_log(admin_id, "UPDATE_STATUS", "organizer", organizer_id, old_data['status'], payload.status)

    return {"status": "success", "new_status": payload.status}

@router.get("/organizers")
def get_all_organizers():
    """Возвращает список всех организаторов для управления доступом."""
    query = """
        SELECT o.id, o.email, o.company_name, o.status, o.events_limit, o.created_at,
               (SELECT COUNT(*) FROM moodmape.event e WHERE e.owner_id = o.id) as events_count
        FROM moodmape.organizer o
        ORDER BY o.created_at DESC;
    """
    return execute_query(query, fetch_all=True)


# =====================================================================
# 2. СКВОЗНОЙ ПОИСК ПО ВСЕМ ТАБЛИЦАМ (UC-АДМ-2)
# =====================================================================
@router.get("/search")
def global_search(q: str = Query(..., min_length=2, description="Ключевое слово (email, название, UUID)")):
    """Ищет совпадения по студентам, организаторам, мероприятиям и стендам."""
    search_pattern = f"%{q}%"
    
    students = execute_query(
        "SELECT id, email, status FROM moodmape.student WHERE email ILIKE %s OR id::text ILIKE %s LIMIT 20;",
        (search_pattern, search_pattern), fetch_all=True
    )
    events = execute_query(
        "SELECT id, name, status, date FROM moodmape.event WHERE name ILIKE %s OR id::text ILIKE %s LIMIT 20;",
        (search_pattern, search_pattern), fetch_all=True
    )
    stands = execute_query(
        "SELECT id, name, event_id FROM moodmape.stand WHERE name ILIKE %s OR id::text ILIKE %s LIMIT 20;",
        (search_pattern, search_pattern), fetch_all=True
    )

    return {
        "students": students,
        "events": events,
        "stands": stands
    }


# =====================================================================
# 3. РУЧНАЯ КОРРЕКТИРОВКА С АУДИТОМ (UC-АДМ-2, BACK 17)
# =====================================================================
@router.patch("/record/edit")
def manual_edit_record(payload: AdminManualEditRequest, admin_id: str = "superadmin"):
    """Позволяет вручную исправить опечатку в БД с обязательной фиксацией в логе аудита."""
    # Белый список разрешенных таблиц и полей для защиты от SQL-инъекций
    allowed_schema = {
        "student": ["email", "first_name", "last_name", "status"],
        "event": ["name", "location", "status"],
        "stand": ["name", "description", "map_position"]
    }

    if payload.table_name not in allowed_schema or payload.field_name not in allowed_schema[payload.table_name]:
        raise HTTPException(status_code=400, detail="Редактирование данной таблицы или поля запрещено")

    # Получаем старое значение для истории
    select_q = f"SELECT {payload.field_name} FROM moodmape.{payload.table_name} WHERE id = %s;"
    old_record = execute_query(select_q, (str(payload.record_id),), fetch=True)
    if not old_record:
        raise HTTPException(status_code=404, detail="Запись не найдена")

    old_val = old_record[payload.field_name]

    # Обновляем значение
    update_q = f"UPDATE moodmape.{payload.table_name} SET {payload.field_name} = %s WHERE id = %s;"
    execute_query(update_q, (payload.new_value, str(payload.record_id)))

    # Обязательно логируем изменение!
    write_audit_log(
        admin_id, "MANUAL_EDIT", payload.table_name, 
        payload.record_id, f"{payload.field_name}={old_val}", f"{payload.field_name}={payload.new_value}"
    )

    return {"status": "success", "message": "Изменения успешно применены и залогированы"}


# =====================================================================
# 4. ПРОСМОТР ЖУРНАЛА АУДИТА
# =====================================================================
@router.get("/audit-logs")
def get_audit_logs(limit: int = 50):
    """Возвращает последние записи из неизменяемого журнала аудита."""
    query = "SELECT * FROM moodmape.audit_log ORDER BY created_at DESC LIMIT %s;"
    return execute_query(query, (limit,), fetch_all=True)
