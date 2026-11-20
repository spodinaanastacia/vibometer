import { MOCK_EVENTS, MOCK_STANDS } from './mockData';
import { EventItem, StandItem } from '../types/domain';

// Имитация сетевой задержки. При подключении бэкенда заменяется на fetch(`${API_URL}/...`)
const delay = (ms = 250) => new Promise((res) => setTimeout(res, ms));

export const studentApi = {
  async getEvents(): Promise<EventItem[]> {
    await delay();
    return MOCK_EVENTS;
  },

  async getEventById(eventId: string): Promise<EventItem | undefined> {
    await delay(150);
    return MOCK_EVENTS.find((e) => e.id === eventId);
  },

  async getStandsByEventId(eventId: string): Promise<StandItem[]> {
    await delay(200);
    return MOCK_STANDS.filter((s) => s.eventId === eventId);
  },
};
