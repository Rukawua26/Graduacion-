import test from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync } from 'node:crypto';

test('RAW confirmation and notification values survive a simulated Sheets round trip', async () => {
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL = 'test@example.invalid';
  process.env.GOOGLE_PRIVATE_KEY = privateKey.export({ type: 'pkcs8', format: 'pem' });
  process.env.GOOGLE_SPREADSHEET_ID = 'test-spreadsheet';
  process.env.GOOGLE_CONFIRMATIONS_RANGE = 'Confirmaciones!A:F';
  process.env.GOOGLE_NOTIFICATIONS_RANGE = 'Notificaciones!A:D';
  const originalFetch = globalThis.fetch;
  const writes = [];
  const sheets = {
    Confirmaciones: [['Familia', 'Asistentes', 'Ausentes', 'Total', 'Nota', 'Fecha']],
    Notificaciones: [['Familia', 'fingerprint', 'Fecha', 'Estado']],
  };
  globalThis.fetch = async (url, options = {}) => {
    const target = String(url);
    if (target.includes('oauth2.googleapis.com')) return Response.json({ access_token: 'test', expires_in: 3600 });
    const range = decodeURIComponent(new URL(target).pathname.split('/values/')[1] || '');
    const sheet = range.split('!')[0];
    assert.ok(sheets[sheet], `Unexpected mocked range: ${range}`);
    if (options.method === 'PUT') {
      const write = { url: target, body: JSON.parse(options.body) };
      writes.push(write);
      const rowNumber = Number(range.match(/![A-Z]+(\d+)/)?.[1]);
      assert.ok(rowNumber > 0, `Unexpected write range: ${range}`);
      for (const [offset, row] of write.body.values.entries()) {
        sheets[sheet][rowNumber - 1 + offset] = row;
      }
      return Response.json({});
    }
    return Response.json({ values: sheets[sheet] });
  };
  try {
    const { saveConfirmation, saveConfirmationWithLimit, getConfirmations, claimNotification, getNotifications } = await import('./store.js');
    const result = await saveConfirmation('test-family', { attending: ['Alice'], total: 1, note: '=1+1' });
    assert.equal(result.ok, true);
    assert.equal(new URL(writes[0].url).searchParams.get('valueInputOption'), 'RAW');
    assert.equal(writes[0].body.values[0][4], '=1+1');
    assert.equal(writes[0].body.values[0][3], 1);
    const confirmations = await getConfirmations();
    assert.deepEqual(confirmations['test-family'], result.record);
    assert.equal(confirmations.Familia, undefined);
    assert.ok(Number.isFinite(Date.parse(confirmations['test-family'].confirmedAt)));
    const claimed = await claimNotification('test-family', 'test-fingerprint');
    assert.equal(claimed.ok, true);
    assert.equal(new URL(writes[1].url).searchParams.get('valueInputOption'), 'RAW');
    const notifications = await getNotifications();
    assert.deepEqual(notifications['test-fingerprint'], claimed.record);
    assert.equal((await claimNotification('test-family', 'test-fingerprint')).alreadySent, true);
    assert.equal(writes.length, 2);
    const answer = { attending: ['Bob'], notAttending: [], total: 1, note: '' };
    const first = await saveConfirmationWithLimit('repeat-family', answer);
    const repeat = await saveConfirmationWithLimit('repeat-family', answer);
    assert.equal(first.attemptsUsed, 1);
    assert.equal(repeat.attemptsUsed, 1);
    assert.equal(repeat.record.confirmedAt, first.record.confirmedAt);
    const changed = { attending: [], notAttending: ['Bob'], total: 0, note: '' };
    assert.equal((await saveConfirmationWithLimit('repeat-family', changed)).attemptsUsed, 2);
    const lockedRetry = await saveConfirmationWithLimit('repeat-family', changed);
    assert.equal(lockedRetry.ok, true);
    assert.equal(lockedRetry.attemptsUsed, 2);
    assert.equal((await saveConfirmationWithLimit('repeat-family', answer)).limitReached, true);
    const reservedFirst = await saveConfirmationWithLimit('familia', answer);
    const reservedRepeat = await saveConfirmationWithLimit('familia', answer);
    assert.equal(reservedFirst.attemptsUsed, 1);
    assert.equal(reservedRepeat.attemptsUsed, 1);
    const exactHeader = await saveConfirmationWithLimit('Familia', answer);
    assert.equal(exactHeader.attemptsUsed, 1);
    assert.equal((await saveConfirmationWithLimit('Familia', answer)).attemptsUsed, 1);
    sheets.Confirmaciones[0] = ['Grupo Familiar / Bloque', 'Asistentes'];
    assert.equal((await getConfirmations())['Grupo Familiar / Bloque'], undefined);
    const documentedHeader = await saveConfirmationWithLimit('Grupo Familiar / Bloque', answer);
    assert.equal(documentedHeader.attemptsUsed, 1);
    assert.equal((await saveConfirmationWithLimit('Grupo Familiar / Bloque', answer)).attemptsUsed, 1);
    const simultaneous = await Promise.all([
      saveConfirmationWithLimit('concurrent-family', answer),
      saveConfirmationWithLimit('concurrent-family', changed),
    ]);
    assert.deepEqual(simultaneous.map((item) => item.attemptsUsed).sort(), [1, 2]);
    assert.equal((await saveConfirmationWithLimit('concurrent-family', answer)).limitReached, true);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
