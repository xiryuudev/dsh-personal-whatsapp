import test from 'node:test';
import assert from 'node:assert/strict';
import { createCipheriv, hkdfSync, randomBytes } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { proto } from '@whiskeysockets/baileys';

import { WhatsappConfigStore, deriveWhatsappBotId } from '../src/channels/whatsapp/config-store.mjs';
import { WhatsappManager } from '../plugin-src/host/manager.mjs';
import { Store } from '../plugin-src/host/store.mjs';

const silentLogger = { info() {}, warn() {}, error() {} };
const nowSec = Math.floor(Date.now() / 1000);
const tick = () => new Promise(resolve => setTimeout(resolve, 10));

function makeSession(accountJid, onCreate) {
  return (opts) => {
    const state = { handlers: {}, calls: [], closed: false, opts };
    let resolveReady;
    const ready = new Promise((resolve) => { resolveReady = resolve; });
    const socket = {
      ev: { on(event, fn) { state.handlers[event] = fn; } },
      sendMessage: async (jid, content, options) => {
        state.calls.push({ jid, content, options });
        return { key: { remoteJid: jid, fromMe: true, id: `SENT${state.calls.length}` }, message: content, messageTimestamp: nowSec };
      },
      readMessages: async () => {},
      sendPresenceUpdate: async () => {},
      profilePictureUrl: async () => null,
      updateMediaMessage: async message => message,
      resyncAppState: async () => {},
      groupFetchAllParticipating: async () => ({}),
      groupMetadata: async jid => ({ id: jid, subject: 'G', desc: '', participants: [] }),
    };
    const session = {
      socket, ready, state,
      close: async () => { state.closed = true; },
      logout: async () => { state.closed = true; },
      resolveReady: (value) => resolveReady(value ?? { accountJid, name: 'Bot' }),
    };
    onCreate?.(session);
    return session;
  };
}

function encryptEdit({ secret, targetId, origSender, modSender, text }) {
  const info = Buffer.concat([
    Buffer.from(targetId), Buffer.from(origSender), Buffer.from(modSender), Buffer.from('Message Edit'),
  ]);
  const key = Buffer.from(hkdfSync('sha256', secret, Buffer.alloc(0), info, 32));
  const iv = randomBytes(12);
  const plaintext = proto.Message.encode(proto.Message.create({
    protocolMessage: {
      type: proto.Message.ProtocolMessage.Type.MESSAGE_EDIT,
      editedMessage: proto.Message.create({ conversation: text }),
    },
  })).finish();
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  cipher.setAAD(Buffer.alloc(0));
  const payload = Buffer.concat([cipher.update(plaintext), cipher.final(), cipher.getAuthTag()]);
  return { encIv: iv.toString('base64'), encPayload: payload.toString('base64') };
}

test('edit own message sends WhatsApp edit and keeps previous version', async () => {
  const root = mkdtempSync(join(tmpdir(), 'dpwa-edit-'));
  const dataDir = join(root, 'data');
  const store = new Store(join(dataDir, 'store.sqlite'));
  const configStore = new WhatsappConfigStore(join(dataDir, 'config.json'));
  const accountJid = '628000000001@s.whatsapp.net';
  const chatJid = '628111111111@s.whatsapp.net';
  const botId = deriveWhatsappBotId(accountJid);
  try {
    await configStore.load();
    await configStore.save({
      botId, accountJid, authDirectory: '11111111-1111-4111-8111-111111111111',
      name: 'Bot', createdAt: new Date().toISOString(), connectedAt: null,
    });
    const sessions = [];
    const manager = new WhatsappManager({
      dataDir, store, configStore, logger: silentLogger,
      createSession: async (opts) => {
        const session = makeSession(accountJid)(opts);
        sessions.push(session);
        session.resolveReady();
        return session;
      },
    });
    try {
      await manager.start();
      await tick();
      assert.equal(manager.getAccount(botId).state, 'connected');

      store.recordMessage({
        botId, chatJid, chatKind: 'direct', id: 'M1', fromMe: true, senderId: accountJid,
        timestamp: nowSec * 1000, receivedAt: nowSec * 1000, type: 'text', text: 'lama',
        raw: JSON.stringify({
          key: { remoteJid: chatJid, fromMe: true, id: 'M1' },
          message: { conversation: 'lama', messageContextInfo: { messageSecret: randomBytes(32).toString('base64') } },
          messageTimestamp: nowSec,
        }),
      });

      const edited = await manager.editMessage(botId, chatJid, 'M1', 'baru');
      assert.equal(edited.message.text, 'baru');
      assert.equal(edited.message.editCount, 1);
      assert.ok(edited.message.editedAt > 0);
      const sendCall = sessions[0].state.calls.at(-1);
      assert.deepEqual(sendCall.content, { text: 'baru', edit: { remoteJid: chatJid, fromMe: true, id: 'M1' } });
      assert.equal(sendCall.jid, chatJid);
      const history = manager.messageEdits(botId, chatJid, 'M1');
      assert.equal(history.edits.length, 1);
      assert.equal(history.edits[0].text, 'lama');
      // an echo of the same edit must not duplicate history
      store.applyEdit(botId, chatJid, 'M1', { text: 'baru', type: 'text', editedAt: Date.now() });
      assert.equal(store.getMessage(botId, chatJid, 'M1').editCount, 1);

      // classic protocol edit event from another device updates in place
      sessions[0].state.handlers['messages.update']([{
        key: { remoteJid: chatJid, fromMe: true, id: 'M1' },
        update: {
          message: { editedMessage: { message: { conversation: 'dari hp' } } },
          messageTimestamp: nowSec + 5,
        },
      }]);
      const afterClassic = store.getMessage(botId, chatJid, 'M1');
      assert.equal(afterClassic.text, 'dari hp');
      assert.equal(afterClassic.editCount, 2);
      assert.deepEqual(manager.messageEdits(botId, chatJid, 'M1').edits.map(e => e.text), ['lama', 'baru']);

      await assert.rejects(() => manager.editMessage(botId, chatJid, 'M1', '   '), error => error.code === 'empty-text');
    } finally {
      await manager.close();
    }
  } finally {
    store.close();
    rmSync(root, { recursive: true, force: true });
  }
});

