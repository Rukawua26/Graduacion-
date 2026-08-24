// Utility to extract invited guest details from URL parameters
// Supported URL search parameter variations:
// ?guest=Carlos+Pérez, ?invitado=Carlos+Pérez, ?nombre=Carlos+Pérez, ?to=Carlos+Pérez, ?name=Carlos+Pérez
// Phone parameters (optional): ?phone=3001234567, ?tel=3001234567, ?telefono=3001234567
// Seats parameters (optional): ?seats=3, ?cupos=3, ?pases=3

export interface GuestUrlParams {
  guestName: string;
  phone?: string;
  seats?: number;
  hasParams: boolean;
}

export function getGuestFromUrl(): GuestUrlParams {
  if (typeof window === 'undefined') {
    return { guestName: '', hasParams: false };
  }

  try {
    const searchParams = new URLSearchParams(window.location.search);
    
    // Also check hash in case URL formatted as /#rsvp?guest=...
    let hashParams: URLSearchParams | null = null;
    if (window.location.hash && window.location.hash.includes('?')) {
      const hashQuery = window.location.hash.split('?')[1];
      hashParams = new URLSearchParams(hashQuery);
    }

    const getParam = (keys: string[]): string => {
      for (const key of keys) {
        const val = searchParams.get(key) || hashParams?.get(key);
        if (val && val.trim().length > 0) {
          return decodeURIComponent(val.trim());
        }
      }
      return '';
    };

    const guestName = getParam(['guest', 'invitado', 'nombre', 'name', 'to', 'invitada', 'para']);
    const phone = getParam(['phone', 'tel', 'telefono', 'celular', 'mobile']);
    const seatsStr = getParam(['seats', 'cupos', 'cupo', 'pases', 'personas']);
    const seats = seatsStr && !isNaN(parseInt(seatsStr, 10)) ? parseInt(seatsStr, 10) : undefined;

    return {
      guestName,
      phone: phone || undefined,
      seats,
      hasParams: guestName.length > 0,
    };
  } catch (error) {
    console.error('Error parsing guest url params:', error);
    return { guestName: '', hasParams: false };
  }
}
