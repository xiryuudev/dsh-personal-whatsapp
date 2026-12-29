import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { Store } from '../plugin-src/host/store.mjs';

function withStore(run) {
  const dir = mkdtempSync(join(tmpdir(), 'dpwa-store-'));
  const store = new Store(join(dir, 'store.sqlite'));
  try {
    return run(store);
  } finally {
    store.close();
    rmSync(dir, { recursive: true, force: true });
  }
}

test('store keeps incoming unread until explicit mark-read', () => withStore((store) => {
  const bot = 'whatsapp_aaaaaaaaaaaaaaaaaaaaaaaa';
  const chat = '628111@s.whatsapp.net';
  store.recordMessage({
    botId: bot, chatJid: chat, id: 'm1', fromMe: false, senderId: chat, senderName: 'Bob',
    timestamp: 1000, receivedAt: 1000, type: 'text', text: 'hello', isRead: false,
  });
  assert.equal(store.listChats(bot)[0].unreadCount, 1);
  const listed = store.listMessages(bot, chat);
  assert.equal(listed.messages.length, 1);
  assert.equal(listed.messages[0].isRead, false);
  // Reading the message list must not change read state.
  assert.equal(store.listChats(bot)[0].unreadCount, 1);

  store.recordMessage({
    botId: bot, chatJid: chat, id: 'm2', fromMe: true, senderId: bot,
    timestamp: 2000, receivedAt: 2000, type: 'text', text: 'reply', isRead: true,
  });
  assert.equal(store.listChats(bot)[0].unreadCount, 1);
  assert.equal(store.listChats(bot)[0].lastMessagePreview, 'reply');

  store.markChatRead(bot, chat);
  assert.equal(store.listChats(bot)[0].unreadCount, 0);
  assert.equal(store.getMessage(bot, chat, 'm1').isRead, true);

  // Empty ids array means mark none, not mark all.
  store.recordMessage({
    botId: bot, chatJid: chat, id: 'm3', fromMe: false, senderId: chat,
    timestamp: 3000, receivedAt: 3000, type: 'text', text: 'new', isRead: false,
  });
  store.markChatRead(bot, chat, []);
  assert.equal(store.listChats(bot)[0].unreadCount, 1);
  store.markChatRead(bot, chat, ['m3']);
  assert.equal(store.listChats(bot)[0].unreadCount, 0);
}));

test('history unread count is authoritative even when fewer messages exist', () => withStore((store) => {
  const bot = 'whatsapp_cccccccccccccccccccccccc';
  const chat = '120363000000000001@g.us';
  store.recordMessage({ botId: bot, chatJid: chat, chatKind: 'group', id: 'H1', fromMe: false, senderId: '1@lid', timestamp: 1000, receivedAt: 1000, type: 'text', text: 'a', isRead: true, imported: true });
  store.recordMessage({ botId: bot, chatJid: chat, chatKind: 'group', id: 'H2', fromMe: false, senderId: '1@lid', timestamp: 2000, receivedAt: 2000, type: 'text', text: 'b', isRead: true, imported: true });
  store.applyHistoryUnread(bot, chat, 25);
  assert.equal(store.listChats(bot)[0].unreadCount, 25);
  assert.equal(store.listMessages(bot, chat).messages.filter(m => !m.isRead).length, 2);
  // live incoming adds to the count without losing the unsynced offset
  store.recordMessage({ botId: bot, chatJid: chat, chatKind: 'group', id: 'L1', fromMe: false, senderId: '1@lid', timestamp: 3000, receivedAt: 3000, type: 'text', text: 'c', isRead: false });
  assert.equal(store.listChats(bot)[0].unreadCount, 26);
  store.markMessagesReadByIds(bot, chat, ['L1']);
  assert.equal(store.listChats(bot)[0].unreadCount, 25);
  store.markChatRead(bot, chat);
  assert.equal(store.listChats(bot)[0].unreadCount, 0);
  // mark-as-unread from another device
  store.applyChatMeta(bot, chat, { unreadCount: -1 });
  assert.equal(store.listChats(bot)[0].unreadCount, 1);
  // mark-as-read from another device
  store.applyChatMeta(bot, chat, { unreadCount: 0 });
  assert.equal(store.listChats(bot)[0].unreadCount, 0);
}));

