import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

test('corrupt local confirmation history is not overwritten', () => {
  const temp = fs.mkdtempSync('/tmp/opencode/invitation-test-');
  const data = path.join(temp, 'data');
  const history = path.join(data, 'confirmation-history.json');
  fs.mkdirSync(data);
  fs.writeFileSync(history, '{invalid json');
  const moduleUrl = pathToFileURL(path.resolve('server/lib/store.js')).href;
  const script = `
    const { saveConfirmationWithLimit } = await import(${JSON.stringify(moduleUrl)});
    try {
      const result = await saveConfirmationWithLimit('test-family', { attending: ['Alice'], total: 1 });
      if (result.ok) process.exitCode = 1;
    } catch (error) {
      if (!(error instanceof SyntaxError)) process.exitCode = 1;
    }
  `;
  try {
    const child = spawnSync(process.execPath, ['--input-type=module', '-e', script], {
      cwd: temp,
      env: { ...process.env, GOOGLE_SERVICE_ACCOUNT_EMAIL: '', GOOGLE_PRIVATE_KEY: '' },
      encoding: 'utf8',
      timeout: 15000,
    });
    assert.equal(child.status, 0, child.stderr);
    assert.equal(fs.readFileSync(history, 'utf8'), '{invalid json');
    assert.equal(fs.existsSync(path.join(data, 'confirmations.json')), false);
  } finally {
    for (const name of ['confirmation-history.json', 'confirmations.json']) {
      const file = path.join(data, name);
      if (fs.existsSync(file)) fs.unlinkSync(file);
    }
    fs.rmdirSync(data);
    fs.rmdirSync(temp);
  }
});

test('local storage can initialize when files are absent', () => {
  const temp = fs.mkdtempSync('/tmp/opencode/invitation-test-');
  const data = path.join(temp, 'data');
  const moduleUrl = pathToFileURL(path.resolve('server/lib/store.js')).href;
  const script = `
    const { saveConfirmationWithLimit } = await import(${JSON.stringify(moduleUrl)});
    const result = await saveConfirmationWithLimit('test-family', { attending: ['Alice'], total: 1 });
    if (!result.ok || result.attemptsUsed !== 1) process.exitCode = 1;
  `;
  try {
    const child = spawnSync(process.execPath, ['--input-type=module', '-e', script], {
      cwd: temp,
      env: { ...process.env, GOOGLE_SERVICE_ACCOUNT_EMAIL: '', GOOGLE_PRIVATE_KEY: '' },
      encoding: 'utf8',
      timeout: 15000,
    });
    assert.equal(child.status, 0, child.stderr);
    assert.equal(JSON.parse(fs.readFileSync(path.join(data, 'confirmations.json'), 'utf8'))['test-family'].total, 1);
  } finally {
    for (const name of ['confirmation-history.json', 'confirmations.json']) {
      const file = path.join(data, name);
      if (fs.existsSync(file)) fs.unlinkSync(file);
    }
    if (fs.existsSync(data)) fs.rmdirSync(data);
    fs.rmdirSync(temp);
  }
});

for (const [filename, method, input, expected] of [
  ['confirmations.json', 'getConfirmations', '[]', 'Formato de confirmaciones invalido'],
  ['notifications.json', 'getNotifications', '{invalid json', 'SyntaxError'],
]) {
  test(`invalid ${filename} fails without modifying its contents`, () => {
    const temp = fs.mkdtempSync('/tmp/opencode/invitation-test-');
    const data = path.join(temp, 'data');
    const file = path.join(data, filename);
    fs.mkdirSync(data);
    fs.writeFileSync(file, input);
    const moduleUrl = pathToFileURL(path.resolve('server/lib/store.js')).href;
    const script = `
      const store = await import(${JSON.stringify(moduleUrl)});
      try { await store[${JSON.stringify(method)}](); process.exitCode = 1; }
      catch (error) { if (error.message !== ${JSON.stringify(expected)} && error.name !== ${JSON.stringify(expected)}) process.exitCode = 1; }
    `;
    try {
      const child = spawnSync(process.execPath, ['--input-type=module', '-e', script], {
        cwd: temp,
        env: { ...process.env, GOOGLE_SERVICE_ACCOUNT_EMAIL: '', GOOGLE_PRIVATE_KEY: '' },
        encoding: 'utf8',
        timeout: 15000,
      });
      assert.equal(child.status, 0, child.stderr);
      assert.equal(fs.readFileSync(file, 'utf8'), input);
    } finally {
      fs.unlinkSync(file);
      fs.rmdirSync(data);
      fs.rmdirSync(temp);
    }
  });
}

test('documents partial local write if summary write fails', () => {
  const temp = fs.mkdtempSync('/tmp/opencode/invitation-test-');
  const data = path.join(temp, 'data');
  const moduleUrl = pathToFileURL(path.resolve('server/lib/store.js')).href;
  const script = `
    import fs from 'node:fs';
    const store = await import(${JSON.stringify(moduleUrl)});
    const write = fs.writeFileSync;
    fs.writeFileSync = function(file, ...args) {
      if (String(file).endsWith('/confirmations.json')) throw new Error('simulated disk error');
      return write.call(this, file, ...args);
    };
    const result = await store.saveConfirmationWithLimit('test-family', { attending: ['Alice'], total: 1 });
    if (result.ok || result.error !== 'simulated disk error') process.exitCode = 1;
  `;
  try {
    const child = spawnSync(process.execPath, ['--input-type=module', '-e', script], {
      cwd: temp,
      env: { ...process.env, GOOGLE_SERVICE_ACCOUNT_EMAIL: '', GOOGLE_PRIVATE_KEY: '' },
      encoding: 'utf8', timeout: 15000,
    });
    assert.equal(child.status, 0, child.stderr);
    const history = JSON.parse(fs.readFileSync(path.join(data, 'confirmation-history.json'), 'utf8'));
    assert.equal(history.length, 1, 'current behavior leaves an orphan history entry');
    assert.equal(fs.existsSync(path.join(data, 'confirmations.json')), false);
  } finally {
    for (const name of ['confirmation-history.json', 'confirmations.json']) {
      const file = path.join(data, name);
      if (fs.existsSync(file)) fs.unlinkSync(file);
    }
    if (fs.existsSync(data)) fs.rmdirSync(data);
    fs.rmdirSync(temp);
  }
});
