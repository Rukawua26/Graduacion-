// Utility para leer el token de invitacion de la URL.
// Formato esperado: /?t=TOKEN   (tambien acepta #t=TOKEN)
//
// Nota: los parametros antiguos (guest, phone, seats) se eliminaron a proposito:
// exponian nombres y telefonos en la barra de direcciones y en el historial.

export interface InvitationUrlParams {
  token: string;
  hasToken: boolean;
}

const TOKEN_PATTERN = /^[0-9A-Z]{6,16}$/;

export function getInvitationToken(): InvitationUrlParams {
  if (typeof window === 'undefined') {
    return { token: '', hasToken: false };
  }

  try {
    const params = new URLSearchParams(window.location.search);
    let token = (params.get('t') || '').trim();

    if (!token && window.location.hash) {
      const hash = window.location.hash.replace(/^#/, '');
      const hashParams = new URLSearchParams(hash.includes('?') ? hash.split('?')[1] : hash);
      token = (hashParams.get('t') || '').trim();
    }

    const clean = token.toUpperCase();
    return {
      token: TOKEN_PATTERN.test(clean) ? clean : '',
      hasToken: TOKEN_PATTERN.test(clean),
    };
  } catch (error) {
    console.error('Error leyendo token de invitacion:', error);
    return { token: '', hasToken: false };
  }
}

export function cleanInvitationUrl(): void {
  if (typeof window === 'undefined') return;
  try {
    const url = window.location.origin + window.location.pathname;
    window.history.replaceState({}, document.title, url);
  } catch {
    /* sin efecto */
  }
}
