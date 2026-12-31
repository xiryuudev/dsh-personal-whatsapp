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

test('message reactions set, replace, remove and enrich with name and fromMe', () => withStore((store) => {
  const bot = 'whatsapp_eeeeeeeeeeeeeeeeeeeeeeee';
  const own = '628000000001@s.whatsapp.net';
  const chat = '628111@s.whatsapp.net';
  store.upsertAccount({ botId: bot, name: 'Bot', accountJid: own, authDirectory: 'a' });
  store.upsertContact(bot, chat, { notifyName: 'Alice' });
  store.recordMessage({
    botId: bot, chatJid: chat, id: 'M1', fromMe: false, senderId: chat, senderName: 'Alice',
    timestamp: 1000, receivedAt: 1000, type: 'text', text: 'halo', isRead: true,
  });
  store.setReaction(bot, chat, 'M1', chat, '👍', 100);
  store.setReaction(bot, chat, 'M1', own, '❤️', 200);
  let message = store.getMessage(bot, chat, 'M1');
  assert.deepEqual(message.reactions, [
    { senderId: chat, name: 'Alice', emoji: '👍', fromMe: false },
    { senderId: own, name: '', emoji: '❤️', fromMe: true },
  ]);
  store.setReaction(bot, chat, 'M1', chat, '😂', 300);
  message = store.listMessages(bot, chat).messages[0];
  assert.deepEqual(message.reactions.map(r => [r.senderId, r.emoji]), [[own, '❤️'], [chat, '😂']]);
  assert.equal(store.listReactions(bot, chat, 'M1').length, 2);
  store.setReaction(bot, chat, 'M1', chat, '', 400);
  message = store.getMessage(bot, chat, 'M1');
  assert.deepEqual(message.reactions.map(r => r.senderId), [own]);
  assert.deepEqual(store.listReactions(bot, chat, 'M1').map(r => r.senderId), [own]);
}));

test('statuses record, window filter, view and recipients', () => withStore((store) => {
  const bot = 'whatsapp_ffffffffffffffffffffffff';
  const own = '628000000001@s.whatsapp.net';
  const sender = '628222@s.whatsapp.net';
  store.upsertAccount({ botId: bot, name: 'Bot', accountJid: own, authDirectory: 'a' });
  store.upsertContact(bot, sender, { notifyName: 'Budi' });
  const now = Date.now();
  const base = {
    botId: bot, id: 'S1', senderId: sender, senderName: '', fromMe: false,
    timestamp: now - 25 * 3600 * 1000, receivedAt: now, type: 'text', text: 'lama',
    raw: null, viewed: 0,
  };
  assert.equal(store.recordStatus(base), true);
  assert.equal(store.recordStatus({ ...base, text: 'duplikat' }), false);
  assert.equal(store.getStatusRow(bot, 'S1').text, 'lama');
  assert.equal(store.recordStatus({
    ...base, id: 'S2', timestamp: now - 1000, text: '', type: 'image',
    mediaMimetype: 'image/jpeg', mediaSize: 10, mediaError: null,
  }), true);
  assert.equal(store.recordStatus({
    ...base, id: 'S3', senderId: own, senderName: '', fromMe: true,
    timestamp: now - 500, type: 'text', text: 'punya saya',
  }), true);
  const fresh = store.listStatuses(bot);
  assert.deepEqual(fresh.map(s => s.id), ['S2', 'S3']);
  assert.equal(fresh[0].senderName, 'Budi');
  assert.equal(fresh[0].media.mimetype, 'image/jpeg');
  assert.equal(fresh[0].viewed, false);
  assert.equal(store.listStatuses(bot, { sinceMs: 0 }).length, 3);
  const viewed = store.markStatusViewed(bot, 'S2');
  assert.equal(viewed.viewed, true);
  assert.equal(store.getStatusRow(bot, 'S2').viewed, 1);
  store.updateStatusMedia(bot, 'S2', { path: 'media/bot/status/S2.jpg', mimetype: 'image/png', size: 42, downloaded: true });
  const updated = store.getStatus(bot, 'S2');
  assert.equal(updated.media.downloaded, true);
  assert.equal(updated.media.size, 42);
  assert.equal(updated.media.mimetype, 'image/png');
  store.ensureChat(bot, '628333@s.whatsapp.net', 'direct');
  store.ensureChat(bot, '1203@g.us', 'group');
  store.upsertContact(bot, own, { name: 'Me' });
  const recipients = store.listStatusRecipients(bot);
  assert.ok(recipients.includes(sender));
  assert.ok(recipients.includes('628333@s.whatsapp.net'));
  assert.ok(!recipients.includes(own));
  assert.ok(recipients.every(jid => jid.endsWith('@s.whatsapp.net')));
  assert.equal(store.deleteStatus(bot, 'S1'), true);
  assert.equal(store.getStatus(bot, 'S1'), null);
}));

