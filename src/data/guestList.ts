import { AuthorizedGuest } from '../types';

export const initialGuestDatabase: AuthorizedGuest[] = [
  {
    id: 'guest-1',
    nombre: 'Carlos Pérez',
    telefono: '3001234567',
    cupos: 3,
    nombresAcompanantes: ['Ana Gómez de Pérez', 'Mateo Pérez Gómez'],
  },
  {
    id: 'guest-2',
    nombre: 'María Gómez',
    telefono: '3109876543',
    cupos: 2,
    nombresAcompanantes: ['Santiago Morales'],
  },
  {
    id: 'guest-3',
    nombre: 'Alejandro Martínez',
    telefono: '3201112233',
    cupos: 2,
    nombresAcompanantes: ['Lucía Fernández'],
  },
  {
    id: 'guest-4',
    nombre: 'Laura Rodríguez',
    telefono: '3155558899',
    cupos: 1,
    nombresAcompanantes: [],
  },
  {
    id: 'guest-5',
    nombre: 'Familia Mendoza',
    telefono: '5551234567',
    cupos: 4,
    nombresAcompanantes: ['Roberto Mendoza', 'Elena de Mendoza', 'Valeria Mendoza'],
  },
];

const STORAGE_KEY = 'graduation_guest_database_v2';

export function getGuestDatabase(): AuthorizedGuest[] {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      return initialGuestDatabase;
    }
  }
  return initialGuestDatabase;
}

export function saveGuestDatabase(guests: AuthorizedGuest[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(guests));
}

// Utility to normalize string for comparison (strips accents, uppercase/lowercase, extra spaces)
export function normalizeStr(str?: string | null): string {
  if (!str || typeof str !== 'string') return '';
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .replace(/\s+/g, ' ');
}

// Utility to normalize phone digits (removes spaces, dashes, + signs)
export function normalizePhone(phone?: string | null): string {
  if (!phone || typeof phone !== 'string') return '';
  return phone.replace(/\D/g, '');
}

export function findGuestInDatabase(
  fullNameInput: string,
  phoneInput: string
): AuthorizedGuest | null {
  const db = getGuestDatabase();
  const searchName = normalizeStr(fullNameInput);
  const searchPhone = normalizePhone(phoneInput);

  return (
    db.find((guest) => {
      const dbName = normalizeStr(guest.nombre);
      const dbPhone = normalizePhone(guest.telefono);

      // Match name (either exact or contains primary name) and phone
      const nameMatches = dbName === searchName || dbName.includes(searchName) || searchName.includes(dbName);
      const phoneMatches = dbPhone === searchPhone || searchPhone.slice(-7) === dbPhone.slice(-7);

      return nameMatches && phoneMatches;
    }) || null
  );
}
