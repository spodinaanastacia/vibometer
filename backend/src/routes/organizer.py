import qrcode
import qrcode.image.svg
from fastapi import APIRouter, HTTPException, status, Depends
from uuid import UUID, uuid4
from src.database import execute_query
from src.schemas import OrganizerLoginRequest, OrganizerLoginResponse, EventCreateRequest, EventCreateResponse
from src.schemas import StandCreateRequest, StandCreateResponse, SaveMapRequest
from fastapi import WebSocket, WebSocketDisconnect
from fastapi.responses import StreamingResponse
from openpyxl import Workbook
from io import BytesIO
from urllib.parse import quote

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

# 5. WEBSOCKET: Менеджер живой трансляции оценок (BACK 14)
class ConnectionManager:
    def __init__(self):
        # Храним активные веб-сокет соединения для каждого мероприятия
        # Структура: { event_id_строка: [список_веб_сокетов] }
        self.active_connections: dict[str, list[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, event_id: str):
        await websocket.accept()
        if event_id not in self.active_connections:
            self.active_connections[event_id] = []
        self.active_connections[event_id].append(websocket)

    def disconnect(self, websocket: WebSocket, event_id: str):
        if event_id in self.active_connections:
            self.active_connections[event_id].remove(websocket)
            if not self.active_connections[event_id]:
                del self.active_connections[event_id]

    async def broadcast_event_update(self, event_id: str):
        """
        Собирает свежие средние оценки по всем стендам ивента из базы 
        и мгновенно рассылает их всем подключенным экранам трансляции.
        """
        if event_id not in self.active_connections:
            return

        # Берем свежие агрегированные данные из PostgreSQL
        query = """
            SELECT s.id as stand_id, s.map_position, ROUND(AVG(r.rating), 2) as average_rating
            FROM moodmape.stand s
            LEFT JOIN moodmape.rating r ON s.id = r.stand_id
            WHERE s.event_id = %s
            GROUP BY s.id;
        """
        rows = execute_query(query, (event_id,), fetch_all=True)
        
        # Формируем легкий JSON-пакет для фронтенда
        data_to_send = {
            "type": "MAP_UPDATE",
            "stands": [
                {
                    "stand_id": str(row['stand_id']),
                    "map_position": row['map_position'],
                    "average_rating": float(row['average_rating']) if row['average_rating'] else None
                } for row in rows
            ]
        }

        # Рассылаем всем клиентам, кто сейчас смотрит на эту карту
        for connection in self.active_connections[event_id]:
            try:
                await connection.send_json(data_to_send)
            except Exception:
                # Если кто-то отвалился некорректно — почистим его позже при disconnect
                pass

# Инициализируем глобальный менеджер подключений
ws_manager = ConnectionManager()


@router.websocket("/ws/event/{event_id}")
async def websocket_endpoint(websocket: WebSocket, event_id: UUID):
    """
    Точка подключения для Экранов Трансляции и Дашбордов аналитики.
    Удерживает постоянную связь и ждет бродкаст-событий.
    """
    event_str = str(event_id)
    await ws_manager.connect(websocket, event_str)
    
    # Сразу при подключении отправляем клиенту текущее состояние карты
    await ws_manager.broadcast_event_update(event_str)
    
    try:
        while True:
            # Держим соединение открытым и слушаем сообщения от клиента (если будут)
            await websocket.receive_text()
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket, event_str)

