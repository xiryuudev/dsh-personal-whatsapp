import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { WhatsappConfigStore, deriveWhatsappBotId } from '../src/channels/whatsapp/config-store.mjs';
import { WhatsappManager } from '../plugin-src/host/manager.mjs';
import { Store } from '../plugin-src/host/store.mjs';

const silentLogger = { info() {}, warn() {}, error() {} };
const nowSec = Math.floor(Date.now() / 1000);
const tick = () => new Promise(resolve => setTimeout(resolve, 10));

function makeSessionFactory(identity, onCreate, profiles = {}) {
  return (opts) => {
    const state = { handlers: {}, calls: [], profileCalls: [], closed: false, loggedOut: false, opts };
    let resolveReady;
    let rejectReady;
    const ready = new Promise((resolve, reject) => {
      resolveReady = resolve;
      rejectReady = reject;
    });
    const socket = {
      ev: { on(event, fn) { state.handlers[event] = fn; } },
      sendMessage: async (jid, content, options) => {
        state.calls.push({ type: 'send', jid, content, options });
        let message = content;
        if (content?.album) {
          message = { albumMessage: content.album };
        } else if (content?.association) {
          const { association, ...rest } = content;
          message = {
            ...rest,
            messageContextInfo: {
              messageAssociation: {
                associationType: association.type,
                parentMessageKey: association.parent?.key ?? association.parent,
              },
            },
          };
        }
        return {
          key: { remoteJid: jid, fromMe: true, id: `SENT${state.calls.length}` },
          message,
          messageTimestamp: nowSec,
          status: 1,
        };
      },
      readMessages: async (keys) => { state.calls.push({ type: 'read', keys }); },
      sendPresenceUpdate: async (presence, jid) => { state.calls.push({ type: 'presence', presence, jid }); },
      profilePictureUrl: async (jid) => {
        state.profileCalls.push(jid);
        return Object.hasOwn(profiles, jid) ? profiles[jid] : null;
      },
      updateMediaMessage: async message => message,
      resyncAppState: async (collections, initial) => { state.calls.push({ type: 'resync', collections, initial }); },
      groupFetchAllParticipating: async () => ({}),
      groupMetadata: async jid => {
        if (jid === '120363000000000098@g.us') {
          return {
            id: jid, subject: 'Grup Aksi', desc: '',
            participants: [
              { id: 'self@lid', phoneNumber: identity.accountJid, admin: 'superadmin' },
              { id: 'member@lid', phoneNumber: '628222222222@s.whatsapp.net', admin: null },
              { id: 'admin@lid', phoneNumber: '628333333333@s.whatsapp.net', admin: 'admin' },
              { id: 'super@lid', phoneNumber: '628444444444@s.whatsapp.net', admin: 'superadmin' },
            ],
          };
        }
        return { id: jid, subject: 'Grup', desc: '', participants: [{ id: '1' }] };
      },
      groupParticipantsUpdate: async (jid, participants, action) => {
        state.calls.push({ type: 'groupParticipants', jid, participants, action });
        return participants.map(id => ({ jid: id, status: '200' }));
      },
      fetchStatus: async jid => [{ id: jid, status: { status: 'Halo status', setAt: new Date() } }],
    };
    const session = {
      socket,
      ready,
      state,
      close: async () => { state.closed = true; },
      logout: async () => { state.loggedOut = true; state.closed = true; },
      resolveReady: (value) => resolveReady(value ?? identity),
      rejectReady: (error) => rejectReady(error),
    };
    onCreate?.(session);
    return session;
  };
}

