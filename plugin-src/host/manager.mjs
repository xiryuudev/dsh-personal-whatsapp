import { createDecipheriv, createHash, hkdfSync, randomBytes, randomUUID } from 'node:crypto';
import {
  chmodSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';

import {
  downloadMediaMessage,
  jidNormalizedUser,
  normalizeMessageContent,
  openSqliteAuthStore,
  proto,
  useMultiFileAuthState,
} from '@whiskeysockets/baileys';

import { createWhatsappWebSession } from '../../src/channels/whatsapp/whatsapp-web-session.mjs';
import { deriveWhatsappBotId, maskWhatsappAccount } from '../../src/channels/whatsapp/config-store.mjs';
import { markdownToWhatsapp } from '../../src/channels/whatsapp/whatsapp-markdown.mjs';
import { AppError, badRequest, notFound, upstream } from './errors.mjs';
import { extensionForMime, normalizeMessage, normalizeStatus, parseRawMessage, quotedForRow, rawMediaDownloadable, splitMessageText } from './normalize.mjs';

const RECONNECT_DELAYS_MS = [1_000, 3_000, 5_000, 10_000, 30_000, 60_000];
const SEND_TIMEOUT_MS = 180_000;
const STATUS_SEND_TIMEOUT_MS = 180_000;
const STATUS_MEDIA_MAX_BYTES = 32 * 1024 * 1024;
const CHAT_INFO_TIMEOUT_MS = 8_000;
const MEDIA_DOWNLOAD_TIMEOUT_MS = 90_000;
const PROVISION_TTL_MS = 60_000;
const PROVISION_POLL_MS = 2_000;
const AVATAR_TTL_MS = 60 * 60 * 1000;
const AVATAR_NEGATIVE_TTL_MS = 5 * 60 * 1000;
const AVATAR_FETCH_TIMEOUT_MS = 15_000;
const MEDIA_TYPES = new Set(['image', 'video', 'audio', 'document', 'sticker']);
const JID_PATTERN = /^[A-Za-z0-9._:@-]{3,128}$/;
const MESSAGE_ID_PATTERN = /^[A-Za-z0-9._-]{1,128}$/;

function withTimeout(promise, ms, message) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(upstream(message ?? 'WhatsApp operation timed out', 'timeout', 504)), ms);
  });
  return Promise.race([Promise.resolve(promise), timeout]).finally(() => clearTimeout(timer));
}

function safeSegment(value, fallback = 'item') {
  const text = String(value ?? '').replace(/[^A-Za-z0-9._-]/g, '_').slice(0, 80);
  return text || fallback;
}

function safeFileName(value, fallback = 'document') {
  const text = String(value ?? '').replace(/[\\/\0\r\n]/g, '_').trim().slice(0, 160);
  return text || fallback;
}

function hardenDir(path) {
  mkdirSync(path, { recursive: true, mode: 0o700 });
  try { chmodSync(path, 0o700); } catch { /* ignore */ }
}

function decodeBytes(value) {
  if (Buffer.isBuffer(value)) return value;
  if (value instanceof Uint8Array) return Buffer.from(value);
  if (typeof value === 'string' && value) return Buffer.from(value, 'base64');
  if (value && typeof value === 'object' && Array.isArray(value.data)) return Buffer.from(value.data);
  return null;
}

function decodeBase64(value) {
  if (typeof value !== 'string' || !value) throw badRequest('data base64 wajib diisi', 'invalid-media-data');
  let base64 = value.trim();
  const marker = base64.indexOf('base64,');
  if (base64.startsWith('data:') && marker !== -1) base64 = base64.slice(marker + 'base64,'.length);
  base64 = base64.replace(/\s+/g, '');
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(base64)) throw badRequest('data base64 tidak valid', 'invalid-media-data');
  const buffer = Buffer.from(base64, 'base64');
  if (buffer.length === 0) throw badRequest('Data media kosong', 'invalid-media-data');
  return buffer;
}

function nonAdJid(jid) {
  return typeof jid === 'string' ? jid.replace(/:\d+(?=@)/, '') : '';
}

function rawTimestampMs(value, fallback = Date.now()) {
  if (value === null || value === undefined) return fallback;
  let seconds = value;
  if (typeof seconds === 'object' && typeof seconds.valueOf === 'function') seconds = Number(seconds.valueOf());
  else if (typeof seconds === 'string') seconds = Number(seconds);
  if (!Number.isFinite(seconds) || seconds <= 0) return fallback;
  return seconds > 1e12 ? Math.round(seconds) : Math.round(seconds * 1000);
}

function messageSecretFromRaw(rawText) {
  if (!rawText) return null;
  let raw;
  try { raw = JSON.parse(rawText); } catch { return null; }
  let content = raw?.message;
  const wrappers = [
    'ephemeralMessage', 'viewOnceMessage', 'viewOnceMessageV2', 'viewOnceMessageV2Extension',
    'documentWithCaptionMessage', 'editedMessage', 'associatedChildMessage', 'audioStickerMessage',
  ];
  for (let depth = 0; depth < 5 && content && typeof content === 'object'; depth += 1) {
    const wrapper = wrappers.find(key => content[key]?.message);
    if (!wrapper) break;
    content = content[wrapper].message;
  }
  const secret = content?.messageContextInfo?.messageSecret ?? raw?.message?.messageContextInfo?.messageSecret;
  const bytes = decodeBytes(secret);
  return bytes && bytes.length === 32 ? bytes : null;
}

function protoMessageText(message) {
  if (!message || typeof message !== 'object') return '';
  return message.conversation
    ?? message.extendedTextMessage?.text
    ?? message.imageMessage?.caption
    ?? message.videoMessage?.caption
    ?? message.documentMessage?.caption
    ?? '';
}

function protoMessageType(message) {
  if (!message || typeof message !== 'object') return null;
  if (message.imageMessage) return 'image';
  if (message.videoMessage) return 'video';
  if (message.audioMessage) return 'audio';
  if (message.documentMessage) return 'document';
  if (message.stickerMessage) return 'sticker';
  if (typeof message.conversation === 'string' || message.extendedTextMessage) return 'text';
  return null;
}

function pickRealName(name, notify) {
  const primary = typeof name === 'string' ? name.trim() : '';
  const secondary = typeof notify === 'string' ? notify.trim() : '';
  const masked = (value) => !value || /[∙•]/.test(value) || /^\+?[\d\s().-]+$/.test(value);
  if (primary && !masked(primary)) return primary;
  if (secondary && !masked(secondary)) return secondary;
  return primary || secondary;
}

function normalizeLid(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  const text = value.trim();
  if (text.includes('@')) return text.endsWith('@lid') && JID_PATTERN.test(text) ? text : null;
  return /^\d+$/.test(text) ? `${text}@lid` : null;
}

function normalizePn(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  const text = value.trim();
  if (text.includes('@')) return text.endsWith('@s.whatsapp.net') && JID_PATTERN.test(text) ? text : null;
  return /^\d+$/.test(text) ? `${text}@s.whatsapp.net` : null;
}

function removeDir(path) {
  try { rmSync(path, { recursive: true, force: true }); } catch { /* ignore */ }
}

function publicAccountError(error) {
  const code = typeof error?.code === 'string' ? error.code : 'connection-error';
  switch (code) {
    case 'logged-out':
      return 'Perangkat tertaut telah dihapus dari ponsel; tautkan ulang dengan QR.';
    case 'version-rejected':
      return 'Versi WhatsApp Web ditolak (405); coba reconnect.';
    case 'connection-closed':
      return 'Koneksi WhatsApp Web tertutup.';
    case 'relink-required':
      return 'Sesi perlu ditautkan ulang dengan QR.';
    default:
      return (error?.message || 'Koneksi WhatsApp gagal').slice(0, 300);
  }
}

function isInsideDir(parent, child) {
  const root = resolve(parent) + sep;
  const target = resolve(child);
  return target.startsWith(root);
}

export class WhatsappManager {
  #dataDir;
  #authRoot;
  #authDbPath;
  #mediaRoot;
  #store;
  #configStore;
  #logger;
  #autoStart;
  #createSession;
  #openAuthStore;
  #authStore = null;
  #authStorePromise = null;
  #authPrepareChain = Promise.resolve();
  #downloadMedia;
  #fetchImpl;
  #avatarNegative = new Map();
  #avatarInflight = new Map();
  #changeLog = new Map();
  #changeWaiters = new Map();
  #mediaInflight = new Map();
  #mediaWarmQueue = [];
  #mediaWarmSeen = new Set();
  #mediaWarmActive = 0;
  #unreadTimers = new Map();
  #runtimes = new Map();
  #provisionAttempt = null;
  #provisionInterval = null;
  #closed = false;
  #generation = 0;

  constructor({
    dataDir,
    store,
    configStore,
    logger = console,
    autoStart = true,
    createSession = createWhatsappWebSession,
    openAuthStore = openSqliteAuthStore,
    downloadMedia = downloadMediaMessage,
    fetchImpl = globalThis.fetch,
  }) {
    if (!dataDir || !store || !configStore) {
      throw new TypeError('WhatsappManager requires dataDir, store and configStore');
    }
    this.#dataDir = resolve(dataDir);
    this.#authRoot = join(this.#dataDir, 'auth');
    this.#authDbPath = join(this.#dataDir, 'auth-store.sqlite');
    this.#mediaRoot = join(this.#dataDir, 'media');
    this.#store = store;
    this.#configStore = configStore;
    this.#logger = logger;
    this.#autoStart = autoStart !== false;
    this.#createSession = createSession;
    this.#openAuthStore = openAuthStore;
    this.#downloadMedia = downloadMedia;
    this.#fetchImpl = fetchImpl;
    hardenDir(this.#authRoot);
    hardenDir(this.#mediaRoot);
  }

  async #getAuthStore() {
    if (this.#authStore) return this.#authStore;
    if (!this.#authStorePromise) {
      this.#authStorePromise = (async () => {
        const store = await this.#openAuthStore({ dbPath: this.#authDbPath, logger: this.#logger });
        for (const suffix of ['', '-wal', '-shm']) {
          try { chmodSync(`${this.#authDbPath}${suffix}`, 0o600); } catch { /* ignore */ }
        }
        this.#authStore = store;
        return store;
      })().catch((error) => {
        this.#authStorePromise = null;
        throw error;
      });
    }
    return this.#authStorePromise;
  }

