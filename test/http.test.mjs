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
    react: async (botId, jid, id, payload) => {
      calls.push(['react', botId, jid, id, payload]);
      return { message: { id, reactions: [] } };
    },
    chatInfo: async (botId, jid) => {
      calls.push(['chatInfo', botId, jid]);
      return { jid, kind: 'direct', name: 'Alice', about: 'hi', pinned: false, archived: false };
    },
    setPinned: async (botId, jid, payload) => {
      calls.push(['setPinned', botId, jid, payload]);
      return { chat: { jid, pinned: payload.pinned } };
    },
    setArchived: async (botId, jid, payload) => {
      calls.push(['setArchived', botId, jid, payload]);
      return { chat: { jid, archived: payload.archived } };
    },
    statuses: async (botId) => {
      calls.push(['statuses', botId]);
      return { groups: [] };
    },
    sendStatus: async (botId, payload) => {
      calls.push(['sendStatus', botId, payload]);
      return { id: 'ST1', type: 'text', text: payload.text };
    },
    deleteStatus: async (botId, id) => {
      calls.push(['deleteStatus', botId, id]);
      return { deleted: true };
    },
    viewStatus: async (botId, id) => {
      calls.push(['viewStatus', botId, id]);
      return { id, viewed: true };
    },
    statusMediaFile: async (botId, id) => {
      calls.push(['statusMediaFile', botId, id]);
      return { path: mediaFile, mimetype: 'image/png', name: 'x.png', size: 4, inline: true };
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
  assert.deepEqual(calls.at(-1), ['messages', 'b1', '6281@s.whatsapp.net', { limit: '10', before: '500', q: '' }]);

  response = await fetch(`${base}/accounts/b1/chats/6281%40s.whatsapp.net/messages?q=halo`, { headers });
  assert.equal(response.status, 200);
  assert.deepEqual(calls.at(-1), ['messages', 'b1', '6281@s.whatsapp.net', { limit: null, before: null, q: 'halo' }]);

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

  response = await fetch(`${base}/accounts/b1/chats/6281%40s.whatsapp.net/messages/M1/react`, {
    method: 'POST',
    headers: { ...headers, 'content-type': 'application/json' },
    body: JSON.stringify({ emoji: '👍' }),
  });
  assert.equal(response.status, 200);
  assert.deepEqual(calls.at(-1), ['react', 'b1', '6281@s.whatsapp.net', 'M1', { emoji: '👍' }]);

  response = await fetch(`${base}/accounts/b1/chats/6281%40s.whatsapp.net/info`, { headers });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).about, 'hi');
  assert.deepEqual(calls.at(-1), ['chatInfo', 'b1', '6281@s.whatsapp.net']);

  response = await fetch(`${base}/accounts/b1/chats/6281%40s.whatsapp.net/pin`, {
    method: 'POST',
    headers: { ...headers, 'content-type': 'application/json' },
    body: JSON.stringify({ pinned: true }),
  });
  assert.equal(response.status, 200);
  assert.deepEqual(calls.at(-1), ['setPinned', 'b1', '6281@s.whatsapp.net', { pinned: true }]);

  response = await fetch(`${base}/accounts/b1/chats/6281%40s.whatsapp.net/archive`, {
    method: 'POST',
    headers: { ...headers, 'content-type': 'application/json' },
    body: JSON.stringify({ archived: true }),
  });
  assert.equal(response.status, 200);
  assert.deepEqual(calls.at(-1), ['setArchived', 'b1', '6281@s.whatsapp.net', { archived: true }]);

  response = await fetch(`${base}/accounts/b1/statuses`, { headers });
  assert.equal(response.status, 200);
  assert.deepEqual(calls.at(-1), ['statuses', 'b1']);

  response = await fetch(`${base}/accounts/b1/statuses`, {
    method: 'POST',
    headers: { ...headers, 'content-type': 'application/json' },
    body: JSON.stringify({ text: 'Status baru' }),
  });
  assert.equal(response.status, 200);
  assert.deepEqual(calls.at(-1), ['sendStatus', 'b1', { text: 'Status baru' }]);

  response = await fetch(`${base}/accounts/b1/statuses/ST1/view`, {
    method: 'POST',
    headers: { ...headers, 'content-type': 'application/json' },
    body: '{}',
  });
  assert.equal(response.status, 200);
  assert.deepEqual(calls.at(-1), ['viewStatus', 'b1', 'ST1']);

  response = await fetch(`${base}/accounts/b1/statuses/ST1`, { method: 'DELETE', headers });
  assert.equal(response.status, 200);
  assert.deepEqual(calls.at(-1), ['deleteStatus', 'b1', 'ST1']);

  response = await fetch(`${base}/accounts/b1/statuses/ST1/media`, { headers });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-type'), 'image/png');
  assert.match(response.headers.get('content-disposition'), /^inline;/);
  assert.equal(response.headers.get('cache-control'), 'private, no-store');
  assert.equal(await response.text(), 'PNGD');
  assert.deepEqual(calls.at(-1), ['statusMediaFile', 'b1', 'ST1']);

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