test('manager connects, stores incoming, enforces read rules, sends, downloads media and removes account', async () => {
  const root = mkdtempSync(join(tmpdir(), 'dpwa-manager-'));
  const dataDir = join(root, 'data');
  const store = new Store(join(dataDir, 'store.sqlite'));
  const configStore = new WhatsappConfigStore(join(dataDir, 'config.json'));
  const accountJid = '628000000001@s.whatsapp.net';
  const chatJid = '628111111111@s.whatsapp.net';
  const botId = deriveWhatsappBotId(accountJid);
  let downloadCalls = 0;
  let fetchCalls = 0;
  const avatarBytes = Buffer.from('AVATARDATA');
  const fetchImpl = async () => {
    fetchCalls += 1;
    return {
      ok: true,
      status: 200,
      headers: { get: (name) => (name.toLowerCase() === 'content-type' ? 'image/jpeg' : null) },
      arrayBuffer: async () => avatarBytes.buffer.slice(avatarBytes.byteOffset, avatarBytes.byteOffset + avatarBytes.byteLength),
    };
  };
  try {
    await configStore.load();
    await configStore.save({
      botId, accountJid, authDirectory: '11111111-1111-4111-8111-111111111111',
      name: 'Test Bot', createdAt: new Date().toISOString(), connectedAt: null,
    });
    const queue = [];
    const sessions = [];
    const createSession = async (opts) => {
      const factory = queue.shift();
      if (!factory) throw new Error('unexpected createSession call');
      const session = factory(opts);
      sessions.push(session);
      return session;
    };
    const manager = new WhatsappManager({
      dataDir, store, configStore, logger: silentLogger, createSession, fetchImpl,
      downloadMedia: async () => { downloadCalls += 1; return Buffer.from('DLIMG'); },
    });
    try {
      queue.push(makeSessionFactory({ accountJid, name: 'Test Bot' }, s => s.resolveReady(), {
        [chatJid]: 'https://pps.example/avatar.jpg',
      }));
      await manager.start();
      await tick();
      assert.equal(manager.getAccount(botId).state, 'connected');
      assert.equal(manager.listAccounts().length, 1);
      assert.equal(sessions.length, 1);

      // inbound message: stored, unread, never auto-read
      sessions[0].state.opts.onMessage({
        key: { remoteJid: chatJid, fromMe: false, id: 'IN1' },
        message: { conversation: 'halo' }, messageTimestamp: nowSec, pushName: 'Alice', status: 1,
      });
      let chat = store.listChats(botId)[0];
      assert.equal(chat.unreadCount, 1);
      assert.equal(chat.name, 'Alice');
      assert.equal(store.listMessages(botId, chatJid).messages[0].id, 'IN1');

      // explicit mark read marks local and sends receipt
      const readResult = await manager.markRead(botId, chatJid);
      assert.equal(readResult.marked, 1);
      assert.equal(store.listChats(botId)[0].unreadCount, 0);
      const readCall = sessions[0].state.calls.find(call => call.type === 'read');
      assert.equal(readCall.keys[0].id, 'IN1');

      // empty messageIds must not mark anything read
      sessions[0].state.opts.onMessage({
        key: { remoteJid: chatJid, fromMe: false, id: 'IN2' },
        message: { conversation: 'kedua' }, messageTimestamp: nowSec + 1, status: 1,
      });
      await manager.markRead(botId, chatJid, { messageIds: [] });
      assert.equal(store.listChats(botId)[0].unreadCount, 1);
      assert.equal(sessions[0].state.calls.filter(call => call.type === 'read').length, 1);

      // send text with quote
      const sent = await manager.sendText(botId, chatJid, { text: 'balas', replyTo: 'IN1' });
      assert.equal(sent.messages.length, 1);
      const sendCall = sessions[0].state.calls.find(call => call.type === 'send');
      assert.deepEqual(sendCall.content, { text: 'balas' });
      assert.equal(sendCall.options.quoted.key.id, 'IN1');
      // send text with mentions
      const mentioned = await manager.sendText(botId, chatJid, { text: 'hai @628111111111', mentions: ['628111111111@s.whatsapp.net', 'bad jid', '628111111111@s.whatsapp.net'] });
      assert.equal(mentioned.messages.length, 1);
      const mentionCall = sessions[0].state.calls.filter(call => call.type === 'send').at(-1);
      assert.deepEqual(mentionCall.content, { text: 'hai @628111111111', mentions: ['628111111111@s.whatsapp.net'] });
      assert.deepEqual(mentioned.messages[0].mentions, [{ jid: '628111111111@s.whatsapp.net', name: 'Alice', users: ['628111111111'] }]);
      assert.equal(store.listChats(botId)[0].unreadCount, 1);

      // forward a stored message to another chat
      const targetJid = '628222222222@s.whatsapp.net';
      const forwarded = await manager.forwardMessage(botId, chatJid, 'IN1', { target: targetJid });
      assert.equal(forwarded.messages.length, 1);
      const forwardCall = sessions[0].state.calls.filter(call => call.type === 'send').at(-1);
      assert.equal(forwardCall.jid, targetJid);
      assert.deepEqual(forwardCall.content.forward.key, { remoteJid: chatJid, fromMe: false, id: 'IN1' });
      assert.deepEqual(forwardCall.content.forward.message, { conversation: 'halo' });
      assert.equal(forwardCall.content.force, true);
      const forwardedRow = store.getMessageRow(botId, targetJid, forwarded.ids[0]);
      assert.equal(forwardedRow.forwarded, 1);
      assert.equal(forwardedRow.type, 'text');
      assert.equal(forwardedRow.from_me, 1);
      await assert.rejects(() => manager.forwardMessage(botId, chatJid, 'IN1', {}), /Tujuan forward/);

      // send album sends parent then associated children and stores album metadata
      const albumSent = await manager.sendAlbum(botId, chatJid, {
        items: [
          { kind: 'image', buffer: Buffer.from('ALBUMIMG1'), mimetype: 'image/png', fileName: 'a.png' },
          { kind: 'image', buffer: Buffer.from('ALBUMIMG2'), mimetype: 'image/png', fileName: 'b.png' },
          { kind: 'video', buffer: Buffer.from('ALBUMVID'), mimetype: 'video/mp4', fileName: 'c.mp4' },
        ],
        caption: 'album caption',
        replyTo: 'IN1',
      });
      assert.equal(albumSent.messages.length, 3);
      assert.ok(albumSent.albumId);
      const albumCalls = sessions[0].state.calls.filter(call => call.type === 'send').slice(-4);
      const parentCall = albumCalls.find(call => call.content?.album);
      assert.deepEqual(parentCall.content, { album: { expectedImageCount: 2, expectedVideoCount: 1 } });
      assert.equal(parentCall.options.quoted.key.id, 'IN1');
      const childCalls = albumCalls.filter(call => call.content?.association?.type === 'MEDIA_ALBUM');
      assert.equal(childCalls.length, 3);
      assert.equal(childCalls[0].content.caption, 'album caption');
      assert.equal(childCalls[1].content.caption, undefined);
      assert.equal(childCalls[2].content.caption, undefined);
      assert.equal(childCalls[0].content.image.toString(), 'ALBUMIMG1');
      assert.equal(childCalls[2].content.video.toString(), 'ALBUMVID');
      for (const message of albumSent.messages) {
        assert.equal(message.albumParentId, albumSent.albumId);
        assert.equal(message.fromMe, true);
        assert.equal(message.media.downloaded, true);
      }
      assert.equal(albumSent.messages[0].text, 'album caption');
      assert.equal(albumSent.messages[2].media.mimetype, 'video/mp4');
      assert.deepEqual(store.getMessage(botId, chatJid, albumSent.albumId).albumParent, {
        expectedImageCount: 2, expectedVideoCount: 1,
      });
      await assert.rejects(() => manager.sendAlbum(botId, chatJid, { items: [{ kind: 'image', buffer: Buffer.from('X') }] }), /2 sampai 10/);

      // send media caches file
      const sentImage = await manager.sendMedia(botId, chatJid, {
        kind: 'image', buffer: Buffer.from('PNGDATA'), mimetype: 'image/png', caption: 'foto',
      });
      assert.equal(sentImage.message.type, 'image');
      assert.equal(sentImage.message.text, 'foto');
      assert.equal(sentImage.message.media.downloaded, true);
      const imageRow = store.getMessageRow(botId, chatJid, sentImage.id);
      assert.equal(readFileSync(join(dataDir, imageRow.media_path), 'utf8'), 'PNGDATA');

      // media download on demand, cached afterwards
      sessions[0].state.opts.onMessage({
        key: { remoteJid: chatJid, fromMe: false, id: 'IMGIN' },
        message: { imageMessage: { mimetype: 'image/jpeg', caption: 'masuk', fileLength: '5', url: 'https://mmg.whatsapp.net/img' } },
        messageTimestamp: nowSec + 2, status: 1,
      });
      const file = await manager.getMediaFile(botId, chatJid, 'IMGIN');
      assert.equal(file.mimetype, 'image/jpeg');
      assert.equal(readFileSync(file.path, 'utf8'), 'DLIMG');
      assert.equal(downloadCalls, 1);
      await manager.getMediaFile(botId, chatJid, 'IMGIN');
      assert.equal(downloadCalls, 1);

      // delete for me recomputes chat state
      await manager.deleteMessageForMe(botId, chatJid, 'IN2');
      assert.equal(store.listMessages(botId, chatJid, { limit: 50 }).messages.some(m => m.id === 'IN2'), false);

      // avatar is downloaded on demand and cached; missing avatar is negative-cached
      const avatar = await manager.getAvatar(botId, chatJid);
      assert.equal(avatar.mimetype, 'image/jpeg');
      assert.equal(readFileSync(avatar.path, 'utf8'), 'AVATARDATA');
      assert.equal(fetchCalls, 1);
      const avatarAgain = await manager.getAvatar(botId, chatJid);
      assert.equal(avatarAgain.path, avatar.path);
      assert.equal(fetchCalls, 1);
      const noAvatarJid = '628222222222@s.whatsapp.net';
      assert.equal(await manager.getAvatar(botId, noAvatarJid), null);
      assert.equal(await manager.getAvatar(botId, noAvatarJid), null);
      assert.equal(sessions[0].state.profileCalls.filter(jid => jid === noAvatarJid).length, 1);

      // history sync populates chats, contacts, messages and WhatsApp unread counts
      const historyJid = '628333333333@s.whatsapp.net';
      const historyHandler = sessions[0].state.handlers['messaging-history.set'];
      assert.equal(typeof historyHandler, 'function');
      const historyMessage = (id, text, offset) => ({
        key: { remoteJid: historyJid, fromMe: false, id },
        message: { conversation: text },
        messageTimestamp: nowSec - offset,
        status: 1,
      });
      historyHandler({
        syncType: 'RECENT',
        contacts: [{ id: historyJid, name: 'Charlie' }, { id: '628444444444@s.whatsapp.net', notify: 'Dina' }],
        chats: [{
          id: historyJid, unreadCount: 2, conversationTimestamp: nowSec,
        }, {
          id: '628444444444@s.whatsapp.net', unreadCount: 0, conversationTimestamp: nowSec - 50,
        }],
        messages: [
          historyMessage('H1', 'satu', 30),
          historyMessage('H2', 'dua', 20),
          historyMessage('H3', 'tiga', 10),
        ],
      });
      const historyChats = store.listChats(botId);
      const charlieChat = historyChats.find(chat => chat.jid === historyJid);
      assert.equal(charlieChat.name, 'Charlie');
      assert.equal(charlieChat.unreadCount, 2);

      const dinaChat = historyChats.find(chat => chat.jid === '628444444444@s.whatsapp.net');
      assert.equal(dinaChat.name, 'Dina');
      const historyMessages = store.listMessages(botId, historyJid, { limit: 10 }).messages;
      assert.deepEqual(historyMessages.map(m => m.id), ['H1', 'H2', 'H3']);
      assert.deepEqual(historyMessages.map(m => m.isRead), [true, false, false]);
      assert.equal(historyMessages.every(m => m.imported), true);
      assert.equal(store.listContacts(botId, { q: 'charlie' })[0].name, 'Charlie');

      // WhatsApp unreadCount can exceed the few messages included in history sync
      sessions[0].state.handlers['messaging-history.set']({
        syncType: 'RECENT',
        contacts: [],
        chats: [{ id: historyJid, unreadCount: 30 }],
        messages: [],
      });
      assert.equal(store.listChats(botId).find(chat => chat.jid === historyJid).unreadCount, 30);
      // another device reading messages sends receipts; they clear the local unread
      sessions[0].state.handlers['messages.update']([{ key: { remoteJid: historyJid, id: 'H2' }, update: { status: 4 } }]);
      assert.equal(store.listChats(botId).find(chat => chat.jid === historyJid).unreadCount, 29);
      sessions[0].state.handlers['message-receipt.update']([{ key: { remoteJid: historyJid, id: 'H3' }, receipt: { userJid: 'x', readTimestamp: Date.now() } }]);
      assert.equal(store.listChats(botId).find(chat => chat.jid === historyJid).unreadCount, 28);

      // chats.upsert + contacts.update keep names fresh for a new chat with no history
      const upsertJid = '628555555555@s.whatsapp.net';
      sessions[0].state.handlers['chats.upsert']([{ id: upsertJid, name: '', unreadCount: 0 }]);
      sessions[0].state.handlers['contacts.update']([{ id: upsertJid, notify: 'Eka' }]);
      assert.equal(store.listChats(botId).find(chat => chat.jid === upsertJid).name, 'Eka');

      // LID chats resolve names through the LID<->PN mapping (history + contacts)
      const lidChatJid = '999999999999@lid';
      const lidPn = '628777777777@s.whatsapp.net';
      sessions[0].state.handlers['messaging-history.set']({
        syncType: 'RECENT',
        lidPnMappings: [{ lid: lidChatJid, pn: lidPn }],
        contacts: [{ id: lidPn, name: 'Farah' }],
        chats: [{ id: lidChatJid, unreadCount: 0 }],
        messages: [],
      });
      assert.equal(store.resolveName(botId, lidChatJid), 'Farah');
      const mergedChat = store.listChats(botId).find(chat => chat.jid === lidPn);
      assert.equal(mergedChat.name, 'Farah');
      assert.equal(store.listChats(botId).some(chat => chat.jid === lidChatJid), false);
      // a live message with remoteJidAlt records the mapping too and lands in the PN chat
      sessions[0].state.opts.onMessage({
        key: { remoteJid: '888888888888@lid', remoteJidAlt: '628666666666@s.whatsapp.net', fromMe: false, id: 'LIVE1' },
        message: { conversation: 'hai' }, messageTimestamp: nowSec + 5, status: 1,
      });
      store.upsertContact(botId, '628666666666@s.whatsapp.net', { name: 'Gita' });
      assert.equal(store.resolveName(botId, '888888888888@lid'), 'Gita');
      assert.equal(store.listMessages(botId, '628666666666@s.whatsapp.net', { limit: 5 }).messages[0].id, 'LIVE1');
      assert.equal(store.listChats(botId).some(chat => chat.jid === '888888888888@lid'), false);

      // pre-existing duplicate chats (LID + PN with separate histories) merge when mapping arrives
      const dupLid = '555555555555@lid';
      const dupPn = '628555000111@s.whatsapp.net';
      store.ensureChat(botId, dupLid, 'direct', 'Dup');
      store.ensureChat(botId, dupPn, 'direct', '');
      store.recordMessage({ botId, chatJid: dupLid, chatKind: 'direct', id: 'DUP1', fromMe: false, senderId: dupLid, timestamp: 100, receivedAt: 100, type: 'text', text: 'dari lid', isRead: true });
      store.recordMessage({ botId, chatJid: dupPn, chatKind: 'direct', id: 'DUP2', fromMe: false, senderId: dupPn, timestamp: 200, receivedAt: 200, type: 'text', text: 'dari pn', isRead: true });
      sessions[0].state.handlers['lid-mapping.update']({ lid: dupLid, pn: dupPn });
      assert.equal(store.listChats(botId).some(chat => chat.jid === dupLid), false);
      assert.deepEqual(store.listMessages(botId, dupPn, { limit: 10 }).messages.map(m => m.id), ['DUP1', 'DUP2']);
      assert.equal(store.listChats(botId).find(chat => chat.jid === dupPn).lastMessagePreview, 'dari pn');

      // adding a new contact on the phone emits contacts.upsert with name + lid;
      // name shows up on the LID chat without reconnecting
      const newLid = '777777777777@lid';
      sessions[0].state.handlers['contacts.upsert']([{
        id: '628999000111@s.whatsapp.net', name: 'Kontak Baru', lid: newLid, phoneNumber: '628999000111',
      }]);
      assert.equal(store.resolveName(botId, newLid), 'Kontak Baru');
      assert.equal(store.resolveName(botId, '628999000111@s.whatsapp.net'), 'Kontak Baru');
      // lid-mapping.update records a mapping; later contact name resolves through it
      sessions[0].state.handlers['lid-mapping.update']({ lid: '666666666666@lid', pn: '628999000222@s.whatsapp.net' });
      store.upsertContact(botId, '628999000222@s.whatsapp.net', { name: 'Nama Kedua' });
      assert.equal(store.resolveName(botId, '666666666666@lid'), 'Nama Kedua');

      // manual contact refresh triggers app state resync
      const refreshed = await manager.refreshContacts(botId);
      assert.equal(refreshed.ok, true);
      assert.equal(sessions[0].state.calls.some(call => call.type === 'resync'), true);

      // reconnect swaps runtime
      queue.push(makeSessionFactory({ accountJid, name: 'Test Bot' }, s => s.resolveReady()));
      await manager.reconnectAccount(botId);
      await tick();
      assert.equal(sessions.length, 2);
      assert.equal(sessions[0].state.closed, true);
      assert.equal(manager.getAccount(botId).state, 'connected');

      // remove logs out and cleans local data
      await manager.removeAccount(botId);
      assert.equal(configStore.list().length, 0);
      assert.equal(sessions[1].state.loggedOut, true);
      assert.equal(existsSync(join(dataDir, 'auth', '11111111-1111-4111-8111-111111111111')), false);
      assert.equal(store.listAccounts().length, 0);
    } finally {
      await manager.close();
    }
  } finally {
    store.close();
    rmSync(root, { recursive: true, force: true });
  }
});

