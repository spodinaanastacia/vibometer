import psycopg2
from psycopg2 import pool
from psycopg2.extras import RealDictCursor
from src.config import DB_HOST, DB_PORT, DB_USER, DB_PASS, DB_NAME

_connection_pool: pool.ThreadedConnectionPool | None = None


def _get_pool() -> pool.ThreadedConnectionPool:
    global _connection_pool
    if _connection_pool is None:
        _connection_pool = pool.ThreadedConnectionPool(
            minconn=5,
            maxconn=40,
            host=DB_HOST,
            port=DB_PORT,
            user=DB_USER,
            password=DB_PASS,
            dbname=DB_NAME,
        )
    return _connection_pool


def execute_query(query: str, params: tuple | None = None, fetch: bool = False, fetch_all: bool = False):
    db_pool = _get_pool()
    conn = db_pool.getconn()
    try:
        conn.autocommit = True
        with conn.cursor(cursor_factory=RealDictCursor) as cur:
            cur.execute(query, params)
            if fetch:
                return cur.fetchone()
            if fetch_all:
                return cur.fetchall()
            return None
    finally:
        db_pool.putconn(conn)
