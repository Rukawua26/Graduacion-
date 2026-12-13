// server/lib/token.js
// Token privado estable por familia derivado con HMAC.
// Objetivo: que el enlace no sea adivinable y que no haga falta guardar un fichero
// de tokens (funciona igual en serverless).

import crypto from 'node:crypto';
import { invitationSecret, hasInvitationSecret, invitationTokenOverride } from './config.js';

const CROCKFORD = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

function toBase32(buffer) {
  let out = '';
  let bits = 0;
  let value = 0;
  for (const byte of buffer) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      out += CROCKFORD[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += CROCKFORD[(value << (5 - bits)) & 31];
  return out;
}

/** Token determinista y no reversible sin el secreto. */
export function familyToken(key) {
  const override = invitationTokenOverride(key);
  if (override) return override;

  const digest = crypto
    .createHmac('sha256', invitationSecret())
    .update(String(key))
    .digest();
  return toBase32(digest).slice(0, 10);
}

/** Comparacion en tiempo constante. */
export function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function isConfiguredSecret() {
  return hasInvitationSecret();
}