test('provisioning emits QR and registers a new account on link', async () => {
  const root = mkdtempSync(join(tmpdir(), 'dpwa-provision-'));
  const dataDir = join(root, 'data');
  const store = new Store(join(dataDir, 'store.sqlite'));
  const configStore = new WhatsappConfigStore(join(dataDir, 'config.json'));
  const newJid = '628999999999@s.whatsapp.net';
  try {
    const queue = [];
    const sessions = [];
    const createSession = async (opts) => {
      const factory = queue.shift();
      if (!factory) throw new Error('unexpected createSession call');
      const session = factory(opts);
      sessions.push(session);
      return session;
    };
    const manager = new WhatsappManager({
      dataDir, store, configStore, logger: silentLogger, createSession, autoStart: false,
    });
    try {
      await manager.start();
      queue.push(makeSessionFactory({ accountJid: newJid, name: 'New Bot' }));
      const attempt = manager.startProvision();
      assert.equal(attempt.status, 'starting');
      await tick();
      assert.equal(sessions.length, 1);
      sessions[0].state.opts.onQr('QRDATA1');
      let status = manager.pollProvision(attempt.attemptId);
      assert.equal(status.status, 'pending');
      assert.equal(status.qrRevision, 1);
      assert.equal(status.qrValue, 'QRDATA1');

      queue.push(makeSessionFactory({ accountJid: newJid, name: 'New Bot' }, s => s.resolveReady()));
      sessions[0].resolveReady({ accountJid: newJid, name: 'New Bot' });
      await tick();
      await tick();
      status = manager.pollProvision(attempt.attemptId);
      assert.equal(status.status, 'connected');
      assert.equal(status.botId, deriveWhatsappBotId(newJid));
      assert.equal(configStore.list().length, 1);
      assert.equal(configStore.list()[0].accountJid, newJid);
      assert.equal(manager.listAccounts().length, 1);
      assert.equal(manager.getAccount(deriveWhatsappBotId(newJid)).state, 'connected');
      assert.equal(sessions[0].state.closed, true);

      // second attempt can be cancelled
      queue.push(makeSessionFactory({ accountJid: '628888888888@s.whatsapp.net', name: 'Other Bot' }));
      const second = manager.startProvision();
      await tick();
      assert.equal(sessions.length, 3);
      const cancelled = await manager.cancelProvision(second.attemptId);
      assert.equal(cancelled.status, 'cancelled');
      assert.equal(sessions[2].state.closed, true);
    } finally {
      await manager.close();
    }
  } finally {
    store.close();
    rmSync(root, { recursive: true, force: true });
  }
});

