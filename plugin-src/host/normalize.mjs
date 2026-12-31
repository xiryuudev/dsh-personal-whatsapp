import {
  isRealMessage,
  normalizeMessageContent,
} from '@whiskeysockets/baileys';

const WRAPPER_KEYS = [
  'ephemeralMessage',
  'viewOnceMessage',
  'viewOnceMessageV2',
  'viewOnceMessageV2Extension',
  'documentWithCaptionMessage',
  'editedMessage',
  'associatedChildMessage',
  'audioStickerMessage',
];

const IGNORED_CONTENT_KEYS = new Set([
  'protocolMessage',
  'reactionMessage',
  'encReactionMessage',
  'pollUpdateMessage',
  'pollCreationMessage',
  'pollCreationMessageV2',
  'pollCreationMessageV3',
  'senderKeyDistributionMessage',
]);

function unwrapContent(messageContent) {
  let content = normalizeMessageContent(messageContent ?? undefined);
  for (let depth = 0; depth < 5 && content && typeof content === 'object'; depth += 1) {
    const wrapper = WRAPPER_KEYS.find((key) => content[key]?.message);
    if (!wrapper) break;
    content = normalizeMessageContent(content[wrapper].message);
  }
  return content ?? null;
}

function contentKeys(content) {
  if (!content || typeof content !== 'object') return [];
  return Object.keys(content).filter((key) => content[key] !== null && content[key] !== undefined);
}

export function textOfContent(content) {
  if (!content || typeof content !== 'object') return '';
  return content.conversation
    ?? content.extendedTextMessage?.text
    ?? content.imageMessage?.caption
    ?? content.videoMessage?.caption
    ?? content.documentMessage?.caption
    ?? content.audioMessage?.caption
    ?? content.stickerMessage?.caption
    ?? '';
}

function mediaSize(value) {
  if (value === null || value === undefined) return null;
  try {
    const number = Number(value.toString());
    return Number.isFinite(number) && number >= 0 ? number : null;
  } catch {
    return null;
  }
}

function mediaDownloadable(media) {
  return Boolean(media && typeof media === 'object'
    && ((typeof media.url === 'string' && media.url)
      || (typeof media.thumbnailDirectPath === 'string' && media.thumbnailDirectPath)));
}

function mediaInfoFromContent(content) {
  if (!content || typeof content !== 'object') return null;
  if (content.imageMessage) {
    const media = content.imageMessage;
    return {
      type: 'image',
      mimetype: media.mimetype ?? 'image/jpeg',
      size: mediaSize(media.fileLength),
      name: null,
      duration: null,
      ptt: false,
      available: mediaDownloadable(media),
    };
  }
  if (content.videoMessage) {
    const media = content.videoMessage;
    return {
      type: 'video',
      mimetype: media.mimetype ?? 'video/mp4',
      size: mediaSize(media.fileLength),
      name: media.fileName ?? null,
      duration: typeof media.seconds === 'number' ? media.seconds : null,
      ptt: false,
      available: mediaDownloadable(media),
    };
  }
  if (content.audioMessage) {
    const media = content.audioMessage;
    return {
      type: 'audio',
      mimetype: media.mimetype ?? 'audio/ogg',
      size: mediaSize(media.fileLength),
      name: null,
      duration: typeof media.seconds === 'number' ? media.seconds : null,
      ptt: media.ptt === true,
      available: mediaDownloadable(media),
    };
  }
  if (content.documentMessage) {
    const media = content.documentMessage;
    return {
      type: 'document',
      mimetype: media.mimetype ?? 'application/octet-stream',
      size: mediaSize(media.fileLength),
      name: media.fileName ?? 'document',
      duration: null,
      ptt: false,
      available: mediaDownloadable(media),
    };
  }
  if (content.stickerMessage) {
    const media = content.stickerMessage;
    return {
      type: 'sticker',
      mimetype: media.mimetype ?? 'image/webp',
      size: mediaSize(media.fileLength),
      name: null,
      duration: null,
      ptt: false,
      available: mediaDownloadable(media),
    };
  }
  return null;
}