test('mentions are enriched with contact names and mapped aliases', () => withStore((store) => {
  const bot = 'whatsapp_dddddddddddddddddddddddd';
  const chat = '120363000000000002@g.us';
  store.upsertLidMapping(bot, '41936127787251@lid', '628111222333@s.whatsapp.net');
  store.upsertContact(bot, '628111222333@s.whatsapp.net', { name: 'Budi' });
  store.recordMessage({
    botId: bot, chatJid: chat, chatKind: 'group', id: 'M1', fromMe: false, senderId: '999@lid',
    timestamp: 1000, receivedAt: 1000, type: 'text', text: 'hai @41936127787251',
    mentions: ['41936127787251@lid'], isRead: true,
  });
  const message = store.listMessages(bot, chat).messages[0];
  assert.equal(message.mentions.length, 1);
  assert.equal(message.mentions[0].name, 'Budi');
  assert.ok(message.mentions[0].users.includes('41936127787251'));
  assert.ok(message.mentions[0].users.includes('628111222333'));
}));

test('store correct newest slice order and older cursor', () => withStore((store) => {
  const bot = 'whatsapp_bbbbbbbbbbbbbbbbbbbbbbbb';
  const chat = '120363000000000000@g.us';
  for (let i = 1; i <= 5; i += 1) {
    store.recordMessage({
      botId: bot, chatJid: chat, chatKind: 'group', chatName: 'Grup Test', id: `msg${i}`,
      fromMe: i % 2 === 0, senderId: i % 2 === 0 ? bot : '628222@s.whatsapp.net',
      senderName: i % 2 === 0 ? '' : 'Alice', timestamp: i * 1000, receivedAt: i * 1000,
      type: i === 3 ? 'image' : 'text', text: i === 3 ? 'caption' : `pesan ${i}`,
      mediaMimetype: i === 3 ? 'image/jpeg' : null, isRead: i % 2 === 0,
    });
  }
  const page = store.listMessages(bot, chat, { limit: 2 });
  assert.deepEqual(page.messages.map(m => m.id), ['msg4', 'msg5']);
  assert.equal(page.hasMore, true);
  const older = store.listMessages(bot, chat, { limit: 2, before: page.messages[0].timestamp });
  assert.deepEqual(older.messages.map(m => m.id), ['msg2', 'msg3']);
  assert.equal(older.hasMore, true);

  const media = store.listMedia(bot, {});
  assert.equal(media.messages.length, 1);
  assert.equal(media.messages[0].id, 'msg3');

  assert.equal(store.searchMessages(bot, 'pesan 4').length, 1);
  assert.equal(store.searchMessages(bot, 'caption')[0].id, 'msg3');

  store.deleteMessageForMe(bot, chat, 'msg5');
  const afterDelete = store.listMessages(bot, chat, { limit: 10 });
  assert.deepEqual(afterDelete.messages.map(m => m.id), ['msg1', 'msg2', 'msg3', 'msg4']);
  assert.equal(store.listChats(bot)[0].lastMessagePreview, 'pesan 4');
  assert.equal(store.exportMessages(bot, chat).length, 4);

  store.listContacts(bot, {});
  store.upsertContact(bot, '628222@s.whatsapp.net', { notifyName: 'Alice' });
  store.upsertGroup(bot, chat, { subject: 'Grup Test', participants: 3 });
  const contacts = store.listContacts(bot, {});
  assert.equal(contacts.some(entry => entry.jid === chat && entry.kind === 'group'), true);
  assert.equal(contacts.some(entry => entry.jid === '628222@s.whatsapp.net'), true);
}));
