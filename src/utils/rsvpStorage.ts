import { useState, useEffect } from 'react';
import { AuthorizedGuest } from '../types';
import { getGuestDatabase, saveGuestDatabase, normalizeStr, normalizePhone } from '../data/guestList';

export interface RsvpRecord {
  id: string;
  guestName: string;
  phone?: string;
  isAttending: boolean;
  attendingSeats: number;
  companions: string[];
  dietaryRestrictions?: string;
  congratulations?: string;
  confirmedAt: string; // ISO string
}

const RSVP_STORAGE_KEY = 'graduation_rsvp_records_v1';
export const RSVP_EVENT_KEY = 'graduation_rsvp_state_change';

// Get all RSVP records stored in localStorage
export function getAllRsvpRecords(): Record<string, RsvpRecord> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(RSVP_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch (error) {
    console.error('Error reading RSVP records from localStorage:', error);
    return {};
  }
}

// Check if a specific guest has already confirmed RSVP
export function getGuestRsvpStatus(identifier?: string | null): RsvpRecord | null {
  if (!identifier || typeof identifier !== 'string' || !identifier.trim()) return null;
  const records = getAllRsvpRecords();
  const searchKey = normalizeStr(identifier);
  const searchPhone = normalizePhone(identifier);

  // Check direct ID or normalized name key
  if (records[identifier]) return records[identifier];
  if (records[searchKey]) return records[searchKey];
  if (searchPhone && records[searchPhone]) return records[searchPhone];

  // Search across all saved records by normalized name or phone
  for (const record of Object.values(records)) {
    if (
      normalizeStr(record.guestName) === searchKey ||
      (searchPhone && record.phone && normalizePhone(record.phone) === searchPhone) ||
      (searchKey.length > 3 && normalizeStr(record.guestName).includes(searchKey)) ||
      (searchKey.length > 3 && searchKey.includes(normalizeStr(record.guestName)))
    ) {
      return record;
    }
  }

  // Fallback: check the guest database in localStorage
  const db = getGuestDatabase();
  const foundInDb = db.find((g) => {
    const dbName = normalizeStr(g.nombre);
    const dbPhone = normalizePhone(g.telefono);
    return (
      (dbName === searchKey || (searchPhone && dbPhone === searchPhone)) &&
      g.confirmed === true
    );
  });

  if (foundInDb && foundInDb.confirmed) {
    return {
      id: foundInDb.id,
      guestName: foundInDb.nombre,
      phone: foundInDb.telefono,
      isAttending: true,
      attendingSeats: foundInDb.cupos,
      companions: foundInDb.nombresAcompanantes || [],
      confirmedAt: foundInDb.confirmedAt || new Date().toISOString(),
    };
  }

  return null;
}

// Check boolean if confirmed
export function isGuestConfirmed(identifier?: string | null): boolean {
  return getGuestRsvpStatus(identifier) !== null;
}

// Persist RSVP confirmation in localStorage
export function saveRsvpRecord(record: RsvpRecord): void {
  try {
    const records = getAllRsvpRecords();
    const primaryKey = record.id || normalizeStr(record.guestName);
    records[primaryKey] = record;
    if (record.guestName) {
      records[normalizeStr(record.guestName)] = record;
    }
    if (record.phone) {
      records[normalizePhone(record.phone)] = record;
    }

    localStorage.setItem(RSVP_STORAGE_KEY, JSON.stringify(records));

    // Also sync and update guest database
    const db = getGuestDatabase();
    const updatedDb = db.map((g) => {
      const matchName = normalizeStr(g.nombre) === normalizeStr(record.guestName);
      const matchPhone = record.phone && normalizePhone(g.telefono) === normalizePhone(record.phone);
      const matchId = g.id === record.id;

      if (matchId || matchName || matchPhone) {
        return {
          ...g,
          confirmed: record.isAttending,
          confirmedAt: record.confirmedAt,
        };
      }
      return g;
    });
    saveGuestDatabase(updatedDb);

    // Dispatch event to notify all components in the tab
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent(RSVP_EVENT_KEY, {
          detail: { record },
        })
      );
    }
  } catch (error) {
    console.error('Error saving RSVP record to localStorage:', error);
  }
}

// React Hook for reactive RSVP status across components
export function useGuestRsvp(guestIdentifier?: string | null) {
  const [record, setRecord] = useState<RsvpRecord | null>(() =>
    guestIdentifier ? getGuestRsvpStatus(guestIdentifier) : null
  );

  useEffect(() => {
    if (!guestIdentifier) {
      setRecord(null);
      return;
    }

    setRecord(getGuestRsvpStatus(guestIdentifier));

    const handleUpdate = () => {
      setRecord(getGuestRsvpStatus(guestIdentifier));
    };

    window.addEventListener(RSVP_EVENT_KEY, handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener(RSVP_EVENT_KEY, handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, [guestIdentifier]);

  return {
    isConfirmed: !!record,
    record,
    refetch: () => setRecord(guestIdentifier ? getGuestRsvpStatus(guestIdentifier) : null),
  };
}