test('manager handles reactions, statuses, chat flags and chat info', async () => {
  const root = mkdtempSync(join(tmpdir(), 'dpwa-features-'));
  const dataDir = join(root, 'data');
  const store = new Store(join(dataDir, 'store.sqlite'));
  const configStore = new WhatsappConfigStore(join(dataDir, 'config.json'));
  const accountJid = '628000000001@s.whatsapp.net';
  const botId = deriveWhatsappBotId(accountJid);
  const chatJid = '628111111111@s.whatsapp.net';
  const senderJid = '628222222222@s.whatsapp.net';
  const groupJid = '120363000000000099@g.us';
  let downloadCalls = 0;
  try {
    await configStore.load();
    await configStore.save({
      botId, accountJid, authDirectory: '11111111-1111-4111-8111-111111111111',
      name: 'Test Bot', createdAt: new Date().toISOString(), connectedAt: null,
    });
    const sessions = [];
    const manager = new WhatsappManager({
      dataDir, store, configStore, logger: silentLogger,
      downloadMedia: async () => { downloadCalls += 1; return Buffer.from('STATUSIMG'); },
      createSession: async (opts) => {
        const session = makeSessionFactory({ accountJid, name: 'Test Bot' }, s => s.resolveReady())(opts);
        sessions.push(session);
        return session;
      },
    });
    try {
      await manager.start();
      await tick();
      const socketState = sessions[0].state;
      sessions[0].state.opts.onMessage({
        key: { remoteJid: chatJid, fromMe: false, id: 'M1' },
        message: { conversation: 'halo' }, messageTimestamp: nowSec, pushName: 'Alice', status: 1,
      });
      store.upsertContact(botId, chatJid, { name: 'Alice' });

      // incoming messages.reaction event stores Alice's reaction
      assert.equal(typeof socketState.handlers['messages.reaction'], 'function');
      socketState.handlers['messages.reaction']([{
        key: { remoteJid: chatJid, id: 'M1' },
        reaction: { text: '👍', key: { remoteJid: chatJid, fromMe: false, participant: chatJid, id: 'REACT1' } },
      }]);
      let message = store.getMessage(botId, chatJid, 'M1');
      assert.deepEqual(message.reactions, [{ senderId: chatJid, name: 'Alice', emoji: '👍', fromMe: false }]);

      // reactMessage sends { react: { text, key } } and stores own reaction
      const reacted = await manager.reactMessage(botId, chatJid, 'M1', { emoji: '❤️' });
      const reactCall = socketState.calls.filter(call => call.type === 'send').at(-1);
      assert.equal(reactCall.jid, chatJid);
      assert.deepEqual(reactCall.content, {
        react: { text: '❤️', key: { remoteJid: chatJid, fromMe: false, id: 'M1' } },
      });
      assert.deepEqual(reacted.message.reactions.map(r => [r.senderId, r.emoji, r.fromMe]), [
        [chatJid, '👍', false], [accountJid, '❤️', true],
      ]);
      await manager.reactMessage(botId, chatJid, 'M1', { emoji: '' });
      message = store.getMessage(botId, chatJid, 'M1');
      assert.deepEqual(message.reactions.map(r => r.senderId), [chatJid]);
      await assert.rejects(() => manager.reactMessage(botId, chatJid, 'M1', { emoji: 'x'.repeat(33) }),
        error => error.status === 400 && error.code === 'invalid-emoji');

      // incoming and history statuses are stored without creating chats/messages
      sessions[0].state.opts.onMessage({
        key: { remoteJid: 'status@broadcast', fromMe: false, id: 'ST1', participant: senderJid },
        message: { conversation: 'Status pagi' }, messageTimestamp: nowSec, pushName: 'Budi', status: 1,
      });
      assert.equal(store.getMessageRow(botId, 'status@broadcast', 'ST1'), undefined);
      assert.equal(store.listChats(botId).some(chat => chat.jid === 'status@broadcast'), false);
      let statuses = store.listStatuses(botId);
      assert.equal(statuses.length, 1);
      assert.equal(statuses[0].id, 'ST1');
      assert.equal(statuses[0].senderId, senderJid);
      assert.equal(statuses[0].senderName, 'Budi');
      assert.equal(statuses[0].text, 'Status pagi');
      assert.equal(store.resolveName(botId, senderJid), 'Budi');
      socketState.handlers['messaging-history.set']({
        syncType: 'RECENT', contacts: [], chats: [],
        messages: [{
          key: { remoteJid: 'status@broadcast', fromMe: false, id: 'ST2', participant: senderJid },
          message: { conversation: 'Status riwayat' }, messageTimestamp: nowSec - 10, status: 1,
        }],
      });
      assert.equal(store.listStatuses(botId).length, 2);
      assert.equal(store.getMessageRow(botId, 'status@broadcast', 'ST2'), undefined);

      // sendStatus text
      const sentStatus = await manager.sendStatus(botId, { text: 'Status saya' });
      const statusSendCall = socketState.calls.filter(call => call.type === 'send').at(-1);
      assert.equal(statusSendCall.jid, 'status@broadcast');
      assert.deepEqual(statusSendCall.content, { text: 'Status saya' });
      assert.equal(statusSendCall.options.statusJidList.includes(accountJid), true);
      assert.equal(statusSendCall.options.statusJidList.includes(chatJid), true);
      assert.equal(statusSendCall.options.backgroundColor, '#0b1e3f');
      assert.equal(statusSendCall.options.font, 2);
      assert.equal(sentStatus.fromMe, true);
      assert.equal(sentStatus.senderId, accountJid);
      assert.equal(sentStatus.type, 'text');
      assert.equal(sentStatus.text, 'Status saya');
      assert.equal(sentStatus.viewed, false);
      assert.ok(store.getStatusRow(botId, sentStatus.id));

      // sendStatus image validates and sends media content
      const imageStatus = await manager.sendStatus(botId, {
        kind: 'image', data: Buffer.from('IMG').toString('base64'), mimetype: 'image/png', caption: 'cap',
      });
      const imageSendCall = socketState.calls.filter(call => call.type === 'send').at(-1);
      assert.equal(imageSendCall.jid, 'status@broadcast');
      assert.equal(Buffer.isBuffer(imageSendCall.content.image), true);
      assert.equal(imageSendCall.content.mimetype, 'image/png');
      assert.equal(imageSendCall.content.caption, 'cap');
      assert.equal(imageSendCall.options.mediaUploadTimeoutMs, 120000);
      assert.equal(imageStatus.type, 'image');
      assert.equal(imageStatus.media.mimetype, 'image/png');
      assert.equal(imageStatus.text, 'cap');
      await assert.rejects(() => manager.sendStatus(botId, { kind: 'sticker', data: 'AAAA' }),
        error => error.status === 400);
      await assert.rejects(() => manager.sendStatus(botId, { text: '  ' }),
        error => error.status === 400);

      // markStatusViewed updates local flag and sends read receipt best-effort
      const viewed = await manager.markStatusViewed(botId, 'ST1');
      assert.equal(viewed.viewed, true);
      const readCall = socketState.calls.filter(call => call.type === 'read').at(-1);
      assert.equal(readCall.keys[0].remoteJid, 'status@broadcast');
      assert.equal(readCall.keys[0].id, 'ST1');
      assert.equal(readCall.keys[0].participant, senderJid);
      assert.equal(readCall.keys[0].fromMe, false);

      // replyStatus sends a direct message quoting the status and stores it in the author chat
      const statusReply = await manager.replyStatus(botId, 'ST1', { text: 'Balas status' });
      const replyCall = socketState.calls.filter(call => call.type === 'send').at(-1);
      assert.equal(replyCall.jid, senderJid);
      assert.deepEqual(replyCall.content, { text: 'Balas status' });
      assert.equal(replyCall.options.quoted.key.remoteJid, 'status@broadcast');
      assert.equal(replyCall.options.quoted.key.id, 'ST1');
      assert.equal(replyCall.options.quoted.key.fromMe, false);
      assert.equal(replyCall.options.quoted.key.participant, senderJid);
      assert.deepEqual(replyCall.options.quoted.message, { conversation: 'Status pagi' });
      assert.equal(statusReply.messages.length, 1);
      assert.equal(store.getMessage(botId, senderJid, statusReply.ids[0]).replyTo.id, 'ST1');
      await assert.rejects(() => manager.replyStatus(botId, 'NO-STATUS', { text: 'x' }),
        error => error.status === 404);
      await assert.rejects(() => manager.replyStatus(botId, 'ST1', { text: '   ' }),
        error => error.status === 400);
      // LID-addressed status author is resolved to PN and long replies are chunked
      store.upsertLidMapping(botId, '999@lid', senderJid);
      store.recordStatus({
        botId, id: 'STLID', senderId: '999@lid', senderName: 'Budi', fromMe: false,
        timestamp: nowSec, receivedAt: Date.now(), type: 'text', text: 'Status LID',
        raw: JSON.stringify({
          key: { remoteJid: 'status@broadcast', fromMe: false, id: 'STLID', participant: '999@lid' },
          message: { extendedTextMessage: { text: 'Status LID' } },
          messageTimestamp: nowSec,
        }),
      });
      const callsBefore = socketState.calls.length;
      const lidReply = await manager.replyStatus(botId, 'STLID', { text: `${'a'.repeat(4000)}b` });
      const lidCalls = socketState.calls.slice(callsBefore).filter(call => call.type === 'send');
      assert.equal(lidCalls.length, 2);
      assert.equal(lidCalls[0].jid, senderJid);
      assert.equal(lidCalls[0].options.quoted.key.id, 'STLID');
      assert.equal(lidCalls[0].content.text.length, 4000);
      assert.equal(lidCalls[1].options.quoted, undefined);
      assert.equal(lidCalls[1].content.text, 'b');
      assert.equal(lidReply.messages.length, 2);

      // status media download is cached under media/<botId>/status
      store.recordStatus({
        botId, id: 'STIMG', senderId: senderJid, senderName: 'Budi', fromMe: false,
        timestamp: Date.now() - 1000, receivedAt: Date.now(), type: 'image', text: '',
        mediaMimetype: 'image/jpeg', mediaSize: 5,
        raw: JSON.stringify({
          key: { remoteJid: 'status@broadcast', fromMe: false, id: 'STIMG', participant: senderJid },
          message: { imageMessage: { mimetype: 'image/jpeg', url: 'https://mmg.whatsapp.net/st' } },
          messageTimestamp: nowSec,
        }),
      });
      const file = await manager.getStatusMediaFile(botId, 'STIMG');
      assert.equal(file.mimetype, 'image/jpeg');
      assert.equal(readFileSync(file.path, 'utf8'), 'STATUSIMG');
      assert.ok(file.path.includes(`${join('media', botId, 'status')}`));
      assert.equal(store.getStatusRow(botId, 'STIMG').media_downloaded, 1);
      await manager.getStatusMediaFile(botId, 'STIMG');
      assert.equal(downloadCalls, 1);
      await assert.rejects(() => manager.getStatusMediaFile(botId, 'ST1'),
        error => error.status === 400);

      // deleteStatus removes own status and rejects others
      const deleted = await manager.deleteStatus(botId, sentStatus.id);
      assert.equal(deleted.deleted, true);
      const deleteCall = socketState.calls.filter(call => call.type === 'send').at(-1);
      assert.equal(deleteCall.jid, 'status@broadcast');
      assert.equal(deleteCall.content.delete.remoteJid, 'status@broadcast');
      assert.equal(deleteCall.content.delete.fromMe, true);
      assert.equal(deleteCall.content.delete.id, sentStatus.id);
      assert.equal(store.getStatus(botId, sentStatus.id), null);
      assert.equal(store.getStatusRow(botId, sentStatus.id, { includeDeleted: true }).deleted, 1);
      // A delayed own-status echo must not resurrect the deleted status.
      socketState.opts.onMessage({
        key: { remoteJid: 'status@broadcast', fromMe: false, id: sentStatus.id, participant: '1@lid' },
        message: { extendedTextMessage: { text: 'echo' } },
        messageTimestamp: nowSec,
      });
      assert.equal(store.getStatus(botId, sentStatus.id), null);
      await assert.rejects(() => manager.deleteStatus(botId, 'ST1'),
        error => error.status === 400 && error.code === 'not-own-status');

      // local pin/archive flags
      const pinned = manager.setChatPinned(botId, chatJid, true);
      assert.equal(pinned.chat.pinned, true);
      assert.equal(pinned.chat.jid, chatJid);
      assert.equal(pinned.chat.name, 'Alice');
      const archived = manager.setChatArchived(botId, chatJid, true);
      assert.equal(archived.chat.pinned, true);
      assert.equal(archived.chat.archived, true);
      await assert.rejects(async () => manager.setChatPinned(botId, chatJid, 'yes'),
        error => error.status === 400);
      await assert.rejects(async () => manager.setChatPinned(botId, '628999999999@s.whatsapp.net', true),
        error => error.status === 404);
      // WhatsApp metadata must not override local flags
      socketState.handlers['chats.upsert']([{ id: chatJid, name: 'Alice', pinned: false, archived: false }]);
      assert.equal(store.getChat(botId, chatJid).pinned, true);
      assert.equal(store.getChat(botId, chatJid).archived, true);

      // chat info: direct about from fetchStatus, group from groupMetadata
      const info = await manager.getChatInfo(botId, chatJid);
      assert.equal(info.kind, 'direct');
      assert.equal(info.jid, chatJid);
      assert.equal(info.name, 'Alice');
      assert.equal(info.number, '628111111111');
      assert.equal(info.about, 'Halo status');
      assert.equal(info.pinned, true);
      assert.equal(info.archived, true);
      assert.deepEqual(info.participants, []);
      store.recordMessage({
        botId, chatJid: groupJid, chatKind: 'group', id: 'G1', fromMe: false, senderId: senderJid,
        senderName: 'Budi', timestamp: nowSec * 1000, receivedAt: nowSec * 1000, type: 'text', text: 'grup',
      });
      store.upsertContact(botId, senderJid, { notifyName: 'Budi' });
      const groupInfo = await manager.getChatInfo(botId, groupJid);
      assert.equal(groupInfo.kind, 'group');
      assert.equal(groupInfo.number, null);
      assert.equal(groupInfo.participants.length, 1);
      assert.equal(groupInfo.participants[0].jid, '1');
      assert.equal(groupInfo.size, 1);

      // group member admin actions and delete for everyone
      const actionGroup = '120363000000000098@g.us';
      store.recordMessage({
        botId, chatJid: actionGroup, chatKind: 'group', id: 'AM1', fromMe: false, senderId: 'member@lid',
        senderName: 'Member', timestamp: nowSec * 1000 + 1, receivedAt: nowSec * 1000 + 1, type: 'text', text: 'pesan member',
        raw: JSON.stringify({ key: { remoteJid: actionGroup, fromMe: false, id: 'AM1', participant: 'member@lid' }, message: { conversation: 'pesan member' } }),
      });
      const actionInfo = await manager.getChatInfo(botId, actionGroup);
      assert.equal(actionInfo.selfRole, 'superadmin');
      assert.equal(actionInfo.selfJid, 'self@lid');
      assert.equal(actionInfo.participants.length, 4);
      const promoted = await manager.updateGroupParticipant(botId, actionGroup, 'member@lid', 'promote');
      assert.equal(promoted.ok, true);
      const actionCall = sessions[0].state.calls.at(-1);
      assert.equal(actionCall.type, 'groupParticipants');
      assert.equal(actionCall.action, 'promote');
      assert.deepEqual(actionCall.participants, ['member@lid']);
      await assert.rejects(
        () => manager.updateGroupParticipant(botId, actionGroup, 'self@lid', 'demote'),
        error => error.status === 400 && error.code === 'self-action',
      );
      await assert.rejects(
        () => manager.updateGroupParticipant(botId, actionGroup, 'super@lid', 'remove'),
        error => error.status === 403 && error.code === 'superadmin-protected',
      );
      await assert.rejects(
        () => manager.updateGroupParticipant(botId, actionGroup, 'admin@lid', 'promote'),
        error => error.status === 400 && error.code === 'already-admin',
      );
      const ownDeleteTarget = await manager.sendText(botId, chatJid, { text: 'hapus semua' });
      await manager.deleteMessageForEveryone(botId, chatJid, ownDeleteTarget.ids[0]);
      const deleteOwnCall = sessions[0].state.calls.filter(call => call.type === 'send' && call.content?.delete).at(-1);
      assert.equal(deleteOwnCall.content.delete.id, ownDeleteTarget.ids[0]);
      assert.equal(store.getMessageRow(botId, chatJid, ownDeleteTarget.ids[0]).deleted, 1);
      store.recordMessage({
        botId, chatJid, chatKind: 'direct', id: 'D_OTHER', fromMe: false, senderId: chatJid,
        timestamp: nowSec * 1000 + 5, receivedAt: nowSec * 1000 + 5, type: 'text', text: 'orang lain',
        raw: JSON.stringify({ key: { remoteJid: chatJid, fromMe: false, id: 'D_OTHER' }, message: { conversation: 'orang lain' } }),
      });
      await assert.rejects(
        () => manager.deleteMessageForEveryone(botId, chatJid, 'D_OTHER'),
        error => error.status === 403 && error.code === 'delete-everywhere-forbidden',
      );
      await manager.deleteMessageForEveryone(botId, actionGroup, 'AM1');
      assert.equal(store.getMessageRow(botId, actionGroup, 'AM1').deleted, 1);
    } finally {
      await manager.close();
    }
  } finally {
    store.close();
    rmSync(root, { recursive: true, force: true });
  }
});
