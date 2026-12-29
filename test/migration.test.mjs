import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

import { Store } from '../plugin-src/host/store.mjs';
import { migrateLegacyData } from '../plugin-src/host/migration.mjs';
import { deriveWhatsappBotId } from '../src/channels/whatsapp/config-store.mjs';

const silentLogger = { info() {}, warn() {}, error() {} };

test('migrates config, auth, group history and attachments idempotently', () => {
  const root = mkdtempSync(join(tmpdir(), 'dpwa-migration-'));
  try {
    const dataDir = join(root, 'new');
    const legacyWaDir = join(root, 'dsh-whatsapp');
    const legacyImDir = join(root, 'dsh-im');
    const accountJid = '628000000001@s.whatsapp.net';
    const botId = deriveWhatsappBotId(accountJid);
    const authDirectory = '11111111-1111-4111-8111-111111111111';

    mkdirSync(join(legacyWaDir, 'auth', authDirectory), { recursive: true });
    writeFileSync(join(legacyWaDir, 'auth', authDirectory, 'creds.json'), '{"me":{"id":"x"}}');
    writeFileSync(join(legacyWaDir, 'config.json'), JSON.stringify({
      version: 2,
      bots: [{
        botId, accountJid, authDirectory, name: 'Bot Lama',
        createdAt: '2026-01-01T00:00:00.000Z', connectedAt: '2026-01-01T00:00:00.000Z',
        accessMode: 'self-only', allowedNumbers: [],
      }],
    }));

    const groupJid = '120363000000000000@g.us';
    const mediaDir = join(legacyImDir, 'group-files', 'g1', 'm2');
    mkdirSync(mediaDir, { recursive: true });
    writeFileSync(join(mediaDir, 'a1.jpg'), Buffer.from([0xff, 0xd8, 0xff, 0xd9]));
    const db = new DatabaseSync(join(legacyImDir, 'group-history.sqlite'));
    db.exec(`
      CREATE TABLE groups (id TEXT PRIMARY KEY, channel TEXT, platform_scope TEXT, platform_group_id TEXT, name TEXT);
      CREATE TABLE messages (id TEXT PRIMARY KEY, group_id TEXT, platform_message_id TEXT, sender_id TEXT, sender_name TEXT,
        sent_at INTEGER, received_at INTEGER, type TEXT, text TEXT, thread_id TEXT, reply_to_message_id TEXT);
      CREATE TABLE attachments (id TEXT PRIMARY KEY, message_id TEXT, source_attachment_key TEXT, name TEXT,
        mime_type TEXT, size_bytes INTEGER, relative_path TEXT, status TEXT, last_error TEXT);
    `);
    db.prepare('INSERT INTO groups VALUES (?, ?, ?, ?, ?)').run('g1', 'whatsapp', '', groupJid, 'Grup Lama');
    db.prepare('INSERT INTO messages VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(
      'm1', 'g1', 'PROV1', '628111@lid', 'Alice', 1700000000000, 1700000000100, 'text', 'halo', null, null,
    );
    db.prepare('INSERT INTO messages VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(
      'm2', 'g1', 'PROV2', '628111@lid', 'Alice', 1700000001000, 1700000001100, 'image', '', null, 'PROV1',
    );
    db.prepare('INSERT INTO attachments VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').run(
      'a1', 'm2', 'image', 'image-1', 'image/jpeg', 4, 'group-files/g1/m2/a1.jpg', 'ready', '',
    );
    db.close();

    const store = new Store(join(dataDir, 'store.sqlite'));
    try {
      const summary = migrateLegacyData({ dataDir, legacyWaDir, legacyImDir, store, logger: silentLogger });
      assert.equal(summary.configCopied, true);
      assert.equal(summary.authCopied, 1);
      assert.equal(summary.historyImported, true);
      assert.equal(summary.messagesImported, 2);
      assert.equal(summary.attachmentsCopied, 1);
      assert.equal(readFileSync(join(dataDir, 'auth', authDirectory, 'creds.json'), 'utf8'), '{"me":{"id":"x"}}');
      assert.equal(existsSync(join(dataDir, 'config.json')), true);

      const chats = store.listChats(botId);
      assert.equal(chats.length, 1);
      assert.equal(chats[0].jid, groupJid);
      assert.equal(chats[0].name, 'Grup Lama');
      assert.equal(chats[0].kind, 'group');
      assert.equal(chats[0].unreadCount, 0);

      const messages = store.listMessages(botId, groupJid, { limit: 10 }).messages;
      assert.deepEqual(messages.map(m => m.id), ['PROV1', 'PROV2']);
      assert.equal(messages[0].imported, true);
      assert.equal(messages[0].isRead, true);
      assert.equal(messages[0].text, 'halo');
      const image = messages[1];
      assert.equal(image.type, 'image');
      assert.equal(image.media.downloaded, true);
      assert.equal(image.media.mimetype, 'image/jpeg');
      assert.equal(image.replyTo.id, 'PROV1');
      assert.equal(existsSync(join(dataDir, image.media.name ? `media/${botId}/imported/a1.jpg` : '')), true);

      const second = migrateLegacyData({ dataDir, legacyWaDir, legacyImDir, store, logger: silentLogger });
      assert.equal(second.configCopied, false);
      assert.equal(second.historyImported, false);
      assert.equal(store.listMessages(botId, groupJid, { limit: 10 }).messages.length, 2);
    } finally {
      store.close();
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