test('chat flags persist locally and pinned chats sort first', () => withStore((store) => {
  const bot = 'whatsapp_1234567890abcdef12345678';
  const a = '628111@s.whatsapp.net';
  const b = '628222@s.whatsapp.net';
  const c = '628333@s.whatsapp.net';
  for (const [jid, ts] of [[a, 3000], [b, 2000], [c, 1000]]) {
    store.recordMessage({
      botId: bot, chatJid: jid, id: `m-${ts}`, fromMe: false, senderId: jid,
      timestamp: ts, receivedAt: ts, type: 'text', text: 'x', isRead: true,
    });
  }
  assert.deepEqual(store.listChats(bot).map(chat => chat.jid), [a, b, c]);
  assert.equal(store.setChatFlags(bot, c, { pinned: true }).pinned, true);
  assert.deepEqual(store.listChats(bot).map(chat => chat.jid), [c, a, b]);
  store.setChatFlags(bot, a, { archived: true });
  assert.equal(store.getChat(bot, a).archived, true);
  assert.equal(store.getChat(bot, a).pinned, false);
  // WhatsApp metadata without flags must not overwrite local flag changes
  store.applyChatMeta(bot, a, { unreadCount: 0 });
  assert.equal(store.getChat(bot, a).archived, true);
  assert.equal(store.getChat(bot, 'nope@s.whatsapp.net'), null);
}));

test('chat-scoped searchMessages matches text and sender name with reactions', () => withStore((store) => {
  const bot = 'whatsapp_abcdefabcdefabcdefabcd';
  const chat = '628111@s.whatsapp.net';
  const other = '628222@s.whatsapp.net';
  store.upsertAccount({ botId: bot, name: 'Bot', accountJid: '628000@s.whatsapp.net', authDirectory: 'a' });
  store.recordMessage({
    botId: bot, chatJid: chat, id: 'm1', fromMe: false, senderId: chat, senderName: 'Alice',
    timestamp: 1000, receivedAt: 1000, type: 'text', text: 'halo dunia', isRead: true,
  });
  store.recordMessage({
    botId: bot, chatJid: chat, id: 'm2', fromMe: false, senderId: chat, senderName: 'Budi',
    timestamp: 2000, receivedAt: 2000, type: 'text', text: 'apa kabar', isRead: true,
  });
  store.recordMessage({
    botId: bot, chatJid: other, id: 'm3', fromMe: false, senderId: other, senderName: 'Alice',
    timestamp: 3000, receivedAt: 3000, type: 'text', text: 'halo dunia', isRead: true,
  });
  store.recordMessage({
    botId: bot, chatJid: chat, id: 'm4', fromMe: false, senderId: chat, senderName: 'Alice',
    timestamp: 4000, receivedAt: 4000, type: 'document', text: '', mediaMimetype: 'application/pdf',
    mediaName: 'MATERI PIDATO PPT.pdf', mediaSize: 1234, isRead: true,
  });
  store.setReaction(bot, chat, 'm1', chat, '👍');
  const byText = store.searchMessages(bot, chat, 'dunia');
  assert.deepEqual(byText.map(m => m.id), ['m1']);
  assert.equal(byText[0].reactions[0].emoji, '👍');
  assert.deepEqual(store.searchMessages(bot, chat, 'Budi').map(m => m.id), ['m2']);
  assert.deepEqual(store.searchMessages(bot, chat, 'pidato').map(m => m.id), ['m4']);
  assert.equal(store.searchMessages(bot, chat, 'tidak ada').length, 0);
  // legacy global search still works
  assert.equal(store.searchMessages(bot, 'dunia').length, 2);
}));


