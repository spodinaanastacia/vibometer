import os

# Данные для подключения к твоей локальной PostgreSQL
DB_HOST = "localhost"
DB_PORT = "5432"
DB_NAME = "vibe meter"  
DB_USER = "postgres"
DB_PASS = "Vorona?12345?"  

DATABASE_URL = f"postgresql://{DB_USER}:{DB_PASS}@{DB_HOST}:{DB_PORT}/{DB_NAME}"