  async #prepareAuthAccount(authId, legacyDir = null) {
    const run = this.#authPrepareChain.then(async () => {
      const store = await this.#getAuthStore();
      const accounts = await store.listAccounts();
      if (accounts.some(account => account.id === authId)) return;
      const sourceDir = legacyDir || join(this.#authRoot, authId);
      if (!existsSync(join(sourceDir, 'creds.json'))) return;
      const { state } = await useMultiFileAuthState(sourceDir);
      // Baileys 7.3 stored the account signature bytes as base64 strings;
      // 7.4's SQLite auth store device row requires Buffers.
      const account = state.creds?.account;
      if (account && typeof account === 'object') {
        for (const field of ['details', 'accountSignature', 'accountSignatureKey', 'deviceSignature']) {
          if (typeof account[field] === 'string') account[field] = Buffer.from(account[field], 'base64');
        }
      }
      await store.importAccount(authId, state);
      this.#logger.info?.(`[personal-whatsapp] migrated auth ${authId} to SQLite store`);
    });
    this.#authPrepareChain = run.catch(() => undefined);
    return run;
  }

  async #openAuthAccount(authId, legacyDir = null) {
    await this.#prepareAuthAccount(authId, legacyDir);
    const store = await this.#getAuthStore();
    return store.account(authId);
  }

  async #deleteAuthAccount(authId) {
    try {
      const store = await this.#getAuthStore();
      await store.deleteAccount(authId);
    } catch (error) {
      this.#logger.warn?.(`[personal-whatsapp] failed to delete auth ${authId}: ${error?.message ?? error}`);
    }
  }

  async start() {
    await this.#configStore.load();
    if (!this.#autoStart) return;
    const bots = this.#configStore.list();
    await Promise.allSettled(bots.map(bot => this.startAccount(bot.botId).catch((error) => {
      this.#logger.warn?.(`[personal-whatsapp] failed to start ${bot.botId}: ${error?.message ?? error}`);
    })));
  }

  async close() {
    this.#closed = true;
    for (const set of this.#changeWaiters.values()) {
      for (const waiter of [...set]) waiter.resolve();
    }
    this.#changeWaiters.clear();
    for (const timer of this.#unreadTimers.values()) clearTimeout(timer);
    this.#unreadTimers.clear();
    if (this.#provisionInterval) {
      clearInterval(this.#provisionInterval);
      this.#provisionInterval = null;
    }
    const attempt = this.#provisionAttempt;
    if (attempt) {
      attempt.closed = true;
      try { await attempt.session?.close?.(); } catch { /* ignore */ }
      attempt.session = null;
      if (!attempt.botId) await this.#deleteAuthAccount(attempt.authDirectory);
    }
    await Promise.allSettled([...this.#runtimes.keys()].map(botId => this.#stopRuntime(botId)));
    const pendingStore = this.#authStorePromise ? this.#authStorePromise.catch(() => null) : null;
    const store = this.#authStore || (pendingStore ? await pendingStore : null);
    if (store) {
      try {
        await store.close();
      } catch (error) {
        this.#logger.warn?.(`[personal-whatsapp] failed to close auth store: ${error?.message ?? error}`);
      }
    }
    this.#authStore = null;
    this.#authStorePromise = null;
  }

  // ---------------- status & accounts ----------------

  accountStatus(bot) {
    const rt = this.#runtimes.get(bot.botId);
    const state = rt?.status ?? 'offline';
    return {
      botId: bot.botId,
      name: bot.name || maskWhatsappAccount(bot.accountJid),
      accountJid: bot.accountJid,
      accountMasked: maskWhatsappAccount(bot.accountJid),
      createdAt: bot.createdAt ?? null,
      connectedAt: rt?.connectedAt ?? bot.connectedAt ?? null,
      connected: rt?.connected === true,
      state,
      qrValue: rt?.qrValue ?? null,
      qrRevision: rt?.qrRevision ?? 0,
      error: rt?.error ? { code: rt.errorCode ?? 'connection-error', message: rt.error } : null,
      stats: {
        messagesReceived: rt?.stats?.messagesReceived ?? 0,
        messagesSent: rt?.stats?.messagesSent ?? 0,
      },
      accessPolicy: {
        accessMode: bot.accessMode ?? 'open',
        allowedNumbers: bot.allowedNumbers ?? [],
      },
    };
  }

  listAccounts() {
    return this.#configStore.list().map(bot => this.accountStatus(bot));
  }

  getAccount(botId) {
    const bot = this.#configStore.get(botId);
    if (!bot) throw notFound('Akun WhatsApp tidak ditemukan', 'unknown-account');
    return this.accountStatus(bot);
  }

  async reconnectAccount(botId) {
    if (this.#closed) throw upstream('Plugin sedang ditutup', 'shutting-down', 503);
    const bot = this.#configStore.get(botId);
    if (!bot) throw notFound('Akun WhatsApp tidak ditemukan', 'unknown-account');
    await this.#stopRuntime(botId);
    await this.startAccount(botId);
    return this.getAccount(botId);
  }

  async removeAccount(botId) {
    const bot = this.#configStore.get(botId);
    if (!bot) throw notFound('Akun WhatsApp tidak ditemukan', 'unknown-account');
    const rt = this.#runtimes.get(botId);
    if (rt) {
      rt.closing = true;
      if (rt.reconnectTimer) clearTimeout(rt.reconnectTimer);
      try { await rt.session?.logout?.(); } catch { /* ignore */ }
      try { await rt.session?.close?.(); } catch { /* ignore */ }
      this.#runtimes.delete(botId);
    }
    await this.#configStore.remove(botId);
    await this.#deleteAuthAccount(bot.authDirectory);
    removeDir(join(this.#authRoot, bot.authDirectory));
    removeDir(join(this.#mediaRoot, botId));
    this.#store.deleteAccount(botId);
    return { ok: true, botId };
  }

  // ---------------- runtime lifecycle ----------------

  async startAccount(botId) {
    if (this.#closed) throw upstream('Plugin sedang ditutup', 'shutting-down', 503);
    const bot = this.#configStore.get(botId);
    if (!bot) throw notFound('Akun WhatsApp tidak ditemukan', 'unknown-account');
    const existing = this.#runtimes.get(botId);
    if (existing && !existing.closing) return this.accountStatus(bot);

    const authDir = join(this.#authRoot, bot.authDirectory);
    this.#importAuthLidMappings(botId, authDir);
    const generation = ++this.#generation;
    const abort = new AbortController();
    const rt = {
      botId,
      generation,
      status: 'connecting',
      connected: false,
      qrValue: null,
      qrRevision: 0,
      error: null,
      errorCode: null,
      startedAt: Date.now(),
      connectedAt: null,
      identity: null,
      session: null,
      abort,
      closing: false,
      reconnectAttempts: 0,
      reconnectTimer: null,
      stats: { messagesReceived: 0, messagesSent: 0 },
    };
    this.#runtimes.set(botId, rt);

    let session;
    let authState = null;
    try {
      authState = await this.#openAuthAccount(bot.authDirectory, authDir);
      session = await this.#createSession({
        authState,
        signal: abort.signal,
        logger: this.#logger,
        onQr: (qrValue) => {
          if (rt.closing || this.#runtimes.get(botId) !== rt) return;
          rt.qrValue = qrValue;
          rt.qrRevision += 1;
          rt.status = 'qr';
        },
        onMessage: (raw) => {
          if (rt.closing) return;
          try {
            this.#handleIncoming(botId, rt, raw);
          } catch (error) {
            this.#logger.warn?.(`[personal-whatsapp] failed to store inbound message: ${error?.message ?? error}`);
          }
        },
        onDisconnect: (info) => this.#handleDisconnect(botId, rt, info),
      });
    } catch (error) {
      if (authState?.close) {
        try { await authState.close(); } catch { /* ignore */ }
      }
      if (this.#runtimes.get(botId) === rt) {
        rt.status = 'error';
        rt.error = publicAccountError(error);
        rt.errorCode = error?.code ?? 'connection-error';
      }
      throw error;
    }
    if (rt.closing || this.#runtimes.get(botId) !== rt) {
      try { await session.close(); } catch { /* ignore */ }
      return this.getAccount(botId);
    }
    rt.session = session;
    this.#attachSocket(botId, rt, session);
    session.ready.then(
      identity => this.#onReady(botId, rt, session, identity),
      error => this.#onReadyError(botId, rt, error),
    );
    return this.getAccount(botId);
  }

  async #stopRuntime(botId) {
    const rt = this.#runtimes.get(botId);
    if (!rt) return;
    rt.closing = true;
    if (rt.reconnectTimer) {
      clearTimeout(rt.reconnectTimer);
      rt.reconnectTimer = null;
    }
    try { rt.abort?.abort?.(); } catch { /* ignore */ }
    try { await rt.session?.close?.(); } catch { /* ignore */ }
    if (this.#runtimes.get(botId) === rt) this.#runtimes.delete(botId);
  }

  #attachSocket(botId, rt, session) {
    const sock = session.socket;
    if (!sock?.ev) return;
    const guard = (event, handler) => {
      sock.ev.on(event, (...args) => {
        if (rt.closing || this.#closed) return;
        try { handler(...args); } catch (error) {
          this.#logger.warn?.(`[personal-whatsapp] ${event} handler failed: ${error?.message ?? error}`);
        }
      });
    };
    guard('contacts.upsert', contacts => this.#ingestContacts(botId, contacts));
    guard('contacts.update', contacts => this.#ingestContacts(botId, contacts));
    guard('lid-mapping.update', pair => this.#ingestLidPair(botId, pair?.lid, pair?.pn));
    guard('messages.update', updates => this.#handleMessageUpdates(botId, rt, updates));
    guard('messages.reaction', updates => this.#handleReactions(botId, rt, updates));
    guard('message-receipt.update', updates => this.#handleMessageReceipts(botId, updates));
    guard('chats.upsert', chats => this.#upsertChats(botId, chats));
    guard('chats.update', chats => this.#updateChats(botId, chats));
    guard('messaging-history.set', payload => this.#handleHistorySet(botId, rt, payload));
    const upsertGroups = (groups) => {
      if (!Array.isArray(groups)) return;
      for (const group of groups) {
        if (!group?.id) continue;
        this.#store.upsertGroup(botId, group.id, {
          subject: group.subject ?? '',
          description: group.desc ?? '',
          participants: Array.isArray(group.participants) ? group.participants.length : 0,
        });
      }
    };
    guard('groups.upsert', upsertGroups);
    guard('groups.update', upsertGroups);
  }

  #ingestLidPair(botId, left, right) {
    const a = normalizeLid(left) || normalizePn(left);
    const b = normalizeLid(right) || normalizePn(right);
    if (!a || !b) return;
    const lid = a.endsWith('@lid') ? a : b.endsWith('@lid') ? b : null;
    const pn = a.endsWith('@s.whatsapp.net') ? a : b.endsWith('@s.whatsapp.net') ? b : null;
    if (!lid || !pn) return;
    this.#store.upsertLidMapping(botId, lid, pn);
  }

  #importAuthLidMappings(botId, authDir) {
    let entries = [];
    try { entries = readdirSync(authDir); } catch { return 0; }
    let count = 0;
    for (const name of entries) {
      if (!name.startsWith('lid-mapping-') || !name.endsWith('.json')) continue;
      const stem = name.slice('lid-mapping-'.length, -'.json'.length);
      let value;
      try { value = JSON.parse(readFileSync(join(authDir, name), 'utf8')); } catch { continue; }
      if (typeof value !== 'string' || !/^\d+$/.test(value)) continue;
      const reverse = stem.endsWith('_reverse');
      const base = reverse ? stem.slice(0, -'_reverse'.length) : stem;
      if (!/^\d+$/.test(base)) continue;
      const lidUser = reverse ? base : value;
      const pnUser = reverse ? value : base;
      if (this.#store.upsertLidMapping(botId, `${lidUser}@lid`, `${pnUser}@s.whatsapp.net`)) count += 1;
    }
    if (count > 0) this.#store.backfillChatNames(botId);
    return count;
  }

  #ingestContacts(botId, contacts) {
    if (!Array.isArray(contacts)) return;
    for (const contact of contacts) {
      if (!contact?.id) continue;
      const name = [contact.name, contact.verifiedName]
        .find(value => typeof value === 'string' && value.trim())?.trim() ?? '';
      const notify = typeof contact.notify === 'string' ? contact.notify.trim() : '';
      if (!name && !notify) continue;
      const ids = new Set();
      for (const candidate of [contact.id, contact.lid, contact.phoneNumber]) {
        if (typeof candidate !== 'string' || !candidate.trim()) continue;
        const normalized = normalizeLid(candidate) || normalizePn(candidate);
        if (normalized) ids.add(normalized);
      }
      const lid = [...ids].find(id => id.endsWith('@lid'));
      const pn = [...ids].find(id => id.endsWith('@s.whatsapp.net'));
      if (lid && pn) this.#store.upsertLidMapping(botId, lid, pn);
      const realName = pickRealName(name, notify);
      for (const id of ids) {
        this.#store.upsertContact(botId, id, { name, notifyName: notify });
        if (realName) this.#store.setChatName(botId, id, realName);
      }
    }
  }

  #chatNameOf(chat) {
    return [chat?.name, chat?.displayName, chat?.subject]
      .find(value => typeof value === 'string' && value.trim())?.trim() ?? '';
  }

  #applyChatMetadata(botId, chat, { includeUnread = false } = {}) {
    if (!chat?.id || chat.id === 'status@broadcast' || chat.id.endsWith('@newsletter')) return null;
    const kind = chat.id.endsWith('@g.us') ? 'group' : 'direct';
    const canonicalId = kind === 'direct' ? this.#store.canonicalChatJid(botId, chat.id) : chat.id;
    const name = this.#chatNameOf(chat);
    if (kind === 'group' && name) this.#store.upsertGroup(botId, canonicalId, { subject: name });
    const seconds = Number(chat.conversationTimestamp);
    const timestamp = Number.isFinite(seconds) && seconds > 0 ? seconds * 1000 : undefined;
    const hasUnreadValue = includeUnread && chat.unreadCount !== null && chat.unreadCount !== undefined
      && Number.isFinite(Number(chat.unreadCount));
    const unreadCount = hasUnreadValue ? Math.floor(Number(chat.unreadCount)) : undefined;
    this.#store.applyChatMeta(botId, canonicalId, {
      kind,
      name,
      timestamp,
      unreadCount,
    });
    return canonicalId;
  }

  #upsertChats(botId, chats) {
    if (!Array.isArray(chats)) return;
    for (const chat of chats) this.#applyChatMetadata(botId, chat, { includeUnread: false });
  }

  #updateChats(botId, chats) {
    if (!Array.isArray(chats)) return;
    // App-state mark-read/unread actions can replay on every reconnect and
    // would wipe unread counts for chats with newer messages. Unread is kept
    // from history sync, live messages and explicit read actions instead.
    for (const chat of chats) this.#applyChatMetadata(botId, chat, { includeUnread: false });
  }

  #handleHistorySet(botId, rt, payload) {
    if (!payload || typeof payload !== 'object') return;
    const bot = this.#configStore.get(botId);
    const accountJid = rt.identity?.accountJid ?? bot?.accountJid ?? '';
    const chats = Array.isArray(payload.chats) ? payload.chats : [];
    const contacts = Array.isArray(payload.contacts) ? payload.contacts : [];
    const messages = Array.isArray(payload.messages) ? payload.messages : [];
    for (const pair of Array.isArray(payload.lidPnMappings) ? payload.lidPnMappings : []) {
      this.#ingestLidPair(botId, pair?.lid, pair?.pn);
    }
    for (const chat of chats) {
      if (!chat?.id) continue;
      if (chat.id.endsWith('@lid') && chat.pnJid) this.#ingestLidPair(botId, chat.id, chat.pnJid);
      if (chat.id.endsWith('@s.whatsapp.net') && chat.lidJid) this.#ingestLidPair(botId, chat.lidJid, chat.id);
    }
    if (contacts.length > 0) this.#ingestContacts(botId, contacts);
    let inserted = 0;
    for (const raw of messages) {
      try {
        if (raw?.key?.remoteJid === 'status@broadcast') {
          this.#recordIncomingStatus(botId, rt, raw, accountJid);
          continue;
        }
        if (this.#handleSecretEdit(botId, rt, raw)) continue;
        const normalized = this.#canonicalizeMessage(botId, normalizeMessage(raw, { botId, accountJid }));
        if (!normalized) continue;
        const fresh = this.#store.recordMessage({ ...normalized, isRead: true, imported: true });
        if (fresh) inserted += 1;
      } catch (error) {
        this.#logger.warn?.(`[personal-whatsapp] history message skipped: ${error?.message ?? error}`);
      }
    }
    let chatCount = 0;
    for (const chat of chats) {
      const canonicalId = this.#applyChatMetadata(botId, chat);
      if (!canonicalId) continue;
      this.#store.applyHistoryUnread(botId, canonicalId, Number(chat.unreadCount ?? 0));
      chatCount += 1;
    }
    this.#store.backfillChatNames(botId);
    this.#logger.info?.(
      `[personal-whatsapp] history sync (${payload.syncType ?? '?'}) ${botId}: ${chatCount} chats, ${inserted} new messages, ${contacts.length} contacts`,
    );
  }

  async #onReady(botId, rt, session, identity) {
    if (rt.closing || this.#closed || this.#runtimes.get(botId) !== rt) return;
    rt.connected = true;
    rt.status = 'connected';
    this.#notifyChange(botId, { kind: 'status' });
    rt.qrValue = null;
    rt.error = null;
    rt.errorCode = null;
    rt.connectedAt = new Date().toISOString();
    rt.reconnectAttempts = 0;
    rt.identity = identity;
    const bot = this.#configStore.get(botId);
    if (bot) {
      try {
        let botName = bot.name || '';
        const identityName = typeof identity?.name === 'string'
          && identity.name.trim() && identity.name.trim() !== 'WhatsApp' ? identity.name.trim() : '';
        if (!botName || botName === 'WhatsApp') {
          const phoneName = /^\d+@s\.whatsapp\.net$/.test(bot.accountJid ?? '')
            ? `+${bot.accountJid.split('@')[0]}` : '';
          botName = identityName || phoneName || botName || 'WhatsApp';
        }
        const nextBot = { ...bot, connectedAt: rt.connectedAt, ...(botName !== bot.name ? { name: botName } : {}) };
        await this.#configStore.save(nextBot);
        this.#store.upsertAccount({
          botId,
          name: botName,
          accountJid: bot.accountJid,
          authDirectory: bot.authDirectory,
          createdAt: bot.createdAt,
          connectedAt: rt.connectedAt,
        });
      } catch (error) {
        this.#logger.warn?.(`[personal-whatsapp] failed to persist connectedAt: ${error?.message ?? error}`);
      }
    }
    this.#store.backfillChatNames(botId);
    this.#processStoredSecretEdits(botId, rt);
    try {
      for (const mediaPath of this.#store.pruneStatuses()) {
        const absolute = resolve(this.#dataDir, mediaPath);
        if (isInsideDir(this.#mediaRoot, absolute)) rmSync(absolute, { force: true });
      }
    } catch { /* best effort */ }
    const sock = session.socket;
    if (typeof sock?.groupFetchAllParticipating === 'function') {
      void Promise.resolve(sock.groupFetchAllParticipating()).then((all) => {
        if (rt.closing || this.#closed) return;
        for (const group of Object.values(all ?? {})) {
          if (!group?.id) continue;
          this.#store.upsertGroup(botId, group.id, {
            subject: group.subject ?? '',
            description: group.desc ?? '',
            participants: Array.isArray(group.participants) ? group.participants.length : 0,
          });
        }
      }).catch(() => undefined);
    }
  }

  #onReadyError(botId, rt, error) {
    if (rt.closing || this.#closed || this.#runtimes.get(botId) !== rt) return;
    rt.connected = false;
    this.#notifyChange(botId, { kind: 'status' });
    rt.error = publicAccountError(error);
    rt.errorCode = error?.code === 'logged-out' ? 'logged-out' : (error?.code ?? 'connection-error');
    if (error?.code === 'logged-out') {
      rt.status = 'logged-out';
      rt.qrValue = null;
      return;
    }
    rt.status = 'error';
    this.#scheduleReconnect(botId, rt);
  }

  #handleDisconnect(botId, rt, { error, loggedOut } = {}) {
    if (rt.closing || this.#closed || this.#runtimes.get(botId) !== rt) return;
    rt.connected = false;
    rt.error = publicAccountError(error ?? Object.assign(new Error('Disconnected'), { code: 'connection-closed' }));
    rt.errorCode = loggedOut ? 'logged-out' : (error?.code ?? 'connection-closed');
    if (loggedOut) {
      rt.status = 'logged-out';
      rt.qrValue = null;
      return;
    }
    rt.status = 'error';
    this.#scheduleReconnect(botId, rt);
  }

  #scheduleReconnect(botId, rt) {
    if (rt.closing || this.#closed || rt.reconnectTimer) return;
    const delay = RECONNECT_DELAYS_MS[Math.min(rt.reconnectAttempts, RECONNECT_DELAYS_MS.length - 1)];
    rt.reconnectAttempts += 1;
    rt.status = 'reconnecting';
    rt.reconnectTimer = setTimeout(() => {
      rt.reconnectTimer = null;
      if (this.#closed || rt.closing || this.#runtimes.get(botId) !== rt) return;
      void (async () => {
        await this.#stopRuntime(botId);
        if (this.#closed) return;
        try {
          await this.startAccount(botId);
        } catch (error) {
          this.#logger.warn?.(`[personal-whatsapp] reconnect ${botId} failed: ${error?.message ?? error}`);
          const current = this.#runtimes.get(botId);
          if (current && !current.closing) this.#onReadyError(botId, current, error);
        }
      })();
    }, delay);
    rt.reconnectTimer.unref?.();
  }

  #canonicalizeMessage(botId, msg) {
    if (!msg) return msg;
    if (msg.chatKind === 'direct') {
      const canonical = this.#store.canonicalChatJid(botId, msg.chatJid);
      if (canonical !== msg.chatJid) {
        if (msg.senderId === msg.chatJid) msg.senderId = canonical;
        msg.chatJid = canonical;
      }
      if (msg.senderId && msg.senderId.endsWith('@lid')) {
        const mapped = this.#store.resolveMappedJid(botId, msg.senderId);
        if (mapped) msg.senderId = mapped;
      }
    }
    return msg;
  }

  #handleSecretEdit(botId, rt, raw) {
    let content = null;
    try { content = normalizeMessageContent(raw?.message ?? undefined); } catch { content = raw?.message ?? null; }
    const secretMessage = content?.secretEncryptedMessage ?? raw?.message?.secretEncryptedMessage;
    if (!secretMessage) return false;
    const encType = secretMessage.secretEncType;
    const isMessageEdit = encType === 2 || encType === 'MESSAGE_EDIT' || Number(encType) === 2;
    if (!isMessageEdit) return true;
    const targetKey = secretMessage.targetMessageKey ?? {};
    const targetId = typeof targetKey.id === 'string' ? targetKey.id : '';
    const chatJid = this.#store.canonicalChatJid(botId, targetKey.remoteJid || raw?.key?.remoteJid || '');
    if (!targetId || !chatJid) return true;
    const row = this.#store.getMessageRow(botId, chatJid, targetId);
    if (!row) return true;
    const baseSecret = messageSecretFromRaw(row.raw);
    const iv = decodeBytes(secretMessage.encIv);
    const payload = decodeBytes(secretMessage.encPayload);
    if (!baseSecret || !iv || !payload || payload.length <= 16) {
      this.#logger.warn?.(`[personal-whatsapp] cannot decrypt edit for ${targetId}: missing secret or payload`);
      return true;
    }
    const ownJids = new Set();
    const addOwn = (value) => { const clean = nonAdJid(value); if (clean) ownJids.add(clean); };
    addOwn(rt.identity?.accountJid);
    const socketUser = rt.session?.socket?.user;
    for (const value of [socketUser?.id, socketUser?.lid, socketUser?.phoneNumber, raw?.key?.remoteJidAlt, raw?.key?.participantAlt]) addOwn(value);
    const modCandidates = new Set();
    if (raw?.key?.fromMe) {
      const part = nonAdJid(raw?.key?.participant);
      if (part) modCandidates.add(part);
      for (const value of ownJids) modCandidates.add(value);
    } else {
      const sender = nonAdJid(raw?.key?.participant || raw?.key?.remoteJid);
      if (sender) modCandidates.add(sender);
      const alt = nonAdJid(raw?.key?.participantAlt || raw?.key?.remoteJidAlt);
      if (alt) modCandidates.add(alt);
    }
    const origCandidates = new Set();
    if (targetKey.fromMe === true) {
      for (const value of modCandidates) origCandidates.add(value);
    } else {
      for (const value of [targetKey.remoteJid, targetKey.participant, row.sender_id]) {
        const clean = nonAdJid(value);
        if (clean) origCandidates.add(clean);
      }
      try {
        const targetRaw = JSON.parse(row.raw || '{}');
        for (const value of [targetRaw?.key?.participant, targetRaw?.key?.remoteJid, targetRaw?.key?.participantAlt, targetRaw?.key?.remoteJidAlt]) {
          const clean = nonAdJid(value);
          if (clean) origCandidates.add(clean);
        }
      } catch { /* ignore */ }
    }
    const ciphertext = payload.subarray(0, payload.length - 16);
    const authTag = payload.subarray(payload.length - 16);
    let plaintext = null;
    outer: for (const orig of origCandidates) {
      for (const mod of modCandidates) {
        const info = Buffer.concat([
          Buffer.from(targetId), Buffer.from(orig), Buffer.from(mod), Buffer.from('Message Edit'),
        ]);
        try {
          const key = Buffer.from(hkdfSync('sha256', baseSecret, Buffer.alloc(0), info, 32));
          const decipher = createDecipheriv('aes-256-gcm', key, iv);
          decipher.setAuthTag(authTag);
          plaintext = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
          break outer;
        } catch { /* try next sender combination */ }
      }
    }
    if (!plaintext) {
      this.#logger.warn?.(`[personal-whatsapp] failed to decrypt edit for ${targetId}`);
      return true;
    }
    let decoded = null;
    try { decoded = proto.Message.decode(plaintext); } catch {
      this.#logger.warn?.(`[personal-whatsapp] failed to decode edit for ${targetId}`);
      return true;
    }
    // WhatsApp wraps the new content in protocolMessage.editedMessage (older
    // clients send editedMessage directly); unwrap to the real message content.
    const inner = decoded?.protocolMessage?.editedMessage
      ?? decoded?.editedMessage?.message
      ?? decoded;
    const editedAt = rawTimestampMs(raw?.messageTimestamp);
    const fakeRaw = {
      key: { remoteJid: row.chat_jid, fromMe: row.from_me === 1, id: row.id },
      message: inner,
      messageTimestamp: Math.floor(editedAt / 1000),
      ...(raw?.pushName ? { pushName: raw.pushName } : {}),
    };
    const normalized = this.#canonicalizeMessage(botId, normalizeMessage(fakeRaw, {
      botId, accountJid: rt.identity?.accountJid ?? '',
    }));
    const text = normalized ? normalized.text : protoMessageText(inner);
    const type = (normalized && normalized.type && normalized.type !== 'other' ? normalized.type : null)
      ?? protoMessageType(inner);
    this.#store.applyEdit(botId, row.chat_jid, row.id, { text, type, editedAt });
    return true;
  }

  #processStoredSecretEdits(botId, rt) {
    let rows = [];
    try { rows = this.#store.listSecretEditRows(botId); } catch { return; }
    let processed = 0;
    for (const row of rows) {
      try {
        const raw = JSON.parse(row.raw || '{}');
        this.#handleSecretEdit(botId, rt, raw);
        this.#store.deleteMessageRow(botId, row.chat_jid, row.id);
        processed += 1;
      } catch (error) {
        this.#logger.warn?.(`[personal-whatsapp] stored secret edit cleanup failed: ${error?.message ?? error}`);
      }
    }
    if (processed > 0) this.#logger.info?.(`[personal-whatsapp] processed ${processed} stored secret edit messages for ${botId}`);
  }

  #handleMessageReceipts(botId, updates) {
    for (const entry of Array.isArray(updates) ? updates : []) {
      const key = entry?.key;
      const receipt = entry?.receipt;
      if (!key?.id || !key?.remoteJid) continue;
      const isRead = receipt && (receipt.readTimestamp !== undefined && receipt.readTimestamp !== null
        || receipt.receiptTimestamp !== undefined && receipt.receiptTimestamp !== null);
      if (!isRead) continue;
      const chatJid = this.#store.canonicalChatJid(botId, key.remoteJid);
      this.#store.markMessagesReadByIds(botId, chatJid, [key.id]);
      this.#notifyChange(botId, { chatJid, kind: 'receipt' });
    }
  }

  #handleMessageUpdates(botId, rt, updates) {
    for (const update of Array.isArray(updates) ? updates : []) {
      const key = update?.key;
      const message = update?.update?.message;
      if (key?.id && key?.remoteJid === 'status@broadcast'
        && update?.update?.messageStubType === proto.WebMessageInfo.StubType.REVOKE) {
        this.#store.deleteStatus(botId, key.id);
        this.#notifyChange(botId, { kind: 'status' });
      }
      if (key?.id && key?.remoteJid && key.remoteJid !== 'status@broadcast'
        && (update?.update?.messageStubType === proto.WebMessageInfo.StubType.REVOKE
          || message?.protocolMessage?.type === proto.Message.ProtocolMessage.Type.REVOKE
          || message?.protocolMessage?.key?.id)) {
        const targetChat = this.#store.canonicalChatJid(botId, key.remoteJid);
        const targetId = message?.protocolMessage?.type === proto.Message.ProtocolMessage.Type.REVOKE
          ? (message.protocolMessage.key?.id || key.id) : key.id;
        this.#store.deleteMessageForMe(botId, targetChat, targetId);
        this.#notifyChange(botId, { chatJid: targetChat, kind: 'revoke' });
      }
      if (key?.id && key?.remoteJid && update?.update?.status === 4) {
        const chatJid = this.#store.canonicalChatJid(botId, key.remoteJid);
        this.#store.markMessagesReadByIds(botId, chatJid, [key.id]);
        this.#notifyChange(botId, { chatJid, kind: 'receipt' });
      }
      if (!key?.id || !message) continue;
      let content = null;
      try { content = normalizeMessageContent(message); } catch { content = message; }
      const edited = message?.editedMessage?.message
        ?? message?.protocolMessage?.editedMessage
        ?? content?.editedMessage?.message
        ?? content?.protocolMessage?.editedMessage;
      if (!edited) continue;
      const chatJid = this.#store.canonicalChatJid(botId, key.remoteJid || '');
      const row = this.#store.getMessageRow(botId, chatJid, key.id);
      if (!row) continue;
      const editedAt = rawTimestampMs(update?.update?.messageTimestamp ?? update?.messageTimestamp);
      const fakeRaw = {
        key: { remoteJid: row.chat_jid, fromMe: row.from_me === 1, id: row.id },
        message: { editedMessage: { message: edited } },
        messageTimestamp: Math.floor(editedAt / 1000),
      };
      const normalized = this.#canonicalizeMessage(botId, normalizeMessage(fakeRaw, {
        botId, accountJid: rt.identity?.accountJid ?? '',
      }));
      const text = normalized ? normalized.text : protoMessageText(edited);
      const type = (normalized && normalized.type && normalized.type !== 'other' ? normalized.type : null)
        ?? protoMessageType(edited);
      this.#store.applyEdit(botId, row.chat_jid, row.id, { text, type, editedAt });
      this.#notifyChange(botId, { chatJid: row.chat_jid, kind: 'edit' });
    }
  }

  #handleIncoming(botId, rt, raw) {
    const bot = this.#configStore.get(botId);
    const accountJid = rt.identity?.accountJid ?? bot?.accountJid ?? '';
    const key = raw?.key;
    if (key) {
      this.#ingestLidPair(botId, key.remoteJid, key.remoteJidAlt);
      this.#ingestLidPair(botId, key.participant, key.participantAlt);
    }
    const protocolMessage = raw?.message?.protocolMessage;
    if (protocolMessage?.type === proto.Message.ProtocolMessage.Type.REVOKE
      && protocolMessage.key?.id && key?.remoteJid && key.remoteJid !== 'status@broadcast') {
      const targetChat = this.#store.canonicalChatJid(botId, key.remoteJid);
      this.#store.deleteMessageForMe(botId, targetChat, protocolMessage.key.id);
      this.#notifyChange(botId, { chatJid: targetChat, kind: 'revoke' });
      return;
    }
    if (key?.remoteJid === 'status@broadcast') {
      this.#recordIncomingStatus(botId, rt, raw, accountJid);
      return;
    }
    if (this.#handleSecretEdit(botId, rt, raw)) return;
    const msg = this.#canonicalizeMessage(botId, normalizeMessage(raw, { botId, accountJid }));
    if (!msg) return;
    const group = msg.chatKind === 'group';
    let chatName = '';
    if (!group && !msg.fromMe && msg.senderName) {
      chatName = msg.senderName;
      this.#store.upsertContact(botId, msg.chatJid, { notifyName: msg.senderName });
    }
    if (group && !msg.fromMe && msg.senderName) {
      this.#store.upsertContact(botId, msg.senderId, { notifyName: msg.senderName });
    }
    const inserted = this.#store.recordMessage({ ...msg, chatName });
    if (inserted && !msg.fromMe) rt.stats.messagesReceived += 1;
    if (inserted) {
      this.#notifyChange(botId, { chatJid: msg.chatJid, kind: 'message' });
      this.#queueMediaPreload(botId, msg);
    }
    if (group && !this.#store.getGroup(botId, msg.chatJid)) {
      void this.#refreshGroupMeta(botId, rt, msg.chatJid);
    }
  }

  #recordIncomingStatus(botId, rt, raw, accountJid = '') {
    const status = normalizeStatus(raw, { botId, accountJid });
    if (!status) return;
    const key = raw?.key ?? {};
    const senderCandidates = [key.participant, key.participantAlt, raw?.participant, raw?.participantPn]
      .filter(value => typeof value === 'string' && value);
    const isOwn = status.fromMe || (accountJid && senderCandidates.some(candidate =>
      candidate === accountJid || this.#store.resolveMappedJid(botId, candidate) === accountJid));
    if (isOwn) {
      status.fromMe = true;
      status.senderId = accountJid || status.senderId;
      status.senderName = '';
    }
    this.#store.recordStatus(status);
    this.#notifyChange(botId, { kind: 'status' });
    if (!status.fromMe && status.senderId && status.senderName) {
      this.#store.upsertContact(botId, status.senderId, { notifyName: status.senderName });
    }
  }

  #handleReactions(botId, rt, updates) {
    const bot = this.#configStore.get(botId);
    const accountJid = rt.identity?.accountJid ?? bot?.accountJid ?? '';
    for (const entry of Array.isArray(updates) ? updates : []) {
      const target = entry?.key;
      const reaction = entry?.reaction;
      if (!target?.remoteJid || !target?.id || !reaction) continue;
      if (target.remoteJid === 'status@broadcast') continue;
      const chatJid = this.#store.canonicalChatJid(botId, target.remoteJid);
      if (!chatJid) continue;
      const own = reaction.key?.fromMe === true;
      const rawSender = own
        ? accountJid
        : (reaction.key?.participant ?? reaction.key?.remoteJid ?? '');
      if (!rawSender) continue;
      const senderId = this.#store.canonicalChatJid(botId, rawSender) || rawSender;
      const emoji = typeof reaction.text === 'string' ? reaction.text : '';
      const updatedAt = Number(reaction.senderTimestampMs) || Date.now();
      this.#store.setReaction(botId, chatJid, target.id, senderId, emoji, updatedAt);
      this.#notifyChange(botId, { chatJid, kind: 'reaction' });
    }
  }

  async #refreshGroupMeta(botId, rt, jid) {
    const sock = rt.session?.socket;
    if (typeof sock?.groupMetadata !== 'function') return;
    try {
      const meta = await withTimeout(sock.groupMetadata(jid), 15_000, 'group metadata timeout');
      if (meta?.id) {
        this.#store.upsertGroup(botId, meta.id, {
          subject: meta.subject ?? '',
          description: meta.desc ?? '',
          participants: Array.isArray(meta.participants) ? meta.participants.length : 0,
        });
        if (meta.subject) this.#store.setChatName(botId, meta.id, meta.subject);
      }
    } catch {
      // best effort
    }
  }

  async editMessage(botId, chatJid, messageId, text) {
    if (typeof text !== 'string' || !text.trim()) throw badRequest('Teks pesan tidak boleh kosong', 'empty-text');
    if (!JID_PATTERN.test(chatJid)) throw badRequest('chatJid tidak valid', 'invalid-target');
    if (!MESSAGE_ID_PATTERN.test(messageId)) throw badRequest('messageId tidak valid');
    if (!this.#configStore.get(botId)) throw notFound('Akun WhatsApp tidak ditemukan', 'unknown-account');
    chatJid = this.#store.canonicalChatJid(botId, chatJid);
    const row = this.#store.getMessageRow(botId, chatJid, messageId);
    if (!row || row.deleted === 1) throw notFound('Pesan tidak ditemukan', 'unknown-message');
    if (row.from_me !== 1) throw badRequest('Hanya pesan terkirim sendiri yang bisa diedit', 'not-own-message');
    if (row.type !== 'text') throw badRequest('Hanya pesan teks yang bisa diedit', 'not-editable');
    const { rt, sock } = this.#requireConnected(botId);
    const raw = parseRawMessage(row.raw);
    const key = raw?.key ? { ...raw.key } : { remoteJid: row.chat_jid, fromMe: true, id: row.id };
    key.fromMe = true;
    key.id = row.id;
    if (!key.remoteJid) key.remoteJid = row.chat_jid;
    try {
      const pending = sock.sendMessage(key.remoteJid, { text, edit: key }, {});
      await withTimeout(pending, SEND_TIMEOUT_MS, 'Edit pesan timeout');
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw upstream('Gagal mengedit pesan di WhatsApp', 'edit-failed');
    }
    const edited = this.#store.applyEdit(botId, row.chat_jid, row.id, {
      text, type: 'text', editedAt: Date.now(),
    });
    this.#notifyChange(botId, { chatJid: row.chat_jid, kind: 'edit' });
    return { message: edited, ...(edited ? {} : {}) };
  }

  messageEdits(botId, chatJid, messageId) {
    if (!JID_PATTERN.test(chatJid)) throw badRequest('chatJid tidak valid', 'invalid-target');
    if (!MESSAGE_ID_PATTERN.test(messageId)) throw badRequest('messageId tidak valid');
    if (!this.#configStore.get(botId)) throw notFound('Akun WhatsApp tidak ditemukan', 'unknown-account');
    chatJid = this.#store.canonicalChatJid(botId, chatJid);
    const message = this.#store.getMessage(botId, chatJid, messageId);
    if (!message) throw notFound('Pesan tidak ditemukan', 'unknown-message');
    return { message, edits: this.#store.listEdits(botId, chatJid, messageId) };
  }

  async reactMessage(botId, chatJid, messageId, { emoji } = {}) {
    if (!JID_PATTERN.test(chatJid)) throw badRequest('chatJid tidak valid', 'invalid-target');
    if (!MESSAGE_ID_PATTERN.test(messageId)) throw badRequest('messageId tidak valid');
    if (typeof emoji !== 'string' || emoji.length > 32 || (emoji.length > 0 && !emoji.trim())) {
      throw badRequest('emoji tidak valid', 'invalid-emoji');
    }
    if (!this.#configStore.get(botId)) throw notFound('Akun WhatsApp tidak ditemukan', 'unknown-account');
    chatJid = this.#store.canonicalChatJid(botId, chatJid);
    const row = this.#store.getMessageRow(botId, chatJid, messageId);
    if (!row || row.deleted === 1) throw notFound('Pesan tidak ditemukan', 'unknown-message');
    const raw = parseRawMessage(row.raw);
    const key = raw?.key && typeof raw.key === 'object' ? { ...raw.key } : {};
    key.remoteJid = row.chat_jid;
    key.id = row.id;
    key.fromMe = row.from_me === 1;
    if (key.remoteJid.endsWith('@g.us')) {
      if (key.fromMe) {
        delete key.participant;
      } else {
        const participant = row.sender_id || raw?.participant || key.participant || key.participantAlt || '';
        if (participant) key.participant = participant;
        else delete key.participant;
      }
    } else {
      delete key.participant;
    }
    const { rt, sock } = this.#requireConnected(botId);
    try {
      await withTimeout(
        sock.sendMessage(row.chat_jid, { react: { text: emoji, key } }, {}),
        SEND_TIMEOUT_MS,
        'Pengiriman reaksi ke WhatsApp timeout',
      );
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw upstream('Gagal mengirim reaksi ke WhatsApp', 'react-failed');
    }
    const bot = this.#configStore.get(botId);
    const accountJid = rt.identity?.accountJid ?? bot?.accountJid ?? '';
    const senderId = this.#store.canonicalChatJid(botId, accountJid) || accountJid;
    if (senderId) this.#store.setReaction(botId, row.chat_jid, row.id, senderId, emoji);
    this.#notifyChange(botId, { chatJid: row.chat_jid, kind: 'reaction' });
    return { message: this.#store.getMessage(botId, row.chat_jid, row.id) };
  }

  async refreshContacts(botId) {
    const bot = this.#configStore.get(botId);
    if (!bot) throw notFound('Akun WhatsApp tidak ditemukan', 'unknown-account');
    const rt = this.#runtimes.get(botId);
    const sock = rt?.connected ? rt.session?.socket : null;
    if (!sock) throw new AppError(503, 'account-not-connected', 'Akun WhatsApp belum terhubung');
    if (typeof sock.resyncAppState !== 'function') {
      throw upstream('Versi WhatsApp tidak mendukung sinkronisasi kontak', 'contacts-unsupported', 501);
    }
    try {
      await withTimeout(
        Promise.resolve(sock.resyncAppState(['critical_block', 'critical_unblock_low', 'regular_high', 'regular_low', 'regular'], false)),
        30_000,
        'Sinkronisasi kontak timeout',
      );
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw upstream('Gagal menyinkronkan kontak dari WhatsApp', 'contacts-sync-failed');
    }
    const updated = this.#store.backfillChatNames(botId);
    return { ok: true, updated };
  }

  // ---------------- messaging ----------------

  #requireConnected(botId) {
    const bot = this.#configStore.get(botId);
    if (!bot) throw notFound('Akun WhatsApp tidak ditemukan', 'unknown-account');
    const rt = this.#runtimes.get(botId);
    if (!rt || rt.connected !== true || rt.status !== 'connected' || !rt.session?.socket) {
      throw new AppError(503, 'account-not-connected', 'Akun WhatsApp belum terhubung');
    }
    return { bot, rt, sock: rt.session.socket };
  }

  #findSelfParticipant(meta, botId) {
    const accountJid = this.#configStore.get(botId)?.accountJid ?? '';
    if (!accountJid) return null;
    const mappedLid = this.#store.resolveMappedJid(botId, accountJid);
    const participants = Array.isArray(meta?.participants) ? meta.participants : [];
    return participants.find((participant) => (
      participant.phoneNumber === accountJid
      || participant.id === accountJid
      || participant.lid === accountJid
      || (mappedLid && (participant.id === mappedLid || participant.lid === mappedLid))
    )) || null;
  }

  #findParticipant(meta, jid) {
    if (!jid) return null;
    const participants = Array.isArray(meta?.participants) ? meta.participants : [];
    return participants.find((participant) => (
      participant.id === jid || participant.phoneNumber === jid || participant.lid === jid
    )) || null;
  }

  #notifyChange(botId, change = {}) {
    const log = this.#changeLog.get(botId) || [];
    const seq = (log.at(-1)?.seq || 0) + 1;
    log.push({
      seq,
      ts: Date.now(),
      chatJid: change.chatJid ?? null,
      kind: change.kind ?? 'update',
    });
    if (log.length > 200) log.splice(0, log.length - 200);
    this.#changeLog.set(botId, log);
    const waiters = this.#changeWaiters.get(botId);
    if (waiters && waiters.size > 0) {
      for (const waiter of [...waiters]) waiter.resolve();
    }
  }

  getChangeCursor(botId) {
    const log = this.#changeLog.get(botId) || [];
    return log.at(-1)?.seq || 0;
  }

  waitForChanges(botId, since = null, timeoutMs = 20000) {
    const cursor = since === null || since === undefined || since === '' ? null : Number(since);
    if (cursor !== null && !Number.isFinite(cursor)) {
      throw badRequest('since tidak valid', 'invalid-since');
    }
    const current = () => this.#changeLog.get(botId) || [];
    const packet = (changes) => {
      const seq = this.getChangeCursor(botId);
      return {
        seq,
        cursor: seq,
        changes,
        now: Date.now(),
      };
    };
    if (cursor === null) return Promise.resolve(packet([]));
    const log = current();
    const pending = log.filter(entry => entry.seq > cursor);
    if (pending.length > 0) return Promise.resolve(packet(pending));
    const firstSeq = log[0]?.seq || 0;
    if (firstSeq > 0 && cursor < firstSeq - 1) {
      return Promise.resolve(packet([{ seq: 0, ts: Date.now(), chatJid: null, kind: 'sync' }]));
    }
    const waitMs = Math.min(Math.max(Number(timeoutMs) || 20000, 500), 25000);
    return new Promise((resolve) => {
      let settled = false;
      const waiter = {
        resolve: () => {
          if (settled) return;
          settled = true;
          cleanup();
          resolve(packet(current().filter(entry => entry.seq > cursor)));
        },
      };
      const cleanup = () => {
        const set = this.#changeWaiters.get(botId);
        if (set) {
          set.delete(waiter);
          if (set.size === 0) this.#changeWaiters.delete(botId);
        }
        clearTimeout(timer);
      };
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(packet([]));
      }, waitMs);
      let set = this.#changeWaiters.get(botId);
      if (!set) {
        set = new Set();
        this.#changeWaiters.set(botId, set);
      }
      set.add(waiter);
      if (current().some(entry => entry.seq > cursor)) waiter.resolve();
    });
  }

  #queueMediaPreload(botId, message) {
    if (!message || message.fromMe || !['image', 'sticker'].includes(message.type)) return;
    if (message.mediaError === 'media-unavailable') return;
    const size = Number(message.mediaSize || 0);
    if (size > 10 * 1024 * 1024) return;
    const timestamp = Number(message.timestamp) || Date.now();
    if (Date.now() - timestamp > 30 * 60 * 1000) return;
    const key = `${botId}:${message.chatJid}:${message.id}`;
    if (this.#mediaWarmSeen.has(key)) return;
    this.#mediaWarmSeen.add(key);
    if (this.#mediaWarmSeen.size > 4000) {
      const oldest = this.#mediaWarmSeen.values().next().value;
      if (oldest) this.#mediaWarmSeen.delete(oldest);
    }
    this.#mediaWarmQueue.push({ botId, chatJid: message.chatJid, messageId: message.id });
    this.#drainMediaWarmQueue();
  }

  #drainMediaWarmQueue() {
    while (this.#mediaWarmActive < 2 && this.#mediaWarmQueue.length > 0) {
      const job = this.#mediaWarmQueue.shift();
      this.#mediaWarmActive += 1;
      this.getMediaFile(job.botId, job.chatJid, job.messageId)
        .catch(() => undefined)
        .finally(() => {
          this.#mediaWarmActive -= 1;
          this.#drainMediaWarmQueue();
        });
    }
  }

  #quoteFor(botId, chatJid, replyTo) {
    if (!replyTo) return undefined;
    if (typeof replyTo !== 'string' || !MESSAGE_ID_PATTERN.test(replyTo)) {
      throw badRequest('replyTo harus berupa message id yang valid');
    }
    const row = this.#store.getMessageRow(botId, chatJid, replyTo);
    if (!row) throw notFound('Pesan yang dibalas tidak ditemukan', 'unknown-message');
    return quotedForRow(row);
  }

  async #storeSent(botId, rt, chatJid, result, fallback = {}) {
    const bot = this.#configStore.get(botId);
    const accountJid = rt.identity?.accountJid ?? bot?.accountJid ?? '';
    const fallbackTimestamp = Date.now();
    let row = null;
    if (result && result.key) {
      try {
        row = normalizeMessage(result, { botId, accountJid, fallbackTimestamp });
      } catch {
        row = null;
      }
    }
    if (!row) {
      const id = result?.key?.id ?? randomBytes(10).toString('hex').toUpperCase();
      row = {
        botId,
        chatJid,
        chatKind: chatJid.endsWith('@g.us') ? 'group' : 'direct',
        id,
        fromMe: true,
        senderId: accountJid,
        senderName: '',
        timestamp: fallbackTimestamp,
        receivedAt: fallbackTimestamp,
        type: fallback.type ?? 'text',
        text: fallback.text ?? '',
        mediaMimetype: fallback.mimetype ?? null,
        mediaSize: fallback.size ?? null,
        mediaName: fallback.name ?? null,
        mediaDuration: fallback.duration ?? null,
        mediaPtt: fallback.ptt === true,
        mediaDownloaded: false,
        mediaPath: null,
        mediaError: null,
        replyToId: fallback.replyTo ?? null,
        replyToSender: null,
        replyToText: null,
        mentions: Array.isArray(fallback.mentions) && fallback.mentions.length > 0 ? fallback.mentions : [],
        forwarded: fallback.forwarded === true,
        raw: result ? JSON.stringify(result) : null,
        isRead: true,
        imported: false,
      };
    }
    row.fromMe = true;
    row.isRead = true;
    row.receivedAt = fallbackTimestamp;
    if (fallback.type) row.type = fallback.type;
    if (fallback.text !== undefined) row.text = fallback.text;
    if (fallback.mimetype) row.mediaMimetype = fallback.mimetype;
    if (fallback.size !== undefined) row.mediaSize = fallback.size;
    if (fallback.name !== undefined) row.mediaName = fallback.name;
    if (fallback.duration !== undefined) row.mediaDuration = fallback.duration;
    if (fallback.ptt !== undefined) row.mediaPtt = fallback.ptt === true;
    if (fallback.replyTo) row.replyToId = fallback.replyTo;
    if (Array.isArray(fallback.mentions) && fallback.mentions.length > 0) row.mentions = fallback.mentions;
    if (fallback.forwarded === true) row.forwarded = true;
    if (fallback.mediaPath) {
      row.mediaPath = fallback.mediaPath;
      row.mediaDownloaded = true;
    }
    this.#store.recordMessage(row);
    rt.stats.messagesSent += 1;
    this.#notifyChange(botId, { chatJid: row.chatJid, kind: 'message' });
    return this.#store.getMessage(botId, chatJid, row.id);
  }

  async sendText(botId, chatJid, { text, replyTo = null, format = 'plain', mentions = null } = {}) {
    if (typeof text !== 'string' || !text.trim()) throw badRequest('Teks pesan tidak boleh kosong', 'empty-text');
    if (!JID_PATTERN.test(chatJid)) throw badRequest('chatJid tidak valid', 'invalid-target');
    chatJid = this.#store.canonicalChatJid(botId, chatJid);
    if (format !== 'plain' && format !== 'markdown') throw badRequest('format harus plain atau markdown');
    let mentionJids = [];
    if (mentions !== null && mentions !== undefined) {
      if (!Array.isArray(mentions)) throw badRequest('mentions harus berupa array jid');
      mentionJids = [...new Set(mentions.filter(jid => typeof jid === 'string' && JID_PATTERN.test(jid)))].slice(0, 50);
    }
    const { rt, sock } = this.#requireConnected(botId);
    const quoted = this.#quoteFor(botId, chatJid, replyTo);
    const prepared = format === 'markdown' ? markdownToWhatsapp(text) : text;
    const chunks = splitMessageText(prepared, 4000);
    const messages = [];
    for (const [index, chunk] of chunks.entries()) {
      const options = index === 0 && quoted ? { quoted } : {};
      const content = { text: chunk, ...(index === 0 && mentionJids.length > 0 ? { mentions: mentionJids } : {}) };
      const pending = sock.sendMessage(chatJid, content, options);
      const result = await withTimeout(pending, SEND_TIMEOUT_MS, 'Pengiriman pesan ke WhatsApp timeout');
      const stored = await this.#storeSent(botId, rt, chatJid, result, {
        type: 'text',
        text: chunk,
        ...(index === 0 && replyTo ? { replyTo } : {}),
        ...(index === 0 && mentionJids.length > 0 ? { mentions: mentionJids } : {}),
      });
      if (stored) messages.push(stored);
    }
    return { messages, ids: messages.map(message => message.id) };
  }

  async replyStatus(botId, statusId, { text } = {}) {
    if (typeof statusId !== 'string' || !MESSAGE_ID_PATTERN.test(statusId)) {
      throw badRequest('statusId tidak valid', 'invalid-status');
    }
    if (typeof text !== 'string' || !text.trim()) {
      throw badRequest('Teks balasan status tidak boleh kosong', 'empty-text');
    }
    if (!this.#configStore.get(botId)) throw notFound('Akun WhatsApp tidak ditemukan', 'unknown-account');
    const row = this.#store.getStatusRow(botId, statusId);
    if (!row) throw notFound('Status tidak ditemukan', 'unknown-status');
    if (row.from_me === 1) throw badRequest('Tidak bisa membalas status sendiri', 'own-status');
    const raw = parseRawMessage(row.raw);
    if (!raw?.message) throw badRequest('Status tidak bisa dibalas', 'status-unavailable');
    const sender = row.sender_id || raw?.key?.participant || raw?.key?.participantAlt || raw?.participant || '';
    if (!sender) throw badRequest('Pengirim status tidak diketahui', 'status-sender-missing');
    const chatJid = this.#store.canonicalChatJid(botId, sender);
    if (!JID_PATTERN.test(chatJid)) throw badRequest('Pengirim status tidak valid', 'invalid-target');
    const quoted = {
      key: {
        remoteJid: 'status@broadcast',
        fromMe: false,
        id: row.id,
        participant: sender,
      },
      participant: sender,
      message: raw.message,
    };
    const { rt, sock } = this.#requireConnected(botId);
    const chunks = splitMessageText(text, 4000);
    const messages = [];
    for (const [index, chunk] of chunks.entries()) {
      const options = index === 0 ? { quoted } : {};
      const pending = sock.sendMessage(chatJid, { text: chunk }, options);
      const result = await withTimeout(pending, SEND_TIMEOUT_MS, 'Pengiriman balasan status timeout');
      const stored = await this.#storeSent(botId, rt, chatJid, result, {
        type: 'text',
        text: chunk,
        ...(index === 0 ? { replyTo: row.id } : {}),
      });
      if (stored) messages.push(stored);
    }
    return { messages, ids: messages.map(message => message.id), chatJid };
  }

  async forwardMessage(botId, chatJid, messageId, { target = null, targets = [] } = {}) {
    if (!JID_PATTERN.test(chatJid)) throw badRequest('chatJid tidak valid', 'invalid-target');
    if (typeof messageId !== 'string' || !MESSAGE_ID_PATTERN.test(messageId)) {
      throw badRequest('messageId tidak valid', 'invalid-message');
    }
    if (!this.#configStore.get(botId)) throw notFound('Akun WhatsApp tidak ditemukan', 'unknown-account');
    const sourceChat = this.#store.canonicalChatJid(botId, chatJid);
    const row = this.#store.getMessageRow(botId, sourceChat, messageId);
    if (!row || row.deleted === 1) throw notFound('Pesan tidak ditemukan', 'unknown-message');
    const requested = [];
    if (target !== null && target !== undefined) requested.push(target);
    if (targets !== null && targets !== undefined) {
      if (!Array.isArray(targets)) throw badRequest('targets harus berupa array jid', 'invalid-targets');
      requested.push(...targets);
    }
    if (requested.length === 0) throw badRequest('Tujuan forward wajib diisi', 'empty-targets');
    if (requested.length > 5) throw badRequest('Maksimal 5 tujuan forward', 'too-many-targets');
    const destinations = [];
    for (const value of requested) {
      if (typeof value !== 'string' || !JID_PATTERN.test(value)) {
        throw badRequest('Tujuan forward tidak valid', 'invalid-targets');
      }
      const dest = this.#store.canonicalChatJid(botId, value);
      if (!destinations.includes(dest)) destinations.push(dest);
    }
    const raw = parseRawMessage(row.raw);
    let payloadMessage = raw?.message ?? null;
    if (!payloadMessage && row.type === 'text' && row.text) payloadMessage = { conversation: row.text };
    if (!payloadMessage) throw badRequest('Pesan tidak bisa diteruskan', 'message-unavailable');
    const key = {
      remoteJid: sourceChat,
      fromMe: row.from_me === 1,
      id: row.id,
    };
    if (sourceChat.endsWith('@g.us') && row.from_me !== 1 && row.sender_id) key.participant = row.sender_id;
    const forward = { key, message: payloadMessage };
    const { rt, sock } = this.#requireConnected(botId);
    const messages = [];
    for (const dest of destinations) {
      const pending = sock.sendMessage(dest, { forward, force: true }, {});
      const result = await withTimeout(pending, SEND_TIMEOUT_MS, 'Penerusan pesan ke WhatsApp timeout');
      const stored = await this.#storeSent(botId, rt, dest, result, {
        type: row.type,
        text: row.text ?? '',
        forwarded: true,
      });
      if (stored) messages.push(stored);
    }
    return { messages, ids: messages.map(message => message.id), targets: destinations };
  }

  async sendMedia(botId, chatJid, {
    kind, buffer, mimetype = '', fileName = '', caption = '', replyTo = null, ptt = false,
  } = {}) {
    if (!MEDIA_TYPES.has(kind)) throw badRequest('kind media tidak didukung');
    if (!Buffer.isBuffer(buffer) || buffer.length === 0) throw badRequest('Data media kosong');
    if (!JID_PATTERN.test(chatJid)) throw badRequest('chatJid tidak valid', 'invalid-target');
    chatJid = this.#store.canonicalChatJid(botId, chatJid);
    const { rt, sock } = this.#requireConnected(botId);
    const quoted = this.#quoteFor(botId, chatJid, replyTo);
    const captionText = typeof caption === 'string' ? caption : '';
    const name = safeFileName(fileName, `${kind}${extensionForMime(mimetype)}`);
    const cleanMime = typeof mimetype === 'string' && mimetype.trim()
      ? mimetype.trim().split(';')[0]
      : (kind === 'image' ? 'image/jpeg' : kind === 'video' ? 'video/mp4'
        : kind === 'audio' ? 'audio/ogg' : kind === 'sticker' ? 'image/webp' : 'application/octet-stream');
    let content;
    switch (kind) {
      case 'image':
        content = { image: buffer, mimetype: cleanMime, ...(captionText ? { caption: captionText } : {}) };
        break;
      case 'video':
        content = { video: buffer, mimetype: cleanMime, ...(captionText ? { caption: captionText } : {}) };
        break;
      case 'audio':
        content = { audio: buffer, mimetype: cleanMime, ptt: ptt === true };
        break;
      case 'sticker':
        content = { sticker: buffer };
        break;
      default:
        content = {
          document: buffer,
          mimetype: cleanMime,
          fileName: name,
          ...(captionText ? { caption: captionText } : {}),
        };
    }
    const options = { mediaUploadTimeoutMs: 120_000, ...(quoted ? { quoted } : {}) };
    const pending = sock.sendMessage(chatJid, content, options);
    const result = await withTimeout(pending, 120_000, 'Pengiriman media ke WhatsApp timeout');
    const messageId = result?.key?.id ?? randomBytes(10).toString('hex').toUpperCase();
    const mediaPath = this.#cacheMediaBuffer(botId, chatJid, messageId, kind, buffer, cleanMime, name);
    const stored = await this.#storeSent(botId, rt, chatJid, result, {
      type: kind,
      text: kind === 'audio' || kind === 'sticker' ? '' : captionText,
      mimetype: cleanMime,
      size: buffer.length,
      name: kind === 'document' ? name : (kind === 'image' || kind === 'video' ? null : null),
      ptt: kind === 'audio' ? ptt === true : false,
      replyTo,
      mediaPath,
    });
    return { message: stored, id: messageId };
  }

  #cacheMediaBuffer(botId, chatJid, messageId, kind, buffer, mimetype, name = '') {
    const ext = kind === 'image' || kind === 'video' || kind === 'audio' || kind === 'sticker'
      ? extensionForMime(mimetype) : extensionForMime(mimetype, name);
    const folder = join(this.#mediaRoot, botId, safeSegment(chatJid, 'chat'));
    hardenDir(dirname(folder));
    const absPath = join(folder, `${safeSegment(messageId, 'media')}${ext}`);
    try {
      mkdirSync(folder, { recursive: true, mode: 0o700 });
      writeFileSync(absPath, buffer, { mode: 0o600 });
      return absPath.slice(this.#dataDir.length + 1).split(sep).join('/');
    } catch (error) {
      this.#logger.warn?.(`[personal-whatsapp] failed to cache sent media: ${error?.message ?? error}`);
      return null;
    }
  }

  async sendAlbum(botId, chatJid, { items = [], caption = '', replyTo = null } = {}) {
    if (!Array.isArray(items) || items.length < 2 || items.length > 10) {
      throw badRequest('Album harus berisi 2 sampai 10 media', 'invalid-album');
    }
    if (!JID_PATTERN.test(chatJid)) throw badRequest('chatJid tidak valid', 'invalid-target');
    chatJid = this.#store.canonicalChatJid(botId, chatJid);
    const prepared = items.map((item) => {
      if (!item || (item.kind !== 'image' && item.kind !== 'video')) {
        throw badRequest('Album hanya mendukung foto dan video', 'invalid-album-kind');
      }
      if (!Buffer.isBuffer(item.buffer) || item.buffer.length === 0) throw badRequest('Data media kosong');
      const cleanMime = typeof item.mimetype === 'string' && item.mimetype.trim()
        ? item.mimetype.trim().split(';')[0]
        : (item.kind === 'image' ? 'image/jpeg' : 'video/mp4');
      return {
        kind: item.kind,
        buffer: item.buffer,
        mimetype: cleanMime,
        fileName: safeFileName(item.fileName, `${item.kind}${extensionForMime(cleanMime)}`),
      };
    });
    const { rt, sock } = this.#requireConnected(botId);
    const quoted = this.#quoteFor(botId, chatJid, replyTo);
    const captionText = typeof caption === 'string' ? caption : '';
    const imageCount = prepared.filter(item => item.kind === 'image').length;
    const videoCount = prepared.length - imageCount;
    const parent = await withTimeout(
      sock.sendMessage(chatJid, { album: { expectedImageCount: imageCount, expectedVideoCount: videoCount } }, quoted ? { quoted } : {}),
      120_000, 'Pengiriman album ke WhatsApp timeout',
    );
    if (!parent?.key?.id) throw upstream('Gagal mengirim album ke WhatsApp', 'album-failed');
    await this.#storeSent(botId, rt, chatJid, parent, { type: 'other', text: '' });
    const messages = [];
    for (const [index, item] of prepared.entries()) {
      const content = item.kind === 'image'
        ? { image: item.buffer, mimetype: item.mimetype, ...(index === 0 && captionText ? { caption: captionText } : {}) }
        : { video: item.buffer, mimetype: item.mimetype, ...(index === 0 && captionText ? { caption: captionText } : {}) };
      content.association = { type: 'MEDIA_ALBUM', parent };
      const result = await withTimeout(
        sock.sendMessage(chatJid, content, { mediaUploadTimeoutMs: 120_000 }),
        120_000, 'Pengiriman media album ke WhatsApp timeout',
      );
      const messageId = result?.key?.id ?? randomBytes(10).toString('hex').toUpperCase();
      const mediaPath = this.#cacheMediaBuffer(botId, chatJid, messageId, item.kind, item.buffer, item.mimetype, item.fileName);
      const stored = await this.#storeSent(botId, rt, chatJid, result, {
        type: item.kind,
        text: index === 0 ? captionText : '',
        mimetype: item.mimetype,
        size: item.buffer.length,
        name: null,
        ptt: false,
        mediaPath,
      });
      if (stored) messages.push(stored);
    }
    return { messages, ids: messages.map(message => message.id), albumId: parent.key.id };
  }

  async markRead(botId, chatJid, { messageIds = null } = {}) {
    if (!JID_PATTERN.test(chatJid)) throw badRequest('chatJid tidak valid', 'invalid-target');
    if (!this.#configStore.get(botId)) throw notFound('Akun WhatsApp tidak ditemukan', 'unknown-account');
    chatJid = this.#store.canonicalChatJid(botId, chatJid);
    if (messageIds !== null && (!Array.isArray(messageIds) || messageIds.some(id => typeof id !== 'string'))) {
      throw badRequest('messageIds harus array string');
    }
    const rows = this.#store.unreadMessageRows(botId, chatJid, messageIds);
    const rt = this.#runtimes.get(botId);
    if (rt?.connected && rt.session?.socket && rows.length > 0) {
      const keys = rows.map((row) => {
        const raw = parseRawMessage(row.raw);
        if (raw?.key) return raw.key;
        const key = { remoteJid: chatJid, fromMe: false, id: row.id };
        if (chatJid.endsWith('@g.us') && row.sender_id) key.participant = row.sender_id;
        return key;
      });
      try {
        await withTimeout(rt.session.socket.readMessages(keys), 15_000, 'Gagal mengirim tanda baca');
      } catch (error) {
        if (error instanceof AppError) throw error;
        throw upstream('Gagal mengirim tanda baca ke WhatsApp', 'read-receipt-failed');
      }
    }
    this.#store.markChatRead(botId, chatJid, messageIds);
    this.#notifyChange(botId, { chatJid, kind: 'read' });
    return { marked: rows.length, chat: this.#store.getChat(botId, chatJid) };
  }

  async setTyping(botId, chatJid, state = 'paused') {
    if (!JID_PATTERN.test(chatJid)) throw badRequest('chatJid tidak valid', 'invalid-target');
    chatJid = this.#store.canonicalChatJid(botId, chatJid);
    if (!['composing', 'paused', 'available', 'unavailable'].includes(state)) {
      throw badRequest('state presence tidak valid');
    }
    const { sock } = this.#requireConnected(botId);
    try {
      await withTimeout(sock.sendPresenceUpdate(state, chatJid), 10_000, 'Gagal mengirim status mengetik');
      return { ok: true, state };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw upstream('Gagal mengirim status menunggu ke WhatsApp', 'presence-failed');
    }
  }

  async deleteMessageForMe(botId, chatJid, messageId) {
    if (!JID_PATTERN.test(chatJid)) throw badRequest('chatJid tidak valid', 'invalid-target');
    if (!MESSAGE_ID_PATTERN.test(messageId)) throw badRequest('messageId tidak valid');
    if (!this.#configStore.get(botId)) throw notFound('Akun WhatsApp tidak ditemukan', 'unknown-account');
    chatJid = this.#store.canonicalChatJid(botId, chatJid);
    const row = this.#store.getMessageRow(botId, chatJid, messageId);
    if (!row) throw notFound('Pesan tidak ditemukan', 'unknown-message');
    this.#store.deleteMessageForMe(botId, chatJid, messageId);
    this.#notifyChange(botId, { chatJid, kind: 'delete' });
    return { ok: true, messageId, chat: this.#store.getChat(botId, chatJid) };
  }

  async deleteMessageForEveryone(botId, chatJid, messageId) {
    if (!JID_PATTERN.test(chatJid)) throw badRequest('chatJid tidak valid', 'invalid-target');
    if (!MESSAGE_ID_PATTERN.test(messageId)) throw badRequest('messageId tidak valid');
    if (!this.#configStore.get(botId)) throw notFound('Akun WhatsApp tidak ditemukan', 'unknown-account');
    chatJid = this.#store.canonicalChatJid(botId, chatJid);
    const row = this.#store.getMessageRow(botId, chatJid, messageId);
    if (!row || row.deleted === 1) throw notFound('Pesan tidak ditemukan', 'unknown-message');
    const { sock } = this.#requireConnected(botId);
    const isGroup = chatJid.endsWith('@g.us');
    if (row.from_me !== 1) {
      if (!isGroup) {
        throw new AppError(403, 'delete-everywhere-forbidden', 'Pesan orang lain hanya dapat dihapus untuk semua oleh admin grup');
      }
      if (typeof sock.groupMetadata !== 'function') {
        throw new AppError(403, 'delete-everywhere-forbidden', 'Metadata grup tidak tersedia');
      }
      const meta = await withTimeout(sock.groupMetadata(chatJid), CHAT_INFO_TIMEOUT_MS, 'group metadata timeout');
      const self = this.#findSelfParticipant(meta, botId);
      if (!self || !['admin', 'superadmin'].includes(self.admin)) {
        throw new AppError(403, 'not-group-admin', 'Hanya admin grup yang dapat menghapus pesan orang lain untuk semua');
      }
      const rawForSender = parseRawMessage(row.raw);
      const target = this.#findParticipant(meta, row.sender_id)
        || this.#findParticipant(meta, rawForSender?.key?.participant);
      if (target?.admin === 'superadmin') {
        throw new AppError(403, 'superadmin-protected', 'Pesan superadmin grup tidak dapat dihapus untuk semua');
      }
    }
    const raw = parseRawMessage(row.raw);
    const key = raw?.key ? { ...raw.key } : { remoteJid: chatJid, fromMe: row.from_me === 1, id: row.id };
    key.remoteJid = chatJid;
    key.id = row.id;
    key.fromMe = row.from_me === 1;
    if (isGroup && row.from_me !== 1 && row.sender_id && !key.participant) key.participant = row.sender_id;
    try {
      await withTimeout(
        sock.sendMessage(chatJid, { delete: key }, {}),
        SEND_TIMEOUT_MS,
        'Hapus pesan untuk semua timeout',
      );
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw upstream('Gagal menghapus pesan untuk semua di WhatsApp', 'delete-everywhere-failed');
    }
    this.#store.deleteMessageForMe(botId, chatJid, messageId);
    this.#notifyChange(botId, { chatJid, kind: 'delete' });
    return { ok: true, messageId, deletedForEveryone: true, chat: this.#store.getChat(botId, chatJid) };
  }

  async updateGroupParticipant(botId, groupJid, participantJid, action) {
    if (!JID_PATTERN.test(groupJid) || !groupJid.endsWith('@g.us')) {
      throw badRequest('groupJid tidak valid', 'invalid-target');
    }
    if (!JID_PATTERN.test(participantJid)) {
      throw badRequest('participant tidak valid', 'invalid-participant');
    }
    if (!['promote', 'demote', 'remove'].includes(action)) {
      throw badRequest('action tidak valid', 'invalid-action');
    }
    if (!this.#configStore.get(botId)) throw notFound('Akun WhatsApp tidak ditemukan', 'unknown-account');
    const { sock } = this.#requireConnected(botId);
    if (typeof sock.groupMetadata !== 'function' || typeof sock.groupParticipantsUpdate !== 'function') {
      throw upstream('Fitur anggota grup tidak tersedia', 'group-action-unavailable');
    }
    let meta;
    try {
      meta = await withTimeout(sock.groupMetadata(groupJid), CHAT_INFO_TIMEOUT_MS, 'group metadata timeout');
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw upstream('Gagal mengambil metadata grup', 'group-metadata-failed');
    }
    const self = this.#findSelfParticipant(meta, botId);
    if (!self || !['admin', 'superadmin'].includes(self.admin)) {
      throw new AppError(403, 'not-group-admin', 'Hanya admin grup yang dapat mengubah anggota');
    }
    const target = this.#findParticipant(meta, participantJid);
    if (!target) throw notFound('Anggota grup tidak ditemukan', 'unknown-participant');
    if (target.id === self.id || (target.phoneNumber && target.phoneNumber === self.phoneNumber)) {
      throw badRequest('Tidak dapat mengubah diri sendiri', 'self-action');
    }
    if (target.admin === 'superadmin') {
      throw new AppError(403, 'superadmin-protected', 'Superadmin grup tidak dapat diubah');
    }
    if (action === 'promote' && target.admin === 'admin') {
      throw badRequest('Anggota sudah menjadi admin', 'already-admin');
    }
    if (action === 'demote' && target.admin !== 'admin') {
      throw badRequest('Anggota bukan admin', 'not-admin');
    }
    let result;
    try {
      result = await withTimeout(
        sock.groupParticipantsUpdate(groupJid, [target.id], action),
        20_000,
        'Aksi anggota grup timeout',
      );
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw upstream('Gagal mengubah anggota grup di WhatsApp', 'group-action-failed');
    }
    const failed = Array.isArray(result)
      ? result.find(entry => entry && entry.status !== undefined && String(entry.status) !== '200')
      : null;
    if (failed) {
      throw upstream(`WhatsApp menolak aksi anggota grup (${failed.status})`, 'group-action-rejected');
    }
    return {
      ok: true,
      action,
      participant: { jid: target.id, phoneNumber: target.phoneNumber ?? null },
      status: result,
    };
  }

  // ---------------- media ----------------

  async getMediaFile(botId, chatJid, messageId) {
    if (!JID_PATTERN.test(chatJid)) throw badRequest('chatJid tidak valid', 'invalid-target');
    if (!MESSAGE_ID_PATTERN.test(messageId)) throw badRequest('messageId tidak valid');
    if (!this.#configStore.get(botId)) throw notFound('Akun WhatsApp tidak ditemukan', 'unknown-account');
    chatJid = this.#store.canonicalChatJid(botId, chatJid);
    const row = this.#store.getMessageRow(botId, chatJid, messageId);
    if (!row || row.deleted === 1) throw notFound('Pesan tidak ditemukan', 'unknown-message');
    if (!MEDIA_TYPES.has(row.type)) throw badRequest('Pesan ini bukan media');
    const mimetype = row.media_mimetype || 'application/octet-stream';
    const downloadName = safeFileName(row.media_name, `${row.type}${extensionForMime(mimetype)}`);
    if (row.media_path) {
      const absolute = resolve(this.#dataDir, row.media_path);
      if (isInsideDir(this.#mediaRoot, absolute) && existsSync(absolute) && statSync(absolute).size >= 0) {
        return {
          path: absolute,
          mimetype,
          name: downloadName,
          size: statSync(absolute).size,
          inline: row.type === 'image' || row.type === 'video' || row.type === 'audio' || row.type === 'sticker',
        };
      }
    }
    const key = `${botId}:${chatJid}:${messageId}`;
    const inflight = this.#mediaInflight.get(key);
    if (inflight) return inflight;
    const task = this.#downloadMediaFile(
      botId, chatJid, messageId, row, mimetype, downloadName,
      () => this.#mediaInflight.delete(key),
    );
    this.#mediaInflight.set(key, task);
    return task;
  }

  async #downloadMediaFile(botId, chatJid, messageId, row, mimetype, downloadName, cleanup) {
    try {
    const raw = parseRawMessage(row.raw);
    if (!raw || !rawMediaDownloadable(raw)) {
      this.#store.updateMedia(botId, chatJid, messageId, { error: 'media-unavailable' });
      throw new AppError(410, 'media-unavailable', 'Media tidak tersedia (view-once atau riwayat tanpa file)');
    }
    const rt = this.#runtimes.get(botId);
    if (!rt?.connected || !rt.session?.socket) {
      throw new AppError(503, 'account-not-connected', 'Akun WhatsApp belum terhubung untuk mengunduh media');
    }
    let buffer;
    let lastError = null;
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const sock = rt.session.socket;
        const download = this.#downloadMedia(
          { key: raw.key, message: raw.message },
          'buffer',
          {},
          {
            logger: this.#logger,
            reuploadRequest: (message) => sock.updateMediaMessage(message),
          },
        );
        buffer = await withTimeout(download, MEDIA_DOWNLOAD_TIMEOUT_MS, 'Unduhan media timeout');
        lastError = null;
        break;
      } catch (error) {
        lastError = error;
        if (attempt === 0) await new Promise(resolveDelay => setTimeout(resolveDelay, 500));
      }
    }
    if (lastError) {
      this.#store.updateMedia(botId, chatJid, messageId, { error: (lastError?.message ?? 'download failed').slice(0, 200) });
      if (lastError instanceof AppError) throw lastError;
      const unavailable = /not a media message|no message present/i.test(lastError?.message ?? '');
      throw new AppError(410, 'media-unavailable', unavailable
        ? 'Media tidak tersedia (view-once atau riwayat tanpa file)'
        : 'Media gagal diunduh; coba lagi');
    }
    if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
      throw new AppError(410, 'media-unavailable', 'Media kosong atau tidak tersedia');
    }
    const ext = extensionForMime(mimetype, row.media_name ?? '');
    const folder = join(this.#mediaRoot, botId, safeSegment(chatJid, 'chat'));
    hardenDir(folder);
    const absolute = join(folder, `${safeSegment(messageId, 'media')}${ext}`);
    writeFileSync(absolute, buffer, { mode: 0o600 });
    const relative = absolute.slice(this.#dataDir.length + 1).split(sep).join('/');
    this.#store.updateMedia(botId, chatJid, messageId, {
      path: relative,
      size: buffer.length,
      downloaded: true,
      error: null,
    });
    return {
      path: absolute,
      mimetype,
      name: downloadName,
      size: buffer.length,
      inline: row.type === 'image' || row.type === 'video' || row.type === 'audio' || row.type === 'sticker',
    };
    } finally {
      cleanup?.();
    }
  }

  // ---------------- statuses ----------------

  async sendStatus(botId, {
    text, kind, data, mimetype = '', caption = '', recipients,
  } = {}) {
    const bot = this.#configStore.get(botId);
    if (!bot) throw notFound('Akun WhatsApp tidak ditemukan', 'unknown-account');
    const supported = ['image', 'video', 'audio', 'document'];
    const isMedia = supported.includes(kind);
    if (kind !== undefined && kind !== null && kind !== '' && kind !== 'text' && !isMedia) {
      throw badRequest('kind status tidak didukung', 'invalid-status-kind');
    }
    const cleanKind = isMedia ? kind : 'text';
    let buffer = null;
    let cleanMime = '';
    let documentName = null;
    if (isMedia) {
      if (typeof data !== 'string' || !data) throw badRequest('data media wajib diisi', 'invalid-media-data');
      buffer = decodeBase64(data);
      if (buffer.length > STATUS_MEDIA_MAX_BYTES) {
        throw new AppError(413, 'payload-too-large', 'Ukuran media melebihi 32 MB');
      }
      cleanMime = typeof mimetype === 'string' && mimetype.trim()
        ? mimetype.trim().split(';')[0]
        : (cleanKind === 'image' ? 'image/jpeg' : cleanKind === 'video' ? 'video/mp4'
          : cleanKind === 'audio' ? 'audio/ogg' : 'application/octet-stream');
      if (cleanKind === 'document') {
        documentName = safeFileName(`status${extensionForMime(cleanMime)}`, 'document');
      }
    } else if (typeof text !== 'string' || !text.trim()) {
      throw badRequest('Teks status tidak boleh kosong', 'empty-text');
    }
    const { rt, sock } = this.#requireConnected(botId);
    const accountJid = rt.identity?.accountJid ?? bot.accountJid ?? '';
    let statusJidList;
    if (recipients !== undefined && recipients !== null) {
      if (!Array.isArray(recipients) || recipients.length > 300) {
        throw badRequest('recipients harus array jid maksimal 300', 'invalid-recipients');
      }
      for (const jid of recipients) {
        if (typeof jid !== 'string' || !JID_PATTERN.test(jid)) {
          throw badRequest('recipients berisi jid tidak valid', 'invalid-recipients');
        }
      }
      statusJidList = [...new Set(recipients)];
    } else {
      statusJidList = this.#store.listStatusRecipients(botId);
    }
    if (statusJidList.length === 0) throw badRequest('Tidak ada penerima status', 'no-status-recipients');
    if (accountJid && !statusJidList.includes(accountJid)) statusJidList.push(accountJid);
    const captionText = typeof caption === 'string' ? caption : '';
    let content;
    let options;
    if (cleanKind === 'text') {
      content = { text };
      options = { statusJidList, backgroundColor: '#0b1e3f', font: 2 };
    } else {
      if (cleanKind === 'image') {
        content = { image: buffer, mimetype: cleanMime, ...(captionText ? { caption: captionText } : {}) };
      } else if (cleanKind === 'video') {
        content = { video: buffer, mimetype: cleanMime, ...(captionText ? { caption: captionText } : {}) };
      } else if (cleanKind === 'audio') {
        content = { audio: buffer, mimetype: cleanMime };
      } else {
        content = {
          document: buffer,
          mimetype: cleanMime,
          fileName: documentName,
          ...(captionText ? { caption: captionText } : {}),
        };
      }
      options = { statusJidList, mediaUploadTimeoutMs: 120_000 };
    }
    let result;
    try {
      result = await withTimeout(
        sock.sendMessage('status@broadcast', content, options),
        STATUS_SEND_TIMEOUT_MS,
        'Pengiriman status ke WhatsApp timeout',
      );
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw upstream('Gagal mengirim status ke WhatsApp', 'status-send-failed');
    }
    const fallbackTimestamp = Date.now();
    let normalized = null;
    if (result?.key) {
      try {
        normalized = normalizeStatus(
          { ...result, key: { ...result.key, remoteJid: 'status@broadcast' } },
          { botId, accountJid, fallbackTimestamp },
        );
      } catch {
        normalized = null;
      }
    }
    const id = result?.key?.id ?? randomBytes(10).toString('hex').toUpperCase();
    const row = {
      ...(normalized ?? {}),
      botId,
      id,
      senderId: accountJid,
      senderName: normalized?.senderName || '',
      fromMe: true,
      timestamp: normalized?.timestamp ?? fallbackTimestamp,
      receivedAt: fallbackTimestamp,
      type: cleanKind,
      text: cleanKind === 'text' ? text : captionText,
      mediaMimetype: isMedia ? cleanMime : null,
      mediaSize: isMedia ? buffer.length : null,
      mediaName: isMedia ? (documentName ?? normalized?.mediaName ?? null) : null,
      mediaDuration: normalized?.mediaDuration ?? null,
      mediaDownloaded: false,
      mediaPath: null,
      mediaError: null,
      raw: normalized?.raw ?? (result ? JSON.stringify(result) : null),
      viewed: 0,
    };
    this.#store.recordStatus(row);
    return this.#store.getStatus(botId, id);
  }

  async deleteStatus(botId, id) {
    if (typeof id !== 'string' || !MESSAGE_ID_PATTERN.test(id)) throw badRequest('statusId tidak valid');
    if (!this.#configStore.get(botId)) throw notFound('Akun WhatsApp tidak ditemukan', 'unknown-account');
    const row = this.#store.getStatusRow(botId, id);
    if (!row) throw notFound('Status tidak ditemukan', 'unknown-status');
    if (row.from_me !== 1) throw badRequest('Hanya status sendiri yang bisa dihapus', 'not-own-status');
    const raw = parseRawMessage(row.raw);
    const key = raw?.key && typeof raw.key === 'object' ? { ...raw.key } : {};
    key.remoteJid = 'status@broadcast';
    key.fromMe = true;
    key.id = row.id;
    const { sock } = this.#requireConnected(botId);
    try {
      await withTimeout(
        sock.sendMessage('status@broadcast', { delete: key }, {}),
        SEND_TIMEOUT_MS,
        'Penghapusan status ke WhatsApp timeout',
      );
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw upstream('Gagal menghapus status di WhatsApp', 'status-delete-failed');
    }
    this.#store.deleteStatus(botId, row.id);
    return { deleted: true };
  }

  async markStatusViewed(botId, id) {
    if (typeof id !== 'string' || !MESSAGE_ID_PATTERN.test(id)) throw badRequest('statusId tidak valid');
    if (!this.#configStore.get(botId)) throw notFound('Akun WhatsApp tidak ditemukan', 'unknown-account');
    const row = this.#store.getStatusRow(botId, id);
    if (!row) throw notFound('Status tidak ditemukan', 'unknown-status');
    const rt = this.#runtimes.get(botId);
    const sock = rt?.connected ? rt.session?.socket : null;
    if (sock && typeof sock.readMessages === 'function') {
      try {
        await withTimeout(
          sock.readMessages([{ remoteJid: 'status@broadcast', id: row.id, participant: row.sender_id, fromMe: false }]),
          5_000,
          'status read timeout',
        );
      } catch {
        // best effort
      }
    }
    this.#store.markStatusViewed(botId, row.id);
    return this.#store.getStatus(botId, row.id);
  }

  async getStatusMediaFile(botId, id) {
    if (typeof id !== 'string' || !MESSAGE_ID_PATTERN.test(id)) throw badRequest('statusId tidak valid');
    if (!this.#configStore.get(botId)) throw notFound('Akun WhatsApp tidak ditemukan', 'unknown-account');
    const row = this.#store.getStatusRow(botId, id);
    if (!row) throw notFound('Status tidak ditemukan', 'unknown-status');
    if (!MEDIA_TYPES.has(row.type)) throw badRequest('Status ini bukan media', 'not-media');
    const mimetype = row.media_mimetype || 'application/octet-stream';
    const downloadName = safeFileName(row.media_name, `${row.type}${extensionForMime(mimetype)}`);
    const safeInline = ['image', 'video', 'audio', 'sticker'].includes(row.type)
      && !/svg/i.test(mimetype)
      && /^(image\/(jpeg|png|webp|gif)|video\/|audio\/)/i.test(mimetype);
    if (row.media_path) {
      const absolute = resolve(this.#dataDir, row.media_path);
      if (isInsideDir(this.#mediaRoot, absolute) && existsSync(absolute) && statSync(absolute).size >= 0) {
        return {
          path: absolute,
          mimetype,
          name: downloadName,
          size: statSync(absolute).size,
          inline: safeInline,
        };
      }
    }
    const raw = parseRawMessage(row.raw);
    if (!raw || !rawMediaDownloadable(raw)) {
      throw badRequest('Media status tidak tersedia', 'media-unavailable');
    }
    const rt = this.#runtimes.get(botId);
    if (!rt?.connected || !rt.session?.socket) {
      throw new AppError(503, 'account-not-connected', 'Akun WhatsApp belum terhubung untuk mengunduh media');
    }
    let buffer;
    let lastError = null;
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const sock = rt.session.socket;
        const download = this.#downloadMedia(
          { key: raw.key, message: raw.message },
          'buffer',
          {},
          {
            logger: this.#logger,
            reuploadRequest: message => sock.updateMediaMessage(message),
          },
        );
        buffer = await withTimeout(download, MEDIA_DOWNLOAD_TIMEOUT_MS, 'Unduhan media timeout');
        lastError = null;
        break;
      } catch (error) {
        lastError = error;
        if (attempt === 0) await new Promise(resolveDelay => setTimeout(resolveDelay, 500));
      }
    }
    if (lastError) {
      if (lastError instanceof AppError) throw lastError;
      throw new AppError(410, 'media-unavailable', 'Media gagal diunduh; coba lagi');
    }
    if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
      throw new AppError(410, 'media-unavailable', 'Media kosong atau tidak tersedia');
    }
    const ext = extensionForMime(mimetype, row.media_name ?? '');
    const folder = join(this.#mediaRoot, botId, 'status');
    hardenDir(folder);
    const absolute = join(folder, `${safeSegment(id, 'media')}${ext}`);
    writeFileSync(absolute, buffer, { mode: 0o600 });
    const relative = absolute.slice(this.#dataDir.length + 1).split(sep).join('/');
    this.#store.updateStatusMedia(botId, id, {
      path: relative,
      mimetype,
      size: buffer.length,
      downloaded: true,
      error: null,
    });
    return {
      path: absolute,
      mimetype,
      name: downloadName,
      size: buffer.length,
      inline: safeInline,
    };
  }

  // ---------------- avatars ----------------

  async getAvatar(botId, jid) {
    if (!JID_PATTERN.test(jid)) throw badRequest('jid tidak valid', 'invalid-target');
    if (!this.#configStore.get(botId)) throw notFound('Akun WhatsApp tidak ditemukan', 'unknown-account');
    const dir = join(this.#mediaRoot, botId, 'avatars');
    hardenDir(dir);
    const key = `${botId}:${jid}`;
    const safe = `${safeSegment(jid, 'avatar')}-${createHash('sha256').update(jid).digest('hex').slice(0, 10)}`;
    const filePath = join(dir, safe);
    const metaPath = `${filePath}.json`;
    const readCached = () => {
      if (!existsSync(filePath)) return null;
      let mimetype = 'image/jpeg';
      let fetchedAt = 0;
      let sourceUrl = '';
      try {
        const meta = JSON.parse(readFileSync(metaPath, 'utf8'));
        if (typeof meta.mimetype === 'string' && meta.mimetype.startsWith('image/')) mimetype = meta.mimetype;
        if (Number.isFinite(meta.fetchedAt)) fetchedAt = meta.fetchedAt;
        if (typeof meta.sourceUrl === 'string') sourceUrl = meta.sourceUrl;
      } catch {
        // treat missing meta as stale cache
      }
      return { path: filePath, mimetype, sourceUrl, size: statSync(filePath).size, fetchedAt };
    };
    const cached = readCached();
    if (cached && Date.now() - cached.fetchedAt < AVATAR_TTL_MS) {
      return { path: cached.path, mimetype: cached.mimetype, size: cached.size };
    }
    const negativeUntil = this.#avatarNegative.get(key);
    if (negativeUntil && negativeUntil > Date.now()) {
      return cached ? { path: cached.path, mimetype: cached.mimetype, size: cached.size } : null;
    }
    const rt = this.#runtimes.get(botId);
    const sock = rt?.connected ? rt.session?.socket : null;
    if (!sock || typeof sock.profilePictureUrl !== 'function') {
      if (cached) return { path: cached.path, mimetype: cached.mimetype, size: cached.size };
      return null;
    }
    const inflight = this.#avatarInflight.get(key);
    if (inflight) return inflight;
    const stale = cached;
    const task = (async () => {
      let url = null;
      try {
        url = await withTimeout(sock.profilePictureUrl(jid, 'preview'), AVATAR_FETCH_TIMEOUT_MS, 'avatar query timeout');
      } catch {
        url = null;
      }
      if (typeof url !== 'string' || !/^https?:\/\//i.test(url)) {
        this.#avatarNegative.set(key, Date.now() + AVATAR_NEGATIVE_TTL_MS);
        if (existsSync(filePath)) { try { rmSync(filePath, { force: true }); } catch { /* ignore */ } }
        if (existsSync(metaPath)) { try { rmSync(metaPath, { force: true }); } catch { /* ignore */ } }
        return null;
      }
      // Same picture URL as before: picture unchanged, just extend the cache.
      if (stale && stale.sourceUrl === url) {
        writeFileSync(metaPath, `${JSON.stringify({
          mimetype: stale.mimetype, fetchedAt: Date.now(), sourceUrl: url,
        })}\n`, { mode: 0o600 });
        return { path: stale.path, mimetype: stale.mimetype, size: stale.size };
      }
      try {
        const response = await withTimeout(
          Promise.resolve(this.#fetchImpl(url, { signal: AbortSignal.timeout(AVATAR_FETCH_TIMEOUT_MS) })),
          AVATAR_FETCH_TIMEOUT_MS + 1000,
          'avatar fetch timeout',
        );
        if (!response || !response.ok) throw new Error(`avatar HTTP ${response?.status ?? 'error'}`);
        const mimetype = String(response.headers?.get?.('content-type') || 'image/jpeg').split(';', 1)[0].trim().toLowerCase();
        if (!mimetype.startsWith('image/')) throw new Error('avatar response is not an image');
        const buffer = Buffer.from(await response.arrayBuffer());
        if (buffer.length === 0 || buffer.length > 10 * 1024 * 1024) throw new Error('avatar size invalid');
        writeFileSync(filePath, buffer, { mode: 0o600 });
        writeFileSync(metaPath, `${JSON.stringify({ mimetype, fetchedAt: Date.now(), sourceUrl: url })}\n`, { mode: 0o600 });
        return { path: filePath, mimetype, size: buffer.length };
      } catch (error) {
        if (stale) return { path: stale.path, mimetype: stale.mimetype, size: stale.size };
        this.#logger.warn?.(`[personal-whatsapp] avatar fetch failed for ${jid}: ${error?.message ?? error}`);
        throw new AppError(502, 'avatar-fetch-failed', 'Gagal mengambil foto profil dari WhatsApp');
      }
    })().finally(() => this.#avatarInflight.delete(key));
    this.#avatarInflight.set(key, task);
    return task;
  }

  // ---------------- provisioning ----------------

  #publicAttempt(attempt) {
    if (!attempt) return null;
    return {
      attemptId: attempt.id,
      status: attempt.status,
      createdAt: attempt.createdAt,
      expiresAt: attempt.expiresAt,
      pollIntervalMs: 1000,
      qrRevision: attempt.qrRevision,
      qrValue: attempt.qrValue,
      botId: attempt.botId ?? null,
      error: attempt.error ?? null,
    };
  }

  startProvision() {
    if (this.#closed) throw upstream('Plugin sedang ditutup', 'shutting-down', 503);
    const current = this.#provisionAttempt;
    if (current && ['starting', 'pending', 'connecting'].includes(current.status)) {
      return this.#publicAttempt(current);
    }
    if (current) this.#cleanupAttempt(current);
    const authDirectory = randomUUID();
    const now = Date.now();
    const attempt = {
      id: randomBytes(12).toString('hex'),
      authDirectory,
      status: 'starting',
      createdAt: now,
      expiresAt: now + PROVISION_TTL_MS,
      qrValue: null,
      qrRevision: 0,
      botId: null,
      error: null,
      session: null,
      abort: new AbortController(),
      closed: false,
    };
    this.#provisionAttempt = attempt;
    if (!this.#provisionInterval) {
      this.#provisionInterval = setInterval(() => this.#checkProvisionExpiry(), PROVISION_POLL_MS);
      this.#provisionInterval.unref?.();
    }
    void this.#launchProvision(attempt);
    return this.#publicAttempt(attempt);
  }

  #activeAttempt() {
    const attempt = this.#provisionAttempt;
    return attempt && ['starting', 'pending', 'connecting'].includes(attempt.status) ? attempt : null;
  }

  currentProvisioning() {
    const attempt = this.#activeAttempt();
    return attempt ? this.#publicAttempt(attempt) : null;
  }

  #checkProvisionExpiry() {
    const attempt = this.#activeAttempt();
    if (!attempt) {
      if (this.#provisionInterval) {
        clearInterval(this.#provisionInterval);
        this.#provisionInterval = null;
      }
      return;
    }
    if (Date.now() > attempt.expiresAt) {
      this.#failProvision(attempt, Object.assign(new Error('QR expired'), { code: 'qr-expired' }));
    }
  }

  async #launchProvision(attempt) {
    let authState = null;
    try {
      authState = await this.#openAuthAccount(attempt.authDirectory);
      const session = await this.#createSession({
        authState,
        signal: attempt.abort.signal,
        logger: this.#logger,
        onQr: (qrValue) => {
          if (attempt.closed || this.#provisionAttempt !== attempt) return;
          attempt.qrValue = qrValue;
          attempt.qrRevision += 1;
          attempt.status = 'pending';
          attempt.expiresAt = Date.now() + PROVISION_TTL_MS;
        },
        onMessage: () => {},
        onDisconnect: () => {},
      });
      if (attempt.closed || this.#provisionAttempt !== attempt) {
        try { await session.close(); } catch { /* ignore */ }
        return;
      }
      attempt.session = session;
      session.ready.then(
        identity => this.#finishProvision(attempt, session, identity),
        error => this.#failProvision(attempt, error),
      );
    } catch (error) {
      if (authState?.close) {
        try { await authState.close(); } catch { /* ignore */ }
      }
      this.#failProvision(attempt, error);
    }
  }

  async #finishProvision(attempt, session, identity) {
    if (attempt.closed || this.#provisionAttempt !== attempt) return;
    attempt.status = 'connecting';
    let botId;
    try {
      const existing = this.#configStore.list().find(bot => bot.accountJid === identity.accountJid);
      if (existing) {
        this.#failProvision(attempt, Object.assign(new Error('account exists'), { code: 'account-exists' }));
        return;
      }
      botId = deriveWhatsappBotId(identity.accountJid);
      const nowIso = new Date().toISOString();
      const identityName = typeof identity.name === 'string'
        && identity.name.trim() && identity.name.trim() !== 'WhatsApp' ? identity.name.trim() : '';
      const phoneName = /^\d+@s\.whatsapp\.net$/.test(identity.accountJid)
        ? `+${identity.accountJid.split('@')[0]}` : '';
      const bot = {
        botId,
        accountJid: identity.accountJid,
        authDirectory: attempt.authDirectory,
        name: identityName || phoneName || `WhatsApp ${maskWhatsappAccount(identity.accountJid)}`,
        createdAt: nowIso,
        connectedAt: nowIso,
        accessMode: 'open',
        allowedNumbers: [],
      };
      await this.#configStore.save(bot);
      this.#store.upsertAccount({
        botId,
        name: bot.name,
        accountJid: bot.accountJid,
        authDirectory: bot.authDirectory,
        createdAt: nowIso,
        connectedAt: nowIso,
      });
      attempt.status = 'connected';
      attempt.botId = botId;
      attempt.expiresAt = Date.now();
      attempt.qrValue = null;
      attempt.closed = true;
      try { await session.close(); } catch { /* ignore */ }
      attempt.session = null;
      await this.startAccount(botId).catch((error) => {
        this.#logger.warn?.(`[personal-whatsapp] started provisioned account with error: ${error?.message ?? error}`);
      });
    } catch (error) {
      this.#failProvision(attempt, error);
    }
  }

  async #failProvision(attempt, error) {
    if (!attempt || attempt.closed) return;
    attempt.closed = true;
    attempt.status = 'failed';
    const code = error?.code === 'account-exists' ? 'account-exists'
      : error?.code === 'qr-expired' ? 'qr-expired' : 'provision-failed';
    attempt.error = {
      code,
      message: code === 'account-exists'
        ? 'Nomor ini sudah terdaftar di plugin.'
        : code === 'qr-expired'
          ? 'QR kedaluwarsa; mulai ulang proses tambah akun.'
          : 'Gagal menautkan perangkat. Coba mulai ulang QR.',
    };
    attempt.qrValue = null;
    const session = attempt.session;
    attempt.session = null;
    try { attempt.abort?.abort?.(); } catch { /* ignore */ }
    if (session) { try { await session.close?.(); } catch { /* ignore */ } }
    await this.#deleteAuthAccount(attempt.authDirectory);
    removeDir(join(this.#authRoot, attempt.authDirectory));
  }

  #cleanupAttempt(attempt) {
    if (!attempt) return;
    attempt.closed = true;
    attempt.qrValue = null;
    try { attempt.abort?.abort?.(); } catch { /* ignore */ }
    const session = attempt.session;
    attempt.session = null;
    if (session) { try { void session.close?.(); } catch { /* ignore */ } }
    if (!attempt.botId) {
      void this.#deleteAuthAccount(attempt.authDirectory);
      removeDir(join(this.#authRoot, attempt.authDirectory));
    }
  }

  pollProvision(attemptId) {
    const attempt = this.#provisionAttempt;
    if (!attempt || attempt.id !== attemptId) throw notFound('Sesi pairing tidak ditemukan', 'unknown-provisioning');
    return this.#publicAttempt(attempt);
  }

  async cancelProvision(attemptId) {
    const attempt = this.#provisionAttempt;
    if (!attempt || attempt.id !== attemptId) throw notFound('Sesi pairing tidak ditemukan', 'unknown-provisioning');
    if (['starting', 'pending', 'connecting'].includes(attempt.status)) {
      attempt.closed = true;
      attempt.status = 'cancelled';
      attempt.error = null;
      attempt.qrValue = null;
      const session = attempt.session;
      attempt.session = null;
      try { attempt.abort?.abort?.(); } catch { /* ignore */ }
      if (session) { try { await session.close?.(); } catch { /* ignore */ } }
      await this.#deleteAuthAccount(attempt.authDirectory);
      removeDir(join(this.#authRoot, attempt.authDirectory));
    }
    return this.#publicAttempt(attempt);
  }

  // ---------------- contacts / groups ----------------

  #setChatFlag(botId, chatJid, field, value) {
    if (!JID_PATTERN.test(chatJid)) throw badRequest('chatJid tidak valid', 'invalid-target');
    if (typeof value !== 'boolean') throw badRequest(`${field} harus boolean`, 'invalid-flag');
    if (!this.#configStore.get(botId)) throw notFound('Akun WhatsApp tidak ditemukan', 'unknown-account');
    const canonical = this.#store.canonicalChatJid(botId, chatJid);
    if (!this.#store.getChat(botId, canonical)) throw notFound('Chat tidak ditemukan', 'unknown-chat');
    this.#store.setChatFlags(botId, canonical, { [field]: value });
    return { chat: this.#store.getChat(botId, canonical) };
  }

  setChatPinned(botId, chatJid, pinned) {
    return this.#setChatFlag(botId, chatJid, 'pinned', pinned);
  }

  setChatArchived(botId, chatJid, archived) {
    return this.#setChatFlag(botId, chatJid, 'archived', archived);
  }

  async getChatInfo(botId, chatJid) {
    if (!JID_PATTERN.test(chatJid)) throw badRequest('chatJid tidak valid', 'invalid-target');
    const bot = this.#configStore.get(botId);
    if (!bot) throw notFound('Akun WhatsApp tidak ditemukan', 'unknown-account');
    const canonical = this.#store.canonicalChatJid(botId, chatJid);
    const chat = this.#store.getChat(botId, canonical);
    if (!chat) throw notFound('Chat tidak ditemukan', 'unknown-chat');
    const kind = canonical.endsWith('@g.us') ? 'group' : 'direct';
    const rt = this.#runtimes.get(botId);
    const sock = rt?.connected ? rt.session?.socket : null;
    if (kind === 'direct') {
      const name = this.#store.resolveName(botId, canonical) || chat.name || canonical;
      let about = '';
      if (sock && typeof sock.fetchStatus === 'function') {
        try {
          const result = await withTimeout(sock.fetchStatus(canonical), CHAT_INFO_TIMEOUT_MS, 'status fetch timeout');
          const items = Array.isArray(result) ? result : [];
          const mapped = this.#store.resolveMappedJid(botId, canonical);
          const item = items.find(entry => entry?.id === canonical
            || (mapped && entry?.id === mapped)
            || (entry?.id && this.#store.canonicalChatJid(botId, entry.id) === canonical));
          const status = item?.status;
          if (typeof status === 'string') about = status;
          else if (typeof status?.status === 'string') about = status.status;
        } catch {
          // best effort
        }
      }
      const pn = canonical.endsWith('@lid') ? this.#store.resolveMappedJid(botId, canonical) : canonical;
      const number = pn && pn.endsWith('@s.whatsapp.net') ? pn.split('@')[0] : null;
      return {
        jid: canonical,
        kind,
        name,
        number,
        about,
        description: '',
        participants: [],
        size: 0,
        pinned: chat.pinned,
        archived: chat.archived,
      };
    }
    const cached = this.#store.getGroup(botId, canonical);
    let meta = null;
    if (sock && typeof sock.groupMetadata === 'function') {
      try {
        meta = await withTimeout(sock.groupMetadata(canonical), CHAT_INFO_TIMEOUT_MS, 'group metadata timeout');
        if (meta?.id) {
          this.#store.upsertGroup(botId, meta.id, {
            subject: meta.subject ?? '',
            description: meta.desc ?? '',
            participants: Array.isArray(meta.participants) ? meta.participants.length : 0,
          });
          if (meta.subject) this.#store.setChatName(botId, meta.id, meta.subject);
        }
      } catch {
        meta = null;
      }
    }
    const rawParticipants = Array.isArray(meta?.participants) ? meta.participants : [];
    const participants = rawParticipants.map((participant) => {
      const jid = participant.id;
      const phoneNumber = participant.phoneNumber ?? null;
      const lid = participant.lid ?? null;
      const name = this.#store.resolveName(botId, phoneNumber || jid)
        || (lid ? this.#store.resolveName(botId, lid) : '')
        || '';
      return { jid, name, phoneNumber, admin: participant.admin ?? null };
    });
    const name = meta?.subject || cached?.subject || chat.name || canonical;
    const self = this.#findSelfParticipant(meta, botId);
    return {
      jid: canonical,
      kind,
      name,
      number: null,
      about: '',
      description: meta?.desc ?? cached?.description ?? '',
      participants,
      size: participants.length || cached?.participants || 0,
      selfJid: self?.id ?? null,
      selfPhoneNumber: self?.phoneNumber ?? null,
      selfRole: self?.admin ?? null,
      pinned: chat.pinned,
      archived: chat.archived,
    };
  }

  async getGroupInfo(botId, jid) {
    if (!JID_PATTERN.test(jid)) throw badRequest('jid tidak valid', 'invalid-target');
    if (!this.#configStore.get(botId)) throw notFound('Akun WhatsApp tidak ditemukan', 'unknown-account');
    const rt = this.#runtimes.get(botId);
    if (rt?.connected && rt.session?.socket && typeof rt.session.socket.groupMetadata === 'function') {
      try {
        const meta = await withTimeout(rt.session.socket.groupMetadata(jid), 15_000, 'group metadata timeout');
        if (meta?.id) {
          this.#store.upsertGroup(botId, meta.id, {
            subject: meta.subject ?? '',
            description: meta.desc ?? '',
            participants: Array.isArray(meta.participants) ? meta.participants.length : 0,
          });
          const self = this.#findSelfParticipant(meta, botId);
          return {
            jid: meta.id,
            subject: meta.subject ?? jid,
            description: meta.desc ?? '',
            participants: (meta.participants ?? []).map((participant) => {
              const phoneNumber = participant.phoneNumber ?? null;
              const lid = participant.lid ?? null;
              const name = this.#store.resolveName(botId, phoneNumber || participant.id)
                || (lid ? this.#store.resolveName(botId, lid) : '')
                || '';
              return {
                jid: participant.id,
                phoneNumber,
                lid,
                name,
                admin: participant.admin ?? null,
              };
            }),
            owner: meta.owner ?? null,
            size: Array.isArray(meta.participants) ? meta.participants.length : 0,
            selfJid: self?.id ?? null,
            selfPhoneNumber: self?.phoneNumber ?? null,
            selfRole: self?.admin ?? null,
          };
        }
      } catch {
        // fall back to cache
      }
    }
    const cached = this.#store.getGroup(botId, jid);
    if (cached) return cached;
    throw notFound('Grup tidak ditemukan', 'unknown-group');
  }
}

export { JID_PATTERN, MESSAGE_ID_PATTERN, MEDIA_TYPES, safeFileName, safeSegment };
