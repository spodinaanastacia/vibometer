import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from src.routes import student
from src.routes import student, organizer, admin 

app = FastAPI(
    title="Вайбометр API",
    description="Бэкенд-сервис для сбора обратной связи на стендовых мероприятиях",
    version="1.0.0"
)

# Настройка CORS (чтобы фронтенд мог без проблем делать запросы к нашему бэку)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # В продакшене тут указывается конкретный адрес фронтенда
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Подключаем наши эндпоинты модуля Студент
app.include_router(student.router)
app.include_router(organizer.router)
app.include_router(admin.router)

@app.get("/")
def root():
    return {"message": "Бэкенд Вайбометра успешно запущен! Перейдите на /docs для просмотра Swagger UI"}

if __name__ == "__main__":
    # Запуск без указания строкового пути, чтобы reloader не путался в папках
    uvicorn.run(app, host="0.0.0.0", port=8000)

