import QRCode from 'qrcode';

import { AppError, badRequest, notFound } from './errors.mjs';
import { JID_PATTERN, MEDIA_TYPES, MESSAGE_ID_PATTERN, safeFileName } from './manager.mjs';

const BOT_ID_PATTERN = /^whatsapp_[a-f0-9]{24}$/;
const MAX_QR_CACHE = 16;

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function limitParam(value, fallback, max) {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) return fallback;
  return Math.min(Math.floor(number), max);
}

function optionalTimestamp(value) {
  if (value === null || value === undefined || value === '') return null;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : null;
}

function decodeDataUrlOrBase64(value) {
  if (typeof value !== 'string' || !value) throw badRequest('data base64 wajib diisi', 'invalid-media-data');
  let base64 = value;
  const marker = base64.indexOf('base64,');
  if (base64.startsWith('data:') && marker !== -1) base64 = base64.slice(marker + 'base64,'.length);
  base64 = base64.replace(/\s+/g, '');
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(base64)) throw badRequest('data base64 tidak valid', 'invalid-media-data');
  let buffer;
  try {
    buffer = Buffer.from(base64, 'base64');
  } catch {
    throw badRequest('data base64 tidak valid', 'invalid-media-data');
  }
  if (buffer.length === 0) throw badRequest('Data media kosong', 'invalid-media-data');
  return buffer;
}

function accountDto(account, qrDataUrl) {
  const { qrValue, ...rest } = account;
  return { ...rest, ...(qrDataUrl ? { qrCodeDataUrl: qrDataUrl } : {}) };
}