# =====================================================================
# 6. ОТЧЕТЫ: Выгрузка аналитики в Excel (UC-ОРГ-4, BACK 15)
# =====================================================================
@router.get("/event/{event_id}/export-report")
def export_event_report(event_id: UUID):
    """
    Генерирует Excel-отчет (.xlsx) по итогам мероприятия:
    Лист 1: Аналитика по стендам (Средний балл, количество голосов).
    Лист 2: Контакты студентов (только те, кто дал согласие на рассылку).
    """
    # 1. Проверяем существование мероприятия
    event_query = "SELECT name FROM moodmape.event WHERE id = %s;"
    event = execute_query(event_query, (str(event_id),), fetch=True)
    if not event:
        raise HTTPException(status_code=404, detail="Мероприятие не найдено")

    # 2. Выгружаем данные по стендам и их оценкам
    stands_query = """
        SELECT s.name, s.map_position, 
               ROUND(AVG(r.rating), 2) as avg_rating, 
               COUNT(r.id) as total_votes
        FROM moodmape.stand s
        LEFT JOIN moodmape.rating r ON s.id = r.stand_id
        WHERE s.event_id = %s
        GROUP BY s.id, s.name, s.map_position
        ORDER BY avg_rating DESC NULLS LAST;
    """
    stands_data = execute_query(stands_query, (str(event_id),), fetch_all=True)

    # 3. Выгружаем контакты студентов с согласием на рассылку (newsletter_consent = True)
    students_query = """
        SELECT DISTINCT s.email, s.first_name, s.last_name
        FROM moodmape.student s
        JOIN moodmape.event_student es ON s.id = es.student_id
        WHERE es.event_id = %s AND s.newsletter_consent = TRUE;
    """
    students_data = execute_query(students_query, (str(event_id),), fetch_all=True)

    # 4. Генерируем Excel-документ в оперативной памяти с помощью openpyxl
    wb = Workbook()
    
    # Лист 1: Стенды
    ws_stands = wb.active
    ws_stands.title = "Аналитика стендов"
    ws_stands.append(["Название стенда", "Позиция на карте", "Средняя оценка", "Всего голосов"])
    for row in stands_data:
        ws_stands.append([
            row['name'], 
            row['map_position'], 
            float(row['avg_rating']) if row['avg_rating'] else "Нет оценок", 
            row['total_votes']
        ])

    # Лист 2: Контакты (Маркетинг)
    ws_students = wb.create_sheet(title="Контакты для рассылки")
    ws_students.append(["Email студента", "Имя", "Фамилия"])
    for row in students_data:
        ws_students.append([
            row['email'], 
            row['first_name'] if row['first_name'] else "-", 
            row['last_name'] if row['last_name'] else "-"
        ])

    # Сохраняем книгу в бинарный поток памяти, чтобы сразу отдать пользователю на скачивание
    file_stream = BytesIO()
    wb.save(file_stream)
    file_stream.seek(0)

    filename = f"Report_{event['name'].replace(' ', '_')}.xlsx"

    encoded_filename = quote(filename)
    return StreamingResponse(
        file_stream,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f"attachment; filename*=UTF-8''{encoded_filename}"}
)



# =====================================================================
# 7. СПИСОК СОБЫТИЙ И ДЕТАЛИ ДЛЯ ДАШБОРДА ОРГАНИЗАТОРА
# =====================================================================
@router.get("/{organizer_id}/events")
def get_organizer_events(organizer_id: UUID):
    query = """
        SELECT e.id, e.name, e.description, e.status, e.date, e.start_at, e.end_at, e.location,
               (SELECT COUNT(*) FROM moodmape.stand s WHERE s.event_id = e.id) as stands_count
        FROM moodmape.event e
        WHERE e.owner_id = %s
        ORDER BY e.date DESC;
    """
    return execute_query(query, (str(organizer_id),), fetch_all=True)

@router.get("/event/{event_id}/details")
@router.get("/event/{event_id}/details")
def get_organizer_event_details(event_id: UUID):
    event = execute_query(
        "SELECT id, name, description, status, date, location FROM moodmape.event WHERE id = %s;",
        (str(event_id),), fetch=True
    )
    if not event:
        raise HTTPException(status_code=404, detail="Мероприятие не найдено")

    # Генерируем SVG QR-код для уже созданного мероприятия
    public_share_url = f"http://localhost:3000/event/{event_id}"
    factory = qrcode.image.svg.SvgPathImage
    qr = qrcode.QRCode(version=1, box_size=10, border=4, image_factory=factory)
    qr.add_data(public_share_url)
    qr.make(fit=True)
    qr_code_svg_string = qr.make_image().to_string(encoding='unicode')

    stands = execute_query("""
        SELECT s.id, s.name, s.description, s.logo, s.map_position,
               ROUND(AVG(r.rating), 2) as average_rating,
               COUNT(r.id) as votes_count
        FROM moodmape.stand s
        LEFT JOIN moodmape.rating r ON s.id = r.stand_id
        WHERE s.event_id = %s
        GROUP BY s.id
        ORDER BY average_rating DESC NULLS LAST, s.name ASC;
    """, (str(event_id),), fetch_all=True)

    stats = execute_query("""
        SELECT 
            (SELECT COUNT(*) FROM moodmape.event_student WHERE event_id = %s) as participants_count,
            (SELECT COUNT(*) FROM moodmape.rating r JOIN moodmape.stand s ON r.stand_id = s.id WHERE s.event_id = %s) as votes_count
    """, (str(event_id), str(event_id)), fetch=True)

    return {
        "event": event,
        "qr_code_svg": qr_code_svg_string,
        "share_url": public_share_url,
        "stands": [
            {
                **st,
                "average_rating": float(st["average_rating"]) if st["average_rating"] else None
            }
            for st in stands
        ],
        "stats": stats
    }
