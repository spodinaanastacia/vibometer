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