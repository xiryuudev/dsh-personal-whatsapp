import {
  chmodSync,
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
} from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

import { extensionForMime } from './normalize.mjs';

function safeJson(path) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return null;
  }
}

function hardenTree(root) {
  try {
    chmodSync(root, 0o700);
    for (const entry of readdirSync(root, { withFileTypes: true })) {
      const full = join(root, entry.name);
      if (entry.isDirectory()) hardenTree(full);
      else if (entry.isFile()) chmodSync(full, 0o600);
    }
  } catch {
    // best effort
  }
}

function safeCopyFile(source, target) {
  try {
    mkdirSync(join(target, '..'), { recursive: true, mode: 0o700 });
    copyFileSync(source, target);
    chmodSync(target, 0o600);
    return true;
  } catch {
    return false;
  }
}

function openLegacyHistory(path) {
  if (!existsSync(path)) return null;
  try {
    return new DatabaseSync(path, { readOnly: true });
  } catch {
    try {
      return new DatabaseSync(path);
    } catch {
      return null;
    }
  }
}

function isInside(parent, child) {
  const root = resolve(parent) + sep;
  const target = resolve(child);
  return target.startsWith(root);
}

function normalizeSender(jid) {
  return typeof jid === 'string' ? jid.replace(/:\d+(?=@)/, '') : '';
}

function historyType(rawType, mime) {
  const type = String(rawType ?? '').toLowerCase();
  const m = String(mime ?? '').toLowerCase();
  if (type === 'image' || m.startsWith('image/')) return 'image';
  if (type === 'video' || m.startsWith('video/')) return 'video';
  if (type === 'audio' || m.startsWith('audio/')) return 'audio';
  if (type === 'sticker') return 'sticker';
  if (type === 'file' || type === 'document') return m && !m.startsWith('image/') ? 'document' : 'image';
  return 'text';
}

/**
 * Copy the dsh-im WhatsApp account config/auth into the new plugin data dir and
 * import WhatsApp group history (including cached attachments) from dsh-im.
 * Idempotent; never deletes legacy data.
 */
