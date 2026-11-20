export type EventStatus = 'ACTIVE' | 'UPCOMING' | 'COMPLETED';

export interface EventItem {
  id: string;
  name: string;
  description: string;
  date: string;         // Например: "12 — 15 ИЮНЯ 2026"
  timeRange: string;    // Например: "10:00 — 18:00"
  location: string;     // Например: "Крокус Экспо, Зал А"
  status: EventStatus;
  bannerUrl: string;
  participantsCount?: string;
  avgEventRating?: number;
  standsCount: number;
}

export interface HexPosition {
  row: number;
  col: number;
  sector: string;       // Например: "СЕКТОР А-12"
  code: string;         // Например: "ID: VB-042"
}

export interface StandItem {
  id: string;
  eventId: string;
  name: string;
  tagline: string;
  description: string;
  logoType: 'code' | 'bank' | 'cloud' | 'vr' | 'flash' | 'cpu';
  previewUrl?: string;
  avgRating: number | null; // Средняя оценка (1-5 или null, если оценок нет)
  votesCount: number;
  position: HexPosition;
}

export interface StudentProfile {
  id: string;
  sessionCode: string;  // Например: "884-X-2026"
  email: string;
  emailVerified: boolean;
  firstName: string;
  lastName: string;
  middleName: string;
  newsletterConsent: boolean;
}

export interface StudentRating {
  standId: string;
  eventId: string;
  rating: number;       // 1..5
  createdAt: string;
}
