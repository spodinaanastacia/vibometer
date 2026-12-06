export interface OrganizerRecord {
  id: string;
  email: string;
  company_name: string;
  status: 'Active' | 'Blocked';
  events_limit: number;
  events_count: number;
  created_at: string;
}

export interface SearchResultData {
  students: { id: string; email: string; status: string }[];
  events: { id: string; name: string; status: string; date: string }[];
  stands: { id: string; name: string; event_id: string }[];
}

export interface AuditLogRecord {
  id: string;
  admin_id: string;
  action_type: string;
  target_table: string;
  target_id: string;
  old_value: string | null;
  new_value: string | null;
  created_at: string;
}
