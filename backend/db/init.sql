-- Включаем расширение для генерации UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Таблица Студентов
CREATE TABLE IF NOT EXISTS moodmape.student (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) NOT NULL UNIQUE,
    email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    last_name VARCHAR(100),
    first_name VARCHAR(100),
    middle_name VARCHAR(100),
    newsletter_consent BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Таблица Мероприятий
CREATE TABLE IF NOT EXISTS moodmape.event (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    date DATE NOT NULL,
    start_at TIMESTAMP WITH TIME ZONE NOT NULL,
    location TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Таблица Участия студентов (Регистрация на ивент)
CREATE TABLE IF NOT EXISTS moodmape.event_student (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES moodmape.student(id) ON DELETE CASCADE,
    event_id UUID NOT NULL REFERENCES moodmape.event(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_student_event UNIQUE (student_id, event_id)
);

-- 4. Таблица Стендов
CREATE TABLE IF NOT EXISTS moodmape.stand (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID NOT NULL REFERENCES moodmape.event(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    logo TEXT, 
    map_position VARCHAR(50) NOT NULL, 
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Таблица Оценок
CREATE TABLE IF NOT EXISTS moodmape.rating (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_student_id UUID NOT NULL REFERENCES moodmape.event_student(id) ON DELETE CASCADE,
    stand_id UUID NOT NULL REFERENCES moodmape.stand(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_vote UNIQUE (event_student_id, stand_id)
);

-- Индексы для быстрой работы
CREATE INDEX IF NOT EXISTS idx_student_email ON moodmape.student(email);
CREATE INDEX IF NOT EXISTS idx_stand_event ON moodmape.stand(event_id);
CREATE INDEX IF NOT EXISTS idx_rating_stand ON moodmape.rating(stand_id);
