// server/lib/store.js
// Persistencia de confirmaciones.
// Backend preferente: Google Sheets (service account).
// Fallback: fichero JSON local para desarrollo sin credenciales.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {
  spreadsheetId,
  confirmationsRange,
  notificationsRange,
  adminToken,
  privateKey,
  hasServiceAccount,
  storageMode,
} from './config.js';

const LOCAL_FILE = path.resolve(process.cwd(), 'data/confirmations.json');
const LOCAL_HISTORY_FILE = path.resolve(process.cwd(), 'data/confirmation-history.json');
const LOCAL_NOTIFICATIONS_FILE = path.resolve(process.cwd(), 'data/notifications.json');
const notificationLocks = new Map();
const confirmationLocks = new Map();

// --- cache de access token -------------------------------------------------
let cachedToken = { value: null, expiresAt: 0 };

function base64url(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

export async function getAccessToken() {
  const now = Math.floor(Date.now() / 1000);
  if (cachedToken.value && cachedToken.expiresAt > now + 60) return cachedToken.value;

  const header = base64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claims = base64url(
    JSON.stringify({
      iss: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      scope: 'https://www.googleapis.com/auth/spreadsheets',
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600,
    })
  );

  const signer = crypto.createSign('RSA-SHA256');
  signer.update(`${header}.${claims}`);
  const signature = signer.sign(privateKey(), 'base64');
  const assertion = `${header}.${claims}.${signature
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')}`;

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`OAuth Google fallo (${res.status}): ${body.slice(0, 200)}`);
  }

  const json = await res.json();
  cachedToken = {
    value: json.access_token,
    expiresAt: now + Number(json.expires_in || 3600),
  };
  return cachedToken.value;
}

/** Escribe una fila en la siguiente posicion explicita del rango configurado. */
async function writeNextSheetRow(range, values, label) {
  const token = await getAccessToken();
  const readUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId()}/values/${encodeURIComponent(range)}`;
  const readResponse = await fetch(readUrl, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!readResponse.ok) throw new Error(`Sheets GET ${label} ${readResponse.status}`);

  const current = await readResponse.json();
  const rows = current.values || [];
  const rowNumber = Math.max(rows.length + 1, 2);
  const bang = range.lastIndexOf('!');
  const sheet = range.slice(0, bang);
  const columns = range.slice(bang + 1).split(':');
  const targetRange = `${sheet}!${columns[0]}${rowNumber}:${columns[1]}${rowNumber}`;
  const writeUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId()}/values/${encodeURIComponent(
    targetRange
  )}?valueInputOption=RAW`;
  const writeResponse = await fetch(writeUrl, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ values: [values] }),
  });
  if (!writeResponse.ok) {
    const body = await writeResponse.text();
    throw new Error(`Sheets write ${label} fallo (${writeResponse.status}): ${body.slice(0, 200)}`);
  }
  return { rowNumber, targetRange };
}

// --- backend local ---------------------------------------------------------
function readLocal() {
  try {
    const records = JSON.parse(fs.readFileSync(LOCAL_FILE, 'utf8'));
    if (!records || typeof records !== 'object' || Array.isArray(records)) throw new Error('Formato de confirmaciones invalido');
    return records;
  } catch (err) {
    if (err.code === 'ENOENT') return {};
    throw err;
  }
}

function writeLocal(records) {
  fs.mkdirSync(path.dirname(LOCAL_FILE), { recursive: true });
  fs.writeFileSync(LOCAL_FILE, JSON.stringify(records, null, 2), 'utf8');
}

