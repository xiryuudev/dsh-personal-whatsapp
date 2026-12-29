import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { SettingsStore } from '../plugin-src/host/auth.mjs';

test('SettingsStore creates, validates and rotates a local token', () => {
  const dir = mkdtempSync(join(tmpdir(), 'dpwa-auth-'));
  try {
    const settings = new SettingsStore(dir);
    const value = settings.get();
    assert.ok(value.apiToken.length >= 32);
    assert.equal(value.autoStart, true);
    assert.equal(statSync(join(dir, 'settings.json')).mode & 0o777, 0o600);
    assert.equal(settings.validateToken(value.apiToken), true);
    assert.equal(settings.validateToken('salah'), false);
    assert.equal(settings.validateToken(''), false);

    const rotated = settings.rotateToken();
    assert.notEqual(rotated, value.apiToken);
    assert.equal(settings.validateToken(value.apiToken), false);
    assert.equal(settings.validateToken(rotated), true);

    settings.update({ autoStart: false });
    const reloaded = new SettingsStore(dir);
    assert.equal(reloaded.get().autoStart, false);
    assert.equal(reloaded.get().apiToken, rotated);
    assert.equal(JSON.parse(readFileSync(join(dir, 'settings.json'), 'utf8')).apiToken, rotated);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