export function migrateLegacyData({
  dataDir,
  legacyWaDir,
  legacyImDir,
  store,
  logger = console,
} = {}) {
  const summary = {
    configCopied: false,
    authCopied: 0,
    historyImported: false,
    messagesImported: 0,
    attachmentsCopied: 0,
    bots: [],
  };
  if (!dataDir) return summary;
  mkdirSync(join(dataDir, 'auth'), { recursive: true, mode: 0o700 });
  mkdirSync(join(dataDir, 'media'), { recursive: true, mode: 0o700 });

  const newConfigPath = join(dataDir, 'config.json');
  const legacyConfigPath = legacyWaDir ? join(legacyWaDir, 'config.json') : null;
  let bots = safeJson(newConfigPath)?.bots ?? [];

  if (!existsSync(newConfigPath) && legacyConfigPath && existsSync(legacyConfigPath)) {
    const legacyConfig = safeJson(legacyConfigPath);
    if (legacyConfig && Array.isArray(legacyConfig.bots)) {
      copyFileSync(legacyConfigPath, newConfigPath);
      chmodSync(newConfigPath, 0o600);
      summary.configCopied = true;
      bots = legacyConfig.bots;
      for (const bot of bots) {
        const authDirectory = bot?.authDirectory;
        if (typeof authDirectory !== 'string' || !/^[a-f0-9-]{36}$/.test(authDirectory)) continue;
        const source = join(legacyWaDir, 'auth', authDirectory);
        const target = join(dataDir, 'auth', authDirectory);
        if (!existsSync(source) || existsSync(target)) continue;
        try {
          cpSync(source, target, { recursive: true });
          hardenTree(target);
          summary.authCopied += 1;
        } catch (error) {
          logger.warn?.(`[personal-whatsapp] failed to copy auth dir ${authDirectory}: ${error?.message ?? error}`);
        }
      }
    }
  }

  if (!Array.isArray(bots)) bots = [];
  summary.bots = bots.map(bot => bot?.botId).filter(Boolean);
  for (const bot of bots) {
    if (!bot?.botId) continue;
    store.upsertAccount({
      botId: bot.botId,
      name: bot.name ?? '',
      accountJid: bot.accountJid ?? null,
      authDirectory: bot.authDirectory,
      createdAt: bot.createdAt ?? null,
      connectedAt: bot.connectedAt ?? null,
    });
  }

  const markerKey = 'migration:history-v1';
  if (store.getKv(markerKey)) return summary;
  const bot = bots.find(candidate => candidate?.botId && candidate?.accountJid);
  if (!bot || !legacyImDir) return summary;
  const historyPath = join(legacyImDir, 'group-history.sqlite');
  const db = openLegacyHistory(historyPath);
  if (!db) return summary;

  try {
    const groups = db.prepare("SELECT * FROM groups WHERE channel = 'whatsapp'").all();
    const accountJid = normalizeSender(bot.accountJid);
    const attachmentTargetDir = join(dataDir, 'media', bot.botId, 'imported');
    mkdirSync(attachmentTargetDir, { recursive: true, mode: 0o700 });
    for (const group of groups) {
      const jid = group.platform_group_id;
      if (!jid) continue;
      const name = group.name || '';
      if (name) store.upsertGroup(bot.botId, jid, { subject: name });
      store.ensureChat(bot.botId, jid, 'group', name);
      const rows = db.prepare(`
        SELECT m.*,
               a.id AS att_id, a.name AS att_name, a.mime_type AS att_mime,
               a.size_bytes AS att_size, a.relative_path AS att_path
        FROM messages m
        LEFT JOIN attachments a ON a.message_id = m.id
        WHERE m.group_id = ?
        ORDER BY m.sent_at ASC, m.received_at ASC
      `).all(group.id);
      const seen = new Set();
      for (const row of rows) {
        if (seen.has(row.id)) continue;
        seen.add(row.id);
        const mime = row.att_mime || null;
        const type = historyType(row.type, mime);
        let mediaPath = null;
        let mediaDownloaded = false;
        if (row.att_id && row.att_path) {
          const source = resolve(legacyImDir, row.att_path);
          if (isInside(legacyImDir, source) && existsSync(source)) {
            const ext = extensionForMime(mime, row.att_name ?? '');
            const fileName = `${row.att_id}${ext}`;
            const target = join(attachmentTargetDir, fileName);
            if (existsSync(target) || safeCopyFile(source, target)) {
              mediaPath = `media/${bot.botId}/imported/${fileName}`;
              mediaDownloaded = true;
              summary.attachmentsCopied += 1;
            }
          }
        }
        const senderId = row.sender_id || '';
        const fromMe = senderId === accountJid && accountJid !== '';
        const inserted = store.recordMessage({
          botId: bot.botId,
          chatJid: jid,
          chatKind: 'group',
          chatName: name,
          id: row.platform_message_id,
          fromMe,
          senderId,
          senderName: row.sender_name ?? '',
          timestamp: Number(row.sent_at) || Date.now(),
          receivedAt: Number(row.received_at) || Number(row.sent_at) || Date.now(),
          type,
          text: row.text ?? '',
          mediaMimetype: mime,
          mediaSize: row.att_size ?? null,
          mediaName: row.att_name ?? null,
          mediaDuration: null,
          mediaPtt: false,
          mediaDownloaded,
          mediaPath,
          replyToId: row.reply_to_message_id ?? null,
          replyToSender: null,
          replyToText: null,
          raw: null,
          isRead: true,
          imported: true,
        });
        if (inserted) summary.messagesImported += 1;
      }
    }
    store.setKv(markerKey, JSON.stringify({
      at: new Date().toISOString(),
      botId: bot.botId,
      messages: summary.messagesImported,
    }));
    summary.historyImported = true;
  } catch (error) {
    logger.warn?.(`[personal-whatsapp] history import failed: ${error?.message ?? error}`);
  } finally {
    try { db.close(); } catch { /* ignore */ }
  }
  return summary;
}
