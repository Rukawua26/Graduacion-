// server/app.js
// API de la invitacion. Usado como middleware en dev (vite) y como app completa
// en produccion / serverless.

import express from 'express';
import { loadFamilies } from './lib/sheets.js';
import { familyToken, safeEqual } from './lib/token.js';
import {
  getConfirmations,
  tryGetConfirmations,
  getNotifications,
  tryGetNotifications,
  notificationFingerprint,
  claimNotification,
  getConfirmationAttemptCount,
  saveConfirmationWithLimit,
  adminTokenMatches,
} from './lib/store.js';
import {
  organizerPhone,
  publicBaseUrl,
  storageMode,
  hasInvitationSecret,
} from './lib/config.js';

export function createApi() {
  const app = express();
  app.disable('x-powered-by');
  app.set('x-powered-by', false);
  app.use(express.json({ limit: '64kb' }));

  // Telefono del organizador y URL publica se leen al usar, no al importar
  const getOrganizerPhone = () => organizerPhone();
  const getPublicBaseUrl = () => publicBaseUrl();

  // Indice token -> familia (se recalcula con la cache de la hoja)
  async function resolveFamily(token) {
    if (!token || typeof token !== 'string') return null;
    const families = await loadFamilies();
    const wanted = token.trim().toUpperCase();

    for (const family of families) {
      if (safeEqual(familyToken(family.key), wanted)) return family;
    }
    return null;
  }

  app.get('/share/:token', async (req, res) => {
    try {
      const token = String(req.params.token || '').trim().toUpperCase();
      const family = await resolveFamily(token);
      if (!family) {
        return res.status(404).type('text/plain').send('Enlace de invitacion no encontrado');
      }

      const requestOrigin = `${req.protocol}://${req.get('host')}`;
      const isLocalHost = /^(localhost|127\.0\.0\.1|192\.168\.)/i.test(req.hostname);
      const baseUrl = isLocalHost ? requestOrigin : (getPublicBaseUrl() || requestOrigin);
      const imageUrl = `${baseUrl}/Invitacion-Graduacion.jpg`;
      const invitationUrl = `${baseUrl}/?t=${encodeURIComponent(token)}`;
      const previewVersion = typeof req.query.v === 'string' && /^\d{1,4}$/.test(req.query.v)
        ? `?v=${req.query.v}`
        : '';
      const shareUrl = `${baseUrl}/share/${encodeURIComponent(token)}${previewVersion}`;
      const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[char]);
      const displayName = family.label || family.key;
      const title = `${displayName} | Invitacion de graduacion`;
      const description = `Toca para ver los detalles de la graduacion de Miliangel, ${displayName}.`;
      const isSocialCrawler = /WhatsApp|facebookexternalhit|Twitterbot|LinkedInBot|Slackbot|TelegramBot/i
        .test(req.get('user-agent') || '');

      res.vary('User-Agent');
      if (!isSocialCrawler) {
        res.set('Cache-Control', 'no-store');
        return res.redirect(302, invitationUrl);
      }
      res.set('Cache-Control', 'public, max-age=60, s-maxage=300');
      return res.type('html').send(`<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${escapeHtml(displayName)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:image" content="${escapeHtml(imageUrl)}">
  <meta property="og:image:secure_url" content="${escapeHtml(imageUrl)}">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1086">
  <meta property="og:image:height" content="1638">
  <meta property="og:url" content="${escapeHtml(shareUrl)}">
  <meta name="twitter:card" content="summary_large_image">
</head>
<body>
  <p>Abriendo la invitacion de ${escapeHtml(displayName)}…</p>
  <p><a href="${escapeHtml(invitationUrl)}">Ver detalles de la graduacion</a></p>
</body>
</html>`);
    } catch (err) {
      console.error('[api] /share/:token', err);
      return res.status(503).type('text/plain').send('No se pudo cargar la invitacion');
    }
  });

  function cleanRsvp(family, body) {
    const attending = Array.isArray(body?.attending) ? body.attending : [];
    const notAttending = Array.isArray(body?.notAttending) ? body.notAttending : [];
    const note = typeof body?.note === 'string' ? body.note.trim().slice(0, 500) : '';
    const allowed = new Set(family.members);
    const cleanAttending = [...new Set(attending.filter((name) => allowed.has(name)))];
    const cleanNotAttending = [...new Set(
      notAttending.filter((name) => allowed.has(name) && !cleanAttending.includes(name))
    )];
    const selectedNames = [...attending, ...notAttending];
    const complete = selectedNames.length === family.members.length &&
      new Set(selectedNames).size === family.members.length &&
      family.members.every((name) => selectedNames.includes(name));
    return {
      attending: cleanAttending,
      notAttending: cleanNotAttending,
      note,
      total: cleanAttending.length,
      complete,
    };
  }

  app.get('/api/health', async (_req, res) => {
    let sheetOk = false;
    let families = 0;
    let sheetError = null;
    try {
      const list = await loadFamilies();
      families = list.length;
      sheetOk = true;
    } catch (err) {
      sheetOk = false;
      sheetError = err?.message || String(err);
    }

    // Si el almacenamiento es Google Sheets, comprobamos tambien que la pestana
    // de confirmaciones existe y es legible. Sin este aviso, una pestana mal
    // llamada pasaria desapercibida: las familias confirmarian y sus respuestas
    // parecerian perdidas.
    let confirmationsOk = null;
    let confirmationsError = null;
    if (storageMode() === 'google-sheets') {
      try {
        await getConfirmations();
        confirmationsOk = true;
      } catch (err) {
        confirmationsOk = false;
        confirmationsError = err?.message || String(err);
      }
    }

    let notificationsOk = null;
    let notificationsError = null;
    try {
      await getNotifications();
      notificationsOk = true;
    } catch (err) {
      notificationsOk = false;
      notificationsError = err?.message || String(err);
    }

    res.json({
      ok: true,
      sheet: { reachable: sheetOk, families, error: sheetError },
      confirmations: { reachable: confirmationsOk, error: confirmationsError },
      notifications: { reachable: notificationsOk, error: notificationsError },
      storage: storageMode(),
      secretConfigured: hasInvitationSecret(),
    });
  });

  app.get('/api/invitation', async (req, res) => {
    try {
      const token = String(req.query.t || '');
      const family = await resolveFamily(token);
      if (!family) {
        return res.status(404).json({ ok: false, error: 'Invitacion no encontrada' });
      }

      // Si las confirmaciones no se pueden leer, la familia ve igualmente su grupo
      const confirmations = await tryGetConfirmations();
      const saved = confirmations?.[family.key] || null;
      const notifications = await tryGetNotifications();
      const attemptsUsed = await getConfirmationAttemptCount(family.key);
      const savedFingerprint = saved ? notificationFingerprint(family.key, saved) : null;

      res.json({
        ok: true,
        family: {
          key: family.key,
          label: family.label,
          members: family.members,
          cupos: family.cupos,
          phone: family.phone || '',
          hasPhone: Boolean(family.phone),
        },
        saved: saved
          ? {
              attending: saved.attending || [],
              notAttending: saved.notAttending || [],
              total: saved.total || 0,
              note: saved.note || '',
              confirmedAt: saved.confirmedAt || '',
            }
          : null,
        // false si la pestana de confirmaciones no responde (aviso para la interfaz)
        confirmationsUnavailable: confirmations === null,
        attempts: {
          used: attemptsUsed,
          remaining: Math.max(0, 2 - attemptsUsed),
          locked: attemptsUsed >= 2,
        },
        whatsapp: {
          sent: Boolean(savedFingerprint && notifications?.[savedFingerprint]),
          unavailable: notifications === null,
        },
      });
    } catch (err) {
      console.error('[api] /invitation', err);
      res.status(503).json({ ok: false, error: 'No se pudo leer la lista de invitados' });
    }
  });

  app.post('/api/confirm', async (req, res) => {
    try {
      const token = String(req.body?.token || '');
      const family = await resolveFamily(token);
      if (!family) {
        return res.status(404).json({ ok: false, error: 'Invitacion no encontrada' });
      }

      const cleaned = cleanRsvp(family, req.body);
      const { attending: cleanAttending, notAttending: cleanNotAttending, note } = cleaned;

      if (!cleaned.complete) {
        return res.status(400).json({
          ok: false,
          error: 'Selecciona Asistiré o No asistiré para cada integrante de la familia.',
        });
      }

      if (cleanAttending.length > family.cupos) {
        return res.status(400).json({
          ok: false,
          error: `Solo tienes ${family.cupos} cupo(s) disponible(s)`,
        });
      }

      const result = await saveConfirmationWithLimit(family.key, {
        attending: cleanAttending,
        notAttending: cleanNotAttending,
        total: cleanAttending.length,
        note,
      }, 2);

      if (result.limitReached) {
        return res.status(409).json({
          ok: false,
          locked: true,
          attemptsUsed: result.attemptsUsed,
          error: 'Esta familia ya utilizó sus dos oportunidades de confirmación.',
        });
      }

      if (!result.ok) {
        return res
          .status(500)
          .json({ ok: false, error: result.error || 'No se pudo guardar la confirmacion' });
      }

      const currentNotifications = await tryGetNotifications();
      const currentFingerprint = notificationFingerprint(family.key, cleaned);

      res.json({
        ok: true,
        backend: result.backend,
        saved: {
          familyKey: family.key,
          attending: cleanAttending,
          notAttending: cleanNotAttending,
          total: cleaned.total,
          note,
          confirmedAt: result.record.confirmedAt,
        },
        attempts: {
          used: result.attemptsUsed,
          remaining: Math.max(0, 2 - result.attemptsUsed),
          locked: result.attemptsUsed >= 2,
        },
        whatsapp: {
          // El front usa este numero para el boton de WhatsApp
          organizerPhone: getOrganizerPhone(),
          baseUrl: getPublicBaseUrl(),
        },
        whatsappSent: Boolean(currentNotifications?.[currentFingerprint]),
      });
    } catch (err) {
      console.error('[api] /confirm', err);
      res.status(500).json({ ok: false, error: 'Error al guardar la confirmacion' });
    }
  });

  app.post('/api/whatsapp/claim', async (req, res) => {
    try {
      const token = String(req.body?.token || '');
      const family = await resolveFamily(token);
      if (!family) {
        return res.status(404).json({ ok: false, error: 'Invitacion no encontrada' });
      }

      const cleaned = cleanRsvp(family, req.body);
      if (cleaned.total > family.cupos) {
        return res.status(400).json({ ok: false, error: `Solo tienes ${family.cupos} cupo(s) disponible(s)` });
      }

      const confirmations = await getConfirmations();
      const saved = confirmations[family.key];
      if (!saved || notificationFingerprint(family.key, saved) !== notificationFingerprint(family.key, cleaned)) {
        return res.status(409).json({
          ok: false,
          error: 'Guarda primero esta respuesta RSVP antes de abrir WhatsApp.',
        });
      }

      const fingerprint = notificationFingerprint(family.key, cleaned);
      const result = await claimNotification(family.key, fingerprint);
      if (!result.ok) {
        return res.status(409).json({
          ok: false,
          alreadySent: true,
          error: 'WhatsApp ya fue abierto para esta respuesta.',
          fingerprint,
        });
      }

      return res.json({
        ok: true,
        fingerprint,
        openedAt: result.record.openedAt,
        whatsapp: { organizerPhone: getOrganizerPhone(), baseUrl: getPublicBaseUrl() },
      });
    } catch (err) {
      console.error('[api] /whatsapp/claim', err);
      return res.status(503).json({ ok: false, error: 'No se pudo registrar la notificacion de WhatsApp' });
    }
  });

  // Lista para el organizador: enlaces privados + estado
  app.get('/api/invites', async (req, res) => {
    const candidate = String(req.query.admin || req.headers['x-admin-token'] || '');
    if (!adminTokenMatches(candidate)) {
      return res.status(401).json({ ok: false, error: 'No autorizado' });
    }

    try {
      const families = await loadFamilies();
      const confirmations = await tryGetConfirmations();
      const confirmationsUnavailable = confirmations === null;
      const base = getPublicBaseUrl() || `${req.protocol}://${req.get('host')}`;

      const rows = families.map((family) => {
        const token = familyToken(family.key);
        const saved = confirmations?.[family.key];
        return {
          key: family.key,
          label: family.label,
          members: family.members,
          cupos: family.cupos,
          phone: family.phone,
          hasPhone: Boolean(family.phone),
          token,
          link: `${base}/?t=${token}`,
          whatsappLink: family.phone
            ? `https://wa.me/${family.phone.replace(/[^\d]/g, '')}?text=${encodeURIComponent(
                `Le compartimos su invitacion para la graduacion de Miliangel Valeria: ${base}/?t=${token}`
              )}`
            : null,
          confirmed: Boolean(saved),
          attending: saved?.attending || [],
          total: saved?.total || 0,
          confirmedAt: saved?.confirmedAt || '',
        };
      });

      res.json({ ok: true, total: rows.length, confirmationsUnavailable, rows });
    } catch (err) {
      console.error('[api] /invites', err);
      res.status(503).json({ ok: false, error: 'No se pudo leer la lista de invitados' });
    }
  });

  app.get('/api/summary', async (req, res) => {
    const candidate = String(req.query.admin || req.headers['x-admin-token'] || '');
    if (!adminTokenMatches(candidate)) {
      return res.status(401).json({ ok: false, error: 'No autorizado' });
    }

    try {
      const families = await loadFamilies();
      const confirmations = await tryGetConfirmations();
      const confirmationsUnavailable = confirmations === null;
      const confirmedRows = families.filter((f) => confirmations?.[f.key]);

      const totalCupos = families.reduce((sum, f) => sum + (f.cupos || 0), 0);
      const totalAsistentes = confirmedRows.reduce(
        (sum, f) => sum + (confirmations?.[f.key]?.total || 0),
        0
      );

      res.json({
        ok: true,
        families: families.length,
        confirmed: confirmedRows.length,
        pending: families.length - confirmedRows.length,
        totalCupos,
        totalAsistentes,
        confirmationsUnavailable,
      });
    } catch (err) {
      console.error('[api] /summary', err);
      res.status(503).json({ ok: false, error: 'No se pudo leer la lista de invitados' });
    }
  });

  // 404 para /api/*
  app.use('/api', (_req, res) => {
    res.status(404).json({ ok: false, error: 'Endpoint no encontrado' });
  });

  return app;
}