function replyContext(content) {
  if (!content || typeof content !== 'object') return null;
  for (const key of Object.keys(content)) {
    const context = content[key]?.contextInfo;
    if (!context?.quotedMessage || typeof context.quotedMessage !== 'object') continue;
    const quotedContent = unwrapContent(context.quotedMessage);
    let text = textOfContent(quotedContent);
    if (!text) {
      const info = mediaInfoFromContent(quotedContent);
      if (info) text = info.type === 'image' ? '[image]' : info.type === 'video' ? '[video]'
        : info.type === 'audio' ? (info.ptt ? '[voice note]' : '[audio]')
          : info.type === 'sticker' ? '[sticker]' : `[document] ${info.name ?? ''}`.trim();
    }
    return {
      id: context.stanzaId ?? null,
      sender: context.participant ?? null,
      text: text.slice(0, 500),
    };
  }
  return null;
}

function mentionsFromContent(content) {
  if (!content || typeof content !== 'object') return [];
  const set = new Set();
  for (const key of Object.keys(content)) {
    const list = content[key]?.contextInfo?.mentionedJid;
    if (!Array.isArray(list)) continue;
    for (const jid of list) if (typeof jid === 'string' && jid) set.add(jid);
  }
  return [...set];
}

function isForwardedFromContent(content) {
  if (!content || typeof content !== 'object') return false;
  for (const key of Object.keys(content)) {
    const context = content[key]?.contextInfo;
    if (!context) continue;
    if (context.isForwarded === true || Number(context.forwardingScore) > 0) return true;
  }
  return false;
}

function typeForContent(content) {
  if (!content || typeof content !== 'object') return 'other';
  if (content.secretEncryptedMessage) return null;
  const keys = contentKeys(content);
  const meaningful = keys.filter((key) => !IGNORED_CONTENT_KEYS.has(key));
  if (meaningful.length === 0) return null;
  const media = mediaInfoFromContent(content);
  if (media) return media.type;
  if (typeof content.conversation === 'string' || content.extendedTextMessage) return 'text';
  if (content.locationMessage) return 'location';
  if (content.contactMessage || content.contactsArrayMessage) return 'contact';
  return 'other';
}

function textForSpecial(content, type) {
  if (type === 'location') {
    const loc = content.locationMessage ?? {};
    return loc.name ?? loc.address ?? (loc.degreesLatitude !== undefined
      ? `${loc.degreesLatitude},${loc.degreesLongitude}` : '');
  }
  if (type === 'contact') {
    return content.contactMessage?.displayName
      ?? content.contactsArrayMessage?.displayName ?? '';
  }
  return '';
}

function messageTimestampMs(value, fallback) {
  if (value === null || value === undefined) return fallback;
  let seconds = value;
  if (typeof seconds === 'object' && typeof seconds.valueOf === 'function') seconds = Number(seconds.valueOf());
  else if (typeof seconds === 'string') seconds = Number(seconds);
  if (!Number.isFinite(seconds) || seconds <= 0) return fallback;
  // Some Baileys payloads already carry milliseconds.
  return seconds > 1e12 ? Math.round(seconds) : Math.round(seconds * 1000);
}

function messageContentOf(raw) {
  return raw?.message ?? null;
}

/**
 * Normalize a Baileys WebMessageInfo into a store row. Returns null for
 * protocol/noise messages that should not appear in the dashboard.
 */