test('audio sticker messages stay previewable', () => withStore((store) => {
  const bot = 'whatsapp_eeeeeeeeeeeeeeeeeeeeeeee';
  const chat = '120363000000000002@g.us';
  const raw = {
    key: { remoteJid: chat, fromMe: false, id: 'AS1', participant: '1@lid' },
    message: {
      audioStickerMessage: {
        message: {
          stickerMessage: {
            url: 'https://mmg.whatsapp.net/sticker.enc',
            mimetype: 'image/webp',
            fileLength: '744874',
            audioMessage: { url: 'https://mmg.whatsapp.net/audio.enc', mimetype: 'audio/ogg' },
          },
        },
      },
    },
  };
  store.recordMessage({
    botId: bot, chatJid: chat, chatKind: 'group', id: 'AS1', fromMe: false, senderId: '1@lid',
    timestamp: 1000, receivedAt: 1000, type: 'sticker', text: '', mediaMimetype: 'image/webp', mediaSize: 744874,
    raw: JSON.stringify(raw), isRead: true,
  });
  const message = store.getMessage(bot, chat, 'AS1');
  assert.equal(message.type, 'sticker');
  assert.equal(message.media.error, null);
}));


test('store persists forwarded flag on messages', () => withStore((store) => {
  const bot = 'whatsapp_ffffffffffffffffffffffff';
  const chat = '628111@s.whatsapp.net';
  store.recordMessage({
    botId: bot, chatJid: chat, id: 'FWD1', fromMe: false, senderId: chat,
    timestamp: 1000, receivedAt: 1000, type: 'text', text: 'forwarded', forwarded: true, isRead: true,
  });
  store.recordMessage({
    botId: bot, chatJid: chat, id: 'PLAIN1', fromMe: false, senderId: chat,
    timestamp: 2000, receivedAt: 2000, type: 'text', text: 'plain', isRead: true,
  });
  assert.equal(store.getMessage(bot, chat, 'FWD1').forwarded, true);
  assert.equal(store.getMessage(bot, chat, 'PLAIN1').forwarded, false);
}));


test('messageFromRow exposes album parent and child metadata from raw payloads', () => withStore((store) => {
  const bot = 'whatsapp_album0000000000000000';
  const chat = '120363000000000009@g.us';
  const parentId = 'ALBUM_PARENT_1';
  const parentRaw = { key: { remoteJid: chat, fromMe: false, id: parentId }, message: { albumMessage: { expectedImageCount: 2, expectedVideoCount: 1 } } };
  store.recordMessage({
    botId: bot, chatJid: chat, chatKind: 'group', id: parentId, fromMe: false, senderId: '1@lid',
    timestamp: 1000, receivedAt: 1000, type: 'other', text: '', raw: JSON.stringify(parentRaw), isRead: true,
  });
  for (const [id, type, ts] of [['ALBUM_IMG_1', 'image', 1000], ['ALBUM_IMG_2', 'image', 1000], ['ALBUM_VID_1', 'video', 1001]]) {
    const raw = {
      key: { remoteJid: chat, fromMe: false, id, participant: '1@lid' },
      message: {
        [`${type}Message`]: { mimetype: type === 'image' ? 'image/jpeg' : 'video/mp4' },
        messageContextInfo: {
          messageAssociation: {
            associationType: 'MEDIA_ALBUM',
            parentMessageKey: { remoteJid: chat, fromMe: false, id: parentId },
          },
        },
      },
    };
    store.recordMessage({
      botId: bot, chatJid: chat, chatKind: 'group', id, fromMe: false, senderId: '1@lid',
      timestamp: ts, receivedAt: ts, type, text: '', raw: JSON.stringify(raw), isRead: true,
    });
  }
  const hdRaw = {
    key: { remoteJid: chat, fromMe: false, id: 'HD_CHILD' },
    message: {
      imageMessage: { mimetype: 'image/jpeg' },
      messageContextInfo: {
        messageAssociation: {
          associationType: 'HD_IMAGE_DUAL_UPLOAD',
          parentMessageKey: { remoteJid: chat, fromMe: true, id: 'HD_PARENT' },
        },
      },
    },
  };
  store.recordMessage({
    botId: bot, chatJid: chat, chatKind: 'group', id: 'HD_CHILD', fromMe: false, senderId: '1@lid',
    timestamp: 1002, receivedAt: 1002, type: 'image', text: '', raw: JSON.stringify(hdRaw), isRead: true,
  });
  const listed = store.listMessages(bot, chat, { limit: 20 }).messages;
  const parent = listed.find(message => message.id === parentId);
  assert.deepEqual(parent.albumParent, { expectedImageCount: 2, expectedVideoCount: 1 });
  assert.equal(parent.albumParentId, null);
  const child = listed.find(message => message.id === 'ALBUM_IMG_1');
  assert.equal(child.albumParentId, parentId);
  assert.equal(child.albumParent, null);
  assert.equal(listed.find(message => message.id === 'HD_CHILD').albumParentId, null);
}));


