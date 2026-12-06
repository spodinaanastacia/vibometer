export interface OrganizerSession {
  token: string;
  organizerId: string;
  email: string;
  companyName: string;
  eventsLimit: number;
}

export interface OrganizerEvent {
  id: string;
  name: string;
  description?: string;
  status: string;
  date: string;
  location: string;
  stands_count: number;
}

export interface OrganizerStand {
  id: string;
  name: string;
  description?: string;
  logo?: string;
  map_position: string;
  average_rating: number | null;
  votes_count: number;
}

export interface EventDetailsResponse {
  event: OrganizerEvent;
  qr_code_svg?: string;
  share_url?: string;
  stands: OrganizerStand[];
  stats: {
    participants_count: number;
    votes_count: number;
  };
}
