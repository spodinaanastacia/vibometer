import { EventDetailsResponse, OrganizerEvent } from '../types/organizer';

const API_BASE = 'http://localhost:8000/api/v1/organizer';
export const WS_BASE = 'ws://localhost:8000/api/v1/organizer/ws/event';

export const organizerApi = {
  async login(email: string, password: string) {
    const res = await fetch(`${API_BASE}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || 'Неверный email или пароль');
    }
    return res.json() as Promise<{
      token: string;
      organizer_id: string;
      company_name: string;
    }>;
  },

  async getEvents(organizerId: string): Promise<OrganizerEvent[]> {
    const res = await fetch(`${API_BASE}/${organizerId}/events`);
    if (!res.ok) throw new Error('Не удалось загрузить мероприятия');
    return res.json();
  },

  async createEvent(
    organizerId: string,
    payload: {
      name: string;
      description: string;
      date: string;
      start_at: string;
      end_at: string;
      location: string;
    }
  ) {
    const params = new URLSearchParams({ organizer_id: organizerId });
    const res = await fetch(`${API_BASE}/event/create?${params.toString()}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || 'Ошибка создания мероприятия');
    }
    return res.json() as Promise<{
      event_id: string;
      name: string;
      status: string;
      share_url: string;
      qr_code_svg: string;
    }>;
  },

  async getEventDetails(eventId: string): Promise<EventDetailsResponse> {
    const res = await fetch(`${API_BASE}/event/${eventId}/details`);
    if (!res.ok) throw new Error('Не удалось загрузить данные мероприятия');
    return res.json();
  },

  async addStand(
    eventId: string,
    payload: { name: string; description: string; map_position: string }
  ) {
    const res = await fetch(`${API_BASE}/event/${eventId}/stand`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || 'Ошибка добавления стенда');
    }
    return res.json();
  },

  async saveMap(eventId: string, grid: { stand_id: string; map_position: string }[]) {
    const res = await fetch(`${API_BASE}/event/${eventId}/map/save`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ grid }),
    });
    if (!res.ok) throw new Error('Ошибка сохранения карты');
    return res.json();
  },

  getExportReportUrl(eventId: string): string {
    return `${API_BASE}/event/${eventId}/export-report`;
  },
};