function readLocalHistory() {
  try {
    const history = JSON.parse(fs.readFileSync(LOCAL_HISTORY_FILE, 'utf8'));
    if (!Array.isArray(history)) throw new Error('Formato de historial invalido');
    return history;
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

function writeLocalHistory(history) {
  fs.mkdirSync(path.dirname(LOCAL_HISTORY_FILE), { recursive: true });
  fs.writeFileSync(LOCAL_HISTORY_FILE, JSON.stringify(history, null, 2), 'utf8');
}

function isConfirmationHeader(row, index) {
  return index === 0 && /^(familia|grupo familiar(?:\s*\/\s*bloque)?|family)$/i.test(String(row[0] || '').trim()) &&
    /^(asistentes|attending)$/i.test(String(row[1] || '').trim());
}

async function countConfirmationRows(familyKey) {
  if (!hasServiceAccount()) {
    const history = readLocalHistory();
    if (history.length) return history.filter((record) => record.familyKey === familyKey).length;
    return readLocal()[familyKey] ? 1 : 0;
  }

  const token = await getAccessToken();
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId()}/values/${encodeURIComponent(
    confirmationsRange()
  )}`;
  const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!response.ok) throw new Error(`Sheets GET intentos RSVP ${response.status}`);
  const json = await response.json();
  return (json.values || []).filter((row, index) =>
    !isConfirmationHeader(row, index) && String(row[0] || '').trim() === familyKey
  ).length;
}

export async function getConfirmationAttemptCount(familyKey) {
  return countConfirmationRows(familyKey);
}

/** Serializa escrituras de confirmacion dentro de una instancia; entre instancias Sheets sigue siendo best-effort. */
export async function saveConfirmationWithLimit(familyKey, payload, limit = 2) {
  // La hoja es compartida por todas las familias: serializar globalmente evita
  // que dos familias calculen la misma siguiente fila en esta instancia.
  const lockKey = 'confirmations-sheet';
  const previous = confirmationLocks.get(lockKey) || Promise.resolve();
  let release;
  const current = new Promise((resolve) => { release = resolve; });
  const queued = previous.then(() => current);
  confirmationLocks.set(lockKey, queued);
  await previous;

  try {
    const attemptsUsed = await countConfirmationRows(familyKey);
    if (attemptsUsed > 0) {
      const saved = (await getConfirmations())[familyKey];
      if (saved && notificationFingerprint(familyKey, saved) === notificationFingerprint(familyKey, payload)) {
        return { ok: true, backend: hasServiceAccount() ? 'google-sheets' : 'local-json', record: saved, attemptsUsed };
      }
    }
    if (attemptsUsed >= limit) {
      return { ok: false, limitReached: true, attemptsUsed };
    }

    const result = await saveConfirmation(familyKey, payload);
    return result.ok
      ? { ...result, attemptsUsed: attemptsUsed + 1 }
      : result;
  } finally {
    release();
    if (confirmationLocks.get(lockKey) === queued) confirmationLocks.delete(lockKey);
  }
}

function readLocalNotifications() {
  try {
    const records = JSON.parse(fs.readFileSync(LOCAL_NOTIFICATIONS_FILE, 'utf8'));
    if (!records || typeof records !== 'object' || Array.isArray(records)) throw new Error('Formato de notificaciones invalido');
    return records;
  } catch (err) {
    if (err.code === 'ENOENT') return {};
    throw err;
  }
}

function writeLocalNotifications(records) {
  fs.mkdirSync(path.dirname(LOCAL_NOTIFICATIONS_FILE), { recursive: true });
  fs.writeFileSync(LOCAL_NOTIFICATIONS_FILE, JSON.stringify(records, null, 2), 'utf8');
}

/** Huella estable del contenido de una notificacion. */
export function notificationFingerprint(familyKey, payload) {
  const canonical = JSON.stringify({
    familyKey: String(familyKey),
    attending: [...new Set(payload.attending || [])].sort(),
    notAttending: [...new Set(payload.notAttending || [])].sort(),
    note: String(payload.note || '').trim().slice(0, 500),
  });
  return crypto.createHash('sha256').update(canonical).digest('hex');
}

/** Mapa fingerprint -> historial de aperturas de WhatsApp. */
export async function getNotifications() {
  if (hasServiceAccount()) {
    try {
      const token = await getAccessToken();
      const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId()}/values/${encodeURIComponent(
        notificationsRange()
      )}`;
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`Sheets GET notificaciones ${res.status}`);
      const json = await res.json();
      const out = {};
      for (const row of json.values || []) {
        if (
          !row[1] ||
          (/^familia$/i.test(String(row[0] || '').trim()) &&
            /^(asistentes|fingerprint)$/i.test(String(row[1]).trim()))
        ) continue;
        out[row[1]] = {
          familyKey: row[0] || '',
          fingerprint: row[1],
          openedAt: row[2] || '',
          status: row[3] || 'opened',
        };
      }
      return out;
    } catch (err) {
      throw new Error(`No se pudo leer la pestana de notificaciones: ${err.message}`);
    }
  }
  return readLocalNotifications();
}

export async function tryGetNotifications() {
  try {
    return await getNotifications();
  } catch {
    return null;
  }
}

/**
 * Reclama una huella de notificacion de forma idempotente.
 * El lock serializa escrituras a la pestaña dentro de una instancia. El historial
 * en Sheets evita repetir una huella tras cambiar de dispositivo o reiniciar.
 */