export function normalizeMessage(raw, {
  botId,
  accountJid = '',
  fallbackTimestamp = Date.now(),
} = {}) {
  const key = raw?.key;
  if (!key || typeof key.remoteJid !== 'string' || typeof key.id !== 'string') return null;
  const remoteJid = key.remoteJid;
  if (!remoteJid || remoteJid === 'status@broadcast' || remoteJid.endsWith('@newsletter')) return null;
  let real = false;
  try {
    real = isRealMessage(raw) === true;
  } catch {
    real = true;
  }
  if (!real) return null;

  const content = unwrapContent(messageContentOf(raw));
  if (!content) return null;
  const type = typeForContent(content);
  if (!type) return null;

  const fromMe = key.fromMe === true;
  const chatKind = remoteJid.endsWith('@g.us') ? 'group' : 'direct';
  // History-sync group messages carry the author in WebMessageInfo.participant
  // instead of key.participant.
  const groupSender = key.participant ?? key.participantAlt ?? raw?.participant ?? raw?.participantPn ?? null;
  const senderId = fromMe
    ? (accountJid || key.participant || raw?.participant || '')
    : (chatKind === 'group' ? (groupSender ?? remoteJid) : remoteJid);
  const media = mediaInfoFromContent(content);
  const reply = replyContext(content);
  let text = textOfContent(content);
  if (type === 'location' || type === 'contact') text = textForSpecial(content, type);
  const timestamp = messageTimestampMs(raw?.messageTimestamp, fallbackTimestamp);
  const rawPayload = JSON.stringify({
    key: raw.key,
    message: raw.message,
    ...(raw.participant ? { participant: raw.participant } : {}),
    ...(raw.pushName ? { pushName: raw.pushName } : {}),
    ...(raw.messageTimestamp !== undefined ? { messageTimestamp: raw.messageTimestamp } : {}),
  });

  return {
    botId,
    chatJid: remoteJid,
    chatKind,
    id: key.id,
    fromMe,
    senderId: String(senderId ?? ''),
    senderName: typeof raw.pushName === 'string' ? raw.pushName : '',
    timestamp,
    receivedAt: Date.now(),
    type,
    text: String(text ?? ''),
    mediaMimetype: media?.mimetype ?? null,
    mediaSize: media?.size ?? null,
    mediaName: media?.name ?? null,
    mediaDuration: media?.duration ?? null,
    mediaPtt: media?.ptt === true,
    mediaDownloaded: false,
    mediaPath: null,
    mediaError: media && media.available === false ? 'media-unavailable' : null,
    mentions: mentionsFromContent(content),
    forwarded: isForwardedFromContent(content),
    replyToId: reply?.id ?? null,
    replyToSender: reply?.sender ?? null,
    replyToText: reply?.text ?? null,
    raw: rawPayload,
    isRead: fromMe,
    imported: false,
  };
}

export function normalizeStatus(raw, {
  botId,
  accountJid = '',
  fallbackTimestamp = Date.now(),
} = {}) {
  const key = raw?.key;
  if (!key || key.remoteJid !== 'status@broadcast' || typeof key.id !== 'string') return null;
  const content = unwrapContent(messageContentOf(raw));
  if (!content) return null;
  const type = typeForContent(content);
  // Status revoke/edit echoes and reactions are not statuses of their own.
  if (!type || type === 'other'
    || content.protocolMessage || content.reactionMessage || content.encReactionMessage) return null;
  const fromMe = key.fromMe === true;
  const participant = key.participant ?? key.participantAlt ?? raw?.participant ?? raw?.participantPn ?? null;
  const senderId = fromMe ? (accountJid || '') : (participant ?? '');
  const media = mediaInfoFromContent(content);
  let text = textOfContent(content);
  if (type === 'location' || type === 'contact') text = textForSpecial(content, type);
  const timestamp = messageTimestampMs(raw?.messageTimestamp, fallbackTimestamp);
  const rawPayload = JSON.stringify({
    key: raw.key,
    message: raw.message,
    ...(raw.participant ? { participant: raw.participant } : {}),
    ...(raw.pushName ? { pushName: raw.pushName } : {}),
    ...(raw.messageTimestamp !== undefined ? { messageTimestamp: raw.messageTimestamp } : {}),
  });
  return {
    botId,
    id: key.id,
    senderId: String(senderId ?? ''),
    senderName: typeof raw.pushName === 'string' ? raw.pushName : '',
    fromMe,
    timestamp,
    receivedAt: Date.now(),
    type,
    text: String(text ?? ''),
    mediaMimetype: media?.mimetype ?? null,
    mediaSize: media?.size ?? null,
    mediaName: media?.name ?? null,
    mediaDuration: media?.duration ?? null,
    mediaPtt: media?.ptt === true,
    mediaDownloaded: false,
    mediaPath: null,
    mediaError: media && media.available === false ? 'media-unavailable' : null,
    raw: rawPayload,
    viewed: 0,
  };
}

