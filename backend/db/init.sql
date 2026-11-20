-- Полностью удаляем старые таблицы, чтобы пересоздать структуру начисто
DROP TABLE IF EXISTS moodmape.rating CASCADE;
DROP TABLE IF EXISTS moodmape.stand CASCADE;
DROP TABLE IF EXISTS moodmape.event_student CASCADE;
DROP TABLE IF EXISTS moodmape.event CASCADE;
DROP TABLE IF EXISTS moodmape.student CASCADE;
DROP TABLE IF EXISTS moodmape.organizer CASCADE;

-- Включаем расширение для генерации UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. НОВАЯ ТАБЛИЦА: Организаторы (HR / Заказчики)
CREATE TABLE moodmape.organizer (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    company_name VARCHAR(255) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Active', -- Active / Blocked
    events_limit INTEGER NOT NULL DEFAULT 5,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Таблица Студентов (с полем СТАТУС для банов)
CREATE TABLE moodmape.student (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) NOT NULL UNIQUE,
    email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    last_name VARCHAR(100),
    first_name VARCHAR(100),
    middle_name VARCHAR(100),
    status VARCHAR(50) NOT NULL DEFAULT 'Active', -- Active / Banned
    newsletter_consent BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Таблица Мероприятий (со связью с Организатором и Временем окончания)
CREATE TABLE moodmape.event (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    owner_id UUID NOT NULL REFERENCES moodmape.organizer(id) ON DELETE CASCADE, -- КТО создал
    name VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(50) NOT NULL DEFAULT 'Черновик', -- Черновик / Активно / Завершено
    date DATE NOT NULL,
    start_at TIMESTAMP WITH TIME ZONE NOT NULL,
    end_at TIMESTAMP WITH TIME ZONE NOT NULL, -- Время окончания для валидации
    location TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Таблица Участия студентов (Регистрация на конкретный ивент)
CREATE TABLE moodmape.event_student (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES moodmape.student(id) ON DELETE CASCADE,
    event_id UUID NOT NULL REFERENCES moodmape.event(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_student_event UNIQUE (student_id, event_id)
);

-- 5. Таблица Стендов компаний
CREATE TABLE moodmape.stand (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID NOT NULL REFERENCES moodmape.event(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    logo TEXT, 
    map_position VARCHAR(50) NOT NULL, -- Будет использоваться для визуального конструктора карт
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. Таблица Оценок стендов от студентов
CREATE TABLE moodmape.rating (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_student_id UUID NOT NULL REFERENCES moodmape.event_student(id) ON DELETE CASCADE,
    stand_id UUID NOT NULL REFERENCES moodmape.stand(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT unique_vote UNIQUE (event_student_id, stand_id)
);

-- Индексы для быстрой работы сквозного поиска в Админке и аналитики
CREATE INDEX idx_student_email ON moodmape.student(email);
CREATE INDEX idx_organizer_email ON moodmape.organizer(email);
CREATE INDEX idx_event_owner ON moodmape.event(owner_id);
CREATE INDEX idx_stand_event ON moodmape.stand(event_id);
CREATE INDEX idx_rating_stand ON moodmape.rating(stand_id);

-- 7. НОВАЯ ТАБЛИЦА: Неизменяемый лог аудита действий Администратора (BACK 17)
CREATE TABLE IF NOT EXISTS moodmape.audit_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    admin_id VARCHAR(100) NOT NULL, -- ID или логин администратора
    action_type VARCHAR(50) NOT NULL, -- CREATE, UPDATE, BLOCK, DELETE
    target_table VARCHAR(50) NOT NULL, -- student, organizer, event, stand
    target_id UUID NOT NULL,
    old_value TEXT, -- Что было до изменения (JSON или строка)
    new_value TEXT, -- Что стало после изменения
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Запрещаем изменять и удалять записи из лога аудита на уровне PostgreSQL (Append-Only)
CREATE OR REPLACE RULE prevent_audit_update AS ON UPDATE TO moodmape.audit_log DO INSTEAD NOTHING;
CREATE OR REPLACE RULE prevent_audit_delete AS ON DELETE TO moodmape.audit_log DO INSTEAD NOTHING;
