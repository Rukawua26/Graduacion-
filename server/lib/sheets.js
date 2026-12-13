// server/lib/sheets.js
// Lectura de la hoja publica de invitados (solo lectura) y normalizacion.
// Sin dependencias externas: usa fetch global de Node 18+.

import { sheetCsvUrl, sheetCacheMs, guestsRange, hasServiceAccount, spreadsheetId } from './config.js';
import { getAccessToken } from './store.js';

let cache = { at: 0, data: null, inflight: null, stale: false };

/** Divide una linea CSV respetando comillas. */
function splitCsvLine(line) {
  const out = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      out.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out.map((s) => s.trim());
}

/** Parsea un texto CSV completo (sin saltos de linea dentro de comillas). */
export function parseCsv(text) {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/);
  const rows = [];
  for (const line of lines) {
    if (!line || !line.trim()) continue;
    rows.push(splitCsvLine(line));
  }
  return rows;
}

/** Normaliza una lista de nombres desde una celda: "Ana, Luis +" -> ["Ana","Luis"] */
export function parseNames(raw) {
  if (!raw) return [];
  return String(raw)
    .split(/[,;/]| y /i)
    .map((n) => n.replace(/\s*\+\s*$/, '').trim())
    .filter((n) => n.length > 1 && n !== '-');
}

/**
 * Suma los cupos declarados en las celdas del grupo.
 * Reglas:
 *  - Se suman los enteros explicitos ("4", "4+1", "2+1 bebe", "0 (no viene)").
 *  - "bebe" solo no aporta entero explicito.
 *  - Si no hay ningun entero explicito se devuelve null (se usara el total de nombres).
 */
export function parseCupos(cells) {
  let total = 0;
  let explicit = false;
  let note = null;

  for (const cell of cells) {
    if (!cell) continue;
    const value = String(cell).trim();
    if (!value || value === '-') continue;
    if (/sin especificar/i.test(value)) continue;

    const match = value.match(/\d+/);
    if (match) {
      const n = parseInt(match[0], 10);
      if (Number.isFinite(n) && n >= 0 && n <= 30) {
        total += n;
        explicit = true;
        if (!note) note = value;
        continue;
      }
    }

    if (/bebe|beb[eé]/i.test(value) && !note) note = value;
  }

  if (!explicit) return { cupos: null, note, explicit: false };
  return { cupos: total, note, explicit: true };
}

/**
 * Normaliza los telefonos de una celda a formato internacional valido para wa.me.
 * La hoja usa formatos como "300 2490221", "+58 424-2544238" y
 * "301 2106907 / 301 3719901" (varios numeros en una misma celda).
 * Devuelve una lista de numeros sin "+", listos para wa.me.
 */
export function normalizePhones(raw) {
  if (!raw) return [];
  const out = [];

  for (const part of String(raw).split(/[/,;]|\+info|\s{2,}/)) {
    const chunk = part.trim();
    if (!chunk || chunk === '-') continue;

    const hasPlus = chunk.includes('+');
    const digits = chunk.replace(/\D/g, '');
    if (digits.length < 7) continue;

    let normalized;
    if (hasPlus) {
      normalized = digits;
    } else if (digits.length === 10 && digits.startsWith('3')) {
      normalized = `57${digits}`; // movil colombiano
    } else if (digits.length >= 11 && digits.startsWith('57')) {
      normalized = digits;
    } else {
      normalized = `57${digits}`; // se asume Colombia
    }

    if (!out.includes(normalized)) out.push(normalized);
  }

  return out;
}

/** Primer telefono util, o cadena vacia. */
export function normalizePhone(raw) {
  return normalizePhones(raw)[0] || '';
}

