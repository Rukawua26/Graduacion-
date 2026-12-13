import test from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync } from 'node:crypto';

for (const scenario of ['different-families', 'one-attempt-remaining']) {
test(`characterizes the existing race: ${scenario}`, { timeout: 10000 }, async () => {
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const envKeys = ['GOOGLE_SERVICE_ACCOUNT_EMAIL', 'GOOGLE_PRIVATE_KEY', 'GOOGLE_SPREADSHEET_ID', 'GOOGLE_CONFIRMATIONS_RANGE'];
  const previousEnv = Object.fromEntries(envKeys.map((key) => [key, process.env[key]]));
  process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL = 'test@example.invalid';
  process.env.GOOGLE_PRIVATE_KEY = privateKey.export({ type: 'pkcs8', format: 'pem' });
  process.env.GOOGLE_SPREADSHEET_ID = 'test-spreadsheet';
  process.env.GOOGLE_CONFIRMATIONS_RANGE = 'Confirmaciones!A:F';
  const originalFetch = globalThis.fetch;
  const rows = [['Familia', 'Asistentes', 'Ausentes', 'Total', 'Nota', 'Fecha']];
  if (scenario === 'one-attempt-remaining') {
    rows.push(['family-a', 'Alice', '', 1, 'original', '2026-01-01T00:00:00.000Z']);
  }
  const writes = [];
  let pending = [];
  globalThis.fetch = async (url, options = {}) => {
    const target = String(url);
    if (target.includes('oauth2.googleapis.com')) return Response.json({ access_token: 'test', expires_in: 3600 });
    assert.equal(new URL(target).hostname, 'sheets.googleapis.com');
    assert.ok(decodeURIComponent(new URL(target).pathname).includes('Confirmaciones!'));
    if (options.method === 'PUT') {
      const range = decodeURIComponent(new URL(target).pathname.split('/values/')[1]);
      const rowNumber = Number(range.match(/![A-Z]+(\d+)/)?.[1]);
      assert.ok(rowNumber > 0);
      const row = JSON.parse(options.body).values[0];
      writes.push({ rowNumber, family: row[0] });
      rows[rowNumber - 1] = row;
      return Response.json({});
    }
    assert.ok(!options.method || options.method === 'GET');
    const snapshot = structuredClone(rows);
    return new Promise((resolve) => {
      pending.push(() => resolve(Response.json({ values: snapshot })));
      if (pending.length === 2) {
        const release = pending;
        pending = [];
        release.forEach((finish) => finish());
      }
    });
  };
  try {
    const a = await import(`./store.js?${scenario}-instance-a`);
    const b = await import(`./store.js?${scenario}-instance-b`);
    const [first, second] = await Promise.all([
      a.saveConfirmationWithLimit('family-a', { attending: ['Alice'], total: 1, note: 'first' }),
      b.saveConfirmationWithLimit(scenario === 'different-families' ? 'family-b' : 'family-a', { attending: ['Bob'], total: 1, note: 'second' }),
    ]);
    assert.equal(first.ok, true);
    assert.equal(second.ok, true);
    const targetRow = scenario === 'different-families' ? 2 : 3;
    assert.deepEqual(writes.map((item) => item.rowNumber), [targetRow, targetRow]);
    assert.deepEqual(writes.map((item) => item.family).sort(), scenario === 'different-families' ? ['family-a', 'family-b'] : ['family-a', 'family-a']);
    assert.equal(rows.length, targetRow, 'current race overwrites one of two responses');
    if (scenario === 'one-attempt-remaining') assert.deepEqual([first.attemptsUsed, second.attemptsUsed], [2, 2]);
  } finally {
    globalThis.fetch = originalFetch;
    for (const key of envKeys) {
      if (previousEnv[key] === undefined) delete process.env[key];
      else process.env[key] = previousEnv[key];
    }
  }
});
}
