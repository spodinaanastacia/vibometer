export const YANDEX_CLIENT_ID = 'ea17159a8e3b48bf987a922782f06000';
export const YANDEX_REDIRECT_URI = 'http://localhost:3000/auth/yandex/callback';

export const getYandexAuthUrl = (statePayload?: { eventId?: string; newsletterConsent?: boolean }) => {
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: YANDEX_CLIENT_ID,
    redirect_uri: YANDEX_REDIRECT_URI,
  });
  if (statePayload) {
    params.set('state', JSON.stringify(statePayload));
  }
    return 'https://' + 'oauth.yandex.ru/authorize?' + params.toString();
};



import { EventItem, EventStatus, HexPosition, StandItem } from '../types/domain';

const API_BASE = 'http://localhost:8000/api/v1/student';

interface BackendEventShort {
  id: string;
  name: string;
  description?: string | null;
  date: string;
  location: string;
  status: string;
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

export interface BackendProfileResponse {
  id: string;
  email: string;
  email_verified: boolean;
  last_name?: string | null;
  first_name?: string | null;
  middle_name?: string | null;
}

const mapEventStatus = (backendStatus: string): EventStatus => {
  if (backendStatus === 'Текущее') return 'ACTIVE';
  if (backendStatus === 'Предстоящее') return 'UPCOMING';
  return 'COMPLETED';
};

const formatDate = (isoDate: string): string => {
  const parts = isoDate.split('-');
  if (parts.length === 3) return `${parts[2]}.${parts[1]}.${parts[0]}`;
  return isoDate;
};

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

const DEFAULT_BANNERS = [
  '/images/career-forum.jpg',
  '/images/archive-forum.jpg',
  '/images/future-tech.jpg',
];

export const studentApi = {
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

  async getEventById(eventId: string): Promise<EventItem | undefined> {
    const events = await this.getEvents();
    return events.find((e) => e.id === eventId);
  },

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

  // Получение профиля из БД
  async getProfile(studentId: string): Promise<BackendProfileResponse> {
    const res = await fetch(`${API_BASE}/profile/${studentId}`);
    if (!res.ok) {
      throw new Error('Не удалось загрузить профиль');
    }
    return res.json();
  },

  // Сохранение ФИО и email в БД
  async updateProfile(
    studentId: string,
    payload: {
      email?: string;
      lastName?: string;
      firstName?: string;
      middleName?: string;
    }
  ): Promise<BackendProfileResponse> {
    const res = await fetch(`${API_BASE}/profile/${studentId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: payload.email,
        last_name: payload.lastName,
        first_name: payload.firstName,
        middle_name: payload.middleName,
      }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.detail || 'Ошибка при сохранении профиля');
    }

    return res.json();
  },

    // Прямая регистрация студента во вкладке "Мой профиль" (без выбора мероприятия)
  async registerDirect(email: string, newsletterConsent: boolean): Promise<BackendProfileResponse> {
    const res = await fetch(`${API_BASE}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        newsletter_consent: newsletterConsent,
      }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.detail || 'Ошибка регистрации профиля');
    }

    return res.json();
  },


      async authWithYandex(
    code: string,
    eventId?: string,
    newsletterConsent = false
  ): Promise<{ student: BackendProfileResponse; event_student_id: string | null }> {
    const res = await fetch(`${API_BASE}/auth/yandex`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code,
        event_id: eventId || null,
        newsletter_consent: newsletterConsent,
      }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      const msg = Array.isArray(errData.detail)
        ? errData.detail.map((e: { loc?: string[]; msg?: string }) => `${e.loc?.join('.')}: ${e.msg}`).join('; ')
        : errData.detail;
      throw new Error(msg || 'Ошибка авторизации через Яндекс ID');
    }

    return res.json();
  },



};


