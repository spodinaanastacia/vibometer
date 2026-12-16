import os
import sys

sys.path.append(os.path.join(os.path.dirname(__file__), "..", "backend"))

import psycopg2
from src.config import DB_HOST, DB_NAME, DB_PASS, DB_PORT, DB_USER

def cleanup():
    conn = psycopg2.connect(
        host=DB_HOST,
        port=DB_PORT,
        user=DB_USER,
        password=DB_PASS,
        dbname=DB_NAME,
    )
    conn.autocommit = True
    with conn.cursor() as cur:
        cur.execute("DELETE FROM moodmape.student WHERE email LIKE 'load_vu%' OR email LIKE 'e2e_stud_%';")
        cur.execute("DELETE FROM moodmape.organizer WHERE email LIKE 'e2e_org_%';")
    conn.close()
    print("Тестовые записи успешно удалены из БД!")

if __name__ == "__main__":
    cleanup()
