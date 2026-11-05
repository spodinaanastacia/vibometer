import qrcode
import qrcode.image.svg
from fastapi import APIRouter, HTTPException, status, Depends
from uuid import UUID, uuid4
from src.database import execute_query
from src.schemas import OrganizerLoginRequest, OrganizerLoginResponse, EventCreateRequest, EventCreateResponse
from src.schemas import StandCreateRequest, StandCreateResponse, SaveMapRequest

router = APIRouter(prefix="/api/v1/organizer", tags=["Organizer Module"])

# Заглушка для демонстрации авторизации (в реальном проекте здесь проверяется хэш пароля)
@router.post("/login", response_model=OrganizerLoginResponse)
def organizer_login(payload: OrganizerLoginRequest):
    """Авторизация организатора и проверка статуса его аккаунта (Active/Blocked)."""
    query = "SELECT id, password_hash, company_name, status FROM moodmape.organizer WHERE email = %s;"
    org = execute_query(query, (payload.email.strip().lower(),), fetch=True)
    
    if not org:
        raise HTTPException(status_code=401, detail="Неверный email или пароль")
    
    if org['status'] == 'Blocked':
        raise HTTPException(status_code=403, detail="Доступ запрещен. Ваша учетная запись заблокирована Администратором.")
    
    # Для учебного проекта делаем простое совпадение. В проде тут: pwd_context.verify(payload.password, org['password_hash'])
    if payload.password != org['password_hash']:
        raise HTTPException(status_code=401, detail="Неверный email или пароль")
        
    return OrganizerLoginResponse(
        token=f"mock-session-token-{uuid4()}",
        organizer_id=org['id'],
        company_name=org['company_name']
    )


# Создание нового мероприятия (UC-ОРГ-1, BACK 12, BACK 13, BACK 16)
@router.post("/event/create", response_model=EventCreateResponse, status_code=status.HTTP_201_CREATED)
def create_event(organizer_id: UUID, payload: EventCreateRequest):
    """
    Создает Мероприятие в статусе 'Черновик'. 
    Проверяет системные лимиты организатора и генерирует векторный QR-код (SVG).
    """
    # 1. Проверяем лимиты организатора на количество созданных ивентов (BACK 16)
    limit_query = "SELECT events_limit FROM moodmape.organizer WHERE id = %s;"
    org_limits = execute_query(limit_query, (str(organizer_id),), fetch=True)
    if not org_limits:
        raise HTTPException(status_code=404, detail="Организатор не найден")
        
    count_query = "SELECT COUNT(*) as current_count FROM moodmape.event WHERE owner_id = %s;"
    current_events = execute_query(count_query, (str(organizer_id),), fetch=True)
    
    if current_events['current_count'] >= org_limits['events_limit']:
        raise HTTPException(
            status_code=400, 
            detail=f"Превышен лимит создания мероприятий. Ваш лимит: {org_limits['events_limit']}."
        )

    # 2. Генерируем ID для нового ивента и формируем ссылки
    new_event_id = uuid4()
    # Публичная ссылка для перехода студентов (как раз то, что они будут сканировать по QR)
    public_share_url = f"http://localhost:8000/api/v1/student/auth/{new_event_id}"

    # 3. Генерируем векторный QR-код в формате SVG (BACK 13)
    factory = qrcode.image.svg.SvgPathImage
    qr = qrcode.QRCode(version=1, box_size=10, border=4, image_factory=factory)
    qr.add_data(public_share_url)
    qr.make(fit=True)
    
    # Переводим SVG-графику QR-кода в обычную текстовую строку для передачи фронтенду
    svg_image = qr.make_image()
    qr_code_svg_string = svg_image.to_string(encoding='unicode')

    # 4. Сохраняем мероприятие на наш "склад" в базу данных
    insert_query = """
        INSERT INTO moodmape.event (id, owner_id, name, description, status, date, start_at, end_at, location)
        VALUES (%s, %s, %s, %s, 'Черновик', %s, %s, %s, %s);
    """
    execute_query(insert_query, (
        str(new_event_id), str(organizer_id), payload.name, payload.description,
        payload.date, payload.start_at, payload.end_at, payload.location
    ))

    return EventCreateResponse(
        event_id=new_event_id,
        name=payload.name,
        status="Черновик",
        share_url=public_share_url,
        qr_code_svg=qr_code_svg_string
    )



# =====================================================================
# 3. СТЕНДЫ: Добавление стенда участника (UC-ОРГ-3, BACK 6)
# =====================================================================
@router.post("/event/{event_id}/stand", response_model=StandCreateResponse, status_code=status.HTTP_201_CREATED)
def add_stand(event_id: UUID, payload: StandCreateRequest):
    """
    Добавляет новый стенд компании (например, СБЕР) и привязывает его к мероприятию.
    """
    # Проверяем, существует ли вообще это мероприятие
    event_query = "SELECT id FROM moodmape.event WHERE id = %s;"
    if not execute_query(event_query, (str(event_id),), fetch=True):
        raise HTTPException(status_code=404, detail="Мероприятие не найдено")

    new_stand_id = uuid4()

    # Сохраняем стенд в базу данных
    insert_query = """
        INSERT INTO moodmape.stand (id, event_id, name, description, logo, map_position)
        VALUES (%s, %s, %s, %s, %s, %s)
        RETURNING id, name, map_position;
    """
    stand = execute_query(insert_query, (
        str(new_stand_id), str(event_id), payload.name, 
        payload.description, payload.logo, payload.map_position
    ), fetch=True)

    return StandCreateResponse(
        stand_id=stand['id'],
        name=stand['name'],
        map_position=stand['map_position']
    )


# =====================================================================
# 4. КОНСТРУКТОР КАРТЫ: Сохранение расстановки стендов (UC-ОРГ-2, FRONT 7)
# =====================================================================
@router.post("/event/{event_id}/map/save")
def save_event_map(event_id: UUID, payload: SaveMapRequest):
    """
    Принимает от интерактивного визуального конструктора сетку активированных 
    гексагонов и обновляет координаты map_position для каждого стенда.
    """
    # Проверяем мероприятие
    event_query = "SELECT id FROM moodmape.event WHERE id = %s;"
    if not execute_query(event_query, (str(event_id),), fetch=True):
        raise HTTPException(status_code=404, detail="Мероприятие не найдено")

    # Обновляем координаты каждого стенда из присланной фронтендом сетки конструктора
    for item in payload.grid:
        update_query = """
            UPDATE moodmape.stand 
            SET map_position = %s 
            WHERE id = %s AND event_id = %s;
        """
        execute_query(update_query, (item.map_position, str(item.stand_id), str(event_id)))

    return {"status": "success", "message": "Конфигурация карты и позиции стендов успешно сохранены"}
