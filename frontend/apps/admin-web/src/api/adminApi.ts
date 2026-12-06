import { AuditLogRecord, OrganizerRecord, SearchResultData } from '../types/admin';

const API_BASE = 'http://localhost:8000/api/v1/admin';

export const adminApi = {
  async getOrganizers(): Promise<OrganizerRecord[]> {
    const res = await fetch(`${API_BASE}/organizers`);
    if (!res.ok) throw new Error('Не удалось загрузить список организаторов');
    return res.json();
  },

  async createOrganizer(
    payload: { email: string; password: string; company_name: string; events_limit: number },
    adminId: string
  ) {
    const params = new URLSearchParams({ admin_id: adminId });
    const res = await fetch(`${API_BASE}/organizer?${params.toString()}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || 'Ошибка создания организатора');
    }
    return res.json();
  },

  async updateOrganizerStatus(organizerId: string, status: 'Active' | 'Blocked', adminId: string) {
    const params = new URLSearchParams({ admin_id: adminId });
    const res = await fetch(`${API_BASE}/organizer/${organizerId}/status?${params.toString()}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || 'Не удалось обновить статус');
    }
    return res.json();
  },

  async globalSearch(query: string): Promise<SearchResultData> {
    const params = new URLSearchParams({ q: query });
    const res = await fetch(`${API_BASE}/search?${params.toString()}`);
    if (!res.ok) throw new Error('Ошибка поиска');
    return res.json();
  },

  async manualEditRecord(
    payload: { table_name: string; record_id: string; field_name: string; new_value: string },
    adminId: string
  ) {
    const params = new URLSearchParams({ admin_id: adminId });
    const res = await fetch(`${API_BASE}/record/edit?${params.toString()}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || 'Ошибка редактирования записи');
    }
    return res.json();
  },

  async getAuditLogs(limit = 50): Promise<AuditLogRecord[]> {
    const params = new URLSearchParams({ limit: String(limit) });
    const res = await fetch(`${API_BASE}/audit-logs?${params.toString()}`);
    if (!res.ok) throw new Error('Не удалось загрузить журнал аудита');
    return res.json();
  },
};
