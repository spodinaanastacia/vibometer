from fastapi import APIRouter, HTTPException, status
from uuid import UUID
from typing import List
from src.schemas import (
    StudentAuthRequest, StudentAuthResponse, 
    EventInfoResponse, StandResponse, RateStandRequest
)

router = APIRouter(prefix="/api/v1/student", tags=["Student Module"])

# 1. Начало взаимодействия и регистрация (UC-1, UC-2)
@router.post("/auth/{event_id}", response_model=StudentAuthResponse, status_code=status.HTTP_200_OK)
def student_auth(event_id: UUID, payload: StudentAuthRequest):
    """
    Проверяет статус ивента, валидирует email, регистрирует студента на Мероприятии.
    Если студент уже заходил — возвращает существующие ID без дублирования.
    """
    # ТУТ БУДЕТ ЛОГИКА ИЗ BACK 1, BACK 2, BACK 3, BACK 4
    pass

# 2. Получение информации о Мероприятии (BACK 5)
@router.get("/event/{event_id}", response_model=EventInfoResponse)
def get_event_info(event_id: UUID):
    """Возвращает метаданные активного мероприятия."""
    pass

# 3. Получение списка стендов и карты (UC-4, BACK 6, BACK 7, BACK 9)
@router.get("/event/{event_id}/stands", response_model=List[StandResponse])
def get_stands_and_map(event_id: UUID, event_student_id: UUID):
    """
    Возвращает список стендов с их координатами для карты,
    средней оценкой всех пользователей и личной оценкой текущего студента.
    """
    pass

# 4. Оценка стенда студентом (UC-3, BACK 8, BACK 10)
@router.post("/stand/{stand_id}/rate", status_code=status.HTTP_201_CREATED)
def rate_stand(stand_id: UUID, event_student_id: UUID, payload: RateStandRequest):
    """
    Проверяет, что оценка от 1 до 5, что стенд из текущего ивента 
    и что студент еще не голосовал за него. Сохраняет оценку.
    """
    if payload.rating < 1 or payload.rating > 5:
        raise HTTPException(status_code=400, detail="Оценка должна быть от 1 до 5")
    pass
