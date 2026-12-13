// Cliente de la API privada de la invitacion.

export interface FamilyMember {
  name: string;
}

export interface InvitationFamily {
  key: string;
  label: string;
  members: string[];
  cupos: number;
  phone: string;
  hasPhone: boolean;
}

export interface InvitationSaved {
  attending: string[];
  notAttending: string[];
  total: number;
  note: string;
  confirmedAt: string;
}

export interface InvitationResponse {
  ok: boolean;
  family?: InvitationFamily;
  saved?: InvitationSaved | null;
  error?: string;
  attempts?: {
    used: number;
    remaining: number;
    locked: boolean;
  };
  whatsapp?: {
    sent: boolean;
    unavailable: boolean;
  };
}

export interface ConfirmResponse {
  ok: boolean;
  locked?: boolean;
  backend?: string;
  saved?: InvitationSaved & { familyKey: string };
  whatsapp?: { organizerPhone: string; baseUrl: string };
  whatsappSent?: boolean;
  attempts?: {
    used: number;
    remaining: number;
    locked: boolean;
  };
  error?: string;
}

export interface WhatsappClaimResponse {
  ok: boolean;
  alreadySent?: boolean;
  fingerprint?: string;
  openedAt?: string;
  whatsapp?: { organizerPhone: string; baseUrl: string };
  error?: string;
}

async function readError(res: Response, fallback: string): Promise<string> {
  try {
    const data = await res.json();
    return data?.error || fallback;
  } catch {
    return fallback;
  }
}

export async function fetchInvitation(token: string): Promise<InvitationResponse> {
  const res = await fetch(`/api/invitation?t=${encodeURIComponent(token)}`, {
    headers: { Accept: 'application/json' },
  });

  if (!res.ok) {
    return { ok: false, error: await readError(res, 'No se pudo cargar la invitacion') };
  }
  return (await res.json()) as InvitationResponse;
}

export async function confirmInvitation(
  token: string,
  attending: string[],
  notAttending: string[],
  note: string
): Promise<ConfirmResponse> {
  const res = await fetch('/api/confirm', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ token, attending, notAttending, note }),
  });

  let data: ConfirmResponse;
  try {
    data = (await res.json()) as ConfirmResponse;
  } catch {
    data = { ok: false };
  }
  if (!res.ok) {
    return {
      ...data,
      ok: false,
      error: data.error || 'No se pudo guardar la confirmacion',
    };
  }
  return data;
}

export async function claimWhatsappNotification(
  token: string,
  attending: string[],
  notAttending: string[],
  note: string
): Promise<WhatsappClaimResponse> {
  const res = await fetch('/api/whatsapp/claim', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ token, attending, notAttending, note }),
  });

  let data: WhatsappClaimResponse = { ok: false };
  try {
    data = (await res.json()) as WhatsappClaimResponse;
  } catch {
    data = { ok: false };
  }
  if (!res.ok) return data;
  return data;
}
