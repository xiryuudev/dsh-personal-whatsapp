import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { SettingsStore } from '../plugin-src/host/auth.mjs';
import { createTokenHandler, createV1Handler, V1_PREFIX } from '../plugin-src/host/http.mjs';

const silentLogger = { info() {}, warn() {}, error() {} };

async function listen(handler) {
  const server = createServer((req, res) => { void handler(req, res); });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  return {
    url: `http://127.0.0.1:${port}`,
    close: () => new Promise(resolve => server.close(resolve)),
  };
}

test('v1 HTTP handler enforces Bearer token and routes endpoints', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'dpwa-http-'));
  const settings = new SettingsStore(dir);
  const token = settings.get().apiToken;
  const mediaFile = join(dir, 'x.png');
  writeFileSync(mediaFile, 'PNGD');
  const calls = [];
  const service = {
    version: '0.1.0',
    apiIndex: () => ({ name: 'Personal WhatsApp' }),
    settingsInfo: () => ({ version: '0.1.0', dataDir: dir, autoStart: true }),
    accounts: async () => ({ accounts: [], totals: { configured: 0, connected: 0 }, provisioning: null }),
    messages: async (botId, jid, query) => {
      calls.push(['messages', botId, jid, query]);
      return { messages: [], hasMore: false, chat: null };
    },
    sendText: async (botId, jid, payload) => {
      calls.push(['sendText', botId, jid, payload]);
      return { messages: [], ids: [] };
    },
    mediaFile: async (botId, jid, id) => {
      calls.push(['mediaFile', botId, jid, id]);
      return { path: mediaFile, mimetype: 'image/png', name: 'x.png', size: 4, inline: true };
    },
    refreshContacts: async (botId) => {
      calls.push(['refreshContacts', botId]);
      return { ok: true, updated: 1 };
    },
    avatarFile: async (botId, jid) => {
      calls.push(['avatarFile', botId, jid]);
      return { path: mediaFile, mimetype: 'image/png', size: 4 };
    },
    exportChat: async (botId, jid, format) => {
      calls.push(['exportChat', botId, jid, format]);
      return { format, filename: 'chat.txt', mimetype: 'text/plain; charset=utf-8', content: 'hello-export' };
    },
  };
  const handler = createV1Handler({ service, settings, logger: silentLogger });
  const server = await listen(handler);
  t.after(async () => { await server.close(); rmSync(dir, { recursive: true, force: true }); });
  const base = `${server.url}${V1_PREFIX}`;
  const headers = { Authorization: `Bearer ${token}` };

  let response = await fetch(`${base}/health`);
  assert.equal(response.status, 401);

  response = await fetch(`${base}/health`, { headers: { Authorization: 'Bearer salah' } });
  assert.equal(response.status, 401);

  response = await fetch(`${base}/health`, { headers });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).ok, true);

  response = await fetch(`${base}/accounts`, { headers });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).totals.configured, 0);

  response = await fetch(`${base}/accounts/b1/chats/6281%40s.whatsapp.net/messages?limit=10&before=500`, { headers });
  assert.equal(response.status, 200);
  assert.deepEqual(calls.at(-1), ['messages', 'b1', '6281@s.whatsapp.net', { limit: '10', before: '500' }]);

  response = await fetch(`${base}/accounts/b1/chats/6281%40s.whatsapp.net/messages`, {
    method: 'POST',
    headers: { ...headers, 'content-type': 'application/json' },
    body: JSON.stringify({ text: 'halo', replyTo: 'M1' }),
  });
  assert.equal(response.status, 200);
  assert.deepEqual(calls.at(-1), ['sendText', 'b1', '6281@s.whatsapp.net', { text: 'halo', replyTo: 'M1' }]);

  response = await fetch(`${base}/accounts/b1/chats/6281%40s.whatsapp.net/messages`, {
    method: 'POST',
    headers: { ...headers, 'content-type': 'application/json' },
    body: '{rusak',
  });
  assert.equal(response.status, 400);

  response = await fetch(`${base}/accounts/b1/messages/6281%40s.whatsapp.net/IMG1/media`, { headers });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-type'), 'image/png');
  assert.match(response.headers.get('content-disposition'), /^inline;/);
  assert.equal(await response.text(), 'PNGD');
  assert.deepEqual(calls.at(-1), ['mediaFile', 'b1', '6281@s.whatsapp.net', 'IMG1']);

  response = await fetch(`${base}/accounts/b1/contacts/refresh`, { method: 'POST', headers: { ...headers, 'content-type': 'application/json' }, body: '{}' });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).ok, true);
  assert.deepEqual(calls.at(-1), ['refreshContacts', 'b1']);

  response = await fetch(`${base}/accounts/b1/avatars/6281%40s.whatsapp.net`, { headers });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-type'), 'image/png');
  assert.equal(response.headers.get('cache-control'), 'private, max-age=300');
  assert.equal(await response.text(), 'PNGD');
  assert.deepEqual(calls.at(-1), ['avatarFile', 'b1', '6281@s.whatsapp.net']);

  response = await fetch(`${base}/accounts/b1/chats/6281%40s.whatsapp.net/export?format=txt`, { headers });
  assert.equal(response.status, 200);
  assert.equal(await response.text(), 'hello-export');
  assert.match(response.headers.get('content-disposition'), /^attachment;/);

  response = await fetch(`${base}/tidak-ada`, { headers });
  assert.equal(response.status, 404);
});

test('token handler returns and rotates the local API token', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'dpwa-token-'));
  const settings = new SettingsStore(dir);
  const handler = createTokenHandler({ settings });
  const server = await listen(handler);
  t.after(async () => { await server.close(); rmSync(dir, { recursive: true, force: true }); });
  const first = await (await fetch(server.url)).json();
  assert.equal(first.apiToken, settings.get().apiToken);
  assert.equal(first.apiBase, V1_PREFIX);
  const rotated = await (await fetch(server.url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })).json();
  assert.notEqual(rotated.apiToken, first.apiToken);
  assert.equal(settings.validateToken(rotated.apiToken), true);
  assert.equal(settings.validateToken(first.apiToken), false);
});