test('incoming secretEncryptedMessage MESSAGE_EDIT decrypts and updates target', async () => {
  const root = mkdtempSync(join(tmpdir(), 'dpwa-secret-edit-'));
  const dataDir = join(root, 'data');
  const store = new Store(join(dataDir, 'store.sqlite'));
  const configStore = new WhatsappConfigStore(join(dataDir, 'config.json'));
  const accountJid = '628000000001@s.whatsapp.net';
  const groupJid = '120363000000000000@g.us';
  const botId = deriveWhatsappBotId(accountJid);
  try {
    await configStore.load();
    await configStore.save({
      botId, accountJid, authDirectory: '11111111-1111-4111-8111-111111111111',
      name: 'Bot', createdAt: new Date().toISOString(), connectedAt: null,
    });
    const sessions = [];
    const manager = new WhatsappManager({
      dataDir, store, configStore, logger: silentLogger,
      createSession: async (opts) => {
        const session = makeSession(accountJid)(opts);
        sessions.push(session);
        session.resolveReady();
        return session;
      },
    });
    try {
      await manager.start();
      await tick();
      const senderLid = '178537847902451@lid';
      const secret = randomBytes(32);
      store.recordMessage({
        botId, chatJid: groupJid, chatKind: 'group', id: 'TARGET1', fromMe: false, senderId: senderLid,
        senderName: 'Abid', timestamp: nowSec * 1000, receivedAt: nowSec * 1000, type: 'text', text: 'hilang dimana kak?',
        raw: JSON.stringify({
          key: { remoteJid: groupJid, fromMe: false, id: 'TARGET1', participant: senderLid },
          message: {
            conversation: 'hilang dimana kak?',
            messageContextInfo: { messageSecret: secret.toString('base64') },
          },
          pushName: 'Abid', messageTimestamp: nowSec,
        }),
      });
      const encrypted = encryptEdit({
        secret, targetId: 'TARGET1', origSender: senderLid, modSender: senderLid, text: 'hilang dimana kak? (edit)',
      });
      const editPush = {
        key: { remoteJid: groupJid, fromMe: false, id: 'EDITPUSH1', participant: senderLid, participantAlt: '6282374751806@s.whatsapp.net' },
        message: {
          secretEncryptedMessage: {
            targetMessageKey: { remoteJid: groupJid, fromMe: false, id: 'TARGET1', participant: senderLid },
            encPayload: encrypted.encPayload,
            encIv: encrypted.encIv,
            secretEncType: 'MESSAGE_EDIT',
          },
        },
        pushName: 'Abid', messageTimestamp: nowSec + 30,
      };
      sessions[0].state.opts.onMessage(editPush);
      await tick();
      const updated = store.getMessage(botId, groupJid, 'TARGET1');
      assert.equal(updated.text, 'hilang dimana kak? (edit)');
      assert.equal(updated.editCount, 1);
      assert.ok(updated.editedAt > 0);
      const edits = manager.messageEdits(botId, groupJid, 'TARGET1').edits;
      assert.equal(edits.length, 1);
      assert.equal(edits[0].text, 'hilang dimana kak?');
      assert.equal(store.getMessageRow(botId, groupJid, 'EDITPUSH1'), undefined);
    } finally {
      await manager.close();
    }
  } finally {
    store.close();
    rmSync(root, { recursive: true, force: true });
  }
});