export async function claimNotification(familyKey, fingerprint) {
  const lockKey = 'notifications-sheet';
  const previous = notificationLocks.get(lockKey) || Promise.resolve();
  let release;
  const current = new Promise((resolve) => { release = resolve; });
  const queued = previous.then(() => current);
  notificationLocks.set(lockKey, queued);
  await previous;

  try {
    const existing = await getNotifications();
    if (existing[fingerprint]) {
      return { ok: false, alreadySent: true, record: existing[fingerprint] };
    }

    const record = {
      familyKey,
      fingerprint,
      openedAt: new Date().toISOString(),
      status: 'opened',
    };

    if (hasServiceAccount()) {
      await writeNextSheetRow(
        notificationsRange(),
        [record.familyKey, record.fingerprint, record.openedAt, record.status],
        'notificacion'
      );
      return { ok: true, backend: 'google-sheets', record };
    }

    const records = readLocalNotifications();
    records[fingerprint] = record;
    writeLocalNotifications(records);
    return { ok: true, backend: 'local-json', record };
  } finally {
    release();
    if (notificationLocks.get(lockKey) === queued) notificationLocks.delete(lockKey);
  }
}

// --- API publica -----------------------------------------------------------
/** Mapa familyKey -> ultima confirmacion. */
export async function getConfirmations() {
  if (hasServiceAccount()) {
    try {
      const token = await getAccessToken();
      const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId()}/values/${encodeURIComponent(
        confirmationsRange()
      )}`;
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`Sheets GET ${res.status}`);
      const json = await res.json();
      const rows = json.values || [];
      const out = {};
      for (const [index, row] of rows.entries()) {
        if (!row[0] || isConfirmationHeader(row, index)) continue;
        out[row[0]] = {
          familyKey: row[0],
          attending: row[1] ? String(row[1]).split('; ').filter(Boolean) : [],
          notAttending: row[2] ? String(row[2]).split('; ').filter(Boolean) : [],
          total: Number(row[3] || 0),
          note: row[4] || '',
          confirmedAt: row[5] || '',
        };
      }
      return out;
    } catch (err) {
      // Con credenciales configuradas NO se cae al almacen local.
      // Hacerlo ocultaria el problema: pareceria que nadie ha confirmado y las
      // respuestas de las familias se perderian sin avisar. Mejor fallar y que
      // /api/health lo senale de inmediato.
      console.error('[store] error leyendo confirmaciones de Sheets:', err.message);
      throw new Error(`No se pudo leer la pestana de confirmaciones: ${err.message}`);
    }
  }
  // Sin credenciales: modo desarrollo con JSON local
  return readLocal();
}

/**
 * Igual que getConfirmations pero no propaga el error: devuelve null.
 * Se usa donde la lectura de confirmaciones no debe tumbar la respuesta
 * (por ejemplo, la invitacion debe poder mostrarse aunque falle el resumen).
 */
export async function tryGetConfirmations() {
  try {
    return await getConfirmations();
  } catch {
    return null;
  }
}

/**
 * Guarda (o reemplaza) la confirmacion de una familia.
 * Devuelve { ok, backend, error }.
 */
export async function saveConfirmation(familyKey, payload) {
  const record = {
    familyKey,
    attending: Array.isArray(payload.attending) ? payload.attending : [],
    notAttending: Array.isArray(payload.notAttending) ? payload.notAttending : [],
    total: Number(payload.total || 0),
    note: String(payload.note || '').slice(0, 500),
    confirmedAt: new Date().toISOString(),
  };

  if (hasServiceAccount()) {
    try {
      await writeNextSheetRow(
        confirmationsRange(),
        [
          record.familyKey,
          record.attending.join('; '),
          record.notAttending.join('; '),
          record.total,
          record.note,
          record.confirmedAt,
        ],
        'confirmacion'
      );
      return { ok: true, backend: 'google-sheets', record };
    } catch (err) {
      return { ok: false, backend: 'google-sheets', error: err.message };
    }
  }

  try {
    const records = readLocal();
    let history = readLocalHistory();
    if (!history.length) history = Object.values(records);
    history.push(record);
    writeLocalHistory(history);
    records[familyKey] = record;
    writeLocal(records);
    return { ok: true, backend: 'local-json', record };
  } catch (err) {
    return { ok: false, backend: 'local-json', error: err.message };
  }
}

export function adminTokenMatches(candidate) {
  const expected = adminToken();
  if (!expected) return false;
  if (typeof candidate !== 'string' || candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(candidate), Buffer.from(expected));
}
