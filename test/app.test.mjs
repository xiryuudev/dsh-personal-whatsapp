import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { createPersonalWhatsappApp } from '../plugin-src/host/index.mjs';
import { deriveWhatsappBotId } from '../src/channels/whatsapp/config-store.mjs';

const silentLogger = { info() {}, warn() {}, error() {} };

test('app boots offline, migrates legacy config and serves service methods', async () => {
  const root = mkdtempSync(join(tmpdir(), 'dpwa-app-'));
  const dshHome = join(root, '.dsh');
  const legacyWa = join(dshHome, 'integrations', 'dsh-whatsapp');
  const accountJid = '628000000002@s.whatsapp.net';
  const botId = deriveWhatsappBotId(accountJid);
  try {
    mkdirSync(join(legacyWa, 'auth', '11111111-1111-4111-8111-111111111111'), { recursive: true });
    writeFileSync(join(legacyWa, 'auth', '11111111-1111-4111-8111-111111111111', 'creds.json'), '{}');
    writeFileSync(join(legacyWa, 'config.json'), JSON.stringify({
      version: 2,
      bots: [{
        botId, accountJid, authDirectory: '11111111-1111-4111-8111-111111111111',
        name: 'Legacy Bot', createdAt: '2026-01-01T00:00:00.000Z',
        accessMode: 'self-only', allowedNumbers: [],
      }],
    }));

    const app = createPersonalWhatsappApp({ dshHome, autoStart: false, version: '0.1.0-test' }, { logger: silentLogger });
    await app.start();
    try {
      const accounts = await app.service.accounts();
      assert.equal(accounts.totals.configured, 1);
      assert.equal(accounts.totals.connected, 0);
      assert.equal(accounts.accounts[0].botId, botId);
      assert.equal(accounts.accounts[0].state, 'offline');

      const chatJid = '628111111111@s.whatsapp.net';
      app.store.recordMessage({
        botId, chatJid, chatKind: 'direct', chatName: 'Alice', id: 'IN1', fromMe: false,
        senderId: chatJid, senderName: 'Alice', timestamp: 1000, receivedAt: 1000,
        type: 'text', text: 'halo simpan', isRead: false,
      });
      const chats = await app.service.chats(botId, {});
      assert.equal(chats.chats.length, 1);
      assert.equal(chats.chats[0].unreadCount, 1);
      const messages = await app.service.messages(botId, chatJid, {});
      assert.equal(messages.messages.length, 1);
      // reading via service keeps unread
      assert.equal((await app.service.chats(botId, {})).chats[0].unreadCount, 1);

      const marked = await app.service.markRead(botId, chatJid, {});
      assert.equal(marked.marked, 1);
      assert.equal((await app.service.chats(botId, {})).chats[0].unreadCount, 0);

      const exported = await app.service.exportChat(botId, chatJid, 'txt');
      assert.match(exported.content, /Alice: halo simpan/);
      const found = await app.service.search(botId, { q: 'simpan' });
      assert.equal(found.messages.length, 1);

      await assert.rejects(
        () => app.service.sendText(botId, chatJid, { text: 'offline' }),
        error => error.status === 503 && error.code === 'account-not-connected',
      );
      await assert.rejects(
        () => app.service.chats('whatsapp_ffffffffffffffffffffffff', {}),
        error => error.status === 404,
      );
      const api = app.service.apiIndex();
      assert.ok(api.endpoints.some(entry => entry.includes('/accounts')));
    } finally {
      await app.close();
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
