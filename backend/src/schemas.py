from pydantic import BaseModel
from uuid import UUID
from datetime import date, datetime
from typing import Optional, List


# --- ТРЕБОВАНИЕ 1 & 2: Вход / Регистрация Студента ---
class StudentAuthRequest(BaseModel):
    email: str  # В реальном приложении лучше EmailStr, пока оставим str для простоты
    newsletter_consent: bool = False


class StudentAuthResponse(BaseModel):
    student_id: UUID
    event_student_id: UUID
    email: str
    is_new: bool  # Фронтенд поймет, создали мы запись или это повторный вход

# --- ТРЕБОВАНИЕ 5 & 6: Инфо о Мероприятии и Стендах ---
class EventInfoResponse(BaseModel):
    id: UUID
    name: str
    description: Optional[str] = None
    date: date
    location: str

class StandResponse(BaseModel):
    id: UUID
    name: str
    description: Optional[str] = None
    logo: Optional[str] = None
    map_position: str
    average_rating: Optional[float] = None  # Вычисляется на бэке
    my_rating: Optional[int] = None        # Оценка текущего студента, если есть

# --- ТРЕБОВАНИЕ 3: Оценка стенда ---
class RateStandRequest(BaseModel):
    rating: int  # Валидация от 1 до 5 будет на бэке

# --- НОВОЕ: Для витрины мероприятий (UC-0) ---
class EventShortInfo(BaseModel):
    id: UUID
    name: str
    description: Optional[str] = None
    date: date
    location: str
    status: str  # Будет принимать значения: "Текущее", "Предстоящее", "Завершено"

class StudentProfileResponse(BaseModel):
    id: UUID
    email: str
    email_verified: bool
    last_name: Optional[str] = None
    first_name: Optional[str] = None
    middle_name: Optional[str] = None

class StudentProfileUpdateRequest(BaseModel):
    email: Optional[str] = None
    last_name: Optional[str] = None
    first_name: Optional[str] = None
    middle_name: Optional[str] = None


# --- МОРШРУТЫ ОРГАНИЗАТОРА ---

# 1. Авторизация
class OrganizerLoginRequest(BaseModel):
    email: str
    password: str

class OrganizerLoginResponse(BaseModel):
    token: str
    organizer_id: UUID
    company_name: str

# 2. Создание мероприятия
class EventCreateRequest(BaseModel):
    name: str
    description: Optional[str] = None
    date: date
    start_at: datetime
    end_at: datetime
    location: str

class EventCreateResponse(BaseModel):
    event_id: UUID
    name: str
    status: str  # Будет возвращать "Черновик"
    share_url: str
    qr_code_svg: str  # Строка в формате SVG для отображения и скачивания векторного QR

# 3. Добавление Стенда
class StandCreateRequest(BaseModel):
    name: str
    description: Optional[str] = None
    logo: Optional[str] = None
    map_position: str  

class StandCreateResponse(BaseModel):
    stand_id: UUID
    name: str
    map_position: str

# 4. Сохранение конфигурации Карты (Сетки гексагонов)
class MapGridItem(BaseModel):
    stand_id: UUID
    map_position: str   

class SaveMapRequest(BaseModel):
    grid: List[MapGridItem]

# --- МОДУЛЬ АДМИНИСТРАТОРА ---

# Создание организатора (UC-АДМ-1)
class AdminCreateOrganizerRequest(BaseModel):
    email: str
    password: str
    company_name: str
    events_limit: int = 5

class AdminUpdateStatusRequest(BaseModel):
    status: str  # 'Active' или 'Blocked' (для организатора) / 'Active' или 'Banned' (для студента)

# Сквозной поиск и ручное редактирование (UC-АДМ-2)
class AdminManualEditRequest(BaseModel):
    table_name: str  # 'student', 'event', 'stand'
    record_id: UUID
    field_name: str  # Например: 'email', 'name'
    new_value: str
