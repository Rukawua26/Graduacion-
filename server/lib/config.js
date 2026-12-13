// server/lib/config.js
// Punto unico de lectura de la configuracion.
//
// Existe por dos motivos:
//  1. Cargar el .env antes de que cualquier modulo lea process.env.
//  2. Leer las variables de forma perezosa (funciones, no constantes), para que
//     no importe el orden en que se importen los modulos del servidor.

import dotenv from 'dotenv';

// quiet: true evita que dotenv escriba su aviso en stdout.
// Importante: scripts/invitaciones.mjs vuelca CSV por consola y ese texto
// ensuciaria la salida, haciendo el fichero inimportable en Excel/Sheets.
dotenv.config({ quiet: true });

// Valores por defecto. El secreto de desarrollo se sustituye SIEMPRE por el del .env.
const DEFAULTS = {
  INVITATION_SECRET: 'dev-secret-cambiar-en-produccion-2026',
  GUEST_SHEET_CSV_URL:
    'https://docs.google.com/spreadsheets/d/1fIeHuDGekOrCBW5O826CHWCewAZcWf4np1FH3x5JiHI/export?format=csv',
  GOOGLE_SPREADSHEET_ID: '1fIeHuDGekOrCBW5O826CHWCewAZcWf4np1FH3x5JiHI',
  GOOGLE_CONFIRMATIONS_RANGE: 'Confirmaciones!A:F',
  GOOGLE_GUESTS_RANGE: 'Hoja 1!A:D',
  GOOGLE_NOTIFICATIONS_RANGE: 'Notificaciones!A:D',
  INVITATION_TOKEN_OVERRIDES: '',
  ORGANIZER_PHONE: '573014903726',
};

const cache = new Map();

/** Lee una variable de entorno (o su valor por defecto) y la memoriza. */
function read(key) {
  if (cache.has(key)) return cache.get(key);
  const value = (process.env[key] ?? DEFAULTS[key] ?? '').trim();
  cache.set(key, value);
  return value;
}

export function invitationSecret() {
  return read('INVITATION_SECRET');
}

export function hasInvitationSecret() {
  return Boolean(process.env.INVITATION_SECRET);
}

/**
 * Permite rotar individualmente un token sin invalidar los enlaces restantes.
 * El valor es un JSON con el nombre exacto de la familia como clave.
 */
export function invitationTokenOverride(key) {
  const raw = read('INVITATION_TOKEN_OVERRIDES');
  if (!raw) return '';
  try {
    const overrides = JSON.parse(raw);
    const value = overrides?.[String(key)];
    return typeof value === 'string' ? value.trim().toUpperCase() : '';
  } catch {
    return '';
  }
}

export function sheetCsvUrl() {
  return read('GUEST_SHEET_CSV_URL');
}

export function sheetCacheMs() {
  const parsed = Number(read('GUEST_SHEET_CACHE_MS'));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 30_000;
}

export function spreadsheetId() {
  return read('GOOGLE_SPREADSHEET_ID');
}

export function confirmationsRange() {
  return read('GOOGLE_CONFIRMATIONS_RANGE');
}

export function guestsRange() {
  return read('GOOGLE_GUESTS_RANGE');
}

export function notificationsRange() {
  return read('GOOGLE_NOTIFICATIONS_RANGE');
}

export function organizerPhone() {
  return read('ORGANIZER_PHONE');
}

export function publicBaseUrl() {
  return read('PUBLIC_BASE_URL');
}

export function adminToken() {
  return read('ADMIN_TOKEN');
}

export function serviceAccountEmail() {
  return read('GOOGLE_SERVICE_ACCOUNT_EMAIL');
}

export function privateKey() {
  // Vercel y los ficheros .env escapan los saltos de linea como \\n
  const raw = process.env.GOOGLE_PRIVATE_KEY || '';
  return raw.includes('\\n') ? raw.replace(/\\n/g, '\n') : raw;
}

export function hasServiceAccount() {
  return Boolean(serviceAccountEmail() && privateKey() && spreadsheetId());
}

export function storageMode() {
  return hasServiceAccount() ? 'google-sheets' : 'local-json';
}

/** Limpia la memoizacion. Solo para pruebas. */
export function __resetConfigCache() {
  cache.clear();
}
