import { EventItem, EventStatus, HexPosition, StandItem } from '../types/domain';

const API_BASE = '/api/v1/student';

// Типы ответов с FastAPI (schemas.py)
interface BackendEventShort {
  id: string;
  name: string;
  description?: string | null;
  date: string; // YYYY-MM-DD
  location: string;
  status: string; // "Текущее" | "Предстоящее" | "Завершено"
}

interface BackendAuthResponse {
  student_id: string;
  event_student_id: string;
  email: string;
  is_new: boolean;
}

interface BackendStandResponse {
  id: string;
  name: string;
  description?: string | null;
  logo?: string | null;
  map_position: string;
  average_rating?: number | null;
  my_rating?: number | null;
}

// Перевод русского статуса из SQL-запроса бэкенда в тип фронтенда
const mapEventStatus = (backendStatus: string): EventStatus => {
  if (backendStatus === 'Текущее') return 'ACTIVE';
  if (backendStatus === 'Предстоящее') return 'UPCOMING';
  return 'COMPLETED';
};

// Форматирование даты YYYY-MM-DD -> DD.MM.YYYY
const formatDate = (isoDate: string): string => {
  const parts = isoDate.split('-');
  if (parts.length === 3) return `${parts[2]}.${parts[1]}.${parts[0]}`;
  return isoDate;
};

// Умный парсер строки map_position ("1-2", "r1c3", "A-12" или JSON) в координаты 4x4 сетки
const parseHexPosition = (rawPos: string, fallbackIndex: number): HexPosition => {
  const clean = (rawPos || '').trim();
  const nums = clean.match(/\d+/g);

  let row = Math.floor(fallbackIndex / 4) + 1;
  let col = (fallbackIndex % 4) + 1;

  if (nums && nums.length >= 2) {
    row = Math.min(4, Math.max(1, Number(nums[0])));
    col = Math.min(4, Math.max(1, Number(nums[1])));
  }

  return {
    row,
    col,
    sector: clean ? `СЕКТОР ${clean.toUpperCase()}` : `СЕКТОР ${row}-${col}`,
    code: clean ? clean.toUpperCase() : `S-${row}${col}`,
  };
};

const LOGO_TYPES: StandItem['logoType'][] = ['code', 'bank', 'cloud', 'flash', 'vr', 'cpu'];

// Подбор фоновой обложки по умолчанию, если бэкенд не передает баннер мероприятия
const DEFAULT_BANNERS = [
  '/images/career-forum.jpg',
  '/images/archive-forum.jpg',
  '/images/future-tech.jpg',
];

export const studentApi = {
  // 1. Получение всех мероприятий для витрины
  async getEvents(): Promise<EventItem[]> {
    const res = await fetch(`${API_BASE}/events`);
    if (!res.ok) {
      throw new Error('Не удалось загрузить список мероприятий с сервера');
    }
    const data: BackendEventShort[] = await res.json();

    return data.map((ev, idx) => ({
      id: ev.id,
      name: ev.name,
      description: ev.description || 'Описание мероприятия скоро появится.',
      date: formatDate(ev.date),
      timeRange: '10:00 — 18:00',
      location: ev.location,
      status: mapEventStatus(ev.status),
      bannerUrl: DEFAULT_BANNERS[idx % DEFAULT_BANNERS.length],
      standsCount: 0,
    }));
  },

  // 2. Получение одного мероприятия по ID
  async getEventById(eventId: string): Promise<EventItem | undefined> {
    const events = await this.getEvents();
    return events.find((e) => e.id === eventId);
  },

  // 3. Авторизация / регистрация студента на мероприятие
  async authStudent(
    eventId: string,
    email: string,
    newsletterConsent: boolean
  ): Promise<BackendAuthResponse> {
    const res = await fetch(`${API_BASE}/auth/${eventId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        newsletter_consent: newsletterConsent,
      }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.detail || 'Ошибка регистрации на мероприятие');
    }

    return res.json();
  },

  // 4. Получение стендов мероприятия с картой и оценками
  async getStandsByEventId(
    eventId: string,
    eventStudentId: string
  ): Promise<{ stands: StandItem[]; myRatings: { standId: string; rating: number }[] }> {
    const params = new URLSearchParams({ event_student_id: eventStudentId });
    const res = await fetch(`${API_BASE}/event/${eventId}/stands?${params.toString()}`);

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.detail || 'Не удалось загрузить стенды мероприятия');
    }

    const data: BackendStandResponse[] = await res.json();
    const myRatings: { standId: string; rating: number }[] = [];

    const stands: StandItem[] = data.map((st, idx) => {
      if (st.my_rating !== null && st.my_rating !== undefined) {
        myRatings.push({ standId: st.id, rating: st.my_rating });
      }

      return {
        id: st.id,
        eventId,
        name: st.name,
        tagline: st.description ? st.description.slice(0, 45) : 'Стенд участника форума',
        description: st.description || 'Посетите стенд компании и поделитесь своими впечатлениями.',
        logoType: LOGO_TYPES[idx % LOGO_TYPES.length],
        previewUrl: st.logo || undefined,
        avgRating: st.average_rating ?? null,
        votesCount: st.average_rating ? 1 : 0,
        position: parseHexPosition(st.map_position, idx),
      };
    });

    return { stands, myRatings };
  },

  // 5. Выставление оценки стенду (1..5)
  async rateStand(standId: string, eventStudentId: string, rating: number): Promise<void> {
    const params = new URLSearchParams({ event_student_id: eventStudentId });
    const res = await fetch(`${API_BASE}/stand/${standId}/rate?${params.toString()}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rating }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.detail || 'Не удалось сохранить оценку');
    }
  },
};