/** Convierte las filas de la hoja en familias agrupadas. */
export function buildFamilies(rows) {
  // Saltar cabecera
  const data = rows[0] && /grupo/i.test(rows[0][0]) ? rows.slice(1) : rows;

  const map = new Map();

  for (const row of data) {
    const groupKey = (row[0] || '').trim();
    if (!groupKey) continue;

    if (!map.has(groupKey)) {
      map.set(groupKey, {
        key: groupKey,
        label: groupKey,
        members: [],
        phones: [],
        cuposCells: [],
      });
    }

    const family = map.get(groupKey);
    family.members.push(...parseNames(row[1]));

    const phone = (row[2] || '').trim();
    if (phone && phone !== '-') {
      for (const normalized of normalizePhones(phone)) {
        if (!family.phones.includes(normalized)) family.phones.push(normalized);
      }
    }

    const cupo = (row[3] || '').trim();
    if (cupo) family.cuposCells.push(cupo);
  }

  const families = [];
  for (const family of map.values()) {
    // Nombres unicos preservando orden
    const seen = new Set();
    const members = [];
    for (const name of family.members) {
      const k = name.toLowerCase();
      if (seen.has(k)) continue;
      seen.add(k);
      members.push(name);
    }

    let { cupos, note, explicit } = parseCupos(family.cuposCells);
    let estimated = false;
    if (cupos === null || (!explicit && members.length > 0)) {
      cupos = members.length; // fallback: tantos como nombres declarados
      estimated = true;
    }
    if (cupos > 30) cupos = members.length;

    const label = /^Grupo Auxiliar \d+(?:\s|$)/i.test(family.key)
      ? (members.length > 1 ? `${members.slice(0, -1).join(', ')} y ${members.at(-1)}` : members[0] || family.key)
      : family.label;

    families.push({
      key: family.key,
      label,
      members,
      phones: family.phones,
      phone: family.phones[0] || '',
      cupos,
      cuposEstimated: estimated,
      cuposNote: note,
    });
  }

  return families;
}

async function fetchSheetText() {
  const res = await fetch(sheetCsvUrl(), { redirect: 'follow' });
  if (!res.ok) {
    throw new Error(`Google Sheets respondio ${res.status} ${res.statusText}`);
  }
  const text = await res.text();
  // Google devuelve HTML de error en algunos casos
  if (/^<!DOCTYPE|^<html/i.test(text.trim())) {
    throw new Error('La hoja no es publica o el enlace no es valido');
  }
  return text;
}

/** Lee la hoja privada mediante Sheets API cuando hay cuenta de servicio. */
async function fetchPrivateRows() {
  const token = await getAccessToken();
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId()}/values/${encodeURIComponent(
    guestsRange()
  )}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Google Sheets API respondio ${res.status}: ${body.slice(0, 200)}`);
  }
  const json = await res.json();
  return json.values || [];
}

/** Carga y cachea las familias. Devuelve array de familias. */
export async function loadFamilies() {
  const now = Date.now();
  const ttl = sheetCacheMs();

  // Cache fresca
  if (cache.data && now - cache.at < ttl) return cache.data;

  // Si ya hay una peticion en vuelo, esperarla
  if (cache.inflight) {
    try {
      return await cache.inflight;
    } catch (err) {
      // Si la peticion en vuelo fallo y tenemos caché vieja, la usamos
      if (cache.data) return cache.data;
      throw err;
    }
  }

  cache.inflight = (async () => {
    try {
      const rows = hasServiceAccount()
        ? await fetchPrivateRows()
        : parseCsv(await fetchSheetText());
      const families = buildFamilies(rows);
      if (!families.length) throw new Error('La hoja no devolvio familias');
      cache.data = families;
      cache.at = Date.now();
      cache.stale = false;
      return families;
    } catch (err) {
      // Resiliencia: si el fallo es transitorio, servimos la ultima copia buena
      if (cache.data) {
        cache.stale = true;
        console.error('[sheets] usando copia anterior por fallo de red:', err.message);
        return cache.data;
      }
      throw err;
    } finally {
      cache.inflight = null;
    }
  })();

  return cache.inflight;
}

/** true si estamos sirviendo datos en cache por un fallo de red. */
export function isServingStale() {
  return Boolean(cache.stale);
}

/** Invalida la cache (usado tras escribir una confirmacion). */
export function invalidateFamiliesCache() {
  cache.data = null;
  cache.at = 0;
  cache.stale = false;
}

/** URL de lectura de la hoja (solo para diagnostico). */
export const SHEET_INFO = {
  get url() {
    return sheetCsvUrl();
  },
};