export function rawMediaDownloadable(raw) {
  if (!raw || typeof raw !== 'object') return false;
  let content = raw.message;
  const wrappers = [
    'ephemeralMessage', 'viewOnceMessage', 'viewOnceMessageV2', 'viewOnceMessageV2Extension',
    'documentWithCaptionMessage', 'editedMessage', 'associatedChildMessage', 'audioStickerMessage',
  ];
  for (let depth = 0; depth < 5 && content && typeof content === 'object'; depth += 1) {
    const wrapper = wrappers.find(key => content[key]?.message);
    if (!wrapper) break;
    content = content[wrapper].message;
  }
  if (!content || typeof content !== 'object') return false;
  for (const key of ['imageMessage', 'videoMessage', 'audioMessage', 'documentMessage', 'stickerMessage']) {
    if (content[key] && typeof content[key] === 'object') return mediaDownloadable(content[key]);
  }
  return false;
}

export function parseRawMessage(rawText) {
  if (!rawText) return null;
  try {
    const value = JSON.parse(rawText);
    if (value && typeof value === 'object' && value.key && value.message) return value;
  } catch {
    // ignore
  }
  return null;
}

export function quotedForRow(row) {
  if (!row) return undefined;
  const raw = parseRawMessage(row.raw);
  if (raw?.key && raw?.message) return { key: raw.key, message: raw.message };
  const preview = row.text || '';
  const key = {
    remoteJid: row.chat_jid,
    fromMe: row.from_me === 1,
    id: row.id,
  };
  if (row.chat_jid?.endsWith('@g.us') && row.sender_id) key.participant = row.sender_id;
  return {
    key,
    message: { conversation: preview || `[${row.type}]` },
  };
}

export function splitMessageText(text, limit = 4000) {
  const input = String(text ?? '');
  if (input.length <= limit) return [input];
  const chunks = [];
  let rest = input;
  while (rest.length > limit) {
    let cut = rest.lastIndexOf('\n', limit);
    if (cut < limit * 0.5) cut = rest.lastIndexOf(' ', limit);
    if (cut < limit * 0.5) cut = limit;
    chunks.push(rest.slice(0, cut));
    rest = rest.slice(cut).replace(/^\n/, '');
  }
  if (rest) chunks.push(rest);
  return chunks;
}

const EXTENSION_BY_MIME = new Map([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
  ['image/gif', '.gif'],
  ['video/mp4', '.mp4'],
  ['video/3gpp', '.3gp'],
  ['audio/ogg', '.ogg'],
  ['audio/mpeg', '.mp3'],
  ['audio/mp4', '.m4a'],
  ['audio/aac', '.aac'],
  ['application/pdf', '.pdf'],
  ['text/plain', '.txt'],
  ['application/zip', '.zip'],
]);

export function extensionForMime(mimetype, fallbackName = '') {
  if (typeof mimetype === 'string') {
    const base = mimetype.split(';', 1)[0].trim().toLowerCase();
    if (EXTENSION_BY_MIME.has(base)) return EXTENSION_BY_MIME.get(base);
  }
  const match = /\.([a-z0-9]{1,10})$/i.exec(fallbackName ?? '');
  if (match) return `.${match[1].toLowerCase()}`;
  return '.bin';
}
