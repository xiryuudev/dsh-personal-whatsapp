import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const MEDIA_TYPES = new Set(['image', 'video', 'audio', 'document', 'sticker']);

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
CREATE TABLE IF NOT EXISTS groups (
  bot_id TEXT NOT NULL,
  jid TEXT NOT NULL,
  subject TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  participants INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (bot_id, jid)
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
      downloaded: row.media_downloaded === 1,
      error: row.media_error ?? null,
    } : null,
    replyTo: row.reply_to_id ? {
      id: row.reply_to_id,
      senderId: row.reply_to_sender ?? null,
      senderName: null,
      text: row.reply_to_text ?? '',
    } : null,
    imported: row.imported === 1,
    isRead: row.is_read === 1,
    deleted: row.deleted === 1,
  };
}

function chatFromRow(row) {
  if (!row) return null;
  return {
    botId: row.bot_id,
    jid: row.jid,
    kind: row.kind,
    name: row.name || row.jid,
    unreadCount: Number(row.unread_count) || 0,
    lastMessageId: row.last_message_id ?? null,
    lastMessagePreview: row.last_message_preview ?? '',
    lastMessageAt: row.last_message_at === null || row.last_message_at === undefined ? null : Number(row.last_message_at),
    pinned: row.pinned === 1,
    archived: row.archived === 1,
    updatedAt: Number(row.updated_at) || 0,
  };
}

export class Store {
  #db;