export function createService({ manager, store, settings, dataDir, version = '0.1.0', logger = console }) {
  const qrCache = new Map();

  async function encodeQr(value) {
    if (typeof value !== 'string' || !value) return null;
    let cached = qrCache.get(value);
    if (cached) return cached;
    cached = QRCode.toDataURL(value, {
      type: 'image/png',
      errorCorrectionLevel: 'M',
      margin: 2,
      width: 320,
    }).catch((error) => {
      qrCache.delete(value);
      throw new AppError(500, 'qr-encode-failed', `Gagal membuat QR: ${error?.message ?? error}`);
    });
    if (qrCache.size >= MAX_QR_CACHE) qrCache.delete(qrCache.keys().next().value);
    qrCache.set(value, cached);
    return cached;
  }

  async function attemptDto(attempt) {
    if (!attempt) return null;
    const { qrValue, ...rest } = attempt;
    const qrCodeDataUrl = qrValue ? await encodeQr(qrValue) : null;
    return { ...rest, ...(qrCodeDataUrl ? { qrCodeDataUrl } : {}) };
  }

  function requireAccount(botId) {
    if (typeof botId !== 'string' || !BOT_ID_PATTERN.test(botId)) {
      throw badRequest('botId tidak valid', 'invalid-account');
    }
    const account = manager.getAccount(botId);
    if (!account) throw notFound('Akun WhatsApp tidak ditemukan', 'unknown-account');
    return account;
  }

  function requireChatJid(jid) {
    if (typeof jid !== 'string' || !JID_PATTERN.test(jid)) {
      throw badRequest('chatJid tidak valid', 'invalid-target');
    }
    return jid;
  }

  return {
    version,
    dataDir,

    async accounts() {
      const accounts = [];
      for (const account of manager.listAccounts()) {
        const qrDataUrl = account.qrValue ? await encodeQr(account.qrValue) : null;
        accounts.push(accountDto(account, qrDataUrl));
      }
      const provisioning = await attemptDto(manager.currentProvisioning?.() ?? null);
      return {
        accounts,
        totals: {
          configured: accounts.length,
          connected: accounts.filter(account => account.connected).length,
        },
        provisioning: provisioning && ['starting', 'pending', 'connecting'].includes(provisioning.status)
          ? provisioning : null,
      };
    },

    async beginProvision() {
      const attempt = await manager.startProvision();
      return attemptDto(attempt);
    },

    async pollProvision(attemptId) {
      if (typeof attemptId !== 'string' || !/^[a-f0-9]{24}$/.test(attemptId)) {
        throw notFound('Sesi pairing tidak ditemukan', 'unknown-provisioning');
      }
      return attemptDto(manager.pollProvision(attemptId));
    },

    async cancelProvision(attemptId) {
      if (typeof attemptId !== 'string' || !/^[a-f0-9]{24}$/.test(attemptId)) {
        throw notFound('Sesi pairing tidak ditemukan', 'unknown-provisioning');
      }
      return attemptDto(await manager.cancelProvision(attemptId));
    },

    async reconnectAccount(botId) {
      requireAccount(botId);
      const account = await manager.reconnectAccount(botId);
      const qrCodeDataUrl = account.qrValue ? await encodeQr(account.qrValue) : null;
      return accountDto(account, qrCodeDataUrl);
    },

    async deleteAccount(botId) {
      requireAccount(botId);
      return manager.removeAccount(botId);
    },

    async accountStatus(botId) {
      const account = requireAccount(botId);
      const qrCodeDataUrl = account.qrValue ? await encodeQr(account.qrValue) : null;
      return accountDto(account, qrCodeDataUrl);
    },

    async waitForChanges(botId, since = null, timeoutMs = 20000) {
      requireAccount(botId);
      return manager.waitForChanges(botId, since, timeoutMs);
    },

    async chats(botId, { q = '', limit } = {}) {
      requireAccount(botId);
      return { chats: store.listChats(botId, { q: typeof q === 'string' ? q.trim() : '', limit: limitParam(limit, 200, 1000) }) };
    },

    async messages(botId, chatJid, { limit, before, q = '' } = {}) {
      requireAccount(botId);
      requireChatJid(chatJid);
      chatJid = store.canonicalChatJid(botId, chatJid);
      if (typeof q === 'string' && q.trim()) {
        return {
          messages: store.searchMessages(botId, chatJid, q, {
            limit: limitParam(limit, 100, 200),
          }),
          hasMore: false,
          query: q,
        };
      }
      const result = store.listMessages(botId, chatJid, {
        limit: limitParam(limit, 50, 500),
        before: optionalTimestamp(before),
      });
      return { ...result, chat: store.getChat(botId, chatJid) };
    },

    async sendText(botId, chatJid, payload) {
      requireAccount(botId);
      requireChatJid(chatJid);
      if (!isRecord(payload)) throw badRequest('Body harus berupa objek JSON');
      const { text, replyTo = null, format = 'plain', mentions = null } = payload;
      return manager.sendText(botId, chatJid, { text, replyTo, format, mentions });
    },

    async sendMedia(botId, chatJid, payload) {
      requireAccount(botId);
      requireChatJid(chatJid);
      if (!isRecord(payload)) throw badRequest('Body harus berupa objek JSON');
      const {
        kind, data, mimetype = '', fileName = '', caption = '', replyTo = null, ptt = false,
      } = payload;
      if (!MEDIA_TYPES.has(kind)) {
        throw badRequest('kind harus image, video, audio, document, atau sticker', 'invalid-media-kind');
      }
      if (Buffer.byteLength(String(data ?? ''), 'base64') > 64 * 1024 * 1024) {
        throw new AppError(413, 'payload-too-large', 'Ukuran media melebihi 64 MB');
      }
      const buffer = decodeDataUrlOrBase64(data);
      if (buffer.length > 64 * 1024 * 1024) {
        throw new AppError(413, 'payload-too-large', 'Ukuran media melebihi 64 MB');
      }
      return manager.sendMedia(botId, chatJid, {
        kind,
        buffer,
        mimetype: typeof mimetype === 'string' ? mimetype : '',
        fileName: typeof fileName === 'string' ? fileName : '',
        caption: typeof caption === 'string' ? caption : '',
        replyTo: typeof replyTo === 'string' && replyTo ? replyTo : null,
        ptt: ptt === true,
      });
    },

    async sendAlbum(botId, chatJid, payload) {
      requireAccount(botId);
      requireChatJid(chatJid);
      if (!isRecord(payload)) throw badRequest('Body harus berupa objek JSON');
      const { items, caption = '', replyTo = null } = payload;
      if (!Array.isArray(items) || items.length < 2 || items.length > 10) {
        throw badRequest('Album harus berisi 2 sampai 10 media', 'invalid-album');
      }
      const media = items.map((item) => {
        if (!isRecord(item)) throw badRequest('Item album tidak valid', 'invalid-album');
        const { kind, data, mimetype = '', fileName = '' } = item;
        if (kind !== 'image' && kind !== 'video') {
          throw badRequest('Album hanya mendukung foto dan video', 'invalid-album-kind');
        }
        if (Buffer.byteLength(String(data ?? ''), 'base64') > 64 * 1024 * 1024) {
          throw new AppError(413, 'payload-too-large', 'Ukuran media melebihi 64 MB');
        }
        const buffer = decodeDataUrlOrBase64(data);
        if (buffer.length === 0) throw badRequest('Data media kosong');
        if (buffer.length > 64 * 1024 * 1024) {
          throw new AppError(413, 'payload-too-large', 'Ukuran media melebihi 64 MB');
        }
        return {
          kind,
          buffer,
          mimetype: typeof mimetype === 'string' ? mimetype : '',
          fileName: typeof fileName === 'string' ? fileName : '',
        };
      });
      return manager.sendAlbum(botId, chatJid, {
        items: media,
        caption: typeof caption === 'string' ? caption : '',
        replyTo: typeof replyTo === 'string' && replyTo ? replyTo : null,
      });
    },

    async editMessage(botId, chatJid, messageId, payload) {
      requireAccount(botId);
      requireChatJid(chatJid);
      if (typeof messageId !== 'string' || !MESSAGE_ID_PATTERN.test(messageId)) {
        throw badRequest('messageId tidak valid');
      }
      if (!isRecord(payload)) throw badRequest('Body harus berupa objek JSON');
      return manager.editMessage(botId, chatJid, messageId, payload.text);
    },

    async messageEdits(botId, chatJid, messageId) {
      requireAccount(botId);
      requireChatJid(chatJid);
      if (typeof messageId !== 'string' || !MESSAGE_ID_PATTERN.test(messageId)) {
        throw badRequest('messageId tidak valid');
      }
      return manager.messageEdits(botId, chatJid, messageId);
    },

    async forwardMessage(botId, chatJid, messageId, payload) {
      requireAccount(botId);
      requireChatJid(chatJid);
      if (typeof messageId !== 'string' || !MESSAGE_ID_PATTERN.test(messageId)) {
        throw badRequest('messageId tidak valid');
      }
      if (!isRecord(payload)) throw badRequest('Body harus berupa objek JSON');
      return manager.forwardMessage(botId, chatJid, messageId, {
        target: payload.target ?? null,
        targets: payload.targets ?? [],
      });
    },

    async react(botId, chatJid, messageId, payload) {
      requireAccount(botId);
      requireChatJid(chatJid);
      if (typeof messageId !== 'string' || !MESSAGE_ID_PATTERN.test(messageId)) {
        throw badRequest('messageId tidak valid');
      }
      if (!isRecord(payload)) throw badRequest('Body harus berupa objek JSON');
      return manager.reactMessage(botId, chatJid, messageId, { emoji: payload.emoji });
    },

    async markRead(botId, chatJid, payload = {}) {
      requireAccount(botId);
      requireChatJid(chatJid);
      const messageIds = isRecord(payload) && Array.isArray(payload.messageIds)
        ? payload.messageIds : null;
      if (messageIds && messageIds.some(id => typeof id !== 'string' || !MESSAGE_ID_PATTERN.test(id))) {
        throw badRequest('messageIds tidak valid');
      }
      return manager.markRead(botId, chatJid, { messageIds });
    },

    async typing(botId, chatJid, payload = {}) {
      requireAccount(botId);
      requireChatJid(chatJid);
      const state = isRecord(payload) && typeof payload.state === 'string' ? payload.state : 'paused';
      return manager.setTyping(botId, chatJid, state);
    },

    async deleteMessage(botId, chatJid, messageId) {
      requireAccount(botId);
      requireChatJid(chatJid);
      if (typeof messageId !== 'string' || !MESSAGE_ID_PATTERN.test(messageId)) {
        throw badRequest('messageId tidak valid');
      }
      return manager.deleteMessageForMe(botId, chatJid, messageId);
    },

    async deleteMessageForEveryone(botId, chatJid, messageId) {
      requireAccount(botId);
      requireChatJid(chatJid);
      if (typeof messageId !== 'string' || !MESSAGE_ID_PATTERN.test(messageId)) {
        throw badRequest('messageId tidak valid');
      }
      return manager.deleteMessageForEveryone(botId, chatJid, messageId);
    },

    async mediaFile(botId, chatJid, messageId) {
      requireAccount(botId);
      requireChatJid(chatJid);
      if (typeof messageId !== 'string' || !MESSAGE_ID_PATTERN.test(messageId)) {
        throw badRequest('messageId tidak valid');
      }
      return manager.getMediaFile(botId, chatJid, messageId);
    },

    async chatInfo(botId, jid) {
      requireAccount(botId);
      requireChatJid(jid);
      return manager.getChatInfo(botId, jid);
    },

    async setPinned(botId, chatJid, payload) {
      requireAccount(botId);
      requireChatJid(chatJid);
      if (!isRecord(payload)) throw badRequest('Body harus berupa objek JSON');
      return manager.setChatPinned(botId, chatJid, payload.pinned);
    },

    async setArchived(botId, chatJid, payload) {
      requireAccount(botId);
      requireChatJid(chatJid);
      if (!isRecord(payload)) throw badRequest('Body harus berupa objek JSON');
      return manager.setChatArchived(botId, chatJid, payload.archived);
    },

    async statuses(botId) {
      requireAccount(botId);
      const statuses = store.listStatuses(botId);
      const bySender = new Map();
      for (const status of statuses) {
        const key = status.senderId || '';
        let group = bySender.get(key);
        if (!group) {
          group = {
            senderId: status.senderId,
            senderName: status.senderName || '',
            fromMe: status.fromMe,
            latestAt: status.timestamp,
            items: [],
          };
          bySender.set(key, group);
        }
        group.items.push(status);
        if (status.timestamp > group.latestAt) group.latestAt = status.timestamp;
        if (status.senderName) group.senderName = status.senderName;
        if (status.fromMe) group.fromMe = true;
      }
      const groups = [...bySender.values()].sort((a, b) => (Number(b.fromMe) - Number(a.fromMe)) || (b.latestAt - a.latestAt));
      return { groups };
    },

    async sendStatus(botId, payload) {
      requireAccount(botId);
      if (!isRecord(payload)) throw badRequest('Body harus berupa objek JSON');
      return manager.sendStatus(botId, payload);
    },

    async deleteStatus(botId, id) {
      requireAccount(botId);
      if (typeof id !== 'string' || !MESSAGE_ID_PATTERN.test(id)) throw badRequest('statusId tidak valid');
      return manager.deleteStatus(botId, id);
    },

    async replyStatus(botId, id, payload) {
      requireAccount(botId);
      if (typeof id !== 'string' || !MESSAGE_ID_PATTERN.test(id)) throw badRequest('statusId tidak valid');
      if (!isRecord(payload)) throw badRequest('Body harus berupa objek JSON');
      return manager.replyStatus(botId, id, { text: payload.text });
    },

    async viewStatus(botId, id) {
      requireAccount(botId);
      if (typeof id !== 'string' || !MESSAGE_ID_PATTERN.test(id)) throw badRequest('statusId tidak valid');
      return manager.markStatusViewed(botId, id);
    },

    async statusMediaFile(botId, id) {
      requireAccount(botId);
      if (typeof id !== 'string' || !MESSAGE_ID_PATTERN.test(id)) throw badRequest('statusId tidak valid');
      return manager.getStatusMediaFile(botId, id);
    },

    async refreshContacts(botId) {
      requireAccount(botId);
      return manager.refreshContacts(botId);
    },

    async avatarFile(botId, jid) {
      requireAccount(botId);
      requireChatJid(jid);
      const file = await manager.getAvatar(botId, jid);
      if (!file) throw new AppError(404, 'no-avatar', 'Foto profil tidak tersedia');
      return file;
    },

    async media(botId, { kind = '', limit, before, q = '' } = {}) {
      requireAccount(botId);
      if (kind && !['image', 'video', 'audio', 'document', 'sticker'].includes(kind)) {
        throw badRequest('kind media tidak valid');
      }
      return store.listMedia(botId, {
        kind,
        limit: limitParam(limit, 60, 200),
        before: optionalTimestamp(before),
        q: typeof q === 'string' ? q : '',
      });
    },

    async contacts(botId, { q = '', limit } = {}) {
      requireAccount(botId);
      return { contacts: store.listContacts(botId, {
        q: typeof q === 'string' ? q.trim() : '',
        limit: limitParam(limit, 300, 5000),
      }) };
    },

    async groups(botId, { q = '' } = {}) {
      requireAccount(botId);
      const contacts = store.listContacts(botId, { q: typeof q === 'string' ? q.trim() : '', limit: 500 });
      return { groups: contacts.filter(entry => entry.kind === 'group') };
    },

    async groupInfo(botId, jid) {
      requireAccount(botId);
      requireChatJid(jid);
      return manager.getGroupInfo(botId, jid);
    },

    async updateGroupParticipant(botId, jid, payload) {
      requireAccount(botId);
      requireChatJid(jid);
      if (!isRecord(payload)) throw badRequest('Body harus berupa objek JSON');
      if (typeof payload.participant !== 'string' || !JID_PATTERN.test(payload.participant)) {
        throw badRequest('participant tidak valid');
      }
      return manager.updateGroupParticipant(botId, jid, payload.participant, payload.action);
    },

    async search(botId, { q = '', limit } = {}) {
      requireAccount(botId);
      const term = typeof q === 'string' ? q.trim() : '';
      if (!term) return { messages: [], contacts: [] };
      return {
        messages: store.searchMessages(botId, term, limitParam(limit, 50, 200)),
        contacts: store.listContacts(botId, { q: term, limit: 20 }),
      };
    },

    async exportChat(botId, chatJid, format = 'json') {
      requireAccount(botId);
      requireChatJid(chatJid);
      if (format !== 'json' && format !== 'txt') throw badRequest('format harus json atau txt');
      const messages = store.exportMessages(botId, chatJid);
      const chat = store.getChat(botId, chatJid);
      const safe = (chat?.name || chatJid).replace(/[^A-Za-z0-9._-]+/g, '_').slice(0, 40) || 'chat';
      if (format === 'json') {
        return {
          format,
          filename: `whatsapp-${safe}.json`,
          mimetype: 'application/json; charset=utf-8',
          content: JSON.stringify({ exportedAt: new Date().toISOString(), chat: chat ?? { jid: chatJid }, messages }, null, 2),
        };
      }
      const lines = [];
      for (const message of messages) {
        const when = new Date(message.timestamp).toISOString();
        const who = message.fromMe ? 'Me' : (message.senderName || message.senderId || 'Unknown');
        let body = message.text || '';
        if (message.type !== 'text') {
          const label = message.media?.name ? `${message.type} ${message.media.name}` : message.type;
          body = body ? `[${label}] ${body}` : `[${label}]`;
        }
        if (message.replyTo?.text) body = `> ${String(message.replyTo.text).split('\n').join('\n> ')}\n${body}`;
        lines.push(`[${when}] ${who}: ${body}`);
      }
      return {
        format,
        filename: `whatsapp-${safe}.txt`,
        mimetype: 'text/plain; charset=utf-8',
        content: lines.join('\n'),
      };
    },

    settingsInfo() {
      const value = settings.get();
      return {
        version,
        dataDir,
        autoStart: value.autoStart,
        apiBase: '/api/personal-whatsapp/v1',
      };
    },

    rotateToken() {
      return { apiToken: settings.rotateToken() };
    },

    apiIndex() {
      return {
        name: 'Personal WhatsApp',
        version,
        auth: 'Authorization: Bearer <apiToken>',
        endpoints: [
          'GET /accounts',
          'POST /accounts/provision',
          'GET /accounts/provision/:attemptId',
          'POST /accounts/provision/:attemptId/cancel',
          'GET /accounts/:botId',
          'POST /accounts/:botId/reconnect',
          'DELETE /accounts/:botId',
          'GET /accounts/:botId/chats?q=&limit=',
          'GET /accounts/:botId/chats/:jid/messages?limit=&before=&q=',
          'POST /accounts/:botId/chats/:jid/messages {text,replyTo?,format?}',
          'POST /accounts/:botId/chats/:jid/messages/:messageId/edit {text}',
          'GET /accounts/:botId/chats/:jid/messages/:messageId/edits',
          'POST /accounts/:botId/chats/:jid/messages/:messageId/react {emoji}',
          'GET /accounts/:botId/chats/:jid/info',
          'POST /accounts/:botId/chats/:jid/pin {pinned}',
          'POST /accounts/:botId/chats/:jid/archive {archived}',
          'POST /accounts/:botId/chats/:jid/media {kind,data,mimetype?,fileName?,caption?,replyTo?,ptt?}',
          'GET /accounts/:botId/statuses',
          'POST /accounts/:botId/statuses {text,kind?,data?,mimetype?,caption?,recipients?}',
          'DELETE /accounts/:botId/statuses/:id',
          'POST /accounts/:botId/statuses/:id/view',
          'GET /accounts/:botId/statuses/:id/media',
          'POST /accounts/:botId/chats/:jid/read {messageIds?}',
          'POST /accounts/:botId/chats/:jid/typing {state}',
          'GET /accounts/:botId/chats/:jid/export?format=json|txt',
          'GET /accounts/:botId/messages/:chatJid/:messageId/media',
          'GET /accounts/:botId/avatars/:jid',
          'DELETE /accounts/:botId/chats/:chatJid/messages/:messageId',
          'GET /accounts/:botId/media?kind=&limit=&before=',
          'GET /accounts/:botId/contacts?q=&limit=',
          'POST /accounts/:botId/contacts/refresh',
          'GET /accounts/:botId/groups',
          'GET /accounts/:botId/groups/:jid',
          'GET /accounts/:botId/search?q=',
          'GET /settings',
        ],
      };
    },
  };
}

export { safeFileName };
