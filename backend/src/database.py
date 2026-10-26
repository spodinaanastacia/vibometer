import psycopg2
from psycopg2.extras import RealDictCursor
from src.config import DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASS

def get_db_connection():
    """Открывает соединение с базой данных PostgreSQL"""
    conn = psycopg2.connect(
        host=DB_HOST,
        port=DB_PORT,
        database=DB_NAME,
        user=DB_USER,
        password=DB_PASS
    )
    return conn

def execute_query(query: str, params: tuple = (), fetch: bool = False, fetch_all: bool = False):
    """
    Универсальная функция для выполнения SQL-запросов.
    RealDictCursor позволяет получать результаты из базы в виде удобных словарей (ключ: значение).
    """
    conn = get_db_connection()
    # Использование RealDictCursor критически важно для автогенерации JSON для фронтенда
    cursor = conn.cursor(cursor_factory=RealDictCursor)
    try:
        cursor.execute(query, params)
        conn.commit()
        if fetch_all:
            return cursor.fetchall()
        if fetch:
            return cursor.fetchone()
        return None
    except Exception as e:
        conn.rollback()
        raise e
    finally:
        cursor.close()
        conn.close()
