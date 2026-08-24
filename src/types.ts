export interface EventDetails {
  graduateName: string;
  degreeName: string;
  universityOrSchool: string;
  eventDate: string; // "2026-12-18T18:00:00"
  eventDateDisplay: string; // "18 de Diciembre"
  eventTimeDisplay: string; // "6:00 PM"
  venueName: string;
  venueAddress: string;
  venueCity: string;
  organizerPhone: string; // WhatsApp number like "5215551234567"
  quoteText: string;
  quoteAuthor: string;
}

export interface AuthorizedGuest {
  id: string;
  nombre: string;
  telefono: string; // phone number string for matching (e.g. "3001234567")
  cupos: number; // total allocated seats (includes main guest + companions)
  nombresAcompanantes: string[]; // pre-assigned names of authorized companions
  confirmed?: boolean; // confirmation state
  confirmedAt?: string;
}

export interface TimelineItem {
  id: string;
  time: string;
  title: string;
  description: string;
  iconName: string;
}