  constructor(path) {
    mkdirSync(dirname(path), { recursive: true });
    this.#db = new DatabaseSync(path);
    this.#db.exec('PRAGMA journal_mode = WAL');
    this.#db.exec('PRAGMA busy_timeout = 5000');
    this.#db.exec(SCHEMA);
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
    for (const table of ['chats', 'messages', 'contacts', 'groups']) {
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
    const now = Date.now();
    this.#db.prepare('UPDATE chats SET name = ?, updated_at = ? WHERE bot_id = ? AND jid = ?')
      .run(String(name).slice(0, 200), now, botId, jid);
    this.#db.prepare('UPDATE contacts SET name = ?, updated_at = ? WHERE bot_id = ? AND jid = ?')
      .run(String(name).slice(0, 200), now, botId, jid);
    this.#db.prepare('UPDATE groups SET subject = ?, updated_at = ? WHERE bot_id = ? AND jid = ?')
      .run(String(name).slice(0, 200), now, botId, jid);
  }

  getChat(botId, jid) {
    return chatFromRow(this.#db.prepare('SELECT * FROM chats WHERE bot_id = ? AND jid = ?').get(botId, jid));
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
      sets.push('unread_count = ?');
      params.push(Math.max(0, Math.floor(meta.unreadCount)));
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
  applyHistoryUnread(botId, chatJid, count) {
    const wanted = Math.max(0, Math.floor(Number(count) || 0));
    this.#db.prepare(`
      UPDATE messages SET is_read = 1
      WHERE bot_id = ? AND chat_jid = ? AND from_me = 0 AND imported = 1 AND deleted = 0
    `).run(botId, chatJid);
    if (wanted > 0) {
      const rows = this.#db.prepare(`
        SELECT rowid AS rid FROM messages
        WHERE bot_id = ? AND chat_jid = ? AND from_me = 0 AND imported = 1 AND deleted = 0
        ORDER BY timestamp DESC, received_at DESC LIMIT ?
      `).all(botId, chatJid, wanted);
      const placeholders = rows.map(() => '?').join(',');
      if (rows.length > 0) {
        this.#db.prepare(`UPDATE messages SET is_read = 0 WHERE rowid IN (${placeholders})`)
          .run(...rows.map(row => row.rid));
      }
    }
    this.recomputeChat(botId, chatJid);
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
      SELECT c.*, COALESCE(
        NULLIF(c.name, ''),
        (SELECT COALESCE(NULLIF(ct.name, ''), NULLIF(ct.notify_name, '')) FROM contacts ct
          WHERE ct.bot_id = c.bot_id AND ct.jid = c.jid
            AND (ct.name <> '' OR ct.notify_name <> '')),
        (SELECT g.subject FROM groups g WHERE g.bot_id = c.bot_id AND g.jid = c.jid AND g.subject <> ''),
        ''
      ) AS display_name
      FROM chats c WHERE ${where}
      ORDER BY COALESCE(c.last_message_at, 0) DESC, c.updated_at DESC LIMIT ?
    `).all(...params);
    return rows.map(row => ({
      ...chatFromRow(row),
      name: row.display_name || row.jid,
      hasMessages: row.last_message_id !== null,
    }));
  }

  recordMessage(message) {
    const timestamp = Number(message.timestamp) || Date.now();
    const receivedAt = Number(message.receivedAt) || Date.now();
    const result = this.#db.prepare(`
      INSERT OR IGNORE INTO messages (
        bot_id, chat_jid, id, sender_id, sender_name, from_me, timestamp, received_at,
        type, text, media_mimetype, media_size, media_name, media_duration, media_ptt,
        media_downloaded, media_path, media_error, reply_to_id, reply_to_sender, reply_to_text,
        raw, is_read, deleted, imported
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      message.botId, message.chatJid, message.id, message.senderId ?? '', message.senderName ?? '',
      message.fromMe ? 1 : 0, timestamp, receivedAt, message.type ?? 'text', message.text ?? '',
      message.mediaMimetype ?? null, message.mediaSize ?? null, message.mediaName ?? null,
      message.mediaDuration ?? null, message.mediaPtt ? 1 : 0,
      message.mediaDownloaded ? 1 : 0, message.mediaPath ?? null, message.mediaError ?? null,
      message.replyToId ?? null, message.replyToSender ?? null, message.replyToText ?? null,
      message.raw ?? null, message.isRead === false ? 0 : 1, message.deleted ? 1 : 0,
      message.imported ? 1 : 0,
    );
    const inserted = Number(result.changes) > 0;
    this.ensureChat(message.botId, message.chatJid, message.chatKind ?? 'direct', message.chatName ?? '', receivedAt);
    if (inserted) {
      const unreadIncrement = message.fromMe || message.isRead !== false ? 0 : 1;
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
          unread_count = unread_count + ?,
          updated_at = ?
        WHERE bot_id = ? AND jid = ?
      `).run(timestamp, message.id, timestamp, preview, timestamp, timestamp, unreadIncrement, receivedAt, message.botId, message.chatJid);
    }
    return inserted;
  }

  recomputeChat(botId, chatJid) {
    const last = this.#db.prepare(`
      SELECT * FROM messages WHERE bot_id = ? AND chat_jid = ? AND deleted = 0
      ORDER BY timestamp DESC, received_at DESC LIMIT 1
    `).get(botId, chatJid);
    const unread = this.#db.prepare(`
      SELECT COUNT(*) AS n FROM messages
      WHERE bot_id = ? AND chat_jid = ? AND deleted = 0 AND from_me = 0 AND is_read = 0
    `).get(botId, chatJid);
    this.#db.prepare(`
      UPDATE chats SET last_message_id = ?, last_message_preview = ?, last_message_at = ?, unread_count = ?
      WHERE bot_id = ? AND jid = ?
    `).run(
      last?.id ?? null,
      last ? previewForMessage({
        text: last.text, type: last.type, media_ptt: last.media_ptt, media_name: last.media_name,
      }) : '',
      last ? Number(last.timestamp) : null,
      Number(unread?.n) || 0,
      botId, chatJid,
    );
  }

  getMessageRow(botId, chatJid, id) {
    return this.#db.prepare('SELECT * FROM messages WHERE bot_id = ? AND chat_jid = ? AND id = ?')
      .get(botId, chatJid, id);
  }

  getMessage(botId, chatJid, id) {
    return messageFromRow(this.getMessageRow(botId, chatJid, id));
  }

  #withSenderNames(rows) {
    const cache = new Map();
    return rows.map((row) => {
      if (!row || row.from_me === 1 || row.sender_name || !row.sender_id) return row;
      const key = `${row.bot_id}:${row.sender_id}`;
      let name = cache.get(key);
      if (name === undefined) {
        const found = this.#db.prepare(`
          SELECT COALESCE(NULLIF(name, ''), NULLIF(notify_name, '')) AS n
          FROM contacts WHERE bot_id = ? AND jid = ?
        `).get(row.bot_id, row.sender_id);
        name = found?.n || '';
        cache.set(key, name);
      }
      return name ? { ...row, sender_name: name } : row;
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
    rows = this.#withSenderNames(rows);
    const hasMore = rows.length > capped;
    const slice = rows.slice(0, capped).reverse();
    return { messages: slice.map(messageFromRow), hasMore };
  }

  exportMessages(botId, chatJid, limit = 5000) {
    const rows = this.#withSenderNames(this.#db.prepare(`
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
    return rows;
  }

  deleteMessageForMe(botId, chatJid, id) {
    const result = this.#db.prepare(`
      UPDATE messages SET deleted = 1 WHERE bot_id = ? AND chat_jid = ? AND id = ?
    `).run(botId, chatJid, id);
    if (Number(result.changes) === 0) return false;
    this.recomputeChat(botId, chatJid);
    return true;
  }

  updateMedia(botId, chatJid, id, { path = null, size = null, error = null, downloaded = false }) {
    this.#db.prepare(`
      UPDATE messages SET media_path = ?, media_size = COALESCE(?, media_size),
        media_downloaded = ?, media_error = ?
      WHERE bot_id = ? AND chat_jid = ? AND id = ?
    `).run(path, size, downloaded ? 1 : 0, error, botId, chatJid, id);
  }

  listMedia(botId, { kind = '', limit = 60, before = null } = {}) {
    const capped = Math.min(Math.max(Number(limit) || 60, 1), 200);
    const params = [botId];
    let where = "m.bot_id = ? AND m.deleted = 0 AND m.type IN ('image','video','audio','document','sticker')";
    if (kind) {
      where += ' AND m.type = ?';
      params.push(kind);
    }
    if (before !== null && before !== undefined && Number.isFinite(Number(before))) {
      where += ' AND m.timestamp < ?';
      params.push(Number(before));
    }
    params.push(capped + 1);
    const rows = this.#withSenderNames(this.#db.prepare(`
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

  searchMessages(botId, q, limit = 50) {
    const term = String(q ?? '').trim();
    if (!term) return [];
    const like = `%${term.replace(/[%_]/g, ch => `\\${ch}`)}%`;
    const capped = Math.min(Math.max(Number(limit) || 50, 1), 200);
    const rows = this.#withSenderNames(this.#db.prepare(`
      SELECT m.*, c.name AS chat_name FROM messages m
      LEFT JOIN chats c ON c.bot_id = m.bot_id AND c.jid = m.chat_jid
      WHERE m.bot_id = ? AND m.deleted = 0
        AND (m.text LIKE ? ESCAPE '\\' OR m.sender_name LIKE ? ESCAPE '\\' OR m.media_name LIKE ? ESCAPE '\\')
      ORDER BY m.timestamp DESC LIMIT ?
    `).all(botId, like, like, like, capped));
    return rows.map(row => ({ ...messageFromRow(row), chatName: row.chat_name || row.chat_jid }));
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
    if (name) {
      this.#db.prepare(`
        UPDATE chats SET name = ?, updated_at = ? WHERE bot_id = ? AND jid = ? AND (name = '' OR name IS NULL)
      `).run(String(name).slice(0, 200), now, botId, jid);
    }
  }

  listContacts(botId, { q = '', limit = 300 } = {}) {
    const capped = Math.min(Math.max(Number(limit) || 300, 1), 1000);
    const params = [botId];
    let where = 'bot_id = ?';
    if (q) {
      const like = `%${String(q).replace(/[%_]/g, ch => `\\${ch}`)}%`;
      where += ` AND (name LIKE ? ESCAPE '\\' OR notify_name LIKE ? ESCAPE '\\' OR jid LIKE ? ESCAPE '\\')`;
      params.push(like, like, like);
    }
    params.push(capped);
    const contacts = this.#db.prepare(`
      SELECT * FROM contacts WHERE ${where} ORDER BY COALESCE(NULLIF(name,''), NULLIF(notify_name,''), jid) COLLATE NOCASE LIMIT ?
    `).all(...params).map(row => ({
      jid: row.jid,
      name: row.name || row.notify_name || row.jid,
      notifyName: row.notify_name || null,
      updatedAt: Number(row.updated_at) || 0,
      kind: 'direct',
    }));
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

  hasImportedMessages(botId) {
    return Boolean(this.#db.prepare('SELECT 1 AS found FROM messages WHERE bot_id = ? AND imported = 1 LIMIT 1').get(botId));
  }

  setKv(key, value) {
    this.#db.prepare('INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
      .run(key, String(value));
  }
}
