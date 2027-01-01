import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const MEDIA_TYPES = new Set(['image', 'video', 'audio', 'document', 'sticker']);

function looksMaskedPhone(value) {
  const text = String(value ?? '').trim();
  if (!text) return true;
  if (/[∙•]/.test(text)) return true;
  return /^\+?[\d\s().-]+$/.test(text);
}

function preferredName(name, notifyName) {
  const primary = String(name ?? '').trim();
  const secondary = String(notifyName ?? '').trim();
  if (primary && !looksMaskedPhone(primary)) return primary;
  if (secondary && !looksMaskedPhone(secondary)) return secondary;
  return primary || secondary;
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS accounts (
  bot_id TEXT PRIMARY KEY,
  name TEXT NOT NULL DEFAULT '',
  account_jid TEXT,
  auth_directory TEXT NOT NULL,
  created_at TEXT,
  connected_at TEXT
);
CREATE TABLE IF NOT EXISTS chats (
  bot_id TEXT NOT NULL,
  jid TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'direct',
  name TEXT NOT NULL DEFAULT '',
  unread_count INTEGER NOT NULL DEFAULT 0,
  unread_extra INTEGER NOT NULL DEFAULT 0,
  last_message_id TEXT,
  last_message_preview TEXT,
  last_message_at INTEGER,
  pinned INTEGER NOT NULL DEFAULT 0,
  archived INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (bot_id, jid)
);
CREATE TABLE IF NOT EXISTS messages (
  bot_id TEXT NOT NULL,
  chat_jid TEXT NOT NULL,
  id TEXT NOT NULL,
  sender_id TEXT NOT NULL DEFAULT '',
  sender_name TEXT NOT NULL DEFAULT '',
  from_me INTEGER NOT NULL DEFAULT 0,
  timestamp INTEGER NOT NULL,
  received_at INTEGER NOT NULL,
  type TEXT NOT NULL DEFAULT 'text',
  text TEXT NOT NULL DEFAULT '',
  media_mimetype TEXT,
  media_size INTEGER,
  media_name TEXT,
  media_duration INTEGER,
  media_ptt INTEGER NOT NULL DEFAULT 0,
  media_downloaded INTEGER NOT NULL DEFAULT 0,
  media_path TEXT,
  media_error TEXT,
  reply_to_id TEXT,
  reply_to_sender TEXT,
  reply_to_text TEXT,
  mentions TEXT,
  forwarded INTEGER NOT NULL DEFAULT 0,
  raw TEXT,
  is_read INTEGER NOT NULL DEFAULT 1,
  deleted INTEGER NOT NULL DEFAULT 0,
  imported INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (bot_id, chat_jid, id)
);
CREATE INDEX IF NOT EXISTS idx_messages_chat_ts ON messages(bot_id, chat_jid, timestamp);
CREATE INDEX IF NOT EXISTS idx_messages_ts ON messages(bot_id, timestamp);
CREATE INDEX IF NOT EXISTS idx_messages_media ON messages(bot_id, type, timestamp);
CREATE TABLE IF NOT EXISTS contacts (
  bot_id TEXT NOT NULL,
  jid TEXT NOT NULL,
  name TEXT NOT NULL DEFAULT '',
  notify_name TEXT NOT NULL DEFAULT '',
  updated_at INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (bot_id, jid)
);
CREATE TABLE IF NOT EXISTS message_edits (
  bot_id TEXT NOT NULL,
  chat_jid TEXT NOT NULL,
  message_id TEXT NOT NULL,
  version INTEGER NOT NULL,
  text TEXT NOT NULL DEFAULT '',
  type TEXT NOT NULL DEFAULT 'text',
  edited_at INTEGER NOT NULL,
  raw TEXT,
  PRIMARY KEY (bot_id, chat_jid, message_id, version)
);
CREATE TABLE IF NOT EXISTS lid_map (
  bot_id TEXT NOT NULL,
  lid_jid TEXT NOT NULL,
  pn_jid TEXT NOT NULL,
  updated_at INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (bot_id, lid_jid)
);
CREATE INDEX IF NOT EXISTS idx_lid_map_pn ON lid_map(bot_id, pn_jid);
CREATE TABLE IF NOT EXISTS groups (
  bot_id TEXT NOT NULL,
  jid TEXT NOT NULL,
  subject TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  participants INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (bot_id, jid)
);
CREATE TABLE IF NOT EXISTS message_reactions (
  bot_id TEXT NOT NULL,
  chat_jid TEXT NOT NULL,
  message_id TEXT NOT NULL,
  sender_id TEXT NOT NULL,
  emoji TEXT NOT NULL,
  updated_at INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (bot_id, chat_jid, message_id, sender_id)
);
CREATE TABLE IF NOT EXISTS statuses (
  bot_id TEXT NOT NULL,
  id TEXT NOT NULL,
  sender_id TEXT NOT NULL DEFAULT '',
  sender_name TEXT NOT NULL DEFAULT '',
  from_me INTEGER NOT NULL DEFAULT 0,
  timestamp INTEGER NOT NULL,
  received_at INTEGER NOT NULL,
  type TEXT NOT NULL DEFAULT 'text',
  text TEXT NOT NULL DEFAULT '',
  media_mimetype TEXT,
  media_size INTEGER,
  media_name TEXT,
  media_duration INTEGER,
  media_downloaded INTEGER NOT NULL DEFAULT 0,
  media_path TEXT,
  media_error TEXT,
  raw TEXT,
  viewed INTEGER NOT NULL DEFAULT 0,
  deleted INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (bot_id, id)
);
CREATE TABLE IF NOT EXISTS kv (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
`;

function previewForMessage(message) {
  if (message.text) return message.text.replace(/\s+/g, ' ').trim().slice(0, 160);
  switch (message.type) {
    case 'image': return '[image]';
    case 'video': return '[video]';
    case 'audio': return message.media_ptt ? '[voice note]' : '[audio]';
    case 'document': return `[document] ${message.media_name ?? ''}`.trim();
    case 'sticker': return '[sticker]';
    case 'location': return '[location]';
    case 'contact': return '[contact]';
    default: return '[message]';
  }
}

export function messageFromRow(row) {
  if (!row) return null;
  const hasMedia = MEDIA_TYPES.has(row.type);
  let mediaError = row.media_error ?? null;
  const downloaded = row.media_downloaded === 1;
  if (hasMedia && !downloaded && !mediaError && row.raw && !rawMediaAvailable(row.raw)) {
    mediaError = 'media-unavailable';
  }
  const album = rawAlbumMeta(row.raw);
  return {
    id: row.id,
    botId: row.bot_id,
    chatJid: row.chat_jid,
    fromMe: row.from_me === 1,
    senderId: row.sender_id,
    senderName: row.sender_name,
    timestamp: Number(row.timestamp),
    receivedAt: Number(row.received_at),
    type: row.type,
    text: row.text,
    media: hasMedia ? {
      mimetype: row.media_mimetype ?? null,
      size: row.media_size ?? null,
      name: row.media_name ?? null,
      duration: row.media_duration ?? null,
      ptt: row.media_ptt === 1,
      downloaded,
      error: mediaError,
    } : null,
    replyTo: row.reply_to_id ? {
      id: row.reply_to_id,
      senderId: row.reply_to_sender ?? null,
      senderName: null,
      text: row.reply_to_text ?? '',
      isStatus: rawReplyIsStatus(row.raw),
    } : null,
    imported: row.imported === 1,
    forwarded: row.forwarded === 1,
    mentionsAll: row.mentions_all === 1,
    mentionsMe: row.mentions_me === 1,
    albumParentId: album.albumParentId ?? null,
    albumParent: album.albumParent ?? null,
    isRead: row.is_read === 1,
    deleted: row.deleted === 1,
    editedAt: row.edited_at ? Number(row.edited_at) : null,
    editCount: Number(row.edit_count) || 0,
    reactions: Array.isArray(row.reactions) ? row.reactions : [],
    mentions: row.mentions_json ? JSON.parse(row.mentions_json)
      : row.mentions ? JSON.parse(row.mentions) : rawMentions(row.raw),
  };
}

function chatFromRow(row) {
  if (!row) return null;
  return {
    botId: row.bot_id,
    jid: row.jid,
    kind: row.kind,
    name: row.display_name || row.name || row.jid,
    unreadCount: Number(row.unread_count) || 0,
    lastMessageId: row.last_message_id ?? null,
    lastMessagePreview: row.last_message_preview ?? '',
    lastMessageAt: row.last_message_at === null || row.last_message_at === undefined ? null : Number(row.last_message_at),
    pinned: row.pinned === 1,
    archived: row.archived === 1,
    updatedAt: Number(row.updated_at) || 0,
  };
}

function statusFromRow(row, senderName) {
  if (!row) return null;
  const hasMedia = MEDIA_TYPES.has(row.type);
  return {
    id: row.id,
    botId: row.bot_id,
    senderId: row.sender_id,
    senderName: senderName ?? row.sender_name ?? '',
    fromMe: row.from_me === 1,
    timestamp: Number(row.timestamp),
    receivedAt: Number(row.received_at),
    type: row.type,
    text: row.text,
    media: hasMedia ? {
      mimetype: row.media_mimetype ?? null,
      size: row.media_size ?? null,
      name: row.media_name ?? null,
      duration: row.media_duration ?? null,
      downloaded: row.media_downloaded === 1,
      error: row.media_error ?? null,
    } : null,
    viewed: row.viewed === 1,
  };
}

const RAW_MEDIA_KEYS = ['imageMessage', 'videoMessage', 'audioMessage', 'documentMessage', 'stickerMessage'];
const RAW_WRAPPERS = [
  'ephemeralMessage', 'viewOnceMessage', 'viewOnceMessageV2', 'viewOnceMessageV2Extension',
  'documentWithCaptionMessage', 'editedMessage', 'associatedChildMessage', 'audioStickerMessage',
];

function rawMediaPayload(rawText) {
  if (!rawText) return null;
  let raw;
  try { raw = JSON.parse(rawText); } catch { return null; }
  let content = raw?.message;
  for (let depth = 0; depth < 5 && content && typeof content === 'object'; depth += 1) {
    const wrapper = RAW_WRAPPERS.find(key => content[key]?.message);
    if (!wrapper) break;
    content = content[wrapper].message;
  }
  if (!content || typeof content !== 'object') return null;
  for (const key of RAW_MEDIA_KEYS) {
    if (content[key] && typeof content[key] === 'object') return content[key];
  }
  return null;
}

function rawReplyIsStatus(rawText) {
  if (!rawText) return false;
  let raw;
  try { raw = JSON.parse(rawText); } catch { return false; }
  let content = raw?.message;
  for (let depth = 0; depth < 5 && content && typeof content === 'object'; depth += 1) {
    const wrapper = RAW_WRAPPERS.find(key => content[key]?.message);
    if (!wrapper) break;
    content = content[wrapper].message;
  }
  if (!content || typeof content !== 'object') return false;
  for (const key of Object.keys(content)) {
    const context = content[key]?.contextInfo;
    if (context?.remoteJid === 'status@broadcast') return true;
  }
  return false;
}

function rawMessageForwarded(rawText) {
  if (!rawText) return false;
  let raw;
  try { raw = JSON.parse(rawText); } catch { return false; }
  let content = raw?.message;
  for (let depth = 0; depth < 5 && content && typeof content === 'object'; depth += 1) {
    const wrapper = RAW_WRAPPERS.find(key => content[key]?.message);
    if (!wrapper) break;
    content = content[wrapper].message;
  }
  if (!content || typeof content !== 'object') return false;
  for (const key of Object.keys(content)) {
    const context = content[key]?.contextInfo;
    if (!context) continue;
    if (context.isForwarded === true || Number(context.forwardingScore) > 0) return true;
  }
  return false;
}

function rawAlbumMeta(rawText) {
  if (!rawText) return {};
  let raw;
  try { raw = JSON.parse(rawText); } catch { return {}; }
  let content = raw?.message;
  for (let depth = 0; depth < 5 && content && typeof content === 'object'; depth += 1) {
    const wrapper = RAW_WRAPPERS.find(key => content[key]?.message);
    if (!wrapper) break;
    content = content[wrapper].message;
  }
  if (!content || typeof content !== 'object') return {};
  if (content.albumMessage && typeof content.albumMessage === 'object') {
    return {
      albumParent: {
        expectedImageCount: Number(content.albumMessage.expectedImageCount) || 0,
        expectedVideoCount: Number(content.albumMessage.expectedVideoCount) || 0,
      },
    };
  }
  const association = content.messageContextInfo?.messageAssociation
    ?? raw?.message?.messageContextInfo?.messageAssociation;
  if (association && (association.associationType === 'MEDIA_ALBUM' || association.associationType === 1)) {
    const parentId = association.parentMessageKey?.id;
    if (typeof parentId === 'string' && parentId) return { albumParentId: parentId };
  }
  return {};
}

function rawMentions(rawText) {
  if (!rawText || !rawText.includes('mentionedJid')) return [];
  let raw;
  try { raw = JSON.parse(rawText); } catch { return []; }
  let content = raw?.message;
  for (let depth = 0; depth < 5 && content && typeof content === 'object'; depth += 1) {
    const wrapper = RAW_WRAPPERS.find(key => content[key]?.message);
    if (!wrapper) break;
    content = content[wrapper].message;
  }
  if (!content || typeof content !== 'object') return [];
  const set = new Set();
  for (const key of Object.keys(content)) {
    const list = content[key]?.contextInfo?.mentionedJid;
    if (!Array.isArray(list)) continue;
    for (const jid of list) if (typeof jid === 'string' && jid) set.add(jid);
  }
  return [...set];
}

function rawMentionsAll(rawText) {
  if (!rawText || (!rawText.includes('nonJidMentions') && !rawText.includes('mentionAll'))) return false;
  let raw;
  try { raw = JSON.parse(rawText); } catch { return false; }
  let content = raw?.message;
  for (let depth = 0; depth < 5 && content && typeof content === 'object'; depth += 1) {
    const wrapper = RAW_WRAPPERS.find(key => content[key]?.message);
    if (!wrapper) break;
    content = content[wrapper].message;
  }
  if (!content || typeof content !== 'object') return false;
  for (const key of Object.keys(content)) {
    const context = content[key]?.contextInfo;
    if (!context) continue;
    if (Number(context.nonJidMentions) > 0 || context.mentionAll === true) return true;
  }
  return false;
}

function rawMediaAvailable(rawText) {
  const payload = rawMediaPayload(rawText);
  return Boolean(payload && ((typeof payload.url === 'string' && payload.url)
    || (typeof payload.thumbnailDirectPath === 'string' && payload.thumbnailDirectPath)));
}

export class Store {
  #db;

  constructor(path) {
    mkdirSync(dirname(path), { recursive: true });
    this.#db = new DatabaseSync(path);
    this.#db.exec('PRAGMA journal_mode = WAL');
    this.#db.exec('PRAGMA busy_timeout = 5000');
    this.#db.exec(SCHEMA);
    this.#migrateColumns();
  }

  #migrateColumns() {
    const columns = new Set(this.#db.prepare('PRAGMA table_info(messages)').all().map(row => row.name));
    if (!columns.has('edited_at')) this.#db.exec('ALTER TABLE messages ADD COLUMN edited_at INTEGER');
    if (!columns.has('edit_count')) this.#db.exec('ALTER TABLE messages ADD COLUMN edit_count INTEGER NOT NULL DEFAULT 0');
    if (!columns.has('mentions')) this.#db.exec('ALTER TABLE messages ADD COLUMN mentions TEXT');
    const hadForwardedColumn = columns.has('forwarded');
    if (!hadForwardedColumn) {
      this.#db.exec('ALTER TABLE messages ADD COLUMN forwarded INTEGER NOT NULL DEFAULT 0');
    }
    if (!hadForwardedColumn || this.getKv('migration.messages.forwarded') !== '1') {
      // Recompute from top-level contextInfo only so a reply quoting a forwarded
      // message is not itself marked as forwarded.
      const rows = this.#db.prepare('SELECT bot_id, chat_jid, id, raw FROM messages').all();
      const update = this.#db.prepare('UPDATE messages SET forwarded = ? WHERE bot_id = ? AND chat_jid = ? AND id = ?');
      this.#db.exec('BEGIN');
      try {
        for (const row of rows) update.run(rawMessageForwarded(row.raw) ? 1 : 0, row.bot_id, row.chat_jid, row.id);
        this.setKv('migration.messages.forwarded', '1');
        this.#db.exec('COMMIT');
      } catch (error) {
        this.#db.exec('ROLLBACK');
        throw error;
      }
    }
    const chatColumns = new Set(this.#db.prepare('PRAGMA table_info(chats)').all().map(row => row.name));
    const statusColumns = new Set(this.#db.prepare('PRAGMA table_info(statuses)').all().map(row => row.name));
    if (!statusColumns.has('deleted')) this.#db.exec('ALTER TABLE statuses ADD COLUMN deleted INTEGER NOT NULL DEFAULT 0');
    if (!chatColumns.has('unread_extra')) {
      this.#db.exec('ALTER TABLE chats ADD COLUMN unread_extra INTEGER NOT NULL DEFAULT 0');
      // Existing unread_count values drifted from message flags; rebuild once.
      this.#db.exec(`
        UPDATE chats SET unread_extra = 0,
          unread_count = (
            SELECT COUNT(*) FROM messages m
            WHERE m.bot_id = chats.bot_id AND m.chat_jid = chats.jid
              AND m.from_me = 0 AND m.deleted = 0 AND m.is_read = 0
          )
      `);
    }
  }

  close() {
    this.#db.close();
  }

  // ---- accounts ----
  upsertAccount({ botId, name, accountJid, authDirectory, createdAt, connectedAt }) {
    this.#db.prepare(`
      INSERT INTO accounts (bot_id, name, account_jid, auth_directory, created_at, connected_at)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(bot_id) DO UPDATE SET
        name = excluded.name,
        account_jid = excluded.account_jid,
        auth_directory = excluded.auth_directory,
        connected_at = COALESCE(excluded.connected_at, accounts.connected_at)
    `).run(botId, name ?? '', accountJid ?? null, authDirectory, createdAt ?? null, connectedAt ?? null);
  }

  listAccounts() {
    return this.#db.prepare('SELECT * FROM accounts ORDER BY created_at').all().map(row => ({
      botId: row.bot_id,
      name: row.name,
      accountJid: row.account_jid,
      authDirectory: row.auth_directory,
      createdAt: row.created_at,
      connectedAt: row.connected_at,
    }));
  }

  deleteAccount(botId) {
    for (const table of ['chats', 'messages', 'contacts', 'groups', 'message_reactions', 'statuses']) {
      this.#db.prepare(`DELETE FROM ${table} WHERE bot_id = ?`).run(botId);
    }
    this.#db.prepare('DELETE FROM accounts WHERE bot_id = ?').run(botId);
  }

  // ---- chats ----
  ensureChat(botId, jid, kind = 'direct', name = '', now = Date.now()) {
    this.#db.prepare(`
      INSERT INTO chats (bot_id, jid, kind, name, updated_at)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(bot_id, jid) DO UPDATE SET
        kind = excluded.kind,
        name = CASE WHEN excluded.name <> '' THEN excluded.name ELSE chats.name END,
        updated_at = excluded.updated_at
    `).run(botId, jid, kind, name ?? '', now);
  }

  setChatName(botId, jid, name) {
    if (!name) return;
    const clean = String(name).slice(0, 200);
    if (looksMaskedPhone(clean)) return;
    const now = Date.now();
    const targets = new Set([jid]);
    const mapped = this.resolveMappedJid(botId, jid);
    if (mapped) targets.add(mapped);
    for (const target of targets) {
      this.#db.prepare('UPDATE chats SET name = ?, updated_at = ? WHERE bot_id = ? AND jid = ?')
        .run(clean, now, botId, target);
      this.#db.prepare('UPDATE contacts SET name = ?, updated_at = ? WHERE bot_id = ? AND jid = ?')
        .run(clean, now, botId, target);
      this.#db.prepare('UPDATE groups SET subject = ?, updated_at = ? WHERE bot_id = ? AND jid = ?')
        .run(clean, now, botId, target);
    }
  }

  canonicalChatJid(botId, jid) {
    const clean = typeof jid === 'string' ? jid.replace(/:\d+(?=@)/, '') : '';
    if (!clean) return clean;
    if (!clean.endsWith('@lid')) return clean;
    return this.#db.prepare('SELECT pn_jid FROM lid_map WHERE bot_id = ? AND lid_jid = ?').get(botId, clean)?.pn_jid || clean;
  }

  mergeLidChat(botId, lidJid, pnJid) {
    const lid = typeof lidJid === 'string' ? lidJid.replace(/:\d+(?=@)/, '') : '';
    const pn = typeof pnJid === 'string' ? pnJid.replace(/:\d+(?=@)/, '') : '';
    if (!lid.endsWith('@lid') || !pn.endsWith('@s.whatsapp.net') || lid === pn) return;
    const source = this.#db.prepare('SELECT * FROM chats WHERE bot_id = ? AND jid = ?').get(botId, lid);
    const target = this.#db.prepare('SELECT * FROM chats WHERE bot_id = ? AND jid = ?').get(botId, pn);
    const hasLidMessages = this.#db.prepare('SELECT 1 AS found FROM messages WHERE bot_id = ? AND chat_jid = ? LIMIT 1').get(botId, lid);
    if (!source && !hasLidMessages) return;
    const now = Date.now();
    if (!target) {
      this.#db.prepare(`
        INSERT INTO chats (bot_id, jid, kind, name, unread_count, last_message_id, last_message_preview, last_message_at, pinned, archived, updated_at)
        VALUES (?, ?, 'direct', ?, 0, NULL, '', NULL, 0, 0, ?)
      `).run(botId, pn, source?.name && !looksMaskedPhone(source.name) ? source.name : '', now);
    }
    this.#db.prepare(`
      UPDATE OR IGNORE messages SET chat_jid = ?, sender_id = CASE WHEN sender_id = ? THEN ? ELSE sender_id END
      WHERE bot_id = ? AND chat_jid = ?
    `).run(pn, lid, pn, botId, lid);
    this.#db.prepare('DELETE FROM messages WHERE bot_id = ? AND chat_jid = ?').run(botId, lid);
    this.#db.prepare('UPDATE messages SET sender_id = ? WHERE bot_id = ? AND sender_id = ?').run(pn, botId, lid);
    this.#db.prepare(`
      UPDATE OR IGNORE message_reactions SET chat_jid = ?,
        sender_id = CASE WHEN sender_id = ? THEN ? ELSE sender_id END
      WHERE bot_id = ? AND chat_jid = ?
    `).run(pn, lid, pn, botId, lid);
    this.#db.prepare('DELETE FROM message_reactions WHERE bot_id = ? AND chat_jid = ?').run(botId, lid);
    this.#db.prepare(`
      UPDATE message_reactions SET sender_id = ? WHERE bot_id = ? AND sender_id = ?
    `).run(pn, botId, lid);
    if (source) {
      this.#db.prepare(`
        UPDATE chats SET pinned = MAX(pinned, ?), archived = MAX(archived, ?), updated_at = ?
        WHERE bot_id = ? AND jid = ?
      `).run(Number(source.pinned) || 0, Number(source.archived) || 0, now, botId, pn);
    }
    const mergedExtra = (Number(target?.unread_extra) || 0) + (Number(source?.unread_extra) || 0);
    if (source) this.#db.prepare('DELETE FROM chats WHERE bot_id = ? AND jid = ?').run(botId, lid);
    this.recomputeChat(botId, pn);
    this.#setUnreadExtra(botId, pn, mergedExtra);
    this.#refreshUnread(botId, pn);
    const name = this.resolveName(botId, pn) || this.resolveName(botId, lid);
    if (name && !looksMaskedPhone(name)) this.setChatName(botId, pn, name);
  }

  resolveMappedJid(botId, jid) {
    const clean = typeof jid === 'string' ? jid.replace(/:\d+(?=@)/, '') : '';
    if (!clean) return null;
    if (clean.endsWith('@lid')) {
      return this.#db.prepare('SELECT pn_jid FROM lid_map WHERE bot_id = ? AND lid_jid = ?').get(botId, clean)?.pn_jid ?? null;
    }
    if (clean.endsWith('@s.whatsapp.net')) {
      return this.#db.prepare('SELECT lid_jid FROM lid_map WHERE bot_id = ? AND pn_jid = ? LIMIT 1').get(botId, clean)?.lid_jid ?? null;
    }
    return null;
  }

  resolveName(botId, jid) {
    const clean = typeof jid === 'string' ? jid.replace(/:\d+(?=@)/, '') : '';
    if (!clean) return '';
    const lookup = (target) => this.#db.prepare(`
      SELECT name, notify_name FROM contacts WHERE bot_id = ? AND jid = ?
    `).get(botId, target);
    const direct = lookup(clean);
    const directName = direct ? preferredName(direct.name, direct.notify_name) : '';
    if (directName && !looksMaskedPhone(directName)) return directName;
    const mapped = this.resolveMappedJid(botId, clean);
    if (mapped) {
      const mappedRow = lookup(mapped);
      const mappedName = mappedRow ? preferredName(mappedRow.name, mappedRow.notify_name) : '';
      if (mappedName && !looksMaskedPhone(mappedName)) return mappedName;
    }
    if (directName) return directName;
    return this.latestSenderName(botId, clean) || '';
  }

  latestSenderName(botId, chatJid) {
    const row = this.#db.prepare(`
      SELECT sender_name FROM messages
      WHERE bot_id = ? AND chat_jid = ? AND from_me = 0 AND sender_name <> ''
      ORDER BY timestamp DESC LIMIT 1
    `).get(botId, chatJid);
    return row?.sender_name || '';
  }

  upsertLidMapping(botId, lidJid, pnJid) {
    const lid = typeof lidJid === 'string' ? lidJid.replace(/:\d+(?=@)/, '') : '';
    const pn = typeof pnJid === 'string' ? pnJid.replace(/:\d+(?=@)/, '') : '';
    if (!lid.endsWith('@lid') || !pn.endsWith('@s.whatsapp.net')) return false;
    const now = Date.now();
    this.#db.prepare(`
      INSERT INTO lid_map (bot_id, lid_jid, pn_jid, updated_at) VALUES (?, ?, ?, ?)
      ON CONFLICT(bot_id, lid_jid) DO UPDATE SET pn_jid = excluded.pn_jid, updated_at = excluded.updated_at
    `).run(botId, lid, pn, now);
    this.mergeLidChat(botId, lid, pn);
    const name = this.resolveName(botId, pn) || this.resolveName(botId, lid);
    if (name) {
      for (const target of [lid, pn]) {
        this.#db.prepare(`
          UPDATE contacts SET name = ?, updated_at = ? WHERE bot_id = ? AND jid = ? AND (name = '' OR name IS NULL)
        `).run(String(name).slice(0, 200), now, botId, target);
        this.#db.prepare(`
          UPDATE chats SET name = ?, updated_at = ? WHERE bot_id = ? AND jid = ? AND (name = '' OR name IS NULL)
        `).run(String(name).slice(0, 200), now, botId, target);
      }
    }
    return true;
  }

  backfillChatNames(botId) {
    const rows = this.#db.prepare(`
      SELECT jid FROM chats WHERE bot_id = ? AND (name = '' OR name IS NULL)
    `).all(botId);
    let updated = 0;
    const now = Date.now();
    for (const row of rows) {
      const name = this.resolveName(botId, row.jid);
      if (!name) continue;
      this.#db.prepare('UPDATE chats SET name = ?, updated_at = ? WHERE bot_id = ? AND jid = ?')
        .run(String(name).slice(0, 200), now, botId, row.jid);
      updated += 1;
    }
    return updated;
  }

  getChat(botId, jid) {
    const row = this.#db.prepare('SELECT * FROM chats WHERE bot_id = ? AND jid = ?').get(botId, jid);
    if (!row) return null;
    const chat = chatFromRow(row);
    if (!row.name || looksMaskedPhone(row.name) || row.name === row.jid) {
      const resolved = this.resolveName(botId, jid)
        || (jid.endsWith('@g.us') ? this.getGroup(botId, jid)?.subject : '')
        || '';
      if (resolved && !looksMaskedPhone(resolved)) chat.name = resolved;
    }
    chat.unreadMentionCount = this.#unreadMentionCounts(botId, [jid]).get(jid) || 0;
    return chat;
  }

  setChatFlags(botId, jid, { pinned, archived } = {}) {
    const sets = [];
    const params = [];
    if (typeof pinned === 'boolean') {
      sets.push('pinned = ?');
      params.push(pinned ? 1 : 0);
    }
    if (typeof archived === 'boolean') {
      sets.push('archived = ?');
      params.push(archived ? 1 : 0);
    }
    if (sets.length === 0) return this.getChat(botId, jid);
    this.#db.prepare(`UPDATE chats SET ${sets.join(', ')}, updated_at = ? WHERE bot_id = ? AND jid = ?`)
      .run(...params, Date.now(), botId, jid);
    return this.getChat(botId, jid);
  }

  applyChatMeta(botId, jid, meta = {}) {
    const now = Date.now();
    const kind = meta.kind ?? (jid.endsWith('@g.us') ? 'group' : 'direct');
    this.ensureChat(botId, jid, kind, meta.name ?? '', meta.timestamp ?? now);
    if (meta.name) this.setChatName(botId, jid, meta.name);
    const sets = [];
    const params = [];
    if (meta.archived !== undefined && meta.archived !== null) {
      sets.push('archived = ?');
      params.push(meta.archived ? 1 : 0);
    }
    if (meta.pinned !== undefined && meta.pinned !== null) {
      sets.push('pinned = ?');
      params.push(meta.pinned ? 1 : 0);
    }
    if (Number.isFinite(meta.unreadCount)) {
      this.#applyUnreadMeta(botId, jid, Math.floor(meta.unreadCount));
    }
    if (Number.isFinite(meta.timestamp)) {
      sets.push('last_message_at = CASE WHEN last_message_at IS NULL OR last_message_at < ? THEN ? ELSE last_message_at END');
      params.push(meta.timestamp, meta.timestamp);
    }
    if (sets.length > 0) {
      this.#db.prepare(`UPDATE chats SET ${sets.join(', ')}, updated_at = ? WHERE bot_id = ? AND jid = ?`)
        .run(...params, now, botId, jid);
    }
  }

  /**
   * Apply a chat's unreadCount from WhatsApp history sync: history messages are
   * inserted read, then the last N incoming history messages become unread.
   * Live unread messages are left untouched.
   */
  #countUnread(botId, chatJid) {
    return Number(this.#db.prepare(`
      SELECT COUNT(*) AS n FROM messages
      WHERE bot_id = ? AND chat_jid = ? AND from_me = 0 AND deleted = 0 AND is_read = 0
    `).get(botId, chatJid)?.n) || 0;
  }

  #refreshUnread(botId, chatJid) {
    const row = this.#db.prepare('SELECT unread_extra FROM chats WHERE bot_id = ? AND jid = ?').get(botId, chatJid);
    const extra = Math.max(0, Number(row?.unread_extra) || 0);
    const total = this.#countUnread(botId, chatJid) + extra;
    this.#db.prepare('UPDATE chats SET unread_count = ? WHERE bot_id = ? AND jid = ?').run(total, botId, chatJid);
    return total;
  }

  #setUnreadExtra(botId, chatJid, extra) {
    this.#db.prepare('UPDATE chats SET unread_extra = ? WHERE bot_id = ? AND jid = ?')
      .run(Math.max(0, Math.floor(Number(extra) || 0)), botId, chatJid);
  }

  #markLastIncomingUnread(botId, chatJid, limit, { importedOnly = false } = {}) {
    const wanted = Math.max(0, Math.floor(Number(limit) || 0));
    const importedClause = importedOnly ? ' AND imported = 1' : '';
    this.#db.prepare(`
      UPDATE messages SET is_read = 1
      WHERE bot_id = ? AND chat_jid = ? AND from_me = 0 AND deleted = 0${importedClause}
    `).run(botId, chatJid);
    if (wanted === 0) return 0;
    const rows = this.#db.prepare(`
      SELECT rowid AS rid FROM messages
      WHERE bot_id = ? AND chat_jid = ? AND from_me = 0 AND deleted = 0${importedClause}
      ORDER BY timestamp DESC, received_at DESC LIMIT ?
    `).all(botId, chatJid, wanted);
    if (rows.length > 0) {
      const placeholders = rows.map(() => '?').join(',');
      this.#db.prepare(`UPDATE messages SET is_read = 0 WHERE rowid IN (${placeholders})`)
        .run(...rows.map(row => row.rid));
    }
    return rows.length;
  }

  #applyUnreadMeta(botId, chatJid, unreadCount) {
    if (unreadCount === 0) {
      this.#db.prepare(`
        UPDATE messages SET is_read = 1
        WHERE bot_id = ? AND chat_jid = ? AND from_me = 0 AND deleted = 0
      `).run(botId, chatJid);
      this.#setUnreadExtra(botId, chatJid, 0);
      this.#refreshUnread(botId, chatJid);
      return;
    }
    if (unreadCount < 0) {
      const current = this.#countUnread(botId, chatJid);
      if (current === 0) this.#markLastIncomingUnread(botId, chatJid, 1);
      const now = this.#countUnread(botId, chatJid);
      this.#setUnreadExtra(botId, chatJid, Math.max(0, 1 - now));
      this.#refreshUnread(botId, chatJid);
      return;
    }
    const marked = this.#markLastIncomingUnread(botId, chatJid, unreadCount);
    this.#setUnreadExtra(botId, chatJid, Math.max(0, unreadCount - marked));
    this.#refreshUnread(botId, chatJid);
  }

  applyHistoryUnread(botId, chatJid, count) {
    const wanted = Math.max(0, Math.floor(Number(count) || 0));
    const marked = this.#markLastIncomingUnread(botId, chatJid, wanted, { importedOnly: true });
    this.recomputeChat(botId, chatJid);
    this.#setUnreadExtra(botId, chatJid, Math.max(0, wanted - marked));
    this.#refreshUnread(botId, chatJid);
  }

  listChats(botId, { q = '', limit = 200 } = {}) {
    const capped = Math.min(Math.max(Number(limit) || 200, 1), 1000);
    const params = [botId];
    let where = 'c.bot_id = ?';
    if (q) {
      const like = `%${String(q).replace(/[%_]/g, ch => `\\${ch}`)}%`;
      where += ` AND (c.name LIKE ? ESCAPE '\\' OR c.jid LIKE ? ESCAPE '\\'
        OR EXISTS (SELECT 1 FROM messages m2 WHERE m2.bot_id = c.bot_id AND m2.chat_jid = c.jid
          AND m2.deleted = 0 AND m2.text LIKE ? ESCAPE '\\'))`;
      params.push(like, like, like);
    }
    params.push(capped);
    const rows = this.#db.prepare(`
      SELECT c.* FROM chats c WHERE ${where}
      ORDER BY c.pinned DESC, COALESCE(c.last_message_at, 0) DESC, c.updated_at DESC LIMIT ?
    `).all(...params);
    if (rows.length === 0) return [];
    const contacts = new Map();
    for (const row of this.#db.prepare('SELECT jid, name, notify_name FROM contacts WHERE bot_id = ?').all(botId)) {
      contacts.set(row.jid, row);
    }
    const pnForLid = new Map();
    const lidForPn = new Map();
    for (const row of this.#db.prepare('SELECT lid_jid, pn_jid FROM lid_map WHERE bot_id = ?').all(botId)) {
      pnForLid.set(row.lid_jid, row.pn_jid);
      if (!lidForPn.has(row.pn_jid)) lidForPn.set(row.pn_jid, row.lid_jid);
    }
    const groups = new Map();
    for (const row of this.#db.prepare('SELECT jid, subject FROM groups WHERE bot_id = ?').all(botId)) {
      groups.set(row.jid, row.subject);
    }
    const senderNameStmt = this.#db.prepare(`
      SELECT sender_name FROM messages
      WHERE bot_id = ? AND chat_jid = ? AND from_me = 0 AND sender_name <> ''
      ORDER BY timestamp DESC LIMIT 1
    `);
    const contactName = (jid) => {
      const contact = contacts.get(jid);
      return contact ? preferredName(contact.name, contact.notify_name) : '';
    };
    const mentionCounts = this.#unreadMentionCounts(botId, rows.map(row => row.jid));
    return rows.map(row => {
      let display = row.name && !looksMaskedPhone(row.name) && row.name !== row.jid ? row.name : '';
      if (!display) {
        const direct = contactName(row.jid);
        const mappedJid = pnForLid.get(row.jid) || lidForPn.get(row.jid);
        const mapped = mappedJid ? contactName(mappedJid) : '';
        const groupName = groups.get(row.jid) || '';
        display = [direct, mapped, groupName].find(value => value && !looksMaskedPhone(value)) || '';
        if (!display) display = senderNameStmt.get(botId, row.jid)?.sender_name || '';
        if (!display) display = direct || mapped || groupName || row.name || '';
      }
      return {
        ...chatFromRow(row),
        name: display || row.jid,
        hasMessages: row.last_message_id !== null,
        unreadMentionCount: mentionCounts.get(row.jid) || 0,
      };
    });
  }

  recordMessage(message) {
    const timestamp = Number(message.timestamp) || Date.now();
    const receivedAt = Number(message.receivedAt) || Date.now();
    const result = this.#db.prepare(`
      INSERT OR IGNORE INTO messages (
        bot_id, chat_jid, id, sender_id, sender_name, from_me, timestamp, received_at,
        type, text, media_mimetype, media_size, media_name, media_duration, media_ptt,
        media_downloaded, media_path, media_error, reply_to_id, reply_to_sender, reply_to_text,
        mentions, forwarded, raw, is_read, deleted, imported
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      message.botId, message.chatJid, message.id, message.senderId ?? '', message.senderName ?? '',
      message.fromMe ? 1 : 0, timestamp, receivedAt, message.type ?? 'text', message.text ?? '',
      message.mediaMimetype ?? null, message.mediaSize ?? null, message.mediaName ?? null,
      message.mediaDuration ?? null, message.mediaPtt ? 1 : 0,
      message.mediaDownloaded ? 1 : 0, message.mediaPath ?? null, message.mediaError ?? null,
      message.replyToId ?? null, message.replyToSender ?? null, message.replyToText ?? null,
      message.mentions && message.mentions.length > 0 ? JSON.stringify(message.mentions) : null,
      message.forwarded ? 1 : 0,
      message.raw ?? null, message.isRead === false ? 0 : 1, message.deleted ? 1 : 0,
      message.imported ? 1 : 0,
    );
    const inserted = Number(result.changes) > 0;
    this.ensureChat(message.botId, message.chatJid, message.chatKind ?? 'direct', message.chatName ?? '', receivedAt);
    if (inserted) {
      const preview = previewForMessage(message);
      this.#db.prepare(`
        UPDATE chats SET
          last_message_id = CASE
            WHEN last_message_at IS NULL OR last_message_at <= ? THEN ?
            ELSE last_message_id END,
          last_message_preview = CASE
            WHEN last_message_at IS NULL OR last_message_at <= ? THEN ?
            ELSE last_message_preview END,
          last_message_at = CASE
            WHEN last_message_at IS NULL OR last_message_at <= ? THEN ?
            ELSE last_message_at END,
          updated_at = ?
        WHERE bot_id = ? AND jid = ?
      `).run(timestamp, message.id, timestamp, preview, timestamp, timestamp, receivedAt, message.botId, message.chatJid);
      if (!message.fromMe && message.isRead === false) this.#refreshUnread(message.botId, message.chatJid);
    }
    return inserted;
  }

  recomputeChat(botId, chatJid) {
    const last = this.#db.prepare(`
      SELECT * FROM messages WHERE bot_id = ? AND chat_jid = ? AND deleted = 0
      ORDER BY timestamp DESC, received_at DESC LIMIT 1
    `).get(botId, chatJid);
    this.#db.prepare(`
      UPDATE chats SET last_message_id = ?, last_message_preview = ?, last_message_at = ?
      WHERE bot_id = ? AND jid = ?
    `).run(
      last?.id ?? null,
      last ? previewForMessage({
        text: last.text, type: last.type, media_ptt: last.media_ptt, media_name: last.media_name,
      }) : '',
      last ? Number(last.timestamp) : null,
      botId, chatJid,
    );
  }

  getMessageRow(botId, chatJid, id) {
    return this.#db.prepare('SELECT * FROM messages WHERE bot_id = ? AND chat_jid = ? AND id = ?')
      .get(botId, chatJid, id);
  }

  getMessage(botId, chatJid, id) {
    const row = this.getMessageRow(botId, chatJid, id);
    if (!row) return null;
    return messageFromRow(this.#enrichRows([row])[0]);
  }

  #loadReactions(rows) {
    const map = new Map();
    const idsByBot = new Map();
    for (const row of rows) {
      if (!row?.bot_id || !row?.chat_jid || !row?.id) continue;
      let set = idsByBot.get(row.bot_id);
      if (!set) {
        set = new Set();
        idsByBot.set(row.bot_id, set);
      }
      set.add(row.id);
    }
    for (const [botId, ids] of idsByBot) {
      const list = [...ids];
      const placeholders = list.map(() => '?').join(',');
      const rowsForBot = this.#db.prepare(`
        SELECT chat_jid, message_id, sender_id, emoji FROM message_reactions
        WHERE bot_id = ? AND message_id IN (${placeholders})
        ORDER BY updated_at ASC, sender_id ASC
      `).all(botId, ...list);
      for (const reaction of rowsForBot) {
        const key = `${botId}\u0000${reaction.chat_jid}\u0000${reaction.message_id}`;
        let entries = map.get(key);
        if (!entries) {
          entries = [];
          map.set(key, entries);
        }
        entries.push(reaction);
      }
    }
    return map;
  }

  setReaction(botId, chatJid, messageId, senderId, emoji, updatedAt = Date.now()) {
    if (typeof emoji !== 'string' || !emoji) {
      this.#db.prepare(`
        DELETE FROM message_reactions
        WHERE bot_id = ? AND chat_jid = ? AND message_id = ? AND sender_id = ?
      `).run(botId, chatJid, messageId, senderId);
      return;
    }
    this.#db.prepare(`
      INSERT INTO message_reactions (bot_id, chat_jid, message_id, sender_id, emoji, updated_at)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(bot_id, chat_jid, message_id, sender_id) DO UPDATE SET
        emoji = excluded.emoji, updated_at = excluded.updated_at
    `).run(botId, chatJid, messageId, senderId, emoji, Number(updatedAt) || Date.now());
  }

  listReactions(botId, chatJid, messageId) {
    const map = this.#loadReactions([{ bot_id: botId, chat_jid: chatJid, id: messageId }]);
    const entries = map.get(`${botId}\u0000${chatJid}\u0000${messageId}`) ?? [];
    const accountJid = this.#db.prepare('SELECT account_jid FROM accounts WHERE bot_id = ?').get(botId)?.account_jid ?? null;
    return entries.map(entry => ({
      senderId: entry.sender_id,
      name: this.resolveName(botId, entry.sender_id),
      emoji: entry.emoji,
      fromMe: Boolean(accountJid && entry.sender_id === accountJid),
    }));
  }

  #mentionContext(botId) {
    const accountJid = this.#db.prepare('SELECT account_jid FROM accounts WHERE bot_id = ?').get(botId)?.account_jid ?? '';
    const clean = (value) => (typeof value === 'string' ? value.replace(/:\d+(?=@)/, '') : '');
    const selfJids = new Set();
    if (accountJid) {
      selfJids.add(clean(accountJid));
      const mapped = this.resolveMappedJid(botId, clean(accountJid));
      if (mapped) selfJids.add(clean(mapped));
    }
    return { selfJids, clean };
  }

  #mentionsSelf(botId, row, ctx, mentionAll = null) {
    if (!row || row.from_me === 1) return false;
    if (mentionAll === null ? rawMentionsAll(row.raw) : mentionAll) return true;
    let mentions = row.mentions;
    if (typeof mentions === 'string') {
      try { mentions = JSON.parse(mentions); } catch { mentions = []; }
    }
    if (!Array.isArray(mentions)) mentions = rawMentions(row.raw);
    if (!Array.isArray(mentions) || mentions.length === 0) return false;
    for (const jid of mentions) {
      const clean = ctx.clean(jid);
      if (!clean) continue;
      if (ctx.selfJids.has(clean)) return true;
      const mapped = this.resolveMappedJid(botId, clean);
      if (mapped && ctx.selfJids.has(ctx.clean(mapped))) return true;
    }
    return false;
  }

  #unreadMentionCounts(botId, chatJids = null) {
    const ctx = this.#mentionContext(botId);
    const counts = new Map();
    if (ctx.selfJids.size === 0) return counts;
    let rows;
    if (Array.isArray(chatJids)) {
      if (chatJids.length === 0) return counts;
      const placeholders = chatJids.map(() => '?').join(',');
      rows = this.#db.prepare(`
        SELECT chat_jid, mentions, raw FROM messages
        WHERE bot_id = ? AND from_me = 0 AND deleted = 0 AND is_read = 0 AND chat_jid IN (${placeholders})
          AND (mentions IS NOT NULL OR raw LIKE '%nonJidMentions%' OR raw LIKE '%mentionAll%' OR raw LIKE '%mentionedJid%')
      `).all(botId, ...chatJids);
    } else {
      rows = this.#db.prepare(`
        SELECT chat_jid, mentions, raw FROM messages
        WHERE bot_id = ? AND from_me = 0 AND deleted = 0 AND is_read = 0
          AND (mentions IS NOT NULL OR raw LIKE '%nonJidMentions%' OR raw LIKE '%mentionAll%' OR raw LIKE '%mentionedJid%')
      `).all(botId);
    }
    for (const row of rows) {
      if (!this.#mentionsSelf(botId, row, ctx)) continue;
      counts.set(row.chat_jid, (counts.get(row.chat_jid) || 0) + 1);
    }
    return counts;
  }

  #enrichRows(rows) {
    const cache = new Map();
    const mentionContexts = new Map();
    const mentionContextFor = (botId) => {
      if (!mentionContexts.has(botId)) mentionContexts.set(botId, this.#mentionContext(botId));
      return mentionContexts.get(botId);
    };
    const nameFor = (botId, jid) => {
      const key = `${botId}:${jid}`;
      let name = cache.get(key);
      if (name === undefined) {
        name = this.resolveName(botId, jid);
        cache.set(key, name);
      }
      return name;
    };
    const reactionMap = this.#loadReactions(rows);
    const accountJids = new Map();
    const accountJidFor = (botId) => {
      if (!accountJids.has(botId)) {
        accountJids.set(botId, this.#db.prepare('SELECT account_jid FROM accounts WHERE bot_id = ?')
          .get(botId)?.account_jid ?? null);
      }
      return accountJids.get(botId);
    };
    return rows.map((row) => {
      if (!row) return row;
      let next = row;
      if (row.from_me !== 1 && !row.sender_name && row.sender_id) {
        const name = nameFor(row.bot_id, row.sender_id);
        if (name) next = { ...next, sender_name: name };
      }
      const mentions = row.mentions ? (() => { try { return JSON.parse(row.mentions); } catch { return []; } })()
        : rawMentions(row.raw);
      if (Array.isArray(mentions) && mentions.length > 0) {
        const enriched = mentions.map((jid) => {
          const mapped = this.resolveMappedJid(row.bot_id, jid);
          const users = [String(jid).split('@')[0]];
          if (mapped) users.push(String(mapped).split('@')[0]);
          return { jid, name: nameFor(row.bot_id, jid) || '', users };
        });
        next = { ...next, mentions_json: JSON.stringify(enriched) };
      }
      const reactionKey = `${row.bot_id}\u0000${row.chat_jid}\u0000${row.id}`;
      const reactions = (reactionMap.get(reactionKey) ?? []).map(entry => ({
        senderId: entry.sender_id,
        name: nameFor(row.bot_id, entry.sender_id),
        emoji: entry.emoji,
        fromMe: Boolean(accountJidFor(row.bot_id)
          && (entry.sender_id === accountJidFor(row.bot_id)
            || this.resolveMappedJid(row.bot_id, accountJidFor(row.bot_id)) === entry.sender_id)),
      }));
      const mentionsAll = rawMentionsAll(row.raw);
      const mentionsMe = this.#mentionsSelf(row.bot_id, row, mentionContextFor(row.bot_id), mentionsAll);
      next = { ...next, reactions, mentions_all: mentionsAll ? 1 : 0, mentions_me: mentionsMe ? 1 : 0 };
      return next;
    });
  }

  listMessages(botId, chatJid, { limit = 50, before = null } = {}) {
    const capped = Math.min(Math.max(Number(limit) || 50, 1), 500);
    let rows;
    if (before === null || before === undefined || !Number.isFinite(Number(before))) {
      rows = this.#db.prepare(`
        SELECT * FROM messages WHERE bot_id = ? AND chat_jid = ? AND deleted = 0
        ORDER BY timestamp DESC, received_at DESC LIMIT ?
      `).all(botId, chatJid, capped + 1);
    } else {
      rows = this.#db.prepare(`
        SELECT * FROM messages WHERE bot_id = ? AND chat_jid = ? AND deleted = 0 AND timestamp < ?
        ORDER BY timestamp DESC, received_at DESC LIMIT ?
      `).all(botId, chatJid, Number(before), capped + 1);
    }
    rows = this.#enrichRows(rows);
    const hasMore = rows.length > capped;
    const slice = rows.slice(0, capped).reverse();
    return { messages: slice.map(messageFromRow), hasMore };
  }

  exportMessages(botId, chatJid, limit = 5000) {
    const rows = this.#enrichRows(this.#db.prepare(`
      SELECT * FROM messages WHERE bot_id = ? AND chat_jid = ? AND deleted = 0
      ORDER BY timestamp ASC, received_at ASC LIMIT ?
    `).all(botId, chatJid, limit));
    return rows.map(messageFromRow);
  }

  unreadMessageRows(botId, chatJid, ids = null) {
    if (Array.isArray(ids)) {
      if (ids.length === 0) return [];
      const placeholders = ids.map(() => '?').join(',');
      return this.#db.prepare(`
        SELECT * FROM messages WHERE bot_id = ? AND chat_jid = ? AND from_me = 0 AND deleted = 0
          AND is_read = 0 AND id IN (${placeholders})
      `).all(botId, chatJid, ...ids);
    }
    return this.#db.prepare(`
      SELECT * FROM messages WHERE bot_id = ? AND chat_jid = ? AND from_me = 0 AND deleted = 0 AND is_read = 0
    `).all(botId, chatJid);
  }

  markMessagesReadByIds(botId, chatJid, ids) {
    if (!Array.isArray(ids) || ids.length === 0) return 0;
    const placeholders = ids.map(() => '?').join(',');
    const result = this.#db.prepare(`
      UPDATE messages SET is_read = 1
      WHERE bot_id = ? AND chat_jid = ? AND from_me = 0 AND deleted = 0 AND is_read = 0
        AND id IN (${placeholders})
    `).run(botId, chatJid, ...ids);
    if (Number(result.changes) > 0) this.#refreshUnread(botId, chatJid);
    return Number(result.changes);
  }

  markChatRead(botId, chatJid, ids = null) {
    let rows;
    if (Array.isArray(ids)) {
      if (ids.length === 0) return [];
      const placeholders = ids.map(() => '?').join(',');
      rows = this.#db.prepare(`
        SELECT * FROM messages WHERE bot_id = ? AND chat_jid = ? AND from_me = 0 AND deleted = 0 AND id IN (${placeholders})
      `).all(botId, chatJid, ...ids);
      this.#db.prepare(`
        UPDATE messages SET is_read = 1 WHERE bot_id = ? AND chat_jid = ? AND id IN (${placeholders})
      `).run(botId, chatJid, ...ids);
    } else {
      rows = this.#db.prepare(`
        SELECT * FROM messages WHERE bot_id = ? AND chat_jid = ? AND from_me = 0 AND deleted = 0 AND is_read = 0
      `).all(botId, chatJid);
      this.#db.prepare(`
        UPDATE messages SET is_read = 1 WHERE bot_id = ? AND chat_jid = ? AND from_me = 0
      `).run(botId, chatJid);
    }
    this.recomputeChat(botId, chatJid);
    if (Array.isArray(ids)) {
      this.#refreshUnread(botId, chatJid);
    } else {
      this.#setUnreadExtra(botId, chatJid, 0);
      this.#refreshUnread(botId, chatJid);
    }
    return rows;
  }

  deleteMessageForMe(botId, chatJid, id) {
    const result = this.#db.prepare(`
      UPDATE messages SET deleted = 1 WHERE bot_id = ? AND chat_jid = ? AND id = ?
    `).run(botId, chatJid, id);
    if (Number(result.changes) === 0) return false;
    this.recomputeChat(botId, chatJid);
    this.#refreshUnread(botId, chatJid);
    return true;
  }

  applyEdit(botId, chatJid, messageId, { text, type = null, editedAt = Date.now() } = {}) {
    const row = this.getMessageRow(botId, chatJid, messageId);
    if (!row) return null;
    // Ignore echoes of an edit we already applied (same text/type).
    if (String(text ?? '') === String(row.text ?? '') && (!type || type === row.type)) {
      return this.getMessage(botId, chatJid, messageId);
    }
    const editCount = Number(row.edit_count) || 0;
    const version = editCount + 1;
    this.#db.prepare(`
      INSERT OR REPLACE INTO message_edits (bot_id, chat_jid, message_id, version, text, type, edited_at, raw)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(botId, chatJid, messageId, version, row.text ?? '', row.type ?? 'text', editedAt, row.raw ?? null);
    this.#db.prepare(`
      UPDATE messages SET text = ?, type = COALESCE(?, type), edited_at = ?, edit_count = ?
      WHERE bot_id = ? AND chat_jid = ? AND id = ?
    `).run(String(text ?? ''), type, editedAt, version, botId, chatJid, messageId);
    this.recomputeChat(botId, chatJid);
    return this.getMessage(botId, chatJid, messageId);
  }

  listEdits(botId, chatJid, messageId) {
    return this.#db.prepare(`
      SELECT version, text, type, edited_at FROM message_edits
      WHERE bot_id = ? AND chat_jid = ? AND message_id = ? ORDER BY version ASC
    `).all(botId, chatJid, messageId).map(row => ({
      version: Number(row.version),
      text: row.text ?? '',
      type: row.type ?? 'text',
      editedAt: Number(row.edited_at),
    }));
  }

  deleteMessageRow(botId, chatJid, id) {
    const result = this.#db.prepare('DELETE FROM messages WHERE bot_id = ? AND chat_jid = ? AND id = ?')
      .run(botId, chatJid, id);
    if (Number(result.changes) > 0) {
      this.recomputeChat(botId, chatJid);
      this.#refreshUnread(botId, chatJid);
    }
    return Number(result.changes) > 0;
  }

  listSecretEditRows(botId) {
    return this.#db.prepare(`
      SELECT id, chat_jid, raw FROM messages
      WHERE bot_id = ? AND raw LIKE '%secretEncryptedMessage%'
    `).all(botId);
  }

  updateMedia(botId, chatJid, id, { path = null, size = null, error = null, downloaded = false }) {
    this.#db.prepare(`
      UPDATE messages SET media_path = ?, media_size = COALESCE(?, media_size),
        media_downloaded = ?, media_error = ?
      WHERE bot_id = ? AND chat_jid = ? AND id = ?
    `).run(path, size, downloaded ? 1 : 0, error, botId, chatJid, id);
  }

  listMedia(botId, { kind = '', limit = 60, before = null, q = '' } = {}) {
    const capped = Math.min(Math.max(Number(limit) || 60, 1), 200);
    const params = [botId];
    let where = "m.bot_id = ? AND m.deleted = 0 AND m.type IN ('image','video','audio','document','sticker')";
    if (kind) {
      where += ' AND m.type = ?';
      params.push(kind);
    }
    const term = String(q ?? '').trim();
    if (term) {
      where += " AND m.media_name LIKE ? ESCAPE '\\'";
      params.push(`%${term.replace(/[\\%_]/g, ch => `\\${ch}`)}%`);
    }
    if (before !== null && before !== undefined && Number.isFinite(Number(before))) {
      where += ' AND m.timestamp < ?';
      params.push(Number(before));
    }
    params.push(capped + 1);
    const rows = this.#enrichRows(this.#db.prepare(`
      SELECT m.*, c.name AS chat_name FROM messages m
      LEFT JOIN chats c ON c.bot_id = m.bot_id AND c.jid = m.chat_jid
      WHERE ${where} ORDER BY m.timestamp DESC, m.received_at DESC LIMIT ?
    `).all(...params));
    const hasMore = rows.length > capped;
    return {
      messages: rows.slice(0, capped).map(row => {
        const msg = messageFromRow(row);
        const chatName = row.chat_name || row.chat_jid;
        return { ...msg, chatName };
      }),
      hasMore,
    };
  }

  searchMessages(botId, chatJidOrQuery, queryOrLimit, options) {
    // New chat-scoped form: (botId, chatJid, q, { limit }). Legacy global form: (botId, q, limit).
    if (typeof queryOrLimit === 'string' || arguments.length >= 4) {
      return this.#searchChatMessages(botId, chatJidOrQuery, queryOrLimit, options);
    }
    const q = chatJidOrQuery;
    const limit = queryOrLimit;
    const term = String(q ?? '').trim();
    if (!term) return [];
    const like = `%${term.replace(/[%_]/g, ch => `\\${ch}`)}%`;
    const capped = Math.min(Math.max(Number(limit) || 50, 1), 200);
    const rows = this.#enrichRows(this.#db.prepare(`
      SELECT m.*, c.name AS chat_name FROM messages m
      LEFT JOIN chats c ON c.bot_id = m.bot_id AND c.jid = m.chat_jid
      WHERE m.bot_id = ? AND m.deleted = 0
        AND (m.text LIKE ? ESCAPE '\\' OR m.sender_name LIKE ? ESCAPE '\\' OR m.media_name LIKE ? ESCAPE '\\')
      ORDER BY m.timestamp DESC LIMIT ?
    `).all(botId, like, like, like, capped));
    return rows.map(row => ({ ...messageFromRow(row), chatName: row.chat_name || row.chat_jid }));
  }

  #searchChatMessages(botId, chatJid, q, { limit = 100 } = {}) {
    const term = String(q ?? '').trim();
    if (!term) return [];
    const like = `%${term.replace(/[%_]/g, ch => `\\${ch}`)}%`;
    const capped = Math.min(Math.max(Number(limit) || 100, 1), 200);
    const aliasIds = new Set();
    for (const row of this.#db.prepare(`
      SELECT jid FROM contacts WHERE bot_id = ?
        AND (name LIKE ? ESCAPE '\\' OR notify_name LIKE ? ESCAPE '\\')
    `).all(botId, like, like)) {
      const clean = typeof row.jid === 'string' ? row.jid.replace(/:\d+(?=@)/, '') : '';
      if (!clean) continue;
      aliasIds.add(clean);
      const mapped = this.resolveMappedJid(botId, clean);
      if (mapped) aliasIds.add(mapped);
    }
    const senderClause = aliasIds.size > 0
      ? ` OR sender_id IN (${[...aliasIds].map(() => '?').join(',')})`
      : '';
    const rows = this.#enrichRows(this.#db.prepare(`
      SELECT * FROM messages
      WHERE bot_id = ? AND chat_jid = ? AND deleted = 0
        AND (text LIKE ? ESCAPE '\\' OR sender_name LIKE ? ESCAPE '\\' OR media_name LIKE ? ESCAPE '\\'${senderClause})
      ORDER BY timestamp DESC, received_at DESC LIMIT ?
    `).all(botId, chatJid, like, like, like, ...[...aliasIds], capped));
    return rows.map(messageFromRow);
  }

  pruneStatuses(maxAgeMs = 48 * 3600 * 1000) {
    const cutoff = Date.now() - Math.max(3600 * 1000, Number(maxAgeMs) || 0);
    const rows = this.#db.prepare(`
      SELECT bot_id, id, media_path FROM statuses WHERE timestamp < ? OR (deleted = 1 AND received_at < ?)
    `).all(cutoff, Date.now() - 24 * 3600 * 1000);
    if (rows.length === 0) return [];
    const stmt = this.#db.prepare('DELETE FROM statuses WHERE bot_id = ? AND id = ?');
    for (const row of rows) stmt.run(row.bot_id, row.id);
    return rows.map(row => row.media_path).filter(Boolean);
  }

  // ---- statuses ----
  recordStatus(status) {
    const timestamp = Number(status.timestamp) || Date.now();
    const receivedAt = Number(status.receivedAt) || Date.now();
    const result = this.#db.prepare(`
      INSERT OR IGNORE INTO statuses (
        bot_id, id, sender_id, sender_name, from_me, timestamp, received_at,
        type, text, media_mimetype, media_size, media_name, media_duration,
        media_downloaded, media_path, media_error, raw, viewed
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      status.botId, status.id, status.senderId ?? '', status.senderName ?? '',
      status.fromMe ? 1 : 0, timestamp, receivedAt, status.type ?? 'text', status.text ?? '',
      status.mediaMimetype ?? null, status.mediaSize ?? null, status.mediaName ?? null,
      status.mediaDuration ?? null, status.mediaDownloaded ? 1 : 0, status.mediaPath ?? null,
      status.mediaError ?? null, status.raw ?? null, status.viewed ? 1 : 0,
    );
    return Number(result.changes) > 0;
  }

  getStatusRow(botId, id, { includeDeleted = false } = {}) {
    const row = this.#db.prepare('SELECT * FROM statuses WHERE bot_id = ? AND id = ?').get(botId, id);
    if (row && !includeDeleted && row.deleted === 1) return null;
    return row;
  }

  #enrichStatuses(rows) {
    const cache = new Map();
    const nameFor = (botId, jid) => {
      const key = `${botId}:${jid}`;
      let name = cache.get(key);
      if (name === undefined) {
        name = this.resolveName(botId, jid);
        cache.set(key, name);
      }
      return name;
    };
    return rows.map((row) => {
      let name = row.sender_name || '';
      if (!name && row.sender_id) {
        name = nameFor(row.bot_id, row.sender_id);
        if (!name) {
          const mapped = this.resolveMappedJid(row.bot_id, row.sender_id);
          if (mapped) name = nameFor(row.bot_id, mapped);
        }
      }
      if (!name && row.from_me === 1) {
        name = this.#db.prepare('SELECT name FROM accounts WHERE bot_id = ?').get(row.bot_id)?.name || '';
      }
      return statusFromRow(row, name);
    });
  }

  getStatus(botId, id) {
    const row = this.getStatusRow(botId, id);
    if (!row) return null;
    return this.#enrichStatuses([row])[0] ?? null;
  }

  listStatuses(botId, { sinceMs = Date.now() - 24 * 3600 * 1000 } = {}) {
    const since = Number.isFinite(Number(sinceMs)) ? Number(sinceMs) : 0;
    const rows = this.#db.prepare(`
      SELECT * FROM statuses WHERE bot_id = ? AND timestamp >= ? AND deleted = 0
      ORDER BY timestamp ASC, received_at ASC
    `).all(botId, since);
    return this.#enrichStatuses(rows);
  }

  markStatusViewed(botId, id) {
    this.#db.prepare('UPDATE statuses SET viewed = 1 WHERE bot_id = ? AND id = ? AND deleted = 0').run(botId, id);
    return this.getStatus(botId, id);
  }

  updateStatusMedia(botId, id, { path = null, mimetype = null, size = null, downloaded = true, error = null } = {}) {
    this.#db.prepare(`
      UPDATE statuses SET media_path = ?, media_mimetype = COALESCE(?, media_mimetype),
        media_size = COALESCE(?, media_size), media_downloaded = ?, media_error = ?
      WHERE bot_id = ? AND id = ?
    `).run(path, mimetype, size, downloaded ? 1 : 0, error, botId, id);
  }

  deleteStatus(botId, id) {
    // Soft delete keeps the row so our own status echo cannot resurrect it.
    const result = this.#db.prepare('UPDATE statuses SET deleted = 1 WHERE bot_id = ? AND id = ? AND deleted = 0').run(botId, id);
    return Number(result.changes) > 0;
  }

  listStatusRecipients(botId) {
    const own = this.#db.prepare('SELECT account_jid FROM accounts WHERE bot_id = ?').get(botId)?.account_jid ?? null;
    const rows = this.#db.prepare(`
      SELECT jid FROM chats WHERE bot_id = ? AND kind = 'direct' AND jid LIKE '%@s.whatsapp.net'
      UNION
      SELECT jid FROM contacts WHERE bot_id = ? AND jid LIKE '%@s.whatsapp.net'
    `).all(botId, botId);
    const seen = new Set();
    const out = [];
    for (const row of rows) {
      if (!row.jid || row.jid === own || seen.has(row.jid)) continue;
      seen.add(row.jid);
      out.push(row.jid);
      if (out.length >= 300) break;
    }
    return out;
  }

  // ---- contacts ----
  upsertContact(botId, jid, { name = '', notifyName = '' } = {}) {
    if (!jid) return;
    const now = Date.now();
    this.#db.prepare(`
      INSERT INTO contacts (bot_id, jid, name, notify_name, updated_at)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(bot_id, jid) DO UPDATE SET
        name = CASE WHEN excluded.name <> '' THEN excluded.name ELSE contacts.name END,
        notify_name = CASE WHEN excluded.notify_name <> '' THEN excluded.notify_name ELSE contacts.notify_name END,
        updated_at = excluded.updated_at
    `).run(botId, jid, String(name).slice(0, 200), String(notifyName).slice(0, 200), now);
    const realName = preferredName(name, notifyName);
    if (realName && !looksMaskedPhone(realName)) this.setChatName(botId, jid, realName);
  }

  listContacts(botId, { q = '', limit = 300 } = {}) {
    const capped = Math.min(Math.max(Number(limit) || 300, 1), 5000);
    const params = [botId];
    let where = 'bot_id = ?';
    if (q) {
      const like = `%${String(q).replace(/[%_]/g, ch => `\\${ch}`)}%`;
      where += ` AND (name LIKE ? ESCAPE '\\' OR notify_name LIKE ? ESCAPE '\\' OR jid LIKE ? ESCAPE '\\')`;
      params.push(like, like, like);
    }
    params.push(capped);
    const rawContacts = this.#db.prepare(`
      SELECT * FROM contacts WHERE ${where} ORDER BY COALESCE(NULLIF(name,''), NULLIF(notify_name,''), jid) COLLATE NOCASE LIMIT ?
    `).all(...params).map(row => ({
      jid: row.jid,
      name: preferredName(row.name, row.notify_name) || row.jid,
      notifyName: row.notify_name || null,
      updatedAt: Number(row.updated_at) || 0,
      kind: 'direct',
    }));
    const mappings = this.#db.prepare('SELECT lid_jid, pn_jid FROM lid_map WHERE bot_id = ?').all(botId);
    const pnForLid = new Map(mappings.map(row => [row.lid_jid, row.pn_jid]));
    const knownJids = new Set(rawContacts.map(contact => contact.jid));
    const contacts = [];
    for (const contact of rawContacts) {
      if (contact.jid.endsWith('@lid')) {
        const mapped = pnForLid.get(contact.jid);
        if (mapped && knownJids.has(mapped)) continue;
      }
      contacts.push(contact);
    }
    const listed = new Set(contacts.map(contact => contact.jid));
    if (!q) {
      const chatRows = this.#db.prepare(`
        SELECT jid, name FROM chats WHERE bot_id = ? AND kind = 'direct'
      `).all(botId);
      for (const chat of chatRows) {
        if (listed.has(chat.jid)) continue;
        const mapped = pnForLid.get(chat.jid) || null;
        if (mapped && listed.has(mapped)) continue;
        const name = this.resolveName(botId, chat.jid) || chat.name || '';
        if (!name) continue;
        listed.add(chat.jid);
        contacts.push({
          jid: chat.jid,
          name,
          notifyName: null,
          updatedAt: 0,
          kind: 'direct',
        });
      }
    }
    const groupParams = [botId];
    let groupWhere = 'bot_id = ?';
    if (q) {
      const like = `%${String(q).replace(/[%_]/g, ch => `\\${ch}`)}%`;
      groupWhere += ` AND (subject LIKE ? ESCAPE '\\' OR jid LIKE ? ESCAPE '\\')`;
      groupParams.push(like, like);
    }
    groupParams.push(capped);
    const groups = this.#db.prepare(`
      SELECT * FROM groups WHERE ${groupWhere} ORDER BY COALESCE(NULLIF(subject,''), jid) COLLATE NOCASE LIMIT ?
    `).all(...groupParams).map(row => ({
      jid: row.jid,
      name: row.subject || row.jid,
      notifyName: null,
      updatedAt: Number(row.updated_at) || 0,
      participants: Number(row.participants) || 0,
      kind: 'group',
    }));
    return [...groups, ...contacts].sort((a, b) => a.name.localeCompare(b.name));
  }

  // ---- groups ----
  upsertGroup(botId, jid, { subject = '', description = '', participants = 0 } = {}) {
    if (!jid) return;
    const now = Date.now();
    this.#db.prepare(`
      INSERT INTO groups (bot_id, jid, subject, description, participants, updated_at)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(bot_id, jid) DO UPDATE SET
        subject = CASE WHEN excluded.subject <> '' THEN excluded.subject ELSE groups.subject END,
        description = CASE WHEN excluded.description <> '' THEN excluded.description ELSE groups.description END,
        participants = CASE WHEN excluded.participants > 0 THEN excluded.participants ELSE groups.participants END,
        updated_at = excluded.updated_at
    `).run(botId, jid, String(subject).slice(0, 200), String(description).slice(0, 2000), Number(participants) || 0, now);
    if (subject) {
      this.#db.prepare(`
        UPDATE chats SET name = ?, updated_at = ? WHERE bot_id = ? AND jid = ? AND (name = '' OR name IS NULL)
      `).run(String(subject).slice(0, 200), now, botId, jid);
    }
  }

  getGroup(botId, jid) {
    const row = this.#db.prepare('SELECT * FROM groups WHERE bot_id = ? AND jid = ?').get(botId, jid);
    if (!row) return null;
    return {
      jid: row.jid,
      subject: row.subject || row.jid,
      description: row.description || '',
      participants: Number(row.participants) || 0,
      updatedAt: Number(row.updated_at) || 0,
    };
  }

  // ---- kv ----
  getKv(key) {
    const row = this.#db.prepare('SELECT value FROM kv WHERE key = ?').get(key);
    return row ? row.value : null;
  }

  setKv(key, value) {
    this.#db.prepare('INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
      .run(key, String(value));
  }
}