test('listMedia filters by file name query', () => withStore((store) => {
  const bot = 'whatsapp_mediaq0000000000000000';
  const chat = '120363000000000001@g.us';
  for (const [id, name] of [['d1', 'MATERI PIDATO PPT.pdf'], ['d2', 'Rekayasa Sistem Informasi.pdf'], ['d3', 'materi_pidato.docx']]) {
    store.recordMessage({
      botId: bot, chatJid: chat, chatKind: 'group', id, fromMe: false, senderId: '1@lid',
      timestamp: 1000, receivedAt: 1000, type: 'document', text: '', mediaName: name,
      mediaMimetype: 'application/pdf', isRead: true,
    });
  }
  assert.deepEqual(store.listMedia(bot, { q: 'pidato' }).messages.map(m => m.name || m.media.name), ['materi_pidato.docx', 'MATERI PIDATO PPT.pdf']);
  assert.deepEqual(store.listMedia(bot, { q: 'PIDATO', kind: 'document', limit: 10 }).messages.map(m => m.id), ['d3', 'd1']);
  assert.equal(store.listMedia(bot, { q: 'tidak-ada' }).messages.length, 0);
}));


test('detects @all and account JID mentions for unread chat and message indicators', () => withStore((store) => {
  const bot = 'whatsapp_mention000000000000000';
  const chat = '120363000000000008@g.us';
  const own = '628000000123@s.whatsapp.net';
  const ownLid = '555000000123@lid';
  store.upsertAccount({ botId: bot, name: 'Mention Bot', accountJid: own, authDirectory: 'a' });
  store.upsertLidMapping(bot, ownLid, own);
  const base = (id, extra = {}) => ({
    botId: bot, chatJid: chat, chatKind: 'group', id, fromMe: false, senderId: '111@lid',
    senderName: 'Alice', timestamp: 1000, receivedAt: 1000, type: 'text', isRead: false, ...extra,
  });
  store.recordMessage(base('ALL1', {
    text: '@all', mentions: null,
    raw: JSON.stringify({
      key: { remoteJid: chat, fromMe: false, id: 'ALL1', participant: '111@lid' },
      message: { extendedTextMessage: { text: '@all', contextInfo: { nonJidMentions: 1 } } },
    }),
  }));
  store.recordMessage(base('MEN1', {
    text: '@555000000123', mentions: [ownLid],
    raw: JSON.stringify({
      key: { remoteJid: chat, fromMe: false, id: 'MEN1', participant: '111@lid' },
      message: { extendedTextMessage: { text: '@555000000123', contextInfo: { mentionedJid: [ownLid] } } },
    }),
  }));
  store.recordMessage(base('PLAIN1', {
    text: 'halo semua', mentions: null,
    raw: JSON.stringify({
      key: { remoteJid: chat, fromMe: false, id: 'PLAIN1', participant: '111@lid' },
      message: { conversation: 'halo semua' },
    }),
  }));
  store.recordMessage(base('OWN_AT_ALL', {
    id: 'OWN_AT_ALL', fromMe: true, text: '@all', mentions: null,
    raw: JSON.stringify({
      key: { remoteJid: chat, fromMe: true, id: 'OWN_AT_ALL' },
      message: { extendedTextMessage: { text: '@all', contextInfo: { nonJidMentions: 1 } } },
    }),
  }));
  const chatRow = store.listChats(bot)[0];
  assert.equal(chatRow.unreadMentionCount, 2);
  const messages = store.listMessages(bot, chat, { limit: 20 }).messages;
  const byId = Object.fromEntries(messages.map(message => [message.id, message]));
  assert.equal(byId.ALL1.mentionsAll, true);
  assert.equal(byId.ALL1.mentionsMe, true);
  assert.equal(byId.MEN1.mentionsAll, false);
  assert.equal(byId.MEN1.mentionsMe, true);
  assert.equal(byId.PLAIN1.mentionsMe, false);
  assert.equal(byId.OWN_AT_ALL.mentionsMe, false);
  store.markChatRead(bot, chat);
  assert.equal(store.listChats(bot)[0].unreadMentionCount, 0);
  assert.equal(store.getMessage(bot, chat, 'MEN1').mentionsMe, true);
}));
