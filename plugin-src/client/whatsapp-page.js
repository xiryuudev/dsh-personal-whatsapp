import * as React from 'react';

import bgApp from './assets/bg-app.webp';
import bgThread from './assets/bg-thread.webp';
import { api } from './api.js';
import { NS } from './locale.js';
import { EmojiPicker, QUICK_REACTIONS } from './emoji-picker.js';
import { PanelOrnaments } from './ornaments.js';
import { parseWhatsappLine, parseWhatsappMessage } from './whatsapp-format.js';
import { groupMessagesForDisplay, planPendingMedia } from './media-groups.js';
import {
  IconArchive, IconAttach, IconBack, IconCamera, IconChat, IconChevron, IconCheck, IconClose,
  IconContacts, IconDownload, IconEdit, IconEmoji, IconForward, IconInfo, IconMedia, IconMore, IconPin,
  IconPlus, IconQr, IconRefresh, IconReply, IconSearch, IconSend, IconSettings, IconSparkle,
  IconStatus, IconTrash, IconAccounts, IconWhatsapp,
} from './icons.js';

const h = React.createElement;
const { useState, useEffect, useCallback, useMemo, useRef, useReducer } = React;
const memo = React.memo;

const TABS = ['chats', 'status', 'contacts', 'media', 'accounts', 'settings'];
const MEDIA_KINDS = ['image', 'video', 'audio', 'document', 'sticker'];

function isTabActive() {
  if (typeof document === 'undefined') return false;
  if (document.visibilityState !== 'visible') return false;
  return typeof document.hasFocus !== 'function' || document.hasFocus();
}

function cx(...values) {
  return values.filter(Boolean).join(' ');
}

function useT(locale) {
  const [, force] = useReducer(value => value + 1, 0);
  useEffect(() => {
    if (!locale?.subscribe) return undefined;
    const unsubscribe = locale.subscribe(() => force());
    return () => { if (typeof unsubscribe === 'function') unsubscribe(); };
  }, [locale]);
  return useMemo(() => {
    if (!locale?.bind) return (key) => key;
    const bound = locale.bind(NS);
    return (key, params) => bound(key, params);
  }, [locale]);
}

function pad2(value) { return String(value).padStart(2, '0'); }
function fmtTime(ms) { const d = new Date(ms); return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`; }
function dayNumber(ms) {
  const d = new Date(ms);
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
}
function daysAgo(ms) {
  return dayNumber(Date.now()) - dayNumber(ms);
}
function weekdayName(ms, t) {
  return t(`day.${new Date(ms).getDay()}`);
}
function fmtListTime(ms, t) {
  if (!ms) return '';
  const diff = daysAgo(ms);
  if (diff === 0) return fmtTime(ms);
  if (diff === 1) return t ? t('day.yesterday') : 'Yesterday';
  if (diff > 1 && diff <= 7) return t ? weekdayName(ms, t) : new Date(ms).toLocaleDateString('en-US', { weekday: 'long' });
  const d = new Date(ms);
  return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}`;
}
function fmtDay(ms, t) {
  const diff = daysAgo(ms);
  if (diff === 0) return t ? t('day.today') : 'Today';
  if (diff === 1) return t ? t('day.yesterday') : 'Yesterday';
  if (diff > 1 && diff <= 7) return t ? weekdayName(ms, t) : new Date(ms).toLocaleDateString('en-US', { weekday: 'long' });
  const d = new Date(ms);
  return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}`;
}
function fmtBytes(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return '';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  if (n < 1024 * 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(1)} MB`;
  return `${(n / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}
function shortJid(jid) { return String(jid ?? '').replace(/@(s\.whatsapp\.net|lid|g\.us|c\.us)$/u, ''); }
function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error || new Error('read-failed'));
    reader.readAsDataURL(file);
  });
}
function mentionNameMap(mentions) {
  const names = new Map();
  for (const mention of Array.isArray(mentions) ? mentions : []) {
    if (!mention || typeof mention !== 'object') continue;
    const name = mention.name || '';
    if (!name) continue;
    const users = Array.isArray(mention.users) && mention.users.length > 0
      ? mention.users
      : [String(mention.jid || '').split('@')[0]];
    for (const user of users) if (user) names.set(String(user), name);
  }
  return names;
}

function renderInlineNodes(nodes, names, prefix) {
  return nodes.map((node, index) => {
    const key = `${prefix}-${index}`;
    if (node.type === 'url') {
      return h('a', {
        key, className: 'dpwa-link', href: node.href, target: '_blank', rel: 'noopener noreferrer',
      }, node.value);
    }
    if (node.type === 'mention') {
      const name = names.get(node.digits);
      return name ? h('span', { key, className: 'dpwa-mention' }, `@${name}`) : `@${node.digits}`;
    }
    if (node.type === 'strong' || node.type === 'em' || node.type === 'strike') {
      const className = node.type === 'strong' ? 'dpwa-md-bold' : node.type === 'em' ? 'dpwa-md-italic' : 'dpwa-md-strike';
      return h('span', { key, className }, renderInlineNodes(node.children, names, key));
    }
    if (node.type === 'code') return h('code', { key, className: 'dpwa-md-code' }, node.value);
    if (node.type === 'mono') return h('code', { key, className: 'dpwa-md-mono' }, node.value);
    return node.value;
  });
}

function renderWhatsappInline(text, mentions) {
  const names = mentionNameMap(mentions);
  const lines = String(text ?? '').replace(/\r\n?/g, '\n').split('\n');
  const out = [];
  lines.forEach((line, index) => {
    if (index > 0) out.push('\n');
    out.push(...renderInlineNodes(parseWhatsappLine(line), names, `inline-${index}`));
  });
  return out;
}

function renderWhatsappBlocks(text, mentions) {
  const names = mentionNameMap(mentions);
  return parseWhatsappMessage(text).map((block, blockIndex) => {
    const key = `block-${blockIndex}`;
    if (block.type === 'bullets' || block.type === 'numbers') {
      return h('div', { key, className: cx('dpwa-md-list', block.type === 'numbers' && 'is-numbered') },
        block.items.map((item, itemIndex) => {
          const content = block.type === 'bullets' ? item : item.content;
          const marker = block.type === 'bullets' ? '•' : `${item.number}.`;
          return h('div', { key: `${key}-${itemIndex}`, className: 'dpwa-md-list-item' },
            h('span', { className: 'dpwa-md-list-marker', 'aria-hidden': 'true' }, marker),
            h('span', { className: 'dpwa-md-list-content' },
              renderInlineNodes(content, names, `${key}-${itemIndex}`)));
        }));
    }
    if (block.type === 'quotes') {
      return h('div', { key, className: 'dpwa-md-quotes' },
        block.items.map((content, itemIndex) => h('div', { key: `${key}-${itemIndex}`, className: 'dpwa-md-quote-line' },
          renderInlineNodes(content, names, `${key}-${itemIndex}`))));
    }
    return h('div', { key, className: 'dpwa-md-line' },
      block.content.length > 0 ? renderInlineNodes(block.content, names, key) : '\u00a0');
  });
}

function initialOf(name, jid) {
  const text = String(name || shortJid(jid) || '?').trim();
  return (text[0] || '?').toUpperCase();
}
function statusClass(state) {
  if (state === 'connected') return 'is-ok';
  if (['connecting', 'reconnecting', 'qr'].includes(state)) return 'is-warn';
  if (['error', 'logged-out'].includes(state)) return 'is-err';
  return 'is-plain';
}
function defaultKindForFile(file) {
  const type = String(file.type || '').toLowerCase();
  if (type.startsWith('image/')) return 'image';
  if (type.startsWith('video/')) return 'video';
  if (type.startsWith('audio/')) return 'audio';
  return 'document';
}
function normalizeChatTarget(value) {
  const text = String(value ?? '').trim();
  if (!text) return null;
  if (text.includes('@')) return /^[A-Za-z0-9._:@-]{3,128}$/.test(text) ? text : null;
  const digits = text.replace(/[^\d]/g, '');
  if (digits.length < 5 || digits.length > 16) return null;
  const normalized = digits.startsWith('0') ? `62${digits.slice(1)}` : digits;
  return `${normalized}@s.whatsapp.net`;
}
function mergeLatest(previous, latest) {
  if (!latest.length) return previous;
  const oldestLatest = latest[0].timestamp;
  const older = previous.filter(message => message.timestamp < oldestLatest);
  const map = new Map(older.map(message => [message.id, message]));
  for (const message of latest) map.set(message.id, message);
  const next = [...map.values()].sort((a, b) => (a.timestamp - b.timestamp) || (a.receivedAt - b.receivedAt));
  if (next.length === previous.length) {
    let same = true;
    for (let index = 0; index < next.length; index += 1) {
      if (next[index] === previous[index]) continue;
      if (JSON.stringify(next[index]) !== JSON.stringify(previous[index])) {
        same = false;
        break;
      }
    }
    if (same) return previous;
  }
  return next;
}

const chatListCache = new Map();
const chatMessagesCache = new Map();
const CHAT_MESSAGES_LIMIT = 16;
const CHAT_PREFETCH_COUNT = 6;
const CHATLIST_ITEM_HEIGHT = 66;
const CHATLIST_LABEL_HEIGHT = 30;
const CHATLIST_ARCHIVE_HEIGHT = 42;
const CHATLIST_OVERSCAN_PX = 400;

function reconcileChatList(previous, next) {
  if (!Array.isArray(next)) return previous;
  if (Array.isArray(previous) && previous.length === next.length) {
    let same = true;
    for (let index = 0; index < next.length; index += 1) {
      const old = previous[index];
      if (old && old.jid === next[index]?.jid && JSON.stringify(old) === JSON.stringify(next[index])) continue;
      same = false;
      break;
    }
    if (same) return previous;
  }
  const oldByJid = new Map((previous || []).map(chat => [chat.jid, chat]));
  return next.map((chat) => {
    const old = oldByJid.get(chat.jid);
    if (old && JSON.stringify(old) === JSON.stringify(chat)) return old;
    return chat;
  });
}

function getCachedChatMessages(accountId, chatJid) {
  const key = `${accountId}:${chatJid}`;
  const entry = chatMessagesCache.get(key);
  if (!entry) return null;
  chatMessagesCache.delete(key);
  chatMessagesCache.set(key, entry);
  return entry;
}

function setCachedChatMessages(accountId, chatJid, messages, hasMore = false) {
  const key = `${accountId}:${chatJid}`;
  chatMessagesCache.delete(key);
  chatMessagesCache.set(key, { messages, hasMore: hasMore === true, at: Date.now() });
  while (chatMessagesCache.size > CHAT_MESSAGES_LIMIT) {
    const oldest = chatMessagesCache.keys().next().value;
    chatMessagesCache.delete(oldest);
  }
}

function updateCachedChatMessages(accountId, chatJid, messages) {
  const existing = getCachedChatMessages(accountId, chatJid);
  setCachedChatMessages(accountId, chatJid, messages, existing?.hasMore === true);
}

const avatarCache = new Map();
const avatarInflight = new Map();
const AVATAR_CLIENT_TTL_MS = 5 * 60 * 1000;

function loadAvatarUrl(accountId, jid) {
  const key = `${accountId}:${jid}`;
  const cached = avatarCache.get(key);
  if (cached && Date.now() - cached.fetchedAt < AVATAR_CLIENT_TTL_MS) {
    return Promise.resolve(cached.url || null);
  }
  if (avatarInflight.has(key)) return avatarInflight.get(key);
  const task = (async () => {
    try {
      const blob = await enqueueAvatar(() => api.blob(`/accounts/${accountId}/avatars/${encodeURIComponent(jid)}`));
      const url = URL.createObjectURL(blob);
      const previous = avatarCache.get(key);
      avatarCache.set(key, { url, fetchedAt: Date.now() });
      if (previous?.url && previous.url !== url) {
        setTimeout(() => { try { URL.revokeObjectURL(previous.url); } catch { /* ignore */ } }, 4000);
      }
      return url;
    } catch (error) {
      const previous = avatarCache.get(key);
      const gone = error?.status === 404 || error?.code === 'no-avatar';
      if (previous?.url && !gone) {
        avatarCache.set(key, { ...previous, fetchedAt: Date.now() });
        return previous.url;
      }
      avatarCache.set(key, { url: null, fetchedAt: Date.now() });
      return null;
    } finally {
      avatarInflight.delete(key);
    }
  })();
  avatarInflight.set(key, task);
  return task;
}

function Avatar({ name, jid, group, accountId, className }) {
  const cacheKey = accountId && jid ? `${accountId}:${jid}` : '';
  const [url, setUrl] = useState(() => (cacheKey ? avatarCache.get(cacheKey)?.url || null : null));
  const [visible, setVisible] = useState(() => Boolean(cacheKey && avatarCache.get(cacheKey)?.url));
  const ref = useRef(null);

  useEffect(() => {
    if (!cacheKey) {
      setUrl(null);
      return undefined;
    }
    setUrl(avatarCache.get(cacheKey)?.url || null);
    setVisible(Boolean(avatarCache.get(cacheKey)?.url));
    const el = ref.current;
    let observer = null;
    if (el && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver((entries) => {
        if (entries.some(entry => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      }, { rootMargin: '200px' });
      observer.observe(el);
    } else {
      setVisible(true);
    }
    return () => { observer?.disconnect(); };
  }, [cacheKey]);

  useEffect(() => {
    if (!cacheKey || !visible) return undefined;
    let cancelled = false;
    loadAvatarUrl(accountId, jid).then((next) => {
      if (!cancelled) setUrl(next || null);
    }).catch(() => undefined);
    return () => { cancelled = true; };
  }, [cacheKey, visible]);

  return h('div', { ref, className: cx('dpwa-avatar', group && 'is-group', className), 'aria-hidden': true },
    url
      ? h('img', { className: 'dpwa-avatar-img', src: url, alt: '' })
      : initialOf(name, jid));
}

function StatusBadge({ state, t }) {
  return h('span', { className: cx('dpwa-badge', statusClass(state)) }, t(`status.${state}`) || state);
}

function createTaskQueue(limit) {
  const state = { active: 0, queue: [] };
  return (task) => new Promise((resolve, reject) => {
    const run = () => {
      state.active += 1;
      Promise.resolve().then(task).then(resolve, reject).finally(() => {
        state.active -= 1;
        const next = state.queue.shift();
        if (next) next();
      });
    };
    if (state.active < limit) run();
    else state.queue.push(run);
  });
}

const enqueueMedia = createTaskQueue(6);
const enqueueAvatar = createTaskQueue(4);

const mediaAssetCache = new Map();
const mediaAssetInflight = new Map();
const MEDIA_ASSET_LIMIT = 180;
const MEDIA_ASSET_TTL_MS = 20 * 60 * 1000;

function getCachedMediaAsset(path) {
  const entry = mediaAssetCache.get(path);
  if (!entry) return null;
  if (Date.now() - entry.at > MEDIA_ASSET_TTL_MS) {
    mediaAssetCache.delete(path);
    if (entry.url) setTimeout(() => { try { URL.revokeObjectURL(entry.url); } catch { /* ignore */ } }, 3000);
    return null;
  }
  mediaAssetCache.delete(path);
  mediaAssetCache.set(path, entry);
  return entry;
}

function loadMediaAsset(path, { force = false } = {}) {
  if (!force) {
    const cached = getCachedMediaAsset(path);
    if (cached) return Promise.resolve(cached);
  }
  if (mediaAssetInflight.has(path)) return mediaAssetInflight.get(path);
  const task = enqueueMedia(() => api.blob(path)).then((blob) => {
    const url = URL.createObjectURL(blob);
    const entry = { url, type: blob.type || '', size: blob.size || 0, at: Date.now() };
    const previous = mediaAssetCache.get(path);
    mediaAssetCache.delete(path);
    mediaAssetCache.set(path, entry);
    if (previous?.url && previous.url !== url) {
      setTimeout(() => { try { URL.revokeObjectURL(previous.url); } catch { /* ignore */ } }, 4000);
    }
    while (mediaAssetCache.size > MEDIA_ASSET_LIMIT) {
      const [oldKey, oldEntry] = mediaAssetCache.entries().next().value;
      mediaAssetCache.delete(oldKey);
      if (oldEntry?.url && oldEntry.url !== url) {
        setTimeout(() => { try { URL.revokeObjectURL(oldEntry.url); } catch { /* ignore */ } }, 5000);
      }
    }
    return entry;
  }).finally(() => {
    mediaAssetInflight.delete(path);
  });
  mediaAssetInflight.set(path, task);
  return task;
}

function useMediaUrl(path, { auto = true, available = true } = {}) {
  const initialAsset = auto && available ? getCachedMediaAsset(path) : null;
  const [url, setUrl] = useState(() => initialAsset?.url || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [visible, setVisible] = useState(() => Boolean(initialAsset));
  const [nonce, setNonce] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    if (!auto || !available) return undefined;
    const cached = getCachedMediaAsset(path);
    if (cached) {
      setUrl(cached.url);
      setVisible(true);
      setLoading(false);
      setError(null);
      return undefined;
    }
    setUrl(null);
    setVisible(false);
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some(entry => entry.isIntersecting)) {
        setVisible(true);
        observer.disconnect();
      }
    }, { rootMargin: '500px' });
    observer.observe(el);
    return () => observer.disconnect();
  }, [path, auto, available]);

  useEffect(() => {
    if (!auto || !available || !visible) return undefined;
    const cached = getCachedMediaAsset(path);
    if (cached && nonce === 0) {
      setUrl(cached.url);
      setLoading(false);
      setError(null);
      return undefined;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    loadMediaAsset(path, { force: nonce > 0 }).then((asset) => {
      if (!cancelled) setUrl(asset.url);
    }).catch((cause) => {
      if (!cancelled) setError(cause?.message || 'error');
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [path, auto, available, visible, nonce]);

  const retry = useCallback(() => {
    setError(null);
    setNonce(value => value + 1);
  }, []);

  return { ref, url, loading, error, retry, available };
}

function MediaOverlay({ t, media, onClose, onToast }) {
  const { path, type, name, size, mimetype = '' } = media;
  const initialAsset = getCachedMediaAsset(path);
  const [url, setUrl] = useState(() => initialAsset?.url || null);
  const [loading, setLoading] = useState(() => !initialAsset);
  const [error, setError] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [blobType, setBlobType] = useState(() => initialAsset?.type || '');
  const dragRef = useRef(null);
  const isImage = type === 'image' || type === 'sticker';
  const isVideo = type === 'video';
  const isAudio = type === 'audio';
  const isPdf = type === 'document' && (
    /pdf/i.test(String(mimetype))
    || /\.pdf(?:$|[?#])/i.test(String(name || ''))
    || /pdf/i.test(String(blobType))
  );

  useEffect(() => {
    let cancelled = false;
    setZoom(1);
    setRotation(0);
    setPan({ x: 0, y: 0 });
    const cached = getCachedMediaAsset(path);
    if (cached) {
      setUrl(cached.url);
      setBlobType(String(cached.type || ''));
      setError(null);
      setLoading(false);
      return undefined;
    }
    setLoading(true);
    setError(null);
    setUrl(null);
    setBlobType('');
    loadMediaAsset(path).then((asset) => {
      if (cancelled) return;
      setBlobType(String(asset.type || ''));
      setUrl(asset.url);
    }).catch((cause) => {
      if (!cancelled) setError(cause?.message || t('msg.mediaMissing'));
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => { cancelled = true; };
  }, [path, t]);

  const reset = useCallback(() => {
    setZoom(1);
    setRotation(0);
    setPan({ x: 0, y: 0 });
  }, []);
  const zoomBy = useCallback((factor) => {
    setZoom(value => Math.min(8, Math.max(0.25, value * factor)));
  }, []);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') { onClose(); return; }
      if (!isImage) return;
      if (event.key === '+' || event.key === '=') zoomBy(1.25);
      else if (event.key === '-') zoomBy(0.8);
      else if (event.key === '0') reset();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isImage, onClose, zoomBy, reset]);

  const download = useCallback(async () => {
    try { await api.download(path, name); } catch (cause) { onToast(cause?.message || t('common.error')); }
  }, [path, name, onToast, t]);

  const closeOnBackdrop = (event) => {
    if (event.target === event.currentTarget) onClose();
  };

  return h('div', {
    className: 'dpwa-overlay', role: 'dialog', 'aria-modal': 'true',
    'aria-label': name || t(`chat.label.${type}`), onMouseDown: closeOnBackdrop,
  },
  h('div', { className: 'dpwa-overlay-head' },
    h('div', { className: 'dpwa-overlay-title' },
      h('strong', null, name || t(`chat.label.${type}`)),
      size ? h('span', { className: 'dpwa-small dpwa-muted' }, fmtBytes(size)) : null),
    h('div', { className: 'dpwa-overlay-actions' },
      isImage ? h(React.Fragment, null,
        h('button', { type: 'button', className: 'dpwa-btn is-small', title: t('media.zoomOut'), onClick: () => zoomBy(0.8) }, '−'),
        h('span', { className: 'dpwa-overlay-zoom' }, `${Math.round(zoom * 100)}%`),
        h('button', { type: 'button', className: 'dpwa-btn is-small', title: t('media.zoomIn'), onClick: () => zoomBy(1.25) }, '＋'),
        h('button', { type: 'button', className: 'dpwa-btn is-small', onClick: reset }, t('media.reset')),
        h('button', { type: 'button', className: 'dpwa-btn is-small', onClick: () => setRotation(value => (value + 90) % 360) }, t('media.rotate'))) : null,
      h('button', { type: 'button', className: 'dpwa-btn is-small is-primary', onClick: download }, t('common.download')),
      h('button', { type: 'button', className: 'dpwa-btn is-small', 'aria-label': t('common.close'), onClick: onClose }, '✕'))),
  h('div', { className: cx('dpwa-overlay-body', isPdf && 'is-pdf'), onMouseDown: closeOnBackdrop },
    loading ? h('div', { className: 'dpwa-overlay-status' }, t('common.loading')) : null,
    error ? h('div', { className: 'dpwa-overlay-status' }, error) : null,
    url && isImage ? h('img', {
      className: 'dpwa-overlay-img',
      src: url,
      alt: name || t(`chat.label.${type}`),
      draggable: false,
      style: {
        transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom}) rotate(${rotation}deg)`,
        cursor: zoom > 1 ? 'grab' : 'default',
      },
      onWheel: (event) => { event.preventDefault(); zoomBy(event.deltaY < 0 ? 1.15 : 0.87); },
      onDoubleClick: () => (zoom > 1 ? reset() : setZoom(2)),
      onPointerDown: (event) => {
        if (zoom <= 1) return;
        event.currentTarget.setPointerCapture?.(event.pointerId);
        dragRef.current = { x: event.clientX, y: event.clientY, panX: pan.x, panY: pan.y };
      },
      onPointerMove: (event) => {
        const drag = dragRef.current;
        if (!drag) return;
        setPan({ x: drag.panX + event.clientX - drag.x, y: drag.panY + event.clientY - drag.y });
      },
      onPointerUp: () => { dragRef.current = null; },
      onPointerCancel: () => { dragRef.current = null; },
    }) : null,
    url && isVideo ? h('video', { className: 'dpwa-overlay-video', src: url, controls: true, autoPlay: true, playsInline: true }) : null,
    url && isAudio ? h('div', { className: 'dpwa-overlay-audio' }, h('audio', { src: url, controls: true, autoPlay: true })) : null,
    url && isPdf ? h('object', {
      className: 'dpwa-overlay-pdf',
      data: `${url}#view=FitH&toolbar=1&navpanes=0`,
      type: 'application/pdf',
      'aria-label': name || t('chat.label.document'),
    },
    h('div', { className: 'dpwa-overlay-doc' },
      h('div', { className: 'dpwa-overlay-doc-icon', 'aria-hidden': true }, '📄'),
      h('div', { className: 'dpwa-overlay-doc-name' }, name || t('chat.label.document')),
      h('div', { className: 'dpwa-small dpwa-muted' }, t('media.pdfUnavailable')))) : null,
    url && !isImage && !isVideo && !isAudio && !isPdf ? h('div', { className: 'dpwa-overlay-doc' },
      h('div', { className: 'dpwa-overlay-doc-icon', 'aria-hidden': true }, '📄'),
      h('div', { className: 'dpwa-overlay-doc-name' }, name || t(`chat.label.${type}`)),
      h('div', { className: 'dpwa-small dpwa-muted' }, size ? fmtBytes(size) : '')) : null));
}

function MessageMedia({ t, accountId, message, onToast, onOpenMedia }) {
  const media = message.media || {};
  const path = `/accounts/${accountId}/messages/${encodeURIComponent(message.chatJid)}/${encodeURIComponent(message.id)}/media`;
  const fallbackName = media.name || `${message.type}${message.id.slice(0, 6)}`;
  const label = t(`chat.label.${message.type}`) || message.type;
  const unavailable = media.error === 'media-unavailable';
  const previewable = ['image', 'sticker', 'video', 'audio'].includes(message.type);
  const isVisual = message.type === 'image' || message.type === 'sticker';
  const { ref, url, loading, error, retry } = useMediaUrl(path, {
    auto: previewable && !unavailable, available: !unavailable,
  });

  const download = useCallback(async () => {
    try { await api.download(path, fallbackName); } catch (cause) { onToast(cause?.message || t('common.error')); }
  }, [path, fallbackName, onToast, t]);

  const openViewer = useCallback(() => {
    if (unavailable) return;
    onOpenMedia({ accountId, path, type: message.type, name: fallbackName, size: media.size, mimetype: media.mimetype || '' });
  }, [accountId, path, message.type, fallbackName, media.size, media.mimetype, unavailable, onOpenMedia]);

  return h('div', { className: 'dpwa-media-box', ref },
    h('div', { className: 'dpwa-media-meta' },
      h('span', null, label),
      media.name ? h('span', null, `· ${media.name}`) : null,
      media.size ? h('span', null, `· ${fmtBytes(media.size)}`) : null,
      message.type === 'audio' && media.ptt ? h('span', null, `· ${t('chat.voiceNote')}`) : null),
    unavailable ? h('div', { className: 'dpwa-media-unavailable' }, t('media.unavailable')) : null,
    !unavailable && loading ? h('div', { className: 'dpwa-media-placeholder' }, t('common.loading')) : null,
    !unavailable && error ? h('div', { className: 'dpwa-media-error' },
      h('span', null, t('media.previewUnavailable')),
      h('button', { type: 'button', className: 'dpwa-btn is-small', onClick: retry }, t('media.retry'))) : null,
    url && isVisual ? h('img', {
      className: cx('dpwa-media-preview', 'is-clickable', message.type === 'sticker' && 'is-sticker'),
      src: url,
      alt: media.name || label,
      role: 'button',
      tabIndex: 0,
      onClick: openViewer,
      onKeyDown: (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openViewer(); } },
    }) : null,
    url && message.type === 'video' ? h('video', {
      className: 'dpwa-media-preview is-clickable',
      src: url,
      muted: true,
      playsInline: true,
      preload: 'metadata',
      role: 'button',
      tabIndex: 0,
      onClick: openViewer,
      onKeyDown: (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openViewer(); } },
    }) : null,
    url && message.type === 'audio' ? h('audio', { src: url, controls: true }) : null,
    h('div', { className: 'dpwa-media-actions' },
      !unavailable && message.type === 'document' ? h('button', {
        type: 'button', className: 'dpwa-btn is-small', onClick: openViewer,
      }, t('common.open')) : null,
      !unavailable ? h('button', { type: 'button', className: 'dpwa-btn is-small', onClick: download }, t('common.download')) : null));
}

function AlbumTile({ t, accountId, message, onOpenMedia }) {
  const media = message.media || {};
  const path = `/accounts/${accountId}/messages/${encodeURIComponent(message.chatJid)}/${encodeURIComponent(message.id)}/media`;
  const unavailable = media.error === 'media-unavailable';
  const isVideo = message.type === 'video';
  const { ref, url, loading, error, retry } = useMediaUrl(path, { auto: true, available: !unavailable });
  const open = () => {
    if (unavailable || !url) return;
    onOpenMedia?.({
      accountId, path, type: message.type,
      name: media.name || `${message.type}-${message.id.slice(0, 6)}`,
      size: media.size, mimetype: media.mimetype || '',
    });
  };
  return h('div', {
    className: cx('dpwa-album-tile', unavailable && 'is-unavailable'),
    ref,
    role: 'button',
    tabIndex: 0,
    title: isVideo ? t('chat.label.video') : t('chat.label.image'),
    onClick: open,
    onKeyDown: (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(); } },
  },
  unavailable ? h('div', { className: 'dpwa-album-tile-state' }, t('media.unavailable')) : null,
  !unavailable && loading ? h('div', { className: 'dpwa-album-tile-state' }, t('common.loading')) : null,
  !unavailable && error ? h('div', { className: 'dpwa-album-tile-state' },
    h('span', null, t('media.previewUnavailable')),
    h('button', {
      type: 'button', className: 'dpwa-btn is-small',
      onClick: (event) => { event.stopPropagation(); retry(); },
    }, t('media.retry'))) : null,
  url && isVideo ? h('video', { className: 'dpwa-album-tile-media', src: url, muted: true, playsInline: true, preload: 'metadata' }) : null,
  url && !isVideo ? h('img', { className: 'dpwa-album-tile-media', src: url, alt: media.name || t('chat.label.image') }) : null,
  url && isVideo ? h('span', { className: 'dpwa-album-play', 'aria-hidden': true }, '▶') : null);
}

const AlbumItem = memo(function AlbumItem({ t, accountId, message, items, parent, isGroup, onOpenMedia }) {
  const caption = items.find(item => item.text && item.text.trim())?.text || parent?.text || '';
  const mentions = [
    ...(Array.isArray(parent?.mentions) ? parent.mentions : []),
    ...items.flatMap(item => (Array.isArray(item.mentions) ? item.mentions : [])),
  ];
  const forwarded = parent?.forwarded === true || items.some(item => item.forwarded === true);
  const fromMe = message.fromMe === true || parent?.fromMe === true;
  const mentionsMe = !fromMe && (parent?.mentionsMe === true || items.some(item => item.mentionsMe === true));
  const mentionsAll = parent?.mentionsAll === true || items.some(item => item.mentionsAll === true);
  const read = items.every(item => item.isRead !== false);
  const first = items[0] || message;
  const senderName = parent?.senderName || first?.senderName || '';
  const senderId = parent?.senderId || first?.senderId || '';
  return h('div', {
    className: cx('dpwa-msg-row', 'is-album', fromMe && 'is-me', mentionsMe && 'is-mentioned-me'),
    'data-album-id': first?.albumParentId || parent?.id || '',
  },
  (!fromMe && isGroup) ? h('div', { className: 'dpwa-msg-sender' },
    senderName || (senderId ? shortJid(senderId) : t('chat.unknownSender'))) : null,
  h('div', { className: 'dpwa-bubble-wrap' },
    h('div', { className: 'dpwa-bubble dpwa-album-bubble' },
      forwarded ? h('div', { className: 'dpwa-forwarded' },
        h(IconForward, { size: 11 }), h('span', null, t('chat.forwarded'))) : null,
      mentionsMe ? h('div', { className: 'dpwa-mentioned-badge', title: t('chat.mentionedTitle') },
        h('span', { className: 'dpwa-mentioned-mark', 'aria-hidden': true }, '@'),
        h('span', null, mentionsAll ? t('chat.mentionedAll') : t('chat.mentionedYou'))) : null,
      h('div', { className: cx('dpwa-album-grid', `is-count-${Math.min(items.length, 10)}`) },
        items.map(item => h(AlbumTile, { key: item.id, t, accountId, message: item, onOpenMedia }))),
      caption ? h('div', { className: 'dpwa-bubble-text dpwa-album-caption' }, renderWhatsappBlocks(caption, mentions)) : null,
      h('div', { className: 'dpwa-bubble-meta' },
        h('span', null, fmtTime(message.timestamp)),
        fromMe ? h('span', { className: 'dpwa-tick' + (read ? ' is-read' : '') }, read ? '✓✓' : '✓') : null))));
}, (prev, next) => (
  prev.t === next.t
  && prev.accountId === next.accountId
  && prev.message === next.message
  && prev.items === next.items
  && prev.parent === next.parent
  && prev.isGroup === next.isGroup
  && prev.onOpenMedia === next.onOpenMedia
));

function OrnamentDivider({ label, className }) {
  return h('div', { className: cx('dpwa-divider', className) },
    h('span', { className: 'dpwa-divider-line' }),
    h('span', { className: 'dpwa-divider-mark', 'aria-hidden': true }, '✦'),
    label ? h('span', { className: 'dpwa-divider-label' }, label) : null,
    label ? h('span', { className: 'dpwa-divider-mark', 'aria-hidden': true }, '✦') : null,
    h('span', { className: 'dpwa-divider-line' }));
}

function IconBtn({ icon: Icon, label, className, size = 18, ...rest }) {
  return h('button', {
    type: 'button', className: cx('dpwa-iconbtn', className), title: label, 'aria-label': label, ...rest,
  }, h(Icon, { size }));
}

function StatusMedia({ t, accountId, item, className }) {
  const path = `/accounts/${accountId}/statuses/${encodeURIComponent(item.id)}/media`;
  const media = item.media || {};
  const unavailable = media.error === 'media-unavailable';
  const isVideo = item.type === 'video';
  const { ref, url, loading, error, retry } = useMediaUrl(path, { auto: !unavailable, available: !unavailable });
  return h('div', { className: cx('dpwa-status-media', className), ref },
    unavailable ? h('div', { className: 'dpwa-status-media-state' }, t('media.unavailable')) : null,
    !unavailable && loading ? h('div', { className: 'dpwa-status-media-state' }, t('common.loading')) : null,
    !unavailable && error ? h('div', { className: 'dpwa-status-media-state' },
      h('span', null, t('media.previewUnavailable')),
      h('button', { type: 'button', className: 'dpwa-btn is-small', onClick: retry }, t('media.retry'))) : null,
    url && isVideo ? h('video', { className: 'dpwa-status-video', src: url, controls: true, autoPlay: true, playsInline: true }) : null,
    url && !isVideo ? h('img', { className: 'dpwa-status-img', src: url, alt: item.text || t('status.title') }) : null);
}

function StatusViewer({ t, accountId, groups, startIndex, onClose, onViewed, onReply, onDelete, onToast }) {
  const [gi, setGi] = useState(startIndex || 0);
  const [ii, setIi] = useState(0);
  const group = groups[gi] || groups[0];
  const items = group?.items || [];
  const item = items[ii] || null;

  const goNext = useCallback(() => {
    if (!group) { onClose?.(); return; }
    if (ii + 1 < items.length) setIi(ii + 1);
    else if (gi + 1 < groups.length) { setGi(gi + 1); setIi(0); }
    else onClose?.();
  }, [group, items.length, ii, gi, groups.length, onClose]);

  const goPrev = useCallback(() => {
    if (ii > 0) setIi(ii - 1);
    else if (gi > 0) {
      const prev = groups[gi - 1];
      setGi(gi - 1);
      setIi(Math.max(0, (prev?.items?.length || 1) - 1));
    }
  }, [ii, gi, groups]);

  useEffect(() => {
    if (!item) return undefined;
    if (!item.fromMe && !item.viewed) {
      api.request(`/accounts/${accountId}/statuses/${encodeURIComponent(item.id)}/view`, { method: 'POST', body: {} })
        .then(() => onViewed?.(item.id)).catch(() => undefined);
    }
    const timer = setTimeout(goNext, item.type === 'image' || item.type === 'video' ? 6500 : 5000);
    return () => clearTimeout(timer);
  }, [accountId, item?.id, item?.viewed, item?.fromMe, item?.type, goNext, onViewed]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') { event.preventDefault(); onClose?.(); }
      else if (event.key === 'ArrowRight') { event.preventDefault(); goNext(); }
      else if (event.key === 'ArrowLeft') { event.preventDefault(); goPrev(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goNext, goPrev, onClose]);

  if (!item || !group) return null;
  const isMedia = item.type === 'image' || item.type === 'video';
  return h('div', {
    className: 'dpwa-status-viewer', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('status.title'),
    onMouseDown: (event) => { if (event.target === event.currentTarget) onClose?.(); },
  },
  h('div', { className: 'dpwa-status-card' },
    h('div', { className: 'dpwa-status-card-bg', 'aria-hidden': true }),
    h(PanelOrnaments, { variant: 'viewer' }),
    h('div', { className: 'dpwa-status-progress' },
      items.map((entry, index) => h('span', {
        key: entry.id,
        className: cx('dpwa-status-seg', index < ii && 'is-done', index === ii && 'is-current', entry.viewed && 'is-viewed'),
      }, index === ii ? h('span', { className: 'dpwa-status-seg-fill' }) : null))),
    h('div', { className: 'dpwa-status-top' },
      h(Avatar, { name: group.senderName, jid: group.senderId, accountId: accountId, className: 'is-sm' }),
      h('div', { className: 'dpwa-status-who' },
        h('strong', null, group.fromMe ? t('status.you') : (group.senderName || shortJid(group.senderId))),
        h('span', null, fmtListTime(item.timestamp, t))),
      h('button', { type: 'button', className: 'dpwa-status-close', 'aria-label': t('common.close'), onClick: onClose }, h(IconClose, { size: 18 }))),
    h('div', { className: 'dpwa-status-body' },
      isMedia
        ? h(StatusMedia, { t, accountId, item: item, className: 'is-viewer' })
        : h('div', { className: 'dpwa-status-text' }, item.text || `[${item.type}]`)),
    h('button', { type: 'button', className: 'dpwa-status-nav is-prev', 'aria-label': t('status.prev'), onClick: goPrev }, h(IconBack, { size: 22 })),
    h('button', { type: 'button', className: 'dpwa-status-nav is-next', 'aria-label': t('status.next'), onClick: goNext }, h(IconChevron, { size: 22 })),
    h('div', { className: 'dpwa-status-actions' },
      !item.fromMe && group.senderId ? h('button', {
        type: 'button', className: 'dpwa-btn is-small is-glass',
        onClick: () => onReply?.({
          jid: group.senderId,
          name: group.senderName || shortJid(group.senderId),
          statusId: item.id,
          text: item.text || '',
          type: item.type,
        }),
      }, h(IconReply, { size: 14 }), ` ${t('status.reply')}`) : null,
      item.fromMe ? h('button', {
        type: 'button', className: 'dpwa-btn is-small is-danger',
        onClick: () => { if (window.confirm(t('status.deleteConfirm'))) void onDelete?.(item); },
      }, h(IconTrash, { size: 14 }), ` ${t('common.delete')}`) : null,
      h('span', { className: 'dpwa-status-pos' }, `${ii + 1} / ${items.length}`))));
}

function MemberContextMenu({ t, menu, info, onClose, onMessage, onAction, busy }) {
  const ref = useRef(null);
  useEffect(() => {
    const onDown = (event) => { if (ref.current && !ref.current.contains(event.target)) onClose(); };
    const onKey = (event) => { if (event.key === 'Escape') onClose(); };
    document.addEventListener('pointerdown', onDown, true);
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onClose);
    return () => {
      document.removeEventListener('pointerdown', onDown, true);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onClose);
    };
  }, [onClose]);
  const participant = menu.participant;
  const selfJid = info?.selfJid;
  const selfPhone = info?.selfPhoneNumber;
  const isSelf = participant.jid === selfJid || (selfPhone && participant.phoneNumber === selfPhone);
  const isAdmin = ['admin', 'superadmin'].includes(info?.selfRole);
  const canAdmin = isAdmin && !isSelf && participant.admin !== 'superadmin';
  const items = [];
  if (!isSelf) {
    items.push(h('button', {
      key: 'message', type: 'button', role: 'menuitem', className: 'dpwa-ctx-item',
      onClick: () => { onClose(); onMessage(participant); },
    }, h('span', null, t('info.message')), h('span', { className: 'dpwa-ctx-arrow' }, '↗')));
  }
  if (canAdmin && !participant.admin) {
    items.push(h('button', {
      key: 'promote', type: 'button', role: 'menuitem', className: 'dpwa-ctx-item',
      disabled: busy, onClick: () => void onAction(participant, 'promote'),
    }, h('span', null, t('info.promote'))));
  }
  if (canAdmin && participant.admin === 'admin') {
    items.push(h('button', {
      key: 'demote', type: 'button', role: 'menuitem', className: 'dpwa-ctx-item',
      disabled: busy, onClick: () => void onAction(participant, 'demote'),
    }, h('span', null, t('info.demote'))));
  }
  if (canAdmin) {
    items.push(h('button', {
      key: 'remove', type: 'button', role: 'menuitem', className: 'dpwa-ctx-item is-danger',
      disabled: busy, onClick: () => void onAction(participant, 'remove'),
    }, h('span', null, t('info.kick'))));
  }
  if (items.length === 0) return null;
  const left = Math.max(8, Math.min(menu.x, window.innerWidth - 210));
  const top = Math.max(8, Math.min(menu.y, window.innerHeight - (items.length * 34 + 20)));
  return h('div', {
    ref, className: 'dpwa-context-menu', role: 'menu', style: { left, top },
    onContextMenu: event => event.preventDefault(),
  }, items);
}

function ChatInfoDrawer({ t, account, chat, onClose, onToast, onOpenChat }) {
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [memberMenu, setMemberMenu] = useState(null);
  const [actionBusy, setActionBusy] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(chat.jid)}/info`)
      .then((value) => { if (!cancelled) setInfo(value); })
      .catch((cause) => { if (!cancelled) setError(cause?.message || String(cause)); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [account.botId, chat.jid, reloadKey]);

  const messageMember = useCallback((participant) => {
    const jid = participant.phoneNumber || participant.jid;
    if (!jid) return;
    onClose();
    onOpenChat?.({
      jid,
      name: participant.name || participant.phoneNumber || shortJid(jid),
      kind: 'direct',
    });
  }, [onClose, onOpenChat]);

  const memberAction = useCallback(async (participant, action) => {
    if (!participant || actionBusy) return;
    setMemberMenu(null);
    const displayName = participant.name || participant.phoneNumber || shortJid(participant.jid);
    if (action === 'remove' && !window.confirm(t('info.kickConfirm', { name: displayName }))) return;
    setActionBusy(participant.jid);
    try {
      await api.request(`/accounts/${account.botId}/groups/${encodeURIComponent(chat.jid)}/participants`, {
        method: 'POST', body: { participant: participant.jid, action },
      });
      onToast(t(`info.member_${action}`));
      setReloadKey(value => value + 1);
    } catch (cause) {
      onToast(cause?.message || t('common.error'));
    } finally {
      setActionBusy(null);
    }
  }, [account.botId, chat.jid, actionBusy, onToast, t]);

  const name = info?.name || chat.name || shortJid(chat.jid);
  return h(React.Fragment, null,
    h('div', { className: 'dpwa-drawer-backdrop', onClick: onClose }),
    h('aside', { className: 'dpwa-info-drawer', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('info.title') },
      h('div', { className: 'dpwa-info-head' },
        h('strong', null, t('info.title')),
        h('button', { type: 'button', className: 'dpwa-icon-plain', 'aria-label': t('common.close'), onClick: onClose }, h(IconClose, { size: 16 }))),
      h('div', { className: 'dpwa-info-main' },
        h(Avatar, { name, jid: chat.jid, group: chat.kind === 'group', accountId: account.botId }),
        h('div', { className: 'dpwa-info-name' }, name),
        h('div', { className: 'dpwa-info-sub' },
          info?.kind === 'group' ? `${t('contacts.group')} · ${info?.size ?? 0} ${t('info.members')}` : (info?.number ? `+${info.number}` : shortJid(chat.jid))),
        info?.about ? h('div', { className: 'dpwa-info-about' }, info.about) : null),
      loading ? h('div', { className: 'dpwa-info-empty' }, t('common.loading')) : null,
      error ? h('div', { className: 'dpwa-info-empty' }, error) : null,
      info && !loading ? h(React.Fragment, null,
        h('dl', { className: 'dpwa-info-meta' },
          h('dt', null, 'JID'), h('dd', null, chat.jid),
          info.about ? h(React.Fragment, null, h('dt', null, t('info.about')), h('dd', null, info.about)) : null,
          info.description ? h(React.Fragment, null, h('dt', null, t('info.description')), h('dd', null, info.description)) : null),
        Array.isArray(info.participants) && info.participants.length > 0 ? h('div', { className: 'dpwa-info-members' },
          h('div', { className: 'dpwa-info-section-title' }, `${t('info.members')} (${info.size ?? info.participants.length})`),
          h('div', { className: 'dpwa-info-member-list' },
            info.participants.slice(0, 80).map((participant, index) => h('div', {
              key: `${participant.jid || index}-${index}`,
              className: cx('dpwa-info-member', actionBusy === participant.jid && 'is-busy'),
              onContextMenu: (event) => {
                event.preventDefault();
                setMemberMenu({ x: event.clientX, y: event.clientY, participant });
              },
            },
              h('span', { className: 'dpwa-info-member-avatar', 'aria-hidden': true }, initialOf(participant.name, participant.jid)),
              h('span', { className: 'dpwa-info-member-name' }, participant.name || participant.phoneNumber || shortJid(participant.jid)),
              participant.admin ? h('span', { className: 'dpwa-info-member-tag' }, participant.admin === 'superadmin' ? '👑' : '★') : null))),
          (info.participants.length > 80 || (info.size || 0) > 80)
            ? h('div', { className: 'dpwa-info-more' }, `+${Math.max(0, (info.size || info.participants.length) - 80)} ${t('info.moreMembers')}`) : null) : null) : null),
    memberMenu ? h(MemberContextMenu, {
      t, menu: memberMenu, info, busy: Boolean(actionBusy),
      onClose: () => setMemberMenu(null),
      onMessage: messageMember,
      onAction: memberAction,
    }) : null);
}

async function blobToPng(blob) {
  if (!blob || !String(blob.type || '').startsWith('image/')) throw new Error('not-image');
  if (blob.type === 'image/png') return blob;
  const bitmap = await createImageBitmap(blob);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    canvas.getContext('2d').drawImage(bitmap, 0, 0);
    return await new Promise((resolve, reject) => {
      canvas.toBlob(result => (result ? resolve(result) : reject(new Error('convert-failed'))), 'image/png');
    });
  } finally {
    bitmap.close?.();
  }
}

async function copyImageToClipboard(blob) {
  if (!navigator.clipboard?.write || typeof ClipboardItem === 'undefined') throw new Error('clipboard-unsupported');
  const png = await blobToPng(blob);
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]);
}

function MessageContextMenu({
  t, menu, canDeleteEveryone, onClose, onCopyMedia, onCopyCaption, onCopyFileName,
  onSelect, onEdit, onForward, onDeleteForMe, onDeleteForEveryone,
}) {
  const ref = useRef(null);
  const [submenu, setSubmenu] = useState(null);
  const [subSide, setSubSide] = useState('right');
  const message = menu.message;

  useEffect(() => {
    const onDown = (event) => { if (ref.current && !ref.current.contains(event.target)) onClose(); };
    const onKey = (event) => { if (event.key === 'Escape') onClose(); };
    document.addEventListener('pointerdown', onDown, true);
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onClose);
    return () => {
      document.removeEventListener('pointerdown', onDown, true);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onClose);
    };
  }, [onClose]);

  const openSubmenu = (name) => {
    const rect = ref.current?.getBoundingClientRect();
    setSubSide(rect && rect.right + 210 > window.innerWidth ? 'left' : 'right');
    setSubmenu(previous => (previous === name ? previous : name));
  };
  const toggleSubmenu = (name) => {
    if (submenu === name) { setSubmenu(null); return; }
    openSubmenu(name);
  };

  const run = (handler) => (event) => {
    event.preventDefault();
    event.stopPropagation();
    onClose();
    handler?.();
  };

  const isImage = message.type === 'image' || message.type === 'sticker';
  const mediaSize = Number(message.media?.size) || 0;
  const canCopyMedia = isImage
    && message.media?.error !== 'media-unavailable'
    && (!mediaSize || mediaSize <= 10 * 1024 * 1024);
  const captionText = String(message.text || '');
  const fileName = message.media?.name || '';
  const editable = message.fromMe === true && message.type === 'text' && !message.deleted;

  const left = Math.max(8, Math.min(menu.x, window.innerWidth - 220));
  const top = Math.max(8, Math.min(menu.y, window.innerHeight - 280));

  const renderSubmenu = (name, children, keyPrefix) => (submenu === name ? h('div', {
    key: keyPrefix, className: cx('dpwa-ctx-submenu', `is-${subSide}`), role: 'menu',
  }, children) : null);

  return h('div', {
    ref, className: 'dpwa-context-menu', role: 'menu', style: { left, top },
    onContextMenu: event => event.preventDefault(),
  },
  h('div', { className: 'dpwa-ctx-group' },
    h('button', {
      type: 'button', role: 'menuitem', className: 'dpwa-ctx-item', 'aria-haspopup': 'menu',
      'aria-expanded': submenu === 'copy', onMouseEnter: () => openSubmenu('copy'), onClick: () => toggleSubmenu('copy'),
    }, h('span', null, t('chat.copy')), h('span', { className: 'dpwa-ctx-arrow' }, subSide === 'left' && submenu === 'copy' ? '◂' : '▸')),
    renderSubmenu('copy', [
      h('button', {
        key: 'media', type: 'button', role: 'menuitem', className: 'dpwa-ctx-item',
        disabled: !canCopyMedia, title: canCopyMedia ? '' : t('chat.copyMediaDisabled'),
        onClick: run(() => onCopyMedia?.(message)),
      }, h('span', null, t('chat.copyMedia'))),
      h('button', {
        key: 'caption', type: 'button', role: 'menuitem', className: 'dpwa-ctx-item',
        disabled: !captionText, onClick: run(() => onCopyCaption?.(message)),
      }, h('span', null, message.type === 'text' ? t('chat.copyText') : t('chat.copyCaption'))),
      h('button', {
        key: 'name', type: 'button', role: 'menuitem', className: 'dpwa-ctx-item',
        disabled: !fileName, onClick: run(() => onCopyFileName?.(message)),
      }, h('span', null, t('chat.copyFileName'))),
    ], 'copy-sub')),
  h('button', {
    type: 'button', role: 'menuitem', className: 'dpwa-ctx-item',
    onClick: run(() => onSelect?.(message)),
  }, h('span', null, t('chat.selectMessage')), h('span', { className: 'dpwa-ctx-arrow' }, '☑')),
  h('button', {
    type: 'button', role: 'menuitem', className: 'dpwa-ctx-item',
    disabled: !editable, onClick: run(() => onEdit?.(message)),
  }, h('span', null, t('chat.edit'))),
  h('button', {
    type: 'button', role: 'menuitem', className: 'dpwa-ctx-item',
    onClick: run(() => onForward?.(message)),
  }, h('span', null, t('chat.forward'))),
  h('div', { className: 'dpwa-ctx-group' },
    h('button', {
      type: 'button', role: 'menuitem', className: 'dpwa-ctx-item is-danger', 'aria-haspopup': 'menu',
      'aria-expanded': submenu === 'delete', onMouseEnter: () => openSubmenu('delete'), onClick: () => toggleSubmenu('delete'),
    }, h('span', null, t('common.delete')), h('span', { className: 'dpwa-ctx-arrow' }, subSide === 'left' && submenu === 'delete' ? '◂' : '▸')),
    renderSubmenu('delete', [
      h('button', {
        key: 'me', type: 'button', role: 'menuitem', className: 'dpwa-ctx-item',
        onClick: run(() => onDeleteForMe?.(message)),
      }, h('span', null, t('chat.delete'))),
      canDeleteEveryone ? h('button', {
        key: 'everyone', type: 'button', role: 'menuitem', className: 'dpwa-ctx-item is-danger',
        onClick: run(() => onDeleteForEveryone?.(message)),
      }, h('span', null, t('chat.deleteEveryone'))) : null,
    ], 'delete-sub')));
}

const MessageItem = memo(function MessageItem({
  t, accountId, message, isGroup, onReply, onDelete, onForward, onToast, onOpenMedia, onReact, onReactMore,
  editing, editDraft, onEditDraftChange, onSaveEdit, onCancelEdit, savingEdit,
  onStartEdit, onToggleHistory, historyOpen, history, historyLoading, onJump,
  selecting, selected, onToggleSelect, onMenu,
}) {
  const hasMedia = Boolean(message.media);
  const editable = message.fromMe && message.type === 'text' && !message.deleted;
  const edited = Boolean(message.editedAt) || (message.editCount || 0) > 0;
  const mentionsMe = message.mentionsMe === true && message.fromMe !== true;
  const reactHideTimerRef = useRef(null);
  const [reactPinned, setReactPinned] = useState(false);
  const pinReact = () => {
    if (reactHideTimerRef.current) {
      clearTimeout(reactHideTimerRef.current);
      reactHideTimerRef.current = null;
    }
    setReactPinned(true);
  };
  const unpinReact = () => {
    if (reactHideTimerRef.current) clearTimeout(reactHideTimerRef.current);
    reactHideTimerRef.current = setTimeout(() => { reactHideTimerRef.current = null; setReactPinned(false); }, 450);
  };
  const reactRowHandlers = {
    onMouseOver: pinReact, onMouseOut: unpinReact, onFocus: pinReact, onBlur: unpinReact,
  };
  useEffect(() => () => {
    if (reactHideTimerRef.current) clearTimeout(reactHideTimerRef.current);
  }, []);
  const reactions = Array.isArray(message.reactions) ? message.reactions : [];
  const reactionGroups = useMemo(() => {
    const map = new Map();
    for (const reaction of reactions) {
      if (!reaction?.emoji) continue;
      let entry = map.get(reaction.emoji);
      if (!entry) { entry = { emoji: reaction.emoji, count: 0, names: [], mine: false }; map.set(reaction.emoji, entry); }
      entry.count += 1;
      entry.mine = entry.mine || reaction.fromMe === true;
      if (reaction.name) entry.names.push(reaction.name);
    }
    return [...map.values()];
  }, [reactions]);
  return h('div', {
    className: cx(
      'dpwa-msg-row',
      message.fromMe && 'is-me',
      reactPinned && 'is-react-hover',
      selecting && 'is-selecting',
      selected && 'is-selected',
      mentionsMe && 'is-mentioned-me',
    ),
    'data-message-id': message.id,
    ...reactRowHandlers,
    onClick: (event) => {
      if (!selecting) return;
      event.preventDefault();
      onToggleSelect?.(message);
    },
    onContextMenu: (event) => {
      if (selecting || event.target.closest('input, textarea')) return;
      event.preventDefault();
      event.stopPropagation();
      onMenu?.(message, event);
    },
    onDoubleClick: (event) => {
      if (editing || selecting) return;
      if (event.target.closest('button, a, input, textarea, select, .dpwa-bubble-quote, .dpwa-media-box, .dpwa-reactions')) return;
      event.preventDefault();
      onReply(message);
    },
  },
  (!message.fromMe && isGroup) ? h('div', { className: 'dpwa-msg-sender' },
    message.senderName || (message.senderId && message.senderId !== message.chatJid ? shortJid(message.senderId) : t('chat.unknownSender'))) : null,
  h('div', { className: 'dpwa-bubble-wrap' },
    !editing ? h('div', {
      className: 'dpwa-react-bar', role: 'toolbar', 'aria-label': t('chat.react'),
      onMouseOver: pinReact, onMouseOut: unpinReact,
    },
      QUICK_REACTIONS.map(emoji => h('button', {
        key: emoji, type: 'button', className: 'dpwa-react-quick', title: emoji, 'aria-label': emoji,
        onClick: (event) => { event.stopPropagation(); onReact?.(message, emoji); },
      }, emoji)),
      onReactMore ? h('button', {
        type: 'button', className: 'dpwa-react-quick dpwa-react-more', title: t('chat.moreReactions'), 'aria-label': t('chat.moreReactions'),
        onClick: (event) => { event.stopPropagation(); onReactMore(message); },
      }, h(IconEmoji, { size: 15 })) : null) : null,
    h('div', { className: 'dpwa-bubble' },
      message.forwarded ? h('div', { className: 'dpwa-forwarded', title: t('chat.forwardedTitle') },
        h(IconForward, { size: 11 }), h('span', null, t('chat.forwarded'))) : null,
      mentionsMe ? h('div', { className: 'dpwa-mentioned-badge', title: t('chat.mentionedTitle') },
        h('span', { className: 'dpwa-mentioned-mark', 'aria-hidden': true }, '@'),
        h('span', null, message.mentionsAll ? t('chat.mentionedAll') : t('chat.mentionedYou'))) : null,
      message.replyTo ? h('div', {
        className: cx('dpwa-bubble-quote', message.replyTo.id && !message.replyTo.isStatus && 'is-clickable'),
        onClick: () => message.replyTo.id && !message.replyTo.isStatus && onJump?.(message.replyTo.id),
      },
      h('strong', null, message.replyTo.isStatus ? t('status.title') : t('chat.replyingTo')),
      h('span', null, renderWhatsappInline(message.replyTo.text || message.replyTo.id || '', message.mentions))) : null,
      hasMedia ? h(MessageMedia, { t, accountId, message, onToast, onOpenMedia }) : null,
      editing ? h('div', { className: 'dpwa-edit-box' },
        h('textarea', {
          className: 'dpwa-edit-textarea',
          value: editDraft,
          autoFocus: true,
          rows: 2,
          'aria-label': t('chat.edit'),
          onChange: event => onEditDraftChange(event.target.value),
          onKeyDown: (event) => {
            if (event.key === 'Escape') { event.preventDefault(); onCancelEdit(); }
            if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); onSaveEdit(); }
          },
        }),
        h('div', { className: 'dpwa-edit-actions' },
          h('button', { type: 'button', className: 'dpwa-btn is-small is-primary', disabled: savingEdit, onClick: onSaveEdit },
            savingEdit ? t('common.loading') : t('chat.save')),
          h('button', { type: 'button', className: 'dpwa-btn is-small', disabled: savingEdit, onClick: onCancelEdit }, t('common.cancel'))))
        : (message.text ? h('div', { className: 'dpwa-bubble-text' }, renderWhatsappBlocks(message.text, message.mentions)) : null),
      (!editing && !hasMedia && !message.text) ? h('div', { className: 'dpwa-bubble-text dpwa-muted' }, `[${message.type}]`) : null,
      h('div', { className: 'dpwa-bubble-meta' },
        edited ? h('span', { className: 'dpwa-edited-mark', title: message.editedAt ? fmtListTime(message.editedAt, t) : '' },
          `${t('chat.edited')}${message.editedAt ? ` ${fmtListTime(message.editedAt, t)}` : ''}`) : null,
        h('span', null, fmtTime(message.timestamp)),
        message.fromMe ? h('span', { className: 'dpwa-tick' + (message.isRead ? ' is-read' : '') }, message.isRead ? '✓✓' : '✓') : null)),
    selecting ? h('button', {
      type: 'button', className: cx('dpwa-select-check', selected && 'is-checked'),
      title: t('chat.selectMessage'), 'aria-label': t('chat.selectMessage'), 'aria-pressed': selected === true,
      onClick: (event) => { event.stopPropagation(); onToggleSelect?.(message); },
    }, selected ? '✓' : '') : (!editing ? h('button', {
      type: 'button', className: 'dpwa-forward-btn', title: t('chat.forward'), 'aria-label': t('chat.forward'),
      onClick: (event) => { event.stopPropagation(); onForward?.(message); },
    }, h(IconForward, { size: 16 })) : null),
    reactionGroups.length > 0 ? h('div', { className: 'dpwa-reactions' },
      reactionGroups.map((entry) => h('button', {
        key: entry.emoji, type: 'button',
        className: cx('dpwa-reaction-chip', entry.mine && 'is-mine'),
        title: entry.names.join(', '),
        onClick: (event) => { event.stopPropagation(); onReact?.(message, entry.emoji); },
      }, h('span', { className: 'dpwa-reaction-emoji' }, entry.emoji), entry.count > 1 ? h('span', { className: 'dpwa-reaction-count' }, String(entry.count)) : null))) : null),
  !editing ? h('div', { className: 'dpwa-bubble-actions' },
    h('button', { type: 'button', className: 'dpwa-act', onClick: () => onReply(message) }, t('chat.reply')),
    h('button', { type: 'button', className: 'dpwa-act is-danger', onClick: () => onDelete(message) }, t('chat.delete')),
    editable ? h('button', { type: 'button', className: 'dpwa-act', onClick: () => onStartEdit(message) }, t('chat.edit')) : null,
    edited ? h('button', { type: 'button', className: 'dpwa-act', onClick: () => onToggleHistory(message) }, t('chat.editHistory')) : null) : null,
  historyOpen ? h('div', { className: 'dpwa-edit-history' },
    h('div', { className: 'dpwa-edit-history-title' }, t('chat.editHistory')),
    historyLoading ? h('div', { className: 'dpwa-small dpwa-muted' }, t('common.loading')) : null,
    !historyLoading && (!history || history.length === 0)
      ? h('div', { className: 'dpwa-small dpwa-muted' }, t('chat.noEditHistory')) : null,
    (history || []).map(entry => h('div', { key: entry.version, className: 'dpwa-edit-version' },
      h('div', { className: 'dpwa-edit-version-meta' }, `${t('chat.beforeEdit')} #${entry.version} · ${fmtListTime(entry.editedAt, t)}`),
      h('div', { className: 'dpwa-edit-version-text' }, entry.text || `[${entry.type}]`))),
    message.editedAt ? h('div', { className: 'dpwa-edit-version-meta dpwa-edit-current' },
      `${t('chat.currentVersion')} · ${fmtListTime(message.editedAt, t)}`) : null) : null);
}, (prev, next) => (
  prev.t === next.t
  && prev.accountId === next.accountId
  && prev.message === next.message
  && prev.isGroup === next.isGroup
  && prev.selecting === next.selecting
  && prev.selected === next.selected
  && prev.editing === next.editing
  && ((!prev.editing && !next.editing) || (
    prev.editDraft === next.editDraft
    && prev.savingEdit === next.savingEdit
  ))
  && prev.historyOpen === next.historyOpen
  && prev.history === next.history
  && prev.historyLoading === next.historyLoading
));

const ChatItem = memo(function ChatItem({
  t, accountId, chat, active, menuOpen, onOpen, onMenuToggle, onTogglePin, onToggleArchive,
}) {
  return h('div', {
    role: 'button',
    tabIndex: 0,
    className: cx(
      'dpwa-chatitem',
      active && 'is-active',
      chat.unreadCount > 0 && 'has-unread',
      (chat.unreadMentionCount || 0) > 0 && 'has-mention',
    ),
    onClick: () => onOpen(chat),
    onKeyDown: (event) => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onOpen(chat); }
    },
  },
  h('span', { className: 'dpwa-avatar-ring' },
    h(Avatar, { name: chat.name, jid: chat.jid, group: chat.kind === 'group', accountId })),
  h('span', { className: 'dpwa-chatitem-main' },
    h('span', { className: 'dpwa-chatitem-top' },
      h('span', { className: 'dpwa-chatitem-name' }, chat.name || chat.jid),
      h('span', { className: 'dpwa-chatitem-top-right' },
        chat.pinned ? h(IconPin, { size: 12, className: 'dpwa-chat-pinmark' }) : null,
        h('span', { className: 'dpwa-chatitem-time' }, fmtListTime(chat.lastMessageAt)))),
    h('span', { className: 'dpwa-chatitem-bottom' },
      h('span', { className: 'dpwa-chatitem-preview' }, chat.lastMessagePreview || (chat.kind === 'group' ? t('contacts.group') : shortJid(chat.jid))),
      (chat.unreadMentionCount || 0) > 0 ? h('span', {
        className: 'dpwa-mention-badge',
        title: t('chat.mentionedCount', { count: String(chat.unreadMentionCount) }),
        'aria-label': t('chat.mentionedCount', { count: String(chat.unreadMentionCount) }),
      }, '@') : null,
      chat.unreadCount > 0 ? h('span', { className: 'dpwa-unread' }, chat.unreadCount > 99 ? '99+' : String(chat.unreadCount)) : null)),
  h('button', {
    type: 'button',
    className: 'dpwa-chat-more',
    title: t('chat.moreActions'),
    'aria-label': t('chat.moreActions'),
    onClick: (event) => { event.stopPropagation(); onMenuToggle(chat.jid); },
    onKeyDown: (event) => event.stopPropagation(),
  }, h(IconMore, { size: 16 })),
  menuOpen ? h('div', { className: 'dpwa-chat-menu', role: 'menu', onClick: event => event.stopPropagation() },
    h('button', {
      type: 'button', role: 'menuitem', className: 'dpwa-chat-menu-item',
      onClick: () => void onTogglePin(chat),
    }, h(IconPin, { size: 14 }), chat.pinned ? t('chat.unpin') : t('chat.pin')),
    h('button', {
      type: 'button', role: 'menuitem', className: 'dpwa-chat-menu-item',
      onClick: () => void onToggleArchive(chat),
    }, h(IconArchive, { size: 14 }), chat.archived ? t('chat.unarchive') : t('chat.archive'))) : null);
}, (prev, next) => (
  prev.t === next.t
  && prev.accountId === next.accountId
  && prev.chat === next.chat
  && prev.active === next.active
  && prev.menuOpen === next.menuOpen
  && prev.onOpen === next.onOpen
  && prev.onMenuToggle === next.onMenuToggle
  && prev.onTogglePin === next.onTogglePin
  && prev.onToggleArchive === next.onToggleArchive
));

function ChatsTab({ t, account, openRequest, onOpenRequestHandled, onToast, onOpenMedia }) {
  const [chats, setChats] = useState([]);
  const [chatsLoading, setChatsLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [newChatValue, setNewChatValue] = useState('');
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [draft, setDraft] = useState('');
  const [replyTo, setReplyTo] = useState(null);
  const [statusReply, setStatusReply] = useState(null);
  const [pendingFiles, setPendingFiles] = useState([]);
  const [sending, setSending] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [historyOpenId, setHistoryOpenId] = useState(null);
  const [historyMap, setHistoryMap] = useState({});
  const [historyLoadingId, setHistoryLoadingId] = useState(null);
  const [unreadDividerId, setUnreadDividerId] = useState(null);
  const [unreadCountAtOpen, setUnreadCountAtOpen] = useState(0);
  const [showScrollDown, setShowScrollDown] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');
  const [quickChats, setQuickChats] = useState([]);
  const [quickIndex, setQuickIndex] = useState(0);
  const [forwardSource, setForwardSource] = useState(null);
  const [forwardQuery, setForwardQuery] = useState('');
  const [forwardChats, setForwardChats] = useState([]);
  const [forwardSending, setForwardSending] = useState(false);
  const [mentionCandidates, setMentionCandidates] = useState([]);
  const [mentionState, setMentionState] = useState(null);
  const [pendingMentions, setPendingMentions] = useState([]);
  const [emojiMode, setEmojiMode] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [menuJid, setMenuJid] = useState(null);
  const [archivedOpen, setArchivedOpen] = useState(false);
  const [reactionBusy, setReactionBusy] = useState(null);
  const [selecting, setSelecting] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [msgMenu, setMsgMenu] = useState(null);
  const [groupInfo, setGroupInfo] = useState(null);
  const listRef = useRef(null);
  const chatlistRef = useRef(null);
  const chatlistPrefetchRef = useRef(new Set());
  const [chatlistView, setChatlistView] = useState({ top: 0, height: 720 });
  const fileInputRef = useRef(null);
  const pendingSeqRef = useRef(0);
  const composerRef = useRef(null);
  const nearBottomRef = useRef(true);
  const lastScrollTopRef = useRef(0);
  const initialScrollRef = useRef(false);
  const scrollTargetRef = useRef(null);
  const typingTimerRef = useRef(null);
  const lastTypingRef = useRef(0);
  const rightCtrlRef = useRef(false);
  const rightShiftRef = useRef(false);
  const messagesRef = useRef([]);
  const readInFlightRef = useRef(false);
  const selectedJidRef = useRef(null);
  const loadChatsRef = useRef(null);
  const loadLatestRef = useRef(null);
  messagesRef.current = messages;

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query.trim()), 250);
    return () => clearTimeout(timer);
  }, [query]);

  const loadChats = useCallback(async (silent = false) => {
    if (!account) { setChats([]); return; }
    const cacheKey = `${account.botId}:${debounced}`;
    if (!silent) {
      const cached = chatListCache.get(cacheKey);
      if (cached) {
        setChats(previous => reconcileChatList(previous, cached));
        setChatsLoading(false);
      } else {
        setChatsLoading(true);
      }
    }
    try {
      const result = await api.request(`/accounts/${account.botId}/chats?q=${encodeURIComponent(debounced)}&limit=200`);
      const next = result.chats || [];
      chatListCache.delete(cacheKey);
      chatListCache.set(cacheKey, next);
      while (chatListCache.size > 12) {
        const oldest = chatListCache.keys().next().value;
        chatListCache.delete(oldest);
      }
      setChats(previous => reconcileChatList(previous, next));
    } catch (cause) {
      if (!silent) onToast(cause?.message || t('common.error'));
    } finally {
      if (!silent) setChatsLoading(false);
    }
  }, [account?.botId, debounced, onToast, t]);
  loadChatsRef.current = loadChats;

  useEffect(() => { void loadChats(false); }, [loadChats]);

  useEffect(() => {
    const el = chatlistRef.current;
    if (!el) return undefined;
    let frame = 0;
    const sync = () => {
      frame = 0;
      const height = el.clientHeight || 720;
      const top = el.scrollTop;
      setChatlistView((previous) => (previous.top === top && previous.height === height ? previous : { top, height }));
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(sync); };
    el.addEventListener('scroll', schedule, { passive: true });
    schedule();
    let observer = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(schedule);
      observer.observe(el);
    }
    return () => {
      el.removeEventListener('scroll', schedule);
      observer?.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [account?.botId]);

  useEffect(() => {
    if (!account?.botId || chats.length === 0) return undefined;
    let cancelled = false;
    const targets = chats
      .filter(chat => chat?.jid && !chat.archived)
      .slice(0, CHAT_PREFETCH_COUNT);
    const queue = targets.filter(chat => {
      const key = `${account.botId}:${chat.jid}`;
      if (chatlistPrefetchRef.current.has(key)) return false;
      chatlistPrefetchRef.current.add(key);
      return !getCachedChatMessages(account.botId, chat.jid);
    });
    if (queue.length === 0) return undefined;
    let index = 0;
    const worker = async () => {
      while (!cancelled && index < queue.length) {
        const chat = queue[index++];
        try {
          const result = await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(chat.jid)}/messages?limit=50`);
          if (cancelled) return;
          if (!getCachedChatMessages(account.botId, chat.jid)) {
            setCachedChatMessages(account.botId, chat.jid, result.messages || [], result.hasMore === true);
          }
        } catch { /* ignore prefetch errors */ }
      }
    };
    void worker();
    void worker();
    return () => { cancelled = true; };
  }, [account?.botId, chats]);

  useEffect(() => {
    if (!account) return undefined;
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') void loadChats(true);
    }, 15000);
    return () => clearInterval(timer);
  }, [loadChats, account?.botId]);

  useEffect(() => {
    setSelected(null);
    setMessages([]);
    setHasMore(false);
    setDraft('');
    setReplyTo(null);
    setStatusReply(null);
    setPendingFiles([]);
    setEditingId(null);
    setEditDraft('');
    setHistoryOpenId(null);
    setHistoryMap({});
    setChats([]);
    setMentionState(null);
    setMentionCandidates([]);
    setPendingMentions([]);
    setEmojiMode(null);
    setSearchOpen(false);
    setSearchQuery('');
    setSearchResults([]);
    setInfoOpen(false);
    setMenuJid(null);
    setSelecting(false);
    setSelectedIds([]);
    setMsgMenu(null);
    setGroupInfo(null);
  }, [account?.botId]);

  const openChat = useCallback(async (chat, { statusReply: initialStatusReply = null } = {}) => {
    if (!account || !chat?.jid) return;
    const unread = Number(chat.unreadCount) || 0;
    nearBottomRef.current = unread === 0;
    initialScrollRef.current = true;
    const cached = getCachedChatMessages(account.botId, chat.jid);
    const cachedFirstUnread = cached
      ? cached.messages.find(item => !item.fromMe && !item.isRead && !item.albumParent)
      : null;
    scrollTargetRef.current = cachedFirstUnread?.id || null;
    setUnreadDividerId(cachedFirstUnread?.id || null);
    if (cached) {
      setMessages(cached.messages);
      setHasMore(cached.hasMore === true);
      setMessagesLoading(false);
    } else {
      setMessages([]);
      setHasMore(false);
      setMessagesLoading(true);
    }
    setShowScrollDown(false);
    setUnreadCountAtOpen(unread);
    setSelected({
      jid: chat.jid,
      name: chat.name || chat.jid,
      kind: chat.kind || (chat.jid.endsWith('@g.us') ? 'group' : 'direct'),
      unreadCount: unread,
      nonce: Date.now(),
    });
    setDraft('');
    setReplyTo(null);
    setStatusReply(initialStatusReply || null);
    setPendingFiles([]);
    setEditingId(null);
    setEditDraft('');
    setHistoryOpenId(null);
    setMentionState(null);
    setPendingMentions([]);
    setEmojiMode(null);
    setSearchOpen(false);
    setSearchQuery('');
    setSearchResults([]);
    setInfoOpen(false);
    setMenuJid(null);
    setSelecting(false);
    setSelectedIds([]);
    setMsgMenu(null);
    setGroupInfo(null);
  }, [account?.botId]);

  const openQuickSwitch = useCallback(async () => {
    if (!account) return;
    setQuickOpen(true);
    setQuickQuery('');
    setQuickIndex(0);
    try {
      const result = await api.request(`/accounts/${account.botId}/chats?q=&limit=200`);
      setQuickChats(result.chats || []);
    } catch (cause) {
      onToast(cause?.message || t('common.error'));
    }
  }, [account?.botId, onToast, t]);

  const quickFiltered = useMemo(() => {
    const q = quickQuery.trim().toLowerCase();
    if (!q) return quickChats;
    return quickChats.filter(chat => [chat.name, chat.jid]
      .some(value => String(value ?? '').toLowerCase().includes(q)));
  }, [quickChats, quickQuery]);

  const chooseQuick = useCallback((chat) => {
    setQuickOpen(false);
    void openChat(chat);
  }, [openChat]);

  useEffect(() => {
    const onKey = (event) => {
      if (!event.altKey) return;
      if (event.code !== 'KeyK' && String(event.key).toLowerCase() !== 'k') return;
      event.preventDefault();
      event.stopPropagation();
      void openQuickSwitch();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [openQuickSwitch]);

  useEffect(() => {
    if (!quickOpen) return;
    setQuickIndex(index => Math.min(index, Math.max(0, quickFiltered.length - 1)));
  }, [quickOpen, quickFiltered.length]);

  useEffect(() => {
    if (!quickOpen) return;
    document.querySelector(`.dpwa-quick-item[data-index="${quickIndex}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [quickOpen, quickIndex]);

  useEffect(() => {
    const onDown = (event) => {
      if (event.code === 'ControlRight') rightCtrlRef.current = true;
      if (event.code === 'ShiftRight') rightShiftRef.current = true;
      if (event.code === 'KeyE' && rightCtrlRef.current && rightShiftRef.current) {
        event.preventDefault();
        event.stopPropagation();
        setEmojiMode({ mode: 'insert', nonce: Date.now() });
      }
    };
    const onUp = (event) => {
      if (event.code === 'ControlRight') rightCtrlRef.current = false;
      if (event.code === 'ShiftRight') rightShiftRef.current = false;
    };
    const onBlur = () => { rightCtrlRef.current = false; rightShiftRef.current = false; };
    window.addEventListener('keydown', onDown, true);
    window.addEventListener('keyup', onUp, true);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onDown, true);
      window.removeEventListener('keyup', onUp, true);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  useEffect(() => {
    if (!emojiMode) return undefined;
    const onDown = (event) => {
      if (event.target?.closest?.('.dpwa-emoji-panel, .dpwa-emoji-trigger, .dpwa-react-more')) return;
      setEmojiMode(null);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [emojiMode]);

  useEffect(() => {
    if (!menuJid) return undefined;
    const onDown = (event) => { if (!event.target?.closest?.('.dpwa-chat-menu, .dpwa-chat-more')) setMenuJid(null); };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [menuJid]);

  const submitNewChat = useCallback(async () => {
    const jid = normalizeChatTarget(newChatValue);
    if (!jid) {
      onToast(t('chat.invalidNumber'));
      return;
    }
    const name = jid.endsWith('@s.whatsapp.net') ? `+${jid.split('@')[0]}` : jid;
    setNewChatOpen(false);
    setNewChatValue('');
    await openChat({ jid, name, kind: jid.endsWith('@g.us') ? 'group' : 'direct' });
  }, [newChatValue, openChat, onToast, t]);

  useEffect(() => {
    if (!openRequest || !account) return;
    if (openRequest.botId && openRequest.botId !== account.botId) return;
    void openChat(openRequest.chat, { statusReply: openRequest.statusReply || null });
    onOpenRequestHandled?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openRequest?.nonce, account?.botId]);

  const selectedJid = selected?.jid ?? null;
  const selectedKind = selected?.kind ?? (selectedJid?.endsWith('@g.us') ? 'group' : 'direct');
  selectedJidRef.current = selectedJid;

  const autoMarkRead = useCallback(async (fresh = null) => {
    if (!account || !selectedJid || readInFlightRef.current) return;
    if (!isTabActive() || !nearBottomRef.current) return;
    const source = Array.isArray(fresh) ? fresh : messagesRef.current;
    if (!source.some(item => !item.fromMe && !item.isRead)) return;
    readInFlightRef.current = true;
    try {
      await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/read`, {
        method: 'POST', body: {},
      });
      const markLocally = list => list.map(item => (!item.fromMe && !item.isRead ? { ...item, isRead: true } : item));
      setMessages(markLocally);
      setSearchResults(markLocally);
      void loadChats(true);
    } catch {
      // Retry on the next poll/scroll/focus.
    } finally {
      readInFlightRef.current = false;
    }
  }, [account?.botId, selectedJid, loadChats]);

  useEffect(() => {
    if (!account || !selectedJid) { setMentionCandidates([]); return undefined; }
    let cancelled = false;
    (async () => {
      try {
        if (selectedKind === 'group') {
          const info = await api.request(`/accounts/${account.botId}/groups/${encodeURIComponent(selectedJid)}`);
          if (cancelled) return;
          const list = (info.participants || []).map((participant) => {
            const jid = participant.jid;
            const digits = String(jid || '').split('@')[0];
            return {
              jid,
              name: participant.name || participant.phoneNumber || digits,
              digits,
            };
          }).filter(item => item.jid);
          setMentionCandidates(list);
          setGroupInfo(info);
        } else {
          setGroupInfo(null);
          const result = await api.request(`/accounts/${account.botId}/contacts?limit=500`);
          if (cancelled) return;
          const list = (result.contacts || [])
            .filter(entry => entry.kind !== 'group')
            .map(entry => ({
              jid: entry.jid,
              name: entry.name || entry.jid,
              digits: String(entry.jid || '').split('@')[0],
            }));
          setMentionCandidates(list);
        }
      } catch {
        if (!cancelled) setMentionCandidates([]);
      }
    })();
    return () => { cancelled = true; };
  }, [account?.botId, selectedJid, selectedKind, selected?.nonce]);

  const loadLatest = useCallback(async (silent = true) => {
    if (!account || !selectedJid) return;
    try {
      const result = await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/messages?limit=50`);
      const latest = result.messages || [];
      setMessages((previous) => {
        const merged = mergeLatest(previous, latest);
        if (merged !== previous) updateCachedChatMessages(account.botId, selectedJid, merged);
        return merged;
      });
      void autoMarkRead(latest);
    } catch (cause) {
      if (!silent) onToast(cause?.message || t('common.error'));
    }
  }, [account?.botId, selectedJid, autoMarkRead, onToast, t]);
  loadLatestRef.current = loadLatest;

  const openForward = useCallback(async (target) => {
    if (!account) return;
    const items = (Array.isArray(target) ? target : [target]).filter(item => item?.id);
    if (items.length === 0) return;
    setMsgMenu(null);
    setForwardSource(items);
    setForwardQuery('');
    setForwardChats([]);
    setForwardSending(false);
    try {
      const result = await api.request(`/accounts/${account.botId}/chats?q=&limit=200`);
      setForwardChats(result.chats || []);
    } catch (cause) {
      onToast(cause?.message || t('common.error'));
    }
  }, [account?.botId, onToast, t]);

  const forwardFiltered = useMemo(() => {
    const q = forwardQuery.trim().toLowerCase();
    if (!q) return forwardChats;
    return forwardChats.filter(chat => [chat.name, chat.jid]
      .some(value => String(value ?? '').toLowerCase().includes(q)));
  }, [forwardChats, forwardQuery]);

  const submitForward = useCallback(async (chat) => {
    const sources = Array.isArray(forwardSource) ? forwardSource : (forwardSource ? [forwardSource] : []);
    if (!account || sources.length === 0 || forwardSending || !chat?.jid) return;
    setForwardSending(true);
    try {
      for (const source of sources) {
        const sourceChatJid = source.chatJid || selectedJid;
        if (!sourceChatJid) throw new Error('missing-source-chat');
        await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(sourceChatJid)}/messages/${encodeURIComponent(source.id)}/forward`, {
          method: 'POST', body: { target: chat.jid },
        });
      }
      setForwardSource(null);
      setSelecting(false);
      setSelectedIds([]);
      onToast(t('chat.forwardSent'));
      void loadChats(true);
      if (chat.jid === selectedJid) void loadLatest(false);
    } catch (cause) {
      onToast(cause?.message || t('chat.forwardFailed'));
    } finally {
      setForwardSending(false);
    }
  }, [account?.botId, forwardSource, forwardSending, selectedJid, loadChats, loadLatest, onToast, t]);

  useEffect(() => {
    if (!forwardSource) return undefined;
    const onKey = (event) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      if (!forwardSending) setForwardSource(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [forwardSource, forwardSending]);

  useEffect(() => {
    if (!account || !selected) return undefined;
    let cancelled = false;
    const cached = getCachedChatMessages(account.botId, selected.jid);
    if (cached) {
      const firstUnread = cached.messages.find(item => !item.fromMe && !item.isRead && !item.albumParent);
      scrollTargetRef.current = firstUnread?.id || null;
      setUnreadDividerId(firstUnread?.id || null);
      setMessages(cached.messages);
      setHasMore(cached.hasMore === true);
      setMessagesLoading(false);
    } else {
      setMessagesLoading(true);
      setMessages([]);
      setHasMore(false);
    }
    (async () => {
      try {
        const result = await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selected.jid)}/messages?limit=50`);
        if (cancelled) return;
        const list = result.messages || [];
        const nextHasMore = result.hasMore === true;
        setCachedChatMessages(account.botId, selected.jid, list, nextHasMore);
        const firstUnread = list.find(item => !item.fromMe && !item.isRead && !item.albumParent);
        if (!cached) {
          scrollTargetRef.current = firstUnread?.id || null;
          setUnreadDividerId(firstUnread?.id || null);
        }
        setMessages(previous => mergeLatest(previous, list));
        setHasMore(nextHasMore);
        if ((selected.unreadCount || 0) > 0 || firstUnread) {
          void api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selected.jid)}/read`, {
            method: 'POST', body: {},
          }).then(() => loadChats(true)).catch(() => undefined);
        }
      } catch (cause) {
        if (!cancelled) onToast(cause?.message || t('common.error'));
      } finally {
        if (!cancelled) setMessagesLoading(false);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [account?.botId, selected?.nonce]);

  useEffect(() => {
    if (!account || !selectedJid) return undefined;
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') void loadLatest(true);
    }, 15000);
    return () => clearInterval(timer);
  }, [loadLatest, account?.botId, selectedJid]);

  useEffect(() => {
    if (!account?.botId) return undefined;
    let cancelled = false;
    let controller = null;
    let cursor = null;
    let failures = 0;
    const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
    const loop = async () => {
      while (!cancelled) {
        controller = new AbortController();
        try {
          const result = await api.waitChanges(account.botId, cursor, {
            timeoutMs: 20000,
            signal: controller.signal,
          });
          if (cancelled) return;
          failures = 0;
          const nextCursor = result?.cursor ?? result?.seq;
          if (nextCursor !== undefined && nextCursor !== null) cursor = nextCursor;
          const changes = Array.isArray(result?.changes) ? result.changes : [];
          if (changes.length > 0) {
            void loadChatsRef.current?.(true);
            const activeJid = selectedJidRef.current;
            if (activeJid && changes.some(change => (
              change?.chatJid === activeJid || (change?.kind === 'message' && !change.chatJid)
            ))) {
              void loadLatestRef.current?.(true);
            }
          }
        } catch (error) {
          if (cancelled || error?.name === 'AbortError') return;
          failures += 1;
          cursor = null;
          void loadChatsRef.current?.(true);
          if (selectedJidRef.current) void loadLatestRef.current?.(true);
          await sleep(Math.min(5000, 1000 * failures));
        }
      }
    };
    void loop();
    return () => {
      cancelled = true;
      controller?.abort();
    };
  }, [account?.botId]);

  useEffect(() => {
    if (!account || !selectedJid) return undefined;
    const onActive = () => {
      if (!isTabActive()) return;
      void loadLatest(true);
      void autoMarkRead();
    };
    window.addEventListener('focus', onActive);
    document.addEventListener('visibilitychange', onActive);
    return () => {
      window.removeEventListener('focus', onActive);
      document.removeEventListener('visibilitychange', onActive);
    };
  }, [loadLatest, autoMarkRead, account?.botId, selectedJid]);

  useEffect(() => {
    if (messagesLoading || !initialScrollRef.current) return;
    initialScrollRef.current = false;
    const el = listRef.current;
    if (!el) return;
    const targetId = scrollTargetRef.current;
    const target = targetId
      ? el.querySelector(`[data-message-id="${String(targetId).replace(/["\\]/g, '\\$&')}"]`)
      : null;
    if (target) {
      target.scrollIntoView({ block: 'start' });
      requestAnimationFrame(() => {
        const distance = el.scrollHeight - el.scrollTop - el.clientHeight;
        lastScrollTopRef.current = el.scrollTop;
        nearBottomRef.current = distance < 140;
        setShowScrollDown(distance > 160);
      });
      return;
    }
    el.scrollTop = el.scrollHeight;
    lastScrollTopRef.current = el.scrollTop;
    nearBottomRef.current = true;
    setShowScrollDown(false);
  }, [messagesLoading, messages]);

  useEffect(() => {
    if (messagesLoading || initialScrollRef.current) return;
    const el = listRef.current;
    if (!el || !nearBottomRef.current) return;
    el.scrollTop = el.scrollHeight;
    lastScrollTopRef.current = el.scrollTop;
    setShowScrollDown(false);
  }, [messages.length, messagesLoading]);

  useEffect(() => {
    const q = searchQuery.trim();
    if (!q || !account || !selectedJid) { setSearchResults([]); setSearchLoading(false); return undefined; }
    let cancelled = false;
    setSearchLoading(true);
    const timer = setTimeout(async () => {
      try {
        const result = await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/messages?q=${encodeURIComponent(q)}&limit=100`);
        if (!cancelled) setSearchResults(result.messages || []);
      } catch (cause) {
        if (!cancelled) onToast(cause?.message || t('common.error'));
      } finally {
        if (!cancelled) setSearchLoading(false);
      }
    }, 250);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [account?.botId, selectedJid, searchQuery, onToast, t]);

  const scrollToBottom = useCallback(() => {
    const el = listRef.current;
    if (!el) return;
    nearBottomRef.current = true;
    setShowScrollDown(false);
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    lastScrollTopRef.current = el.scrollTop;
    void autoMarkRead();
  }, [autoMarkRead]);

  const jumpToMessage = useCallback((id) => {
    if (!id) return;
    const el = listRef.current?.querySelector(`[data-message-id="${String(id).replace(/["\\]/g, '\\$&')}"]`);
    if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    else onToast(t('chat.quotedNotFound'));
  }, [onToast, t]);

  useEffect(() => () => {
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
  }, []);

  const mentionQueryList = useMemo(() => {
    if (!mentionState) return [];
    const query = mentionState.query.trim().toLowerCase();
    const seen = new Set();
    const items = [];
    for (const candidate of mentionCandidates) {
      if (!candidate?.jid || seen.has(candidate.jid)) continue;
      const haystack = `${candidate.name} ${candidate.digits} ${candidate.jid}`.toLowerCase();
      if (query && !haystack.includes(query)) continue;
      seen.add(candidate.jid);
      items.push(candidate);
      if (items.length >= 8) break;
    }
    return items;
  }, [mentionState, mentionCandidates]);

  const detectMention = useCallback((value, cursor) => {
    const before = value.slice(0, cursor);
    const match = /(?:^|\s)@([^\s@]{0,40})$/.exec(before);
    if (!match) { setMentionState(null); return; }
    const start = cursor - match[1].length - 1;
    setMentionState({ start, end: cursor, query: match[1], activeIndex: 0 });
  }, []);

  const insertMention = useCallback((candidate) => {
    if (!candidate || !mentionState) return;
    const el = composerRef.current;
    const value = draft;
    const before = value.slice(0, mentionState.start);
    const after = value.slice(mentionState.end);
    const token = `@${candidate.digits} `;
    const nextValue = `${before}${token}${after}`;
    setDraft(nextValue);
    setPendingMentions(previous => previous.includes(candidate.jid) ? previous : [...previous, candidate.jid]);
    setMentionState(null);
    if (el) {
      const pos = before.length + token.length;
      requestAnimationFrame(() => {
        el.focus();
        try { el.setSelectionRange(pos, pos); } catch { /* ignore */ }
      });
    }
  }, [draft, mentionState]);

  const notifyTyping = useCallback((composing) => {
    if (!account || !selectedJid || !account.connected) return;
    const fire = (state) => {
      void api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/typing`, {
        method: 'POST', body: { state },
      }).catch(() => undefined);
    };
    if (composing) {
      if (Date.now() - lastTypingRef.current > 8000) {
        lastTypingRef.current = Date.now();
        fire('composing');
      }
    }
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => { fire('paused'); }, 4000);
  }, [account?.botId, account?.connected, selectedJid]);

  const loadOlder = useCallback(async () => {
    if (!account || !selectedJid || loadingOlder || !hasMore || messages.length === 0) return;
    const el = listRef.current;
    const previousHeight = el ? el.scrollHeight : 0;
    setLoadingOlder(true);
    try {
      const before = messages[0]?.timestamp;
      const result = await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/messages?limit=50&before=${encodeURIComponent(before ?? '')}`);
      const incoming = result.messages || [];
      const previous = messagesRef.current;
      const map = new Map(previous.map(message => [message.id, message]));
      for (const message of incoming) map.set(message.id, message);
      const next = [...map.values()].sort((a, b) => (a.timestamp - b.timestamp) || (a.receivedAt - b.receivedAt));
      setMessages(next);
      setCachedChatMessages(account.botId, selectedJid, next, result.hasMore === true);
      setHasMore(result.hasMore === true);
      requestAnimationFrame(() => {
        const current = listRef.current;
        if (current) current.scrollTop = current.scrollHeight - previousHeight;
      });
    } catch (cause) {
      onToast(cause?.message || t('common.error'));
    } finally {
      setLoadingOlder(false);
    }
  }, [account?.botId, selectedJid, loadingOlder, hasMore, messages, onToast, t]);

  const readFiles = useCallback(async (fileList) => {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;
    if (statusReply) {
      onToast(t('status.replyTextOnly'));
      return;
    }
    const accepted = [];
    for (const file of files) {
      if (!file) continue;
      if (file.size > 64 * 1024 * 1024) {
        onToast(t('errors.dashboard', { message: '> 64 MB' }));
        continue;
      }
      accepted.push(file);
    }
    if (accepted.length === 0) return;
    const room = Math.max(0, 10 - pendingFiles.length);
    if (room === 0) {
      onToast(t('chat.attachLimit'));
      return;
    }
    if (accepted.length > room) onToast(t('chat.attachLimit'));
    const selected = accepted.slice(0, room);
    try {
      const prepared = await Promise.all(selected.map(async (file, index) => {
        const type = String(file.type || 'application/octet-stream');
        const fallbackName = type.startsWith('image/') ? `pasted-image-${index + 1}.png`
          : type.startsWith('video/') ? `pasted-video-${index + 1}.mp4`
            : type.startsWith('audio/') ? `pasted-audio-${index + 1}.mp3` : `pasted-file-${index + 1}`;
        const dataUrl = await readFileAsDataUrl(file);
        pendingSeqRef.current += 1;
        return {
          id: `pending-${pendingSeqRef.current}`,
          name: file.name || fallbackName,
          mime: type,
          size: file.size,
          kind: defaultKindForFile(file),
          ptt: false,
          dataUrl,
        };
      }));
      setPendingFiles(previous => [...previous, ...prepared].slice(0, 10));
    } catch {
      onToast(t('common.error'));
    }
  }, [onToast, pendingFiles.length, statusReply, t]);

  const handleFile = useCallback((event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    void readFiles(files);
  }, [readFiles]);

  const handlePaste = useCallback((event) => {
    const clipboard = event.clipboardData;
    if (!clipboard) return;
    const files = [];
    if (clipboard.files?.length) files.push(...Array.from(clipboard.files));
    else if (clipboard.items) {
      for (const item of clipboard.items) {
        if (item.kind === 'file') {
          const file = item.getAsFile();
          if (file) files.push(file);
        }
      }
    }
    if (files.length === 0) return;
    event.preventDefault();
    void readFiles(files);
  }, [readFiles]);

  const send = useCallback(async () => {
    if (!account || !selectedJid || sending) return;
    const text = draft;
    const files = pendingFiles;
    if (files.length === 0 && !text.trim()) return;
    if (files.length > 0 && statusReply) {
      onToast(t('status.replyTextOnly'));
      return;
    }
    setSending(true);
    let sentFiles = 0;
    try {
      if (files.length > 0) {
        const ops = planPendingMedia(files);
        for (let opIndex = 0; opIndex < ops.length; opIndex += 1) {
          const op = ops[opIndex];
          const first = opIndex === 0;
          const caption = first ? text : '';
          const replyId = first ? (replyTo?.id ?? null) : null;
          if (op.type === 'album') {
            await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/album`, {
              method: 'POST',
              body: {
                items: op.files.map(file => ({
                  kind: file.kind,
                  data: file.dataUrl,
                  mimetype: file.mime,
                  fileName: file.name,
                })),
                caption,
                replyTo: replyId,
              },
            });
          } else {
            const file = op.files[0];
            await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/media`, {
              method: 'POST',
              body: {
                kind: file.kind,
                data: file.dataUrl,
                mimetype: file.mime,
                fileName: file.name,
                caption,
                replyTo: replyId,
                ptt: file.kind === 'audio' ? file.ptt === true : false,
              },
            });
          }
          sentFiles += op.files.length;
          if (first) {
            setDraft('');
            setReplyTo(null);
            setStatusReply(null);
            setMentionState(null);
            setPendingMentions([]);
          }
        }
        setPendingFiles([]);
      } else if (statusReply) {
        const result = await api.request(`/accounts/${account.botId}/statuses/${encodeURIComponent(statusReply.id)}/reply`, {
          method: 'POST', body: { text },
        });
        if (result?.chatJid) {
          setSelected(previous => (previous ? { ...previous, jid: result.chatJid } : previous));
        }
        setDraft('');
        setReplyTo(null);
        setStatusReply(null);
        setMentionState(null);
        setPendingMentions([]);
      } else {
        const activeMentions = pendingMentions.filter(jid => text.includes(`@${String(jid).split('@')[0]}`));
        await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/messages`, {
          method: 'POST',
          body: { text, replyTo: replyTo?.id ?? null, mentions: activeMentions.length > 0 ? activeMentions : null },
        });
        setDraft('');
        setReplyTo(null);
        setStatusReply(null);
        setMentionState(null);
        setPendingMentions([]);
      }
      nearBottomRef.current = true;
      await loadLatest(false);
      void loadChats(true);
      void api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/typing`, {
        method: 'POST', body: { state: 'paused' },
      }).catch(() => undefined);
    } catch (cause) {
      if (sentFiles > 0) {
        setPendingFiles(previous => previous.slice(sentFiles));
        void loadLatest(true);
        void loadChats(true);
      }
      onToast(cause?.message || t('common.error'));
    } finally {
      setSending(false);
    }
  }, [account?.botId, selectedJid, sending, draft, pendingFiles, replyTo, statusReply, pendingMentions, loadLatest, loadChats, onToast, t]);

  const deleteMessage = useCallback(async (message) => {
    if (!account || !selectedJid) return;
    if (!window.confirm(t('chat.deleteConfirm'))) return;
    try {
      await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/messages/${encodeURIComponent(message.id)}`, { method: 'DELETE' });
      if (replyTo?.id === message.id) setReplyTo(null);
      const result = await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/messages?limit=50`);
      setMessages(result.messages || []);
      setSearchResults(previous => previous.filter(entry => entry.id !== message.id));
      setHasMore(result.hasMore === true);
      void loadChats(true);
    } catch (cause) {
      onToast(cause?.message || t('common.error'));
    }
  }, [account?.botId, selectedJid, replyTo?.id, loadChats, onToast, t]);

  const deleteMessageEveryone = useCallback(async (message) => {
    if (!account || !selectedJid || !message?.id) return;
    if (!window.confirm(t('chat.deleteEveryoneConfirm'))) return;
    try {
      await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/messages/${encodeURIComponent(message.id)}?forEveryone=1`, { method: 'DELETE' });
      if (replyTo?.id === message.id) setReplyTo(null);
      if (editingId === message.id) { setEditingId(null); setEditDraft(''); }
      const result = await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/messages?limit=50`);
      setMessages(result.messages || []);
      setSearchResults(previous => previous.filter(entry => entry.id !== message.id));
      setHasMore(result.hasMore === true);
      void loadChats(true);
    } catch (cause) {
      onToast(cause?.message || t('common.error'));
    }
  }, [account?.botId, selectedJid, replyTo?.id, editingId, loadChats, onToast, t]);

  const selectedMessages = useMemo(
    () => messages.filter(message => selectedIds.includes(message.id)),
    [messages, selectedIds],
  );
  const isGroupChat = selected?.kind === 'group' || (selectedJid?.endsWith('@g.us') === true);
  const isGroupAdmin = ['admin', 'superadmin'].includes(groupInfo?.selfRole);
  const canDeleteEveryoneFor = useCallback((message) => (
    message?.fromMe === true || (isGroupChat && isGroupAdmin)
  ), [isGroupChat, isGroupAdmin]);

  const toggleSelected = useCallback((message) => {
    if (!message?.id) return;
    if (selectedIds.includes(message.id)) {
      setSelectedIds(selectedIds.filter(id => id !== message.id));
      return;
    }
    if (selectedIds.length >= 4) {
      onToast(t('chat.selectLimit'));
      return;
    }
    setSelectedIds([...selectedIds, message.id]);
  }, [selectedIds, onToast, t]);

  const startSelecting = useCallback((message) => {
    setMsgMenu(null);
    setSelecting(true);
    setSelectedIds(message?.id ? [message.id] : []);
  }, []);

  const exitSelecting = useCallback(() => {
    setSelecting(false);
    setSelectedIds([]);
    setMsgMenu(null);
  }, []);

  const deleteSelected = useCallback(async (forEveryone) => {
    if (!account || !selectedJid || selectedMessages.length === 0) return;
    if (forEveryone) {
      if (!selectedMessages.every(canDeleteEveryoneFor)) return;
      if (!window.confirm(t('chat.deleteEveryoneConfirm'))) return;
    } else if (!window.confirm(t('chat.deleteConfirm'))) return;
    const targets = selectedMessages;
    try {
      for (const message of targets) {
        const suffix = forEveryone ? '?forEveryone=1' : '';
        await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/messages/${encodeURIComponent(message.id)}${suffix}`, { method: 'DELETE' });
      }
      if (targets.some(message => message.id === replyTo?.id)) setReplyTo(null);
      if (targets.some(message => message.id === editingId)) { setEditingId(null); setEditDraft(''); }
      exitSelecting();
      const result = await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/messages?limit=50`);
      setMessages(result.messages || []);
      const removed = new Set(targets.map(message => message.id));
      setSearchResults(previous => previous.filter(entry => !removed.has(entry.id)));
      setHasMore(result.hasMore === true);
      void loadChats(true);
    } catch (cause) {
      onToast(cause?.message || t('common.error'));
      void loadLatest(true);
    }
  }, [account?.botId, selectedJid, selectedMessages, canDeleteEveryoneFor, replyTo?.id, editingId, exitSelecting, loadChats, loadLatest, onToast, t]);

  const handleMessageMenu = useCallback((message, event) => {
    setMsgMenu({ x: event.clientX, y: event.clientY, message });
  }, []);

  const copyText = useCallback(async (text) => {
    try {
      await navigator.clipboard.writeText(String(text ?? ''));
      onToast(t('chat.copied'));
    } catch {
      onToast(t('chat.copyFailed'));
    }
  }, [onToast, t]);

  const copyMessageMedia = useCallback(async (message) => {
    if (!account) return;
    const sourceChat = message.chatJid || selectedJid;
    const path = `/accounts/${account.botId}/messages/${encodeURIComponent(sourceChat)}/${encodeURIComponent(message.id)}/media`;
    try {
      const blob = await api.blob(path);
      if (blob.size > 10 * 1024 * 1024) {
        onToast(t('chat.copyTooLarge'));
        return;
      }
      await copyImageToClipboard(blob);
      onToast(t('chat.copied'));
    } catch {
      onToast(t('chat.copyMediaFailed'));
    }
  }, [account?.botId, selectedJid, onToast, t]);

  const copyMessageCaption = useCallback((message) => {
    void copyText(message.text || '');
  }, [copyText]);

  const copyMessageFileName = useCallback((message) => {
    void copyText(message.media?.name || '');
  }, [copyText]);

  useEffect(() => {
    if (!selecting && !msgMenu) return undefined;
    const onKey = (event) => {
      if (event.key !== 'Escape') return;
      if (msgMenu) { setMsgMenu(null); return; }
      if (selecting && !forwardSource) exitSelecting();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selecting, msgMenu, forwardSource, exitSelecting]);

  const startEdit = useCallback((message) => {
    setEditingId(message.id);
    setEditDraft(message.text || '');
    setHistoryOpenId(null);
  }, []);

  const cancelEdit = useCallback(() => {
    setEditingId(null);
    setEditDraft('');
  }, []);

  const saveEdit = useCallback(async (message) => {
    if (!account || !selectedJid || savingEdit) return;
    const text = editDraft.trim();
    if (!text) { onToast(t('chat.editEmpty')); return; }
    setSavingEdit(true);
    try {
      const result = await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/messages/${encodeURIComponent(message.id)}/edit`, {
        method: 'POST', body: { text },
      });
      setMessages(previous => previous.map(entry => (entry.id === message.id ? result.message : entry)));
      setSearchResults(previous => previous.map(entry => (entry.id === message.id ? result.message : entry)));
      setEditingId(null);
      setEditDraft('');
      onToast(t('chat.editSaved'));
    } catch (cause) {
      onToast(cause?.message || t('common.error'));
    } finally {
      setSavingEdit(false);
    }
  }, [account?.botId, selectedJid, savingEdit, editDraft, onToast, t]);

  const toggleHistory = useCallback(async (message) => {
    if (!account || !selectedJid) return;
    if (historyOpenId === message.id) { setHistoryOpenId(null); return; }
    setHistoryOpenId(message.id);
    if (historyMap[message.id]) return;
    setHistoryLoadingId(message.id);
    try {
      const result = await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/messages/${encodeURIComponent(message.id)}/edits`);
      setHistoryMap(previous => ({ ...previous, [message.id]: result.edits || [] }));
    } catch (cause) {
      onToast(cause?.message || t('common.error'));
    } finally {
      setHistoryLoadingId(null);
    }
  }, [account?.botId, selectedJid, historyOpenId, historyMap, onToast, t]);

  const reactMessage = useCallback(async (message, emoji) => {
    if (!account || !selectedJid || reactionBusy) return;
    const existing = Array.isArray(message.reactions) ? message.reactions : [];
    const own = existing.find(reaction => reaction.fromMe);
    const next = own && own.emoji === emoji ? '' : emoji;
    const apply = (list) => list.map((entry) => {
      if (entry.id !== message.id) return entry;
      const filtered = (entry.reactions || []).filter(reaction => !reaction.fromMe);
      return {
        ...entry,
        reactions: next
          ? [...filtered, { senderId: account.accountJid || account.botId, name: t('common.you'), emoji: next, fromMe: true }]
          : filtered,
      };
    });
    setMessages(apply);
    setSearchResults(apply);
    setReactionBusy(message.id);
    try {
      const result = await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/messages/${encodeURIComponent(message.id)}/react`, {
        method: 'POST', body: { emoji: next },
      });
      if (result?.message) {
        const replace = (list) => list.map(entry => (entry.id === result.message.id ? result.message : entry));
        setMessages(replace);
        setSearchResults(replace);
      }
    } catch (cause) {
      onToast(cause?.message || t('common.error'));
      await loadLatest(true);
    } finally {
      setReactionBusy(null);
    }
  }, [account?.accountJid, account?.botId, selectedJid, reactionBusy, loadLatest, onToast, t]);

  const handleEmojiPick = useCallback((emoji) => {
    if (emojiMode?.mode === 'reaction' && emojiMode.message) {
      const target = emojiMode.message;
      setEmojiMode(null);
      void reactMessage(target, emoji);
      return;
    }
    const el = composerRef.current;
    const value = draft;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    const nextValue = value.slice(0, start) + emoji + value.slice(end);
    setDraft(nextValue);
    notifyTyping(true);
    requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      const pos = start + emoji.length;
      try { el.setSelectionRange(pos, pos); } catch { /* ignore */ }
    });
  }, [emojiMode, reactMessage, draft, notifyTyping]);

  const togglePin = useCallback(async (chat) => {
    setMenuJid(null);
    try {
      await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(chat.jid)}/pin`, {
        method: 'POST', body: { pinned: !chat.pinned },
      });
      await loadChats(true);
    } catch (cause) {
      onToast(cause?.message || t('common.error'));
    }
  }, [account?.botId, loadChats, onToast, t]);

  const selectChat = useCallback((chat) => {
    setMenuJid(null);
    void openChat(chat);
  }, [openChat]);

  const toggleChatMenu = useCallback((jid) => {
    setMenuJid(previous => (previous === jid ? null : jid));
  }, []);

  const toggleArchive = useCallback(async (chat) => {
    setMenuJid(null);
    try {
      await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(chat.jid)}/archive`, {
        method: 'POST', body: { archived: !chat.archived },
      });
      await loadChats(true);
    } catch (cause) {
      onToast(cause?.message || t('common.error'));
    }
  }, [account?.botId, loadChats, onToast, t]);

  const markReadNow = useCallback(async () => {
    if (!account || !selectedJid) return;
    try {
      await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/read`, { method: 'POST', body: {} });
      void loadChats(true);
      await loadLatest(false);
    } catch (cause) {
      onToast(cause?.message || t('common.error'));
    }
  }, [account?.botId, selectedJid, loadChats, loadLatest, onToast, t]);

  const exportChat = useCallback(async () => {
    if (!account || !selectedJid) return;
    try {
      const safe = String(selected.name || selectedJid).replace(/[^A-Za-z0-9._-]+/g, '_').slice(0, 40) || 'chat';
      await api.download(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/export?format=json`, `whatsapp-${safe}.json`);
    } catch (cause) {
      onToast(cause?.message || t('common.error'));
    }
  }, [account?.botId, selectedJid, selected?.name, onToast, t]);

  const connected = account?.connected === true;

  const focusComposerToEnd = useCallback(() => {
    const el = composerRef.current;
    if (!el) return;
    requestAnimationFrame(() => {
      try {
        el.focus();
        const pos = el.value.length;
        el.setSelectionRange(pos, pos);
      } catch { /* ignore */ }
    });
  }, []);

  const exitChat = useCallback(() => {
    setSelected(null);
    setMessages([]);
    setHasMore(false);
    setSearchOpen(false);
    setSearchQuery('');
    setSearchResults([]);
    setInfoOpen(false);
    setMenuJid(null);
    setSelecting(false);
    setSelectedIds([]);
    setMsgMenu(null);
    setEmojiMode(null);
    setMentionState(null);
    setEditingId(null);
    setEditDraft('');
    setHistoryOpenId(null);
    setPendingFiles([]);
    setDraft('');
    setReplyTo(null);
    setStatusReply(null);
    setMsgMenu(null);
  }, []);

  useEffect(() => {
    if (!selectedJid) return undefined;
    const onKey = (event) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      if (msgMenu || forwardSource || selecting) return;
      if (quickOpen) { setQuickOpen(false); return; }
      if (infoOpen) { setInfoOpen(false); return; }
      if (emojiMode) { setEmojiMode(null); return; }
      if (searchOpen || editingId) return;
      const target = event.target;
      const inComposer = target?.closest?.('.dpwa-composer');
      if (target?.closest?.('input, textarea, select, [contenteditable="true"]') && !inComposer) return;
      event.preventDefault();
      exitChat();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedJid, msgMenu, forwardSource, selecting, quickOpen, infoOpen, emojiMode, searchOpen, editingId, exitChat]);

  const startReply = useCallback((target) => {
    setStatusReply(null);
    setReplyTo(target);
    focusComposerToEnd();
  }, [focusComposerToEnd]);


  useEffect(() => {
    if (!connected || sending || quickOpen || emojiMode || mentionState) return undefined;
    const timer = setTimeout(() => {
      const el = composerRef.current;
      const active = document.activeElement;
      if (!el || active === el) return;
      if (active && active !== document.body
        && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.tagName === 'SELECT' || active.isContentEditable)) return;
      el.focus();
    }, 60);
    return () => clearTimeout(timer);
  }, [selected?.nonce, sending, connected, quickOpen, emojiMode, mentionState]);

  if (!account) {
    return h('div', { className: 'dpwa-empty' }, t('accounts.empty'));
  }

  const isGroup = selected?.kind === 'group';
  const searchActive = searchOpen && searchQuery.trim().length > 0;
  const pinnedChats = chats.filter(chat => chat.pinned && !chat.archived);
  const normalChats = chats.filter(chat => !chat.pinned && !chat.archived);
  const archivedChats = chats.filter(chat => chat.archived);
  const visibleMessages = searchActive ? searchResults : messages;
  const displayEntries = useMemo(
    () => groupMessagesForDisplay(visibleMessages, { searchActive }),
    [visibleMessages, searchActive],
  );

  const renderMessages = () => {
    const nodes = [];
    let lastDay = '';
    let dividerShown = false;
    for (const [index, entry] of displayEntries.entries()) {
      const { message } = entry;
      const stamp = entry.timestamp ?? message.timestamp;
      const day = fmtDay(stamp, t);
      if (day !== lastDay) {
        nodes.push(h(OrnamentDivider, { key: `day-${day}-${entry.key}`, label: day, className: 'is-date' }));
        lastDay = day;
      }
      const showDivider = !searchActive && !dividerShown && (
        (unreadDividerId && entry.ids.includes(unreadDividerId))
        || (!unreadDividerId && index === 0 && unreadCountAtOpen > 0)
      );
      if (showDivider) {
        dividerShown = true;
        nodes.push(h('div', { key: 'unread-divider', className: 'dpwa-unread-divider' },
          h('span', null, t('chat.unreadDivider', { count: String(unreadCountAtOpen || 1) }))));
      }
      if (entry.albumItems) {
        nodes.push(h(AlbumItem, {
          key: entry.key,
          t,
          accountId: account.botId,
          message,
          items: entry.albumItems,
          parent: entry.albumParent,
          isGroup,
          onOpenMedia,
        }));
        continue;
      }
      nodes.push(h(MessageItem, {
        key: message.id,
        t,
        accountId: account.botId,
        message,
        isGroup,
        onReply: startReply,
        onDelete: deleteMessage,
        onForward: (target) => void openForward(target),
        selecting,
        selected: selectedIds.includes(message.id),
        onToggleSelect: toggleSelected,
        onMenu: handleMessageMenu,
        onToast,
        onOpenMedia,
        onReact: (target, emoji) => void reactMessage(target, emoji),
        onReactMore: (target) => setEmojiMode({ mode: 'reaction', message: target }),
        onJump: jumpToMessage,
        editing: editingId === message.id,
        editDraft,
        onEditDraftChange: setEditDraft,
        onSaveEdit: () => void saveEdit(message),
        onCancelEdit: cancelEdit,
        savingEdit,
        onStartEdit: startEdit,
        onToggleHistory: (target) => void toggleHistory(target),
        historyOpen: historyOpenId === message.id,
        history: historyMap[message.id],
        historyLoading: historyLoadingId === message.id,
      }));
    }
    return nodes;
  };

  const renderChatItem = (chat) => h(ChatItem, {
    key: chat.jid,
    t,
    accountId: account.botId,
    chat,
    active: selected?.jid === chat.jid,
    menuOpen: menuJid === chat.jid,
    onOpen: selectChat,
    onMenuToggle: toggleChatMenu,
    onTogglePin: togglePin,
    onToggleArchive: toggleArchive,
  });

  const renderChatList = () => {
    const rows = [];
    if (pinnedChats.length > 0) {
      rows.push({ type: 'label', height: CHATLIST_LABEL_HEIGHT });
      for (const chat of pinnedChats) rows.push({ type: 'item', chat, height: CHATLIST_ITEM_HEIGHT });
    }
    for (const chat of normalChats) rows.push({ type: 'item', chat, height: CHATLIST_ITEM_HEIGHT });
    if (archivedChats.length > 0) {
      rows.push({ type: 'archive', height: CHATLIST_ARCHIVE_HEIGHT });
      if (archivedOpen) for (const chat of archivedChats) rows.push({ type: 'item', chat, height: CHATLIST_ITEM_HEIGHT });
    }
    const viewTop = Math.max(0, chatlistView.top - CHATLIST_OVERSCAN_PX);
    const viewBottom = chatlistView.top + chatlistView.height + CHATLIST_OVERSCAN_PX;
    let offset = 0;
    let start = rows.length;
    let end = 0;
    for (let index = 0; index < rows.length; index += 1) {
      const next = offset + rows[index].height;
      if (offset < viewBottom && next > viewTop) {
        if (index < start) start = index;
        end = index + 1;
      }
      offset = next;
    }
    if (start >= end) { start = 0; end = Math.min(rows.length, 10); }
    const padTop = Math.round(rows.slice(0, start).reduce((sum, row) => sum + row.height, 0));
    const padBottom = Math.round(rows.slice(end).reduce((sum, row) => sum + row.height, 0));
    const nodes = [];
    if (padTop > 0) {
      nodes.push(h('div', { key: 'chatlist-pad-top', 'aria-hidden': true, style: { flex: '0 0 auto', height: `${padTop}px` } }));
    }
    for (let index = start; index < end; index += 1) {
      const row = rows[index];
      if (row.type === 'item') {
        nodes.push(renderChatItem(row.chat));
      } else if (row.type === 'label') {
        nodes.push(h('div', { key: 'chatlist-label-pinned', className: 'dpwa-list-label' },
          h(IconPin, { size: 11 }), t('chat.pinnedSection')));
      } else {
        nodes.push(h('button', {
          key: 'chatlist-archive-toggle', type: 'button', className: 'dpwa-archive-toggle',
          onClick: () => setArchivedOpen(open => !open),
        }, h(IconArchive, { size: 14 }), `${t('chat.archivedSection')} (${archivedChats.length})`,
        h(IconChevron, { size: 14, className: archivedOpen ? 'is-open' : '' })));
      }
    }
    if (padBottom > 0) {
      nodes.push(h('div', { key: 'chatlist-pad-bottom', 'aria-hidden': true, style: { flex: '0 0 auto', height: `${padBottom}px` } }));
    }
    return nodes;
  };

  const quickOverlay = quickOpen ? h('div', {
    className: 'dpwa-quick-backdrop',
    onMouseDown: (event) => { if (event.target === event.currentTarget) setQuickOpen(false); },
  },
  h('div', { className: 'dpwa-quick', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('chat.quickSwitch') },
    h(PanelOrnaments, { variant: 'quick' }),
    h('div', { className: 'dpwa-quick-head' },
      h(IconSearch, { size: 16 }),
      h('input', {
        className: 'dpwa-quick-input',
        autoFocus: true,
        value: quickQuery,
        placeholder: t('chat.quickSwitchPlaceholder'),
        'aria-label': t('chat.quickSwitchPlaceholder'),
        onChange: (event) => { setQuickQuery(event.target.value); setQuickIndex(0); },
        onKeyDown: (event) => {
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            setQuickIndex(index => Math.min(index + 1, Math.max(0, quickFiltered.length - 1)));
          } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            setQuickIndex(index => Math.max(index - 1, 0));
          } else if (event.key === 'Enter') {
            event.preventDefault();
            const chat = quickFiltered[quickIndex];
            if (chat) chooseQuick(chat);
          } else if (event.key === 'Escape') {
            event.preventDefault();
            setQuickOpen(false);
          }
        },
      })),
    h('div', { className: 'dpwa-quick-list' },
      quickFiltered.length === 0
        ? h('div', { className: 'dpwa-quick-empty' }, t('chat.quickSwitchEmpty'))
        : quickFiltered.map((chat, index) => h('button', {
          key: chat.jid,
          type: 'button',
          className: cx('dpwa-quick-item', index === quickIndex && 'is-active'),
          'data-index': index,
          onMouseEnter: () => setQuickIndex(index),
          onClick: () => chooseQuick(chat),
        },
        h('span', { className: 'dpwa-quick-name' }, chat.name || chat.jid),
        h('span', { className: 'dpwa-quick-sub' }, `${chat.kind === 'group' ? `${t('contacts.group')} · ` : ''}${chat.jid}`)))),
    h('div', { className: 'dpwa-quick-hint' }, t('chat.quickSwitchHint')))) : null;

  const forwardItems = Array.isArray(forwardSource) ? forwardSource : (forwardSource ? [forwardSource] : []);
  const forwardOverlay = forwardItems.length > 0 ? h('div', {
    className: 'dpwa-quick-backdrop',
    onMouseDown: (event) => { if (event.target === event.currentTarget && !forwardSending) setForwardSource(null); },
  },
  h('div', { className: 'dpwa-quick dpwa-forward-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('chat.forwardTitle') },
    h(PanelOrnaments, { variant: 'quick' }),
    h('div', { className: 'dpwa-forward-head' },
      h('span', { className: 'dpwa-forward-head-icon', 'aria-hidden': 'true' }, h(IconForward, { size: 16 })),
      h('strong', null, t('chat.forwardTitle')),
      h('button', {
        type: 'button', className: 'dpwa-icon-plain', title: t('common.close'), 'aria-label': t('common.close'),
        disabled: forwardSending, onClick: () => setForwardSource(null),
      }, h(IconClose, { size: 15 }))),
    h('div', { className: 'dpwa-forward-preview' },
      h('span', { className: 'dpwa-forward-preview-label' }, t('chat.forwardPreview')),
      h('span', { className: 'dpwa-forward-preview-text' },
        forwardItems.length === 1
          ? (forwardItems[0].text || `[${forwardItems[0].type}]`)
          : t('chat.forwardMulti', { count: String(forwardItems.length) }))),
    h('div', { className: 'dpwa-quick-head' },
      h(IconSearch, { size: 16 }),
      h('input', {
        className: 'dpwa-quick-input',
        autoFocus: true,
        value: forwardQuery,
        placeholder: t('chat.forwardSearch'),
        'aria-label': t('chat.forwardSearch'),
        onChange: (event) => setForwardQuery(event.target.value),
        onKeyDown: (event) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            const chat = forwardFiltered[0];
            if (chat && !forwardSending) void submitForward(chat);
          } else if (event.key === 'Escape') {
            event.preventDefault();
            if (!forwardSending) setForwardSource(null);
          }
        },
      })),
    h('div', { className: 'dpwa-quick-list dpwa-forward-list' },
      forwardFiltered.length === 0
        ? h('div', { className: 'dpwa-quick-empty' }, t('chat.forwardEmpty'))
        : forwardFiltered.map(chat => h('button', {
          key: chat.jid, type: 'button', className: 'dpwa-quick-item dpwa-forward-item',
          disabled: forwardSending,
          onClick: () => void submitForward(chat),
        },
        h(Avatar, { name: chat.name, jid: chat.jid, group: chat.kind === 'group', accountId: account.botId }),
        h('span', { className: 'dpwa-forward-item-text' },
          h('span', { className: 'dpwa-quick-name' }, chat.name || chat.jid),
          h('span', { className: 'dpwa-quick-sub' }, `${chat.kind === 'group' ? `${t('contacts.group')} · ` : ''}${chat.jid}`))))),
    h('div', { className: 'dpwa-quick-hint' }, t('chat.forwardHint')))) : null;

  const messageMenu = msgMenu ? h(MessageContextMenu, {
    t,
    menu: msgMenu,
    canDeleteEveryone: canDeleteEveryoneFor(msgMenu.message),
    onClose: () => setMsgMenu(null),
    onCopyMedia: copyMessageMedia,
    onCopyCaption: copyMessageCaption,
    onCopyFileName: copyMessageFileName,
    onSelect: startSelecting,
    onEdit: startEdit,
    onForward: (message) => void openForward(message),
    onDeleteForMe: (message) => void deleteMessage(message),
    onDeleteForEveryone: (message) => void deleteMessageEveryone(message),
  }) : null;

  const mentionPopup = mentionState && mentionQueryList.length > 0 ? h('div', { className: 'dpwa-mention-popup', role: 'listbox', 'aria-label': t('chat.mentions') },
    mentionQueryList.map((candidate, index) => h('button', {
      key: candidate.jid,
      type: 'button',
      role: 'option',
      'aria-selected': index === (mentionState.activeIndex || 0),
      className: cx('dpwa-mention-item', index === (mentionState.activeIndex || 0) && 'is-active'),
      onMouseEnter: () => setMentionState(previous => previous ? { ...previous, activeIndex: index } : previous),
      onMouseDown: (event) => { event.preventDefault(); insertMention(candidate); },
    },
    h('span', { className: 'dpwa-mention-name' }, candidate.name),
    h('span', { className: 'dpwa-mention-digits' }, `@${candidate.digits}`)))) : null;

  return h('div', { className: 'dpwa-chats' },
    h('aside', { className: cx('dpwa-chatlist', selected && 'has-selection') },
      h(PanelOrnaments, { variant: 'chatlist' }),
      h('div', { className: 'dpwa-chatlist-head' },
        h('div', { className: 'dpwa-chatlist-title-row' },
          h('h2', { className: 'dpwa-chatlist-title' }, t('tab.chats')),
          h('button', {
            type: 'button', className: 'dpwa-newchat-btn', title: t('chat.newChat'), 'aria-label': t('chat.newChat'),
            'aria-expanded': newChatOpen,
            onClick: () => setNewChatOpen(open => !open),
          }, h(IconPlus, { size: 16 }), h('span', null, t('chat.newChat')))),
        h('div', { className: 'dpwa-search-wrap' },
          h(IconSearch, { size: 15 }),
          h('input', {
            className: 'dpwa-input dpwa-chat-search',
            type: 'search',
            value: query,
            placeholder: t('chat.search'),
            'aria-label': t('chat.search'),
            onChange: event => setQuery(event.target.value),
          })),
        newChatOpen ? h('form', {
          className: 'dpwa-newchat-form',
          onSubmit: (event) => { event.preventDefault(); void submitNewChat(); },
        },
        h('input', {
          className: 'dpwa-input',
          autoFocus: true,
          value: newChatValue,
          placeholder: t('chat.numberPlaceholder'),
          'aria-label': t('chat.numberPlaceholder'),
          onChange: event => setNewChatValue(event.target.value),
        }),
        h('button', {
          type: 'submit', className: 'dpwa-btn is-small is-primary', disabled: !newChatValue.trim(),
        }, t('chat.openChat')),
        h('button', {
          type: 'button', className: 'dpwa-btn is-small',
          onClick: () => { setNewChatOpen(false); setNewChatValue(''); },
        }, t('common.cancel'))) : null),
      h('div', { className: 'dpwa-chatlist-items', ref: chatlistRef },
        chatsLoading && chats.length === 0 ? h('div', { className: 'dpwa-empty' }, t('common.loading')) : null,
        !chatsLoading && chats.length === 0 ? h('div', { className: 'dpwa-empty' }, t('chat.noChats')) : null,
        renderChatList())),
    h('section', { className: cx('dpwa-thread', !selected && 'is-empty') },
      !selected ? h('div', { className: 'dpwa-thread-empty' },
        h('div', { className: 'dpwa-thread-empty-ornament', 'aria-hidden': true }, '✦'),
        h('div', { className: 'dpwa-thread-empty-mark' }, h(IconWhatsapp, { size: 42 })),
        h('div', { className: 'dpwa-thread-empty-title' }, t('title')),
        h('div', { className: 'dpwa-thread-empty-sub' }, t('chat.empty')),
        h('div', { className: 'dpwa-thread-empty-hint' }, t('chat.emptyHint'))) : h(React.Fragment, null,
        h(PanelOrnaments, { variant: 'thread' }),
        h('header', { className: 'dpwa-thread-head' },
          h('button', {
            type: 'button', className: 'dpwa-thread-esc',
            title: t('chat.exitChat'), 'aria-label': t('chat.exitChat'),
            onClick: exitChat,
          }, h(IconBack, { size: 15 }), h('span', { className: 'dpwa-thread-esc-label' }, 'Esc')),
          h(Avatar, { name: selected.name, jid: selected.jid, group: isGroup, accountId: account.botId }),
          h('div', { className: 'dpwa-thread-title' },
            h('div', { className: 'dpwa-thread-name' }, selected.name || t('chat.unnamed')),
            h('div', { className: 'dpwa-thread-sub' }, `${isGroup ? t('contacts.group') : t('chat.direct')}${isGroup ? ' · ' : ' · '}${selected.jid}`),
            h('span', { className: cx('dpwa-presence', connected ? 'is-online' : 'is-offline') }, connected ? t('status.connected') : t(`status.${account.state}`))),
          h('div', { className: 'dpwa-thread-actions' },
            h(IconBtn, { icon: IconSearch, label: t('chat.searchInChat'), onClick: () => { setSearchOpen(open => !open); setSearchQuery(''); setSearchResults([]); } }),
            h(IconBtn, { icon: IconInfo, label: t('info.title'), onClick: () => setInfoOpen(open => !open) }),
            h(IconBtn, { icon: IconCheck, label: t('chat.markRead'), onClick: () => void markReadNow() }),
            h(IconBtn, { icon: IconDownload, label: t('chat.export'), onClick: () => void exportChat() }))),
        searchOpen ? h('div', { className: 'dpwa-thread-search' },
          h(IconSearch, { size: 15 }),
          h('input', {
            className: 'dpwa-thread-search-input',
            autoFocus: true,
            value: searchQuery,
            placeholder: t('chat.searchInChat'),
            'aria-label': t('chat.searchInChat'),
            onChange: event => setSearchQuery(event.target.value),
            onKeyDown: (event) => {
              if (event.key === 'Escape') { setSearchQuery(''); setSearchOpen(false); }
            },
          }),
          searchQuery.trim() ? h('span', { className: 'dpwa-search-count' },
            searchLoading ? t('common.loading') : `${searchResults.length} ${t('chat.searchResults')}`) : null,
          h('button', {
            type: 'button', className: 'dpwa-icon-plain', 'aria-label': t('common.close'),
            onClick: () => { setSearchQuery(''); setSearchOpen(false); },
          }, h(IconClose, { size: 15 }))) : null,
        h('div', {
          className: 'dpwa-messages',
          ref: listRef,
          onScroll: (event) => {
            const el = event.currentTarget;
            const top = el.scrollTop;
            const distance = el.scrollHeight - top - el.clientHeight;
            const scrolledUp = top < lastScrollTopRef.current - 4;
            lastScrollTopRef.current = top;
            if (distance < 140) {
              nearBottomRef.current = true;
              setShowScrollDown(false);
              void autoMarkRead();
            } else if (scrolledUp || !nearBottomRef.current) {
              nearBottomRef.current = false;
              setShowScrollDown(true);
            }
          },
        },
        !searchActive && hasMore ? h('div', { style: { alignSelf: 'center' } },
          h('button', { type: 'button', className: 'dpwa-btn is-small is-glass', disabled: loadingOlder, onClick: loadOlder },
            loadingOlder ? t('common.loading') : t('chat.loadOlder'))) : null,
        searchActive && searchLoading && searchResults.length === 0 ? h('div', { className: 'dpwa-empty' }, t('common.loading')) : null,
        searchActive && !searchLoading && searchResults.length === 0 ? h('div', { className: 'dpwa-empty' }, t('chat.noSearchResults')) : null,
        !searchActive && messagesLoading && messages.length === 0 ? h('div', { className: 'dpwa-empty' }, t('common.loading')) : null,
        !searchActive && !messagesLoading && messages.length === 0 ? h('div', { className: 'dpwa-empty' }, t('chat.noMessages')) : null,
        renderMessages()),
        showScrollDown ? h('button', {
          type: 'button',
          className: 'dpwa-scroll-bottom',
          'aria-label': t('chat.scrollBottom'),
          title: t('chat.scrollBottom'),
          onClick: scrollToBottom,
        }, h('span', { 'aria-hidden': true }, '↓')) : null,
        infoOpen ? h(ChatInfoDrawer, {
          t, account, chat: selected, onClose: () => setInfoOpen(false), onToast,
          onOpenChat: (chat) => { setInfoOpen(false); void openChat(chat); },
        }) : null,
        selecting ? h('div', { className: 'dpwa-select-bar' },
          h('span', { className: 'dpwa-select-count' }, t('chat.selectedCount', { count: String(selectedIds.length) })),
          h('button', {
            type: 'button', className: 'dpwa-btn is-small is-primary',
            disabled: selectedIds.length === 0,
            onClick: () => void openForward(selectedMessages),
          }, t('chat.forward')),
          h('button', {
            type: 'button', className: 'dpwa-btn is-small',
            disabled: selectedIds.length === 0,
            onClick: () => void deleteSelected(false),
          }, t('chat.delete')),
          h('button', {
            type: 'button', className: 'dpwa-btn is-small is-danger',
            disabled: selectedIds.length === 0 || !selectedMessages.every(canDeleteEveryoneFor),
            onClick: () => void deleteSelected(true),
          }, t('chat.deleteEveryone')),
          h('button', {
            type: 'button', className: 'dpwa-btn is-small is-ghost',
            onClick: exitSelecting,
          }, t('common.cancel'))) : null,
        h('footer', { className: 'dpwa-composer' },
          statusReply ? h('div', { className: 'dpwa-reply-banner is-status-reply' },
            h('span', null, `${t('status.replyingStatus')}: ${statusReply.text || statusReply.type || statusReply.id}`),
            h('button', { type: 'button', className: 'dpwa-btn is-ghost is-small', onClick: () => setStatusReply(null) }, t('chat.cancelReply'))) : null,
          replyTo ? h('div', { className: 'dpwa-reply-banner' },
            h('span', null, `${t('chat.replyingTo')}: ${replyTo.text || replyTo.id}`),
            h('button', { type: 'button', className: 'dpwa-btn is-ghost is-small', onClick: () => setReplyTo(null) }, t('chat.cancelReply'))) : null,
          pendingFiles.length > 0 ? h('div', { className: 'dpwa-file-banner dpwa-file-banner-multi' },
            h('div', { className: 'dpwa-file-items' },
              pendingFiles.map(file => h('div', { key: file.id, className: 'dpwa-file-item' },
                (file.kind === 'image' || file.kind === 'video') && file.dataUrl
                  ? h('img', { className: 'dpwa-file-thumb', src: file.dataUrl, alt: '' })
                  : h('span', { className: 'dpwa-file-thumb dpwa-file-icon', 'aria-hidden': true },
                    file.kind === 'audio' ? '🎵' : file.kind === 'sticker' ? '🩵' : '📎'),
                h('span', { className: 'dpwa-file-item-name', title: file.name }, `${file.name} (${fmtBytes(file.size)})`),
                h('select', {
                  className: 'dpwa-select dpwa-file-kind',
                  value: file.kind,
                  disabled: sending,
                  'aria-label': t('chat.kind'),
                  onChange: event => setPendingFiles(previous => previous.map(entry => (
                    entry.id === file.id ? { ...entry, kind: event.target.value } : entry))),
                }, MEDIA_KINDS.map(kind => h('option', { key: kind, value: kind }, t(`chat.label.${kind}`)))),
                file.kind === 'audio' ? h('label', { className: 'dpwa-small dpwa-file-ptt' },
                  h('input', {
                    type: 'checkbox',
                    checked: file.ptt === true,
                    disabled: sending,
                    onChange: event => setPendingFiles(previous => previous.map(entry => (
                      entry.id === file.id ? { ...entry, ptt: event.target.checked } : entry))),
                  }), ` ${t('chat.voiceNote')}`) : null,
                h('button', {
                  type: 'button', className: 'dpwa-file-remove', title: t('common.delete'), 'aria-label': t('common.delete'),
                  disabled: sending,
                  onClick: () => setPendingFiles(previous => previous.filter(entry => entry.id !== file.id)),
                }, h(IconClose, { size: 13 })))),
            h('div', { className: 'dpwa-file-banner-foot' },
              h('span', { className: 'dpwa-small' }, `${pendingFiles.length} ${t('chat.attachments')}`),
              h('button', {
                type: 'button', className: 'dpwa-btn is-ghost is-small',
                disabled: sending, onClick: () => setPendingFiles([]),
              }, t('common.cancel'))))) : null,
          emojiMode ? h('div', { className: 'dpwa-emoji-popover' },
            h(EmojiPicker, {
              t,
              title: emojiMode.mode === 'reaction' ? t('chat.reactTitle') : t('emoji.title'),
              focusKey: emojiMode.nonce,
              onPick: handleEmojiPick,
              onClose: () => setEmojiMode(null),
            })) : null,
          mentionPopup,
          h('div', { className: 'dpwa-composer-row' },
            h('input', { type: 'file', ref: fileInputRef, style: { display: 'none' }, multiple: true, onChange: handleFile }),
            h('button', {
              type: 'button', className: 'dpwa-iconbtn dpwa-attach-btn', title: t('chat.attach'), 'aria-label': t('chat.attach'),
              disabled: !connected || sending,
              onClick: () => fileInputRef.current?.click(),
            }, h(IconAttach, { size: 18 })),
            h('div', { className: 'dpwa-input-pill' },
              h('textarea', {
                ref: composerRef,
                rows: 1,
                value: draft,
                placeholder: connected ? t('chat.placeholder') : t(`status.${account.state}`),
                'aria-label': t('chat.placeholder'),
                disabled: !connected || sending,
                onChange: (event) => {
                  const value = event.target.value;
                  setDraft(value);
                  notifyTyping(value.length > 0);
                  detectMention(value, event.target.selectionStart ?? value.length);
                },
                onClick: (event) => detectMention(draft, event.target.selectionStart ?? draft.length),
                onPaste: handlePaste,
                onKeyDown: (event) => {
                  if (mentionState) {
                    const list = mentionQueryList;
                    if (event.key === 'ArrowDown') {
                      event.preventDefault();
                      if (list.length) setMentionState(previous => previous ? { ...previous, activeIndex: (previous.activeIndex + 1) % list.length } : previous);
                      return;
                    }
                    if (event.key === 'ArrowUp') {
                      event.preventDefault();
                      if (list.length) setMentionState(previous => previous ? { ...previous, activeIndex: (previous.activeIndex - 1 + list.length) % list.length } : previous);
                      return;
                    }
                    if (event.key === 'Enter' || event.key === 'Tab') {
                      if (list.length) {
                        event.preventDefault();
                        insertMention(list[Math.min(mentionState.activeIndex || 0, list.length - 1)]);
                        return;
                      }
                      if (event.key === 'Tab') { event.preventDefault(); return; }
                    }
                    if (event.key === 'Escape') {
                      event.preventDefault();
                      setMentionState(null);
                      return;
                    }
                  }
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault();
                    void send();
                  }
                },
              }),
              h('button', {
                type: 'button', className: 'dpwa-emoji-trigger', title: t('emoji.title'), 'aria-label': t('emoji.title'),
                onClick: () => setEmojiMode(previous => (previous && previous.mode === 'insert' ? null : { mode: 'insert', nonce: Date.now() })),
              }, h(IconEmoji, { size: 19 }))),
            h('button', {
              type: 'button', className: 'dpwa-send', title: t('chat.send'), 'aria-label': t('chat.send'),
              disabled: !connected || sending || (!draft.trim() && pendingFiles.length === 0),
              onClick: () => void send(),
            }, sending ? h('span', { className: 'dpwa-send-spinner', 'aria-hidden': true }) : h(IconSend, { size: 19 })))))),
    quickOverlay,
    forwardOverlay,
    messageMenu);
}

function PanelBox({ className, children }) {
  return h('div', { className: cx('dpwa-panel', className) },
    h(PanelOrnaments, { variant: 'panel' }),
    h('div', { className: 'dpwa-panel-scroll' }, children));
}

function StatusTab({ t, account, onToast, onOpenChat }) {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusText, setStatusText] = useState('');
  const [pendingFile, setPendingFile] = useState(null);
  const [posting, setPosting] = useState(false);
  const [viewer, setViewer] = useState(null);
  const fileInputRef = useRef(null);

  const load = useCallback(async (silent = false) => {
    if (!account) { setGroups([]); return; }
    if (!silent) setLoading(true);
    try {
      const result = await api.request(`/accounts/${account.botId}/statuses`);
      setGroups(result.groups || []);
    } catch (cause) {
      if (!silent) onToast(cause?.message || t('common.error'));
    } finally {
      if (!silent) setLoading(false);
    }
  }, [account?.botId, onToast, t]);

  useEffect(() => { void load(false); }, [load]);
  useEffect(() => {
    if (!account) return undefined;
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') void load(true);
    }, 10000);
    return () => clearInterval(timer);
  }, [load, account?.botId]);
  useEffect(() => { setGroups([]); setViewer(null); setStatusText(''); setPendingFile(null); }, [account?.botId]);

  const pickFile = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > 32 * 1024 * 1024) { onToast(t('errors.dashboard', { message: '> 32 MB' })); return; }
    const mime = String(file.type || 'application/octet-stream');
    const kind = mime.startsWith('video/') ? 'video'
      : mime.startsWith('image/') ? 'image'
        : mime.startsWith('audio/') ? 'audio' : 'document';
    const reader = new FileReader();
    reader.onload = () => setPendingFile({
      name: file.name,
      mime,
      size: file.size,
      kind,
      dataUrl: String(reader.result || ''),
    });
    reader.onerror = () => onToast(t('common.error'));
    reader.readAsDataURL(file);
  };

  const publish = async () => {
    if (!account || posting) return;
    if (!pendingFile && !statusText.trim()) return;
    setPosting(true);
    try {
      await api.request(`/accounts/${account.botId}/statuses`, {
        method: 'POST',
        body: pendingFile
          ? { kind: pendingFile.kind, data: pendingFile.dataUrl, mimetype: pendingFile.mime, caption: statusText }
          : { text: statusText },
      });
      setStatusText('');
      setPendingFile(null);
      onToast(t('status.posted'));
      await load(true);
    } catch (cause) {
      onToast(cause?.message || t('common.error'));
    } finally {
      setPosting(false);
    }
  };

  const markViewed = useCallback((id) => {
    setGroups(previous => previous.map(group => ({
      ...group,
      items: group.items.map(item => (item.id === id ? { ...item, viewed: true } : item)),
    })));
  }, []);

  const deleteStatus = useCallback(async (item) => {
    if (!account) return;
    try {
      await api.request(`/accounts/${account.botId}/statuses/${encodeURIComponent(item.id)}`, { method: 'DELETE' });
      setViewer(null);
      await load(true);
      onToast(t('status.deleted'));
    } catch (cause) {
      onToast(cause?.message || t('common.error'));
    }
  }, [account?.botId, load, onToast, t]);

  if (!account) return h('div', { className: 'dpwa-empty' }, t('accounts.empty'));

  const ownGroup = groups.find(group => group.fromMe);
  return h(PanelBox, { className: 'dpwa-status-panel' },
    h('div', { className: 'dpwa-panel-head' },
      h('h2', { className: 'dpwa-panel-title' }, t('status.title')),
      h('button', { type: 'button', className: 'dpwa-btn is-small is-glass', onClick: () => void load(false) }, t('common.refresh'))),
    h('section', { className: 'dpwa-status-composer' },
      h(PanelOrnaments, { variant: 'composer' }),
      h('div', { className: 'dpwa-status-composer-head' },
        h(IconStatus, { size: 18 }),
        h('strong', null, t('status.updateTitle')),
        h('span', { className: 'dpwa-small dpwa-muted' }, t('status.updateHint'))),
      h('div', { className: 'dpwa-status-composer-row' },
        h('textarea', {
          className: 'dpwa-status-input',
          rows: 2,
          value: statusText,
          placeholder: t('status.textPlaceholder'),
          'aria-label': t('status.textPlaceholder'),
          onChange: event => setStatusText(event.target.value),
        }),
        h('div', { className: 'dpwa-status-composer-actions' },
          h('input', { type: 'file', ref: fileInputRef, style: { display: 'none' }, accept: 'image/*,video/*,audio/*,.pdf,.doc,.docx,.txt,.zip', onChange: pickFile }),
          h('button', { type: 'button', className: 'dpwa-btn is-small is-glass', onClick: () => fileInputRef.current?.click() }, h(IconCamera, { size: 14 }), ` ${pendingFile ? pendingFile.name : t('status.addMedia')}`),
          pendingFile ? h('button', { type: 'button', className: 'dpwa-btn is-small is-ghost', onClick: () => setPendingFile(null) }, t('common.cancel')) : null,
          h('button', {
            type: 'button', className: 'dpwa-btn is-small is-primary',
            disabled: posting || (!statusText.trim() && !pendingFile),
            onClick: () => void publish(),
          }, posting ? t('common.loading') : t('status.publish')))),
      pendingFile ? h('div', { className: 'dpwa-status-preview' },
        h('span', { className: 'dpwa-small dpwa-muted' }, `${t(`chat.label.${pendingFile.kind === 'document' ? 'document' : pendingFile.kind}`)} · ${pendingFile.name} · ${fmtBytes(pendingFile.size)}`)) : null,
      ownGroup && ownGroup.items.length > 0 ? h('div', { className: 'dpwa-status-own-list' },
        ownGroup.items.map(item => h('div', { key: item.id, className: 'dpwa-status-own-item' },
          h('span', { className: 'dpwa-status-own-text' }, item.text || `[${item.type}]`),
          h('span', { className: 'dpwa-small dpwa-muted' }, fmtListTime(item.timestamp, t))))) : null),
    loading && groups.length === 0 ? h('div', { className: 'dpwa-empty' }, t('common.loading')) : null,
    !loading && groups.length === 0 ? h('div', { className: 'dpwa-empty' }, t('status.empty')) : null,
    h('div', { className: 'dpwa-status-groups' },
      groups.map((group, index) => h('button', {
        key: group.senderId || `own-${index}`,
        type: 'button',
        className: cx('dpwa-status-card-item', group.fromMe && 'is-own'),
        onClick: () => setViewer({ groups, index }),
      },
      h('span', { className: 'dpwa-avatar-ring is-status' },
        h(Avatar, { name: group.senderName, jid: group.senderId, accountId: account.botId })),
      h('span', { className: 'dpwa-status-card-main' },
        h('span', { className: 'dpwa-status-card-name' }, group.fromMe ? t('status.you') : (group.senderName || shortJid(group.senderId))),
        h('span', { className: 'dpwa-status-card-sub' }, `${group.items.length} ${t('status.items')} · ${fmtListTime(group.latestAt, t)}`)),
      h(IconChevron, { size: 16 })))),
    viewer ? h(StatusViewer, {
      t,
      accountId: account.botId,
      groups: viewer.groups,
      startIndex: viewer.index,
      onClose: () => setViewer(null),
      onViewed: markViewed,
      onReply: (target) => {
        setViewer(null);
        onOpenChat?.({
          jid: target.jid,
          name: target.name,
          kind: 'direct',
          statusReply: { id: target.statusId, text: target.text, type: target.type, senderName: target.name },
        });
      },
      onDelete: deleteStatus,
      onToast,
    }) : null);
}

function ContactsTab({ t, account, onOpenChat, onToast }) {
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query.trim()), 250);
    return () => clearTimeout(timer);
  }, [query]);

  const load = useCallback(async (silent = false) => {
    if (!account) { setItems([]); return; }
    if (!silent) setLoading(true);
    try {
      const result = await api.request(`/accounts/${account.botId}/contacts?q=${encodeURIComponent(debounced)}&limit=2000`);
      setItems(result.contacts || []);
    } catch (cause) {
      if (!silent) onToast(cause?.message || t('common.error'));
    } finally {
      if (!silent) setLoading(false);
    }
  }, [account?.botId, debounced, onToast, t]);

  const syncContacts = useCallback(async () => {
    if (!account) return;
    setLoading(true);
    try {
      await api.request(`/accounts/${account.botId}/contacts/refresh`, { method: 'POST', body: {} });
      onToast(t('contacts.synced'));
      await load(true);
    } catch (cause) {
      onToast(cause?.message || t('common.error'));
    } finally {
      setLoading(false);
    }
  }, [account?.botId, load, onToast, t]);

  useEffect(() => { void load(false); }, [load]);
  useEffect(() => { setItems([]); }, [account?.botId]);

  if (!account) return h('div', { className: 'dpwa-empty' }, t('accounts.empty'));

  return h(PanelBox, null,
    h('div', { className: 'dpwa-panel-head' },
      h('h2', { className: 'dpwa-panel-title' }, t('tab.contacts')),
      h('input', {
        className: 'dpwa-input', type: 'search', value: query,
        placeholder: t('contacts.search'), 'aria-label': t('contacts.search'),
        onChange: event => setQuery(event.target.value),
      }),
      h('button', { type: 'button', className: 'dpwa-btn is-small', disabled: loading, onClick: () => void syncContacts() }, t('contacts.sync')),
      h('button', { type: 'button', className: 'dpwa-btn is-small', onClick: () => void load(false) }, t('common.refresh'))),
    loading && items.length === 0 ? h('div', { className: 'dpwa-empty' }, t('common.loading')) : null,
    !loading && items.length === 0 ? h('div', { className: 'dpwa-empty' }, t('contacts.empty')) : null,
    h('div', { className: 'dpwa-contact-grid' },
      items.map(item => h('div', { key: `${item.kind}-${item.jid}`, className: 'dpwa-contact-card' },
        h(Avatar, { name: item.name, jid: item.jid, group: item.kind === 'group', accountId: account.botId }),
        h('div', { className: 'dpwa-contact-main' },
          h('div', { className: 'dpwa-contact-name' }, item.name || item.jid),
          h('div', { className: 'dpwa-contact-sub' },
            item.kind === 'group'
              ? `${t('contacts.group')}${item.participants ? ` · ${t('contacts.members', { count: item.participants })}` : ''}`
              : shortJid(item.jid))),
        h('button', {
          type: 'button', className: 'dpwa-btn is-small',
          onClick: () => onOpenChat({ jid: item.jid, name: item.name, kind: item.kind }),
        }, t('common.chat'))))));
}

function MediaCard({ t, accountId, item, onOpenChat, onToast, onOpenMedia }) {
  const media = item.media || {};
  const path = `/accounts/${accountId}/messages/${encodeURIComponent(item.chatJid)}/${encodeURIComponent(item.id)}/media`;
  const fallbackName = media.name || `${item.type}${item.id.slice(0, 6)}`;
  const label = t(`chat.label.${item.type}`) || item.type;
  const unavailable = media.error === 'media-unavailable';
  const previewable = ['image', 'sticker', 'video', 'audio'].includes(item.type);
  const isVisual = item.type === 'image' || item.type === 'sticker';
  const clickable = previewable && !unavailable;
  const canOpen = !unavailable && (previewable || item.type === 'document');
  const { ref, url, loading, error, retry } = useMediaUrl(path, {
    auto: clickable, available: !unavailable,
  });

  const openViewer = useCallback(() => {
    if (!canOpen) return;
    onOpenMedia({ accountId, path, type: item.type, name: fallbackName, size: media.size, mimetype: media.mimetype || '' });
  }, [accountId, path, item.type, fallbackName, media.size, media.mimetype, canOpen, onOpenMedia]);

  const download = useCallback(async () => {
    try { await api.download(path, fallbackName); } catch (cause) { onToast(cause?.message || t('common.error')); }
  }, [path, fallbackName, onToast, t]);

  return h('article', { className: 'dpwa-media-card', ref },
    h('div', {
      className: cx('dpwa-media-thumb', clickable && 'is-clickable'),
      role: clickable ? 'button' : undefined,
      tabIndex: clickable ? 0 : undefined,
      onClick: clickable ? openViewer : undefined,
      onKeyDown: clickable ? (event) => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openViewer(); }
      } : undefined,
    },
    unavailable ? h('span', null, t('media.unavailable'))
      : loading ? h('span', null, t('common.loading'))
        : error ? h('span', { className: 'dpwa-media-thumb-error' },
          t('media.previewUnavailable'),
          h('button', {
            type: 'button', className: 'dpwa-btn is-small',
            onClick: (event) => { event.stopPropagation(); retry(); },
          }, t('media.retry')))
          : url && isVisual ? h('img', { src: url, alt: media.name || label })
            : url && item.type === 'video' ? h(React.Fragment, null,
              h('video', { src: url, muted: true, playsInline: true, preload: 'metadata' }),
              h('span', { className: 'dpwa-media-play', 'aria-hidden': true }, '▶'))
            : url && item.type === 'audio' ? h('audio', {
              src: url, controls: true, onClick: (event) => event.stopPropagation(),
            })
              : h('span', null, label)),
    h('div', { className: 'dpwa-media-card-body' },
      h('div', { className: 'dpwa-media-card-title' }, item.text || media.name || label),
      h('div', { className: 'dpwa-media-card-sub' },
        `${t('media.from', { chat: item.chatName || shortJid(item.chatJid) })} · ${fmtListTime(item.timestamp, t)}${media.size ? ` · ${fmtBytes(media.size)}` : ''}`),
      h('div', { className: 'dpwa-media-card-actions' },
        !unavailable && item.type === 'document' ? h('button', { type: 'button', className: 'dpwa-btn is-small', onClick: openViewer }, t('common.open')) : null,
        !unavailable ? h('button', { type: 'button', className: 'dpwa-btn is-small', onClick: download }, t('common.download')) : null,
        h('button', {
          type: 'button', className: 'dpwa-btn is-small',
          onClick: () => onOpenChat({ jid: item.chatJid, name: item.chatName || shortJid(item.chatJid), kind: item.chatJid.endsWith('@g.us') ? 'group' : 'direct' }),
        }, t('common.chat')))));
}

function MediaTab({ t, account, onOpenChat, onToast, onOpenMedia }) {
  const [kind, setKind] = useState('all');
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');
  const [result, setResult] = useState({ messages: [], hasMore: false });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query.trim()), 250);
    return () => clearTimeout(timer);
  }, [query]);

  const load = useCallback(async (silent = false) => {
    if (!account) { setResult({ messages: [], hasMore: false }); return; }
    if (!silent) setLoading(true);
    try {
      const kindQuery = kind === 'all' ? '' : `&kind=${encodeURIComponent(kind)}`;
      const nameQuery = debounced ? `&q=${encodeURIComponent(debounced)}` : '';
      const value = await api.request(`/accounts/${account.botId}/media?limit=60${kindQuery}${nameQuery}`);
      setResult({ messages: value.messages || [], hasMore: value.hasMore === true });
    } catch (cause) {
      if (!silent) onToast(cause?.message || t('common.error'));
    } finally {
      if (!silent) setLoading(false);
    }
  }, [account?.botId, kind, debounced, onToast, t]);

  useEffect(() => { void load(false); }, [load]);
  useEffect(() => { setResult({ messages: [], hasMore: false }); }, [account?.botId]);

  if (!account) return h('div', { className: 'dpwa-empty' }, t('accounts.empty'));

  const loadMore = async () => {
    const before = result.messages.at(-1)?.timestamp;
    if (before === undefined) return;
    setLoading(true);
    try {
      const kindQuery = kind === 'all' ? '' : `&kind=${encodeURIComponent(kind)}`;
      const nameQuery = debounced ? `&q=${encodeURIComponent(debounced)}` : '';
      const value = await api.request(`/accounts/${account.botId}/media?limit=60${kindQuery}${nameQuery}&before=${encodeURIComponent(before)}`);
      setResult(previous => ({ messages: [...previous.messages, ...(value.messages || [])], hasMore: value.hasMore === true }));
    } catch (cause) {
      onToast(cause?.message || t('common.error'));
    } finally {
      setLoading(false);
    }
  };

  return h(PanelBox, null,
    h('div', { className: 'dpwa-panel-head' },
      h('h2', { className: 'dpwa-panel-title' }, t('media.title')),
      h('button', { type: 'button', className: 'dpwa-btn is-small', onClick: () => void load(false) }, t('common.refresh'))),
    h('div', { className: 'dpwa-media-search' },
      h(IconSearch, { size: 15 }),
      h('input', {
        className: 'dpwa-thread-search-input',
        value: query,
        placeholder: t('media.searchPlaceholder'),
        'aria-label': t('media.searchPlaceholder'),
        onChange: event => setQuery(event.target.value),
        onKeyDown: (event) => { if (event.key === 'Escape') setQuery(''); },
      })),
    h('div', { className: 'dpwa-filter-row', role: 'tablist', 'aria-label': t('media.title') },
      ['all', ...MEDIA_KINDS].map(value => h('button', {
        key: value, type: 'button',
        className: cx('dpwa-chip', kind === value && 'is-active'),
        onClick: () => setKind(value),
      }, value === 'all' ? t('media.all') : t(`chat.label.${value}`)))),
    loading && result.messages.length === 0 ? h('div', { className: 'dpwa-empty' }, t('common.loading')) : null,
    !loading && result.messages.length === 0 ? h('div', { className: 'dpwa-empty' }, t('media.empty')) : null,
    h('div', { className: 'dpwa-media-grid' },
      result.messages.map(item => h(MediaCard, {
        key: `${item.chatJid}-${item.id}`, t, accountId: account.botId, item, onOpenChat, onToast, onOpenMedia,
      }))),
    result.hasMore ? h('div', { style: { marginTop: 14, textAlign: 'center' } },
      h('button', { type: 'button', className: 'dpwa-btn is-small', disabled: loading, onClick: loadMore },
        loading ? t('common.loading') : t('chat.loadOlder'))) : null);
}

function AccountsTab({
  t, accounts, provisioning, onStartProvision, onCancelProvision, onReconnect, onRemove,
}) {
  const [busyId, setBusyId] = useState(null);
  const activeProvision = provisioning && ['starting', 'pending', 'connecting'].includes(provisioning.status);

  const handleReconnect = async (botId) => {
    setBusyId(botId);
    try { await onReconnect(botId); } finally { setBusyId(null); }
  };
  const handleRemove = async (botId) => {
    if (!window.confirm(t('accounts.removeConfirm'))) return;
    setBusyId(botId);
    try { await onRemove(botId); } finally { setBusyId(null); }
  };

  return h(PanelBox, null,
    h('div', { className: 'dpwa-panel-head' },
      h('h2', { className: 'dpwa-panel-title' }, t('accounts.title')),
      h('button', {
        type: 'button', className: 'dpwa-btn is-primary', disabled: activeProvision,
        onClick: () => void onStartProvision(),
      }, t('accounts.add'))),
    accounts.length === 0 && !provisioning ? h('div', { className: 'dpwa-empty' }, t('accounts.empty')) : null,
    h('div', { className: 'dpwa-accounts' },
      provisioning ? h('div', { className: 'dpwa-account-card', 'aria-live': 'polite' },
        h('div', { className: 'dpwa-account-head' },
          h('div', { className: 'dpwa-account-name' }, t('accounts.add')),
          h('span', { className: cx('dpwa-badge', activeProvision ? 'is-warn' : provisioning.status === 'connected' ? 'is-ok' : 'is-err') },
            activeProvision ? t('status.connecting') : provisioning.status === 'failed' ? t('status.error') : provisioning.status)),
        provisioning.qrCodeDataUrl
          ? h('div', { className: 'dpwa-qr-box' },
            h('img', { src: provisioning.qrCodeDataUrl, alt: 'WhatsApp QR', width: 220, height: 220 }),
            h('span', null, t('accounts.scanHint')))
          : h('div', { className: 'dpwa-qr-box' }, h('span', null, activeProvision ? t('status.connecting') : t('common.loading'))),
        provisioning.error?.message ? h('div', { className: 'dpwa-small', style: { color: 'var(--dsw-alias-state-danger-primary, #c53030)' } }, provisioning.error.message) : null,
        h('div', { className: 'dpwa-account-actions' },
          activeProvision && provisioning.attemptId
            ? h('button', { type: 'button', className: 'dpwa-btn is-small', onClick: () => void onCancelProvision() }, t('accounts.cancel'))
            : null,
          !activeProvision
            ? h('button', { type: 'button', className: 'dpwa-btn is-small is-primary', onClick: () => void onStartProvision() }, t('accounts.retryQr'))
            : null)) : null,
      accounts.map(account => h('article', { key: account.botId, className: 'dpwa-account-card' },
        h('div', { className: 'dpwa-account-head' },
          h(Avatar, { name: account.name, jid: account.accountJid, accountId: account.botId }),
          h('div', { className: 'dpwa-account-name' }, account.name || t('chat.unnamed')),
          h(StatusBadge, { state: account.state, t })),
        h('dl', { className: 'dpwa-account-meta' },
          h('dt', null, t('accounts.name')),
          h('dd', null, account.name || '—'),
          h('dt', null, t('accounts.jid')),
          h('dd', null, account.accountJid || '—'),
          h('dt', null, 'Bot ID'),
          h('dd', null, h('code', null, account.botId)),
          h('dt', null, t('accounts.stats')),
          h('dd', null, `${account.stats?.messagesReceived ?? 0} ↓ / ${account.stats?.messagesSent ?? 0} ↑`)),
        account.error?.message ? h('div', { className: 'dpwa-small', style: { color: 'var(--dsw-alias-state-danger-primary, #c53030)' } }, account.error.message) : null,
        account.qrCodeDataUrl ? h('div', { className: 'dpwa-qr-box' },
          h('img', { src: account.qrCodeDataUrl, alt: 'QR', width: 220, height: 220 }),
          h('span', null, t('accounts.scanHint'))) : null,
        h('div', { className: 'dpwa-account-actions' },
          h('button', {
            type: 'button', className: 'dpwa-btn is-small', disabled: busyId === account.botId,
            onClick: () => void handleReconnect(account.botId),
          }, t('accounts.reconnect')),
          h('button', {
            type: 'button', className: 'dpwa-btn is-small is-danger', disabled: busyId === account.botId,
            onClick: () => void handleRemove(account.botId),
          }, t('accounts.remove')))))));
}

function SettingsTab({ t, onToast }) {
  const [token, setToken] = useState('');
  const [showToken, setShowToken] = useState(false);
  const [info, setInfo] = useState(null);
  const [rotating, setRotating] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const value = await api.loadToken();
        if (!cancelled) setToken(value);
        const settingsInfo = await api.request('/settings');
        if (!cancelled) setInfo(settingsInfo);
      } catch (cause) {
        if (!cancelled) onToast(cause?.message || t('common.error'));
      }
    })();
    return () => { cancelled = true; };
  }, [onToast, t]);

  const copyToken = async () => {
    try {
      await navigator.clipboard.writeText(token);
      onToast(t('common.copied'));
    } catch {
      onToast(t('common.error'));
    }
  };

  const rotate = async () => {
    if (!window.confirm(t('settings.rotateConfirm'))) return;
    setRotating(true);
    try {
      const value = await api.rotateToken();
      setToken(value);
      onToast(t('settings.tokenRotated'));
    } catch (cause) {
      onToast(cause?.message || t('common.error'));
    } finally {
      setRotating(false);
    }
  };

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const endpoint = `${origin}${info?.apiBase || '/api/personal-whatsapp/v1'}`;

  return h(PanelBox, null,
    h('div', { className: 'dpwa-settings' },
      h('h2', { className: 'dpwa-panel-title' }, t('settings.title')),
      h('div', { className: 'dpwa-field' },
        h('div', { className: 'dpwa-field-label' }, t('settings.endpoint')),
        h('div', { className: 'dpwa-field-row' },
          h('input', { className: 'dpwa-input', readOnly: true, value: endpoint }),
          h('button', {
            type: 'button', className: 'dpwa-btn is-small',
            onClick: async () => { try { await navigator.clipboard.writeText(endpoint); onToast(t('common.copied')); } catch { onToast(t('common.error')); } },
          }, t('common.copy')))),
      h('div', { className: 'dpwa-field' },
        h('div', { className: 'dpwa-field-label' }, t('settings.token')),
        h('div', { className: 'dpwa-field-row' },
          h('input', { className: 'dpwa-input', readOnly: true, type: showToken ? 'text' : 'password', value: token }),
          h('button', { type: 'button', className: 'dpwa-btn is-small', onClick: () => setShowToken(value => !value) },
            showToken ? t('common.hide') : t('common.show')),
          h('button', { type: 'button', className: 'dpwa-btn is-small', onClick: copyToken }, t('common.copy')),
          h('button', { type: 'button', className: 'dpwa-btn is-small is-danger', disabled: rotating, onClick: rotate },
            rotating ? t('common.loading') : t('settings.rotate')))),
      h('p', { className: 'dpwa-hint' }, t('settings.hint')),
      h('div', { className: 'dpwa-field' },
        h('div', { className: 'dpwa-field-label' }, t('settings.dataDir')),
        h('input', { className: 'dpwa-input', readOnly: true, value: info?.dataDir || '—' })),
      h('div', { className: 'dpwa-field' },
        h('div', { className: 'dpwa-field-label' }, t('settings.autoStart')),
        h('div', { className: 'dpwa-hint' }, info?.autoStart ? t('settings.on') : t('settings.off')))));
}


const RAIL_ICONS = {
  chats: IconChat,
  status: IconStatus,
  contacts: IconContacts,
  media: IconMedia,
  accounts: IconAccounts,
  settings: IconSettings,
};

class DpwaErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error) { console.error('[dpwa] render crash', error); }
  render() {
    if (this.state.error) {
      const error = this.state.error;
      return h('div', { className: 'dpwa-page', style: { padding: 20, color: '#ffd0d8', overflow: 'auto', display: 'block' } },
        h('h2', null, 'WhatsApp UI error'),
        h('pre', { style: { whiteSpace: 'pre-wrap', fontSize: 12 } }, String(error?.stack || error?.message || error)));
    }
    return this.props.children;
  }
}

function WhatsappPageInner({ locale }) {
  const t = useT(locale);
  const [accountsData, setAccountsData] = useState({ accounts: [], totals: { configured: 0, connected: 0 }, provisioning: null });
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(null);
  const [botId, setBotId] = useState(() => {
    try { return localStorage.getItem('dpwa.activeBot') || ''; } catch { return ''; }
  });
  const [tab, setTab] = useState('chats');
  const [provisioning, setProvisioning] = useState(null);
  const [openRequest, setOpenRequest] = useState(null);
  const [viewer, setViewer] = useState(null);
  const [toast, setToast] = useState(null);
  const seqRef = useRef(0);

  const showToast = useCallback((message) => {
    if (!message) return;
    seqRef.current += 1;
    setToast({ id: seqRef.current, message: String(message) });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => {
      setToast(previous => (previous && previous.id === toast.id ? null : previous));
    }, 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  const reloadAccounts = useCallback(async (silent = false) => {
    try {
      const data = await api.request('/accounts');
      setAccountsData(data);
      setLoaded(true);
      setError(null);
      if (data.provisioning) {
        setProvisioning(previous => {
          if (previous && previous.attemptId === data.provisioning.attemptId) {
            return { ...data.provisioning, qrCodeDataUrl: data.provisioning.qrCodeDataUrl || previous.qrCodeDataUrl };
          }
          return data.provisioning;
        });
      }
      return data;
    } catch (cause) {
      setLoaded(true);
      if (!silent) setError(cause);
      return null;
    }
  }, []);

  useEffect(() => { void reloadAccounts(false); }, [reloadAccounts]);
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') void reloadAccounts(true);
    }, 8000);
    return () => clearInterval(timer);
  }, [reloadAccounts]);

  const accounts = accountsData.accounts || [];
  const activeAccount = useMemo(() => accounts.find(account => account.botId === botId) || null, [accounts, botId]);

  useEffect(() => {
    if (accounts.length === 0) return;
    if (!accounts.some(account => account.botId === botId)) {
      const next = accounts.find(account => account.connected) || accounts[0];
      setBotId(next.botId);
    }
  }, [accounts, botId]);

  useEffect(() => {
    if (!botId) return;
    try { localStorage.setItem('dpwa.activeBot', botId); } catch { /* ignore */ }
  }, [botId]);

  useEffect(() => {
    if (!provisioning?.attemptId) return undefined;
    if (!['starting', 'pending', 'connecting'].includes(provisioning.status)) return undefined;
    let cancelled = false;
    const tick = async () => {
      try {
        const value = await api.request(`/accounts/provision/${provisioning.attemptId}`);
        if (cancelled) return;
        if (value.status === 'connected') {
          setProvisioning(null);
          await reloadAccounts(true);
          if (value.botId) setBotId(value.botId);
        } else {
          setProvisioning(value);
        }
      } catch (cause) {
        if (!cancelled) {
          setProvisioning(previous => previous
            ? { ...previous, status: 'failed', error: { code: 'provision-poll-failed', message: cause?.message || String(cause) } }
            : previous);
        }
      }
    };
    const timer = setInterval(tick, 1200);
    return () => { cancelled = true; clearInterval(timer); };
  }, [provisioning?.attemptId, provisioning?.status, reloadAccounts]);

  const startProvision = useCallback(async () => {
    try {
      const value = await api.request('/accounts/provision', { method: 'POST', body: {} });
      setProvisioning(value);
    } catch (cause) {
      showToast(cause?.message || t('common.error'));
    }
  }, [showToast]);

  const cancelProvision = useCallback(async () => {
    if (!provisioning?.attemptId) { setProvisioning(null); return; }
    try {
      const value = await api.request(`/accounts/provision/${provisioning.attemptId}/cancel`, { method: 'POST', body: {} });
      setProvisioning(value);
    } catch (cause) {
      showToast(cause?.message || t('common.error'));
      setProvisioning(null);
    }
  }, [provisioning?.attemptId, showToast]);

  const reconnectAccount = useCallback(async (id) => {
    try {
      const account = await api.request(`/accounts/${id}/reconnect`, { method: 'POST', body: {} });
      showToast(`${account.name} · ${t(`status.${account.state}`)}`);
      await reloadAccounts(true);
    } catch (cause) {
      showToast(cause?.message || t('common.error'));
    }
  }, [reloadAccounts, showToast]);

  const removeAccount = useCallback(async (id) => {
    try {
      await api.request(`/accounts/${id}`, { method: 'DELETE' });
      await reloadAccounts(true);
      if (botId === id) setBotId('');
    } catch (cause) {
      showToast(cause?.message || t('common.error'));
    }
  }, [reloadAccounts, showToast, botId]);

  const openChat = useCallback((chat) => {
    if (!activeAccount) return;
    const { statusReply = null, ...target } = chat || {};
    setOpenRequest({ botId: activeAccount.botId, chat: target, statusReply, nonce: Date.now() });
    setTab('chats');
  }, [activeAccount]);

  const handleOpenRequestHandled = useCallback(() => setOpenRequest(null), []);
  const openMedia = useCallback((media) => setViewer(media), []);

  let content;
  if (!loaded) {
    content = h('div', { className: 'dpwa-empty' }, t('common.loading'));
  } else if (tab === 'chats') {
    content = h(ChatsTab, {
      t, account: activeAccount, openRequest, onOpenRequestHandled: handleOpenRequestHandled,
      onToast: showToast, onOpenMedia: openMedia,
    });
  } else if (tab === 'status') {
    content = h(StatusTab, { t, account: activeAccount, onToast: showToast, onOpenChat: openChat });
  } else if (tab === 'contacts') {
    content = h(ContactsTab, { t, account: activeAccount, onOpenChat: openChat, onToast: showToast });
  } else if (tab === 'media') {
    content = h(MediaTab, { t, account: activeAccount, onOpenChat: openChat, onToast: showToast, onOpenMedia: openMedia });
  } else if (tab === 'accounts') {
    content = h(AccountsTab, {
      t,
      accounts,
      provisioning,
      onStartProvision: startProvision,
      onCancelProvision: cancelProvision,
      onReconnect: reconnectAccount,
      onRemove: removeAccount,
    });
  } else {
    content = h(SettingsTab, { t, onToast: showToast });
  }

  const connectedCount = accounts.filter(account => account.connected).length;

  return h('div', {
    className: 'dpwa-page',
    style: { '--dpwa-bg-app': `url(${bgApp})`, '--dpwa-bg-thread': `url(${bgThread})` },
  },
  h('div', { className: 'dpwa-page-glow', 'aria-hidden': true }),
  h('aside', { className: 'dpwa-rail', 'aria-label': t('title') },
    h('div', { className: 'dpwa-rail-logo', 'aria-hidden': true },
      h(IconWhatsapp, { size: 26 }),
      h(IconSparkle, { size: 10, className: 'dpwa-rail-sparkle' })),
    h('nav', { className: 'dpwa-rail-nav' },
      TABS.map((key) => {
        const Icon = RAIL_ICONS[key] || IconChat;
        return h('button', {
          key,
          type: 'button',
          className: cx('dpwa-rail-btn', tab === key && 'is-active'),
          title: t(`tab.${key}`),
          'aria-label': t(`tab.${key}`),
          'aria-current': tab === key ? 'page' : undefined,
          onClick: () => setTab(key),
        }, h(Icon, { size: 20 }), h('span', { className: 'dpwa-rail-tip' }, t(`tab.${key}`)));
      })),
    h('div', { className: 'dpwa-rail-foot' },
      h('div', {
        className: cx('dpwa-rail-status', connectedCount > 0 ? 'is-online' : 'is-offline'),
        title: connectedCount > 0 ? `${connectedCount} ${t('status.connected')}` : t('status.offline'),
        'aria-hidden': true,
      }))),
  h('div', { className: 'dpwa-main' },
    h('header', { className: 'dpwa-topbar' },
      h(PanelOrnaments, { variant: 'topbar' }),
      h('div', { className: 'dpwa-brand' },
        h('span', { className: 'dpwa-brand-mark', 'aria-hidden': true }, h(IconWhatsapp, { size: 20 })),
        h('div', { className: 'dpwa-brand-text' },
          h('div', { className: 'dpwa-brand-title' }, t('title')),
          h('div', { className: 'dpwa-brand-sub' }, activeAccount
            ? `${activeAccount.name || t('chat.unnamed')} · ${t(`status.${activeAccount.state}`)}`
            : t('accounts.empty')))),
      h('div', { className: 'dpwa-topbar-right' },
        accounts.length > 0 ? h('div', { className: 'dpwa-account-pill' },
          h('span', { className: cx('dpwa-status-dot', activeAccount?.connected ? 'is-online' : 'is-offline') }),
          h('select', {
            className: 'dpwa-select dpwa-account-select',
            'aria-label': t('account.selectLabel'),
            value: activeAccount?.botId || '',
            onChange: event => setBotId(event.target.value),
          },
          !activeAccount ? h('option', { value: '', disabled: true }, t('common.loading')) : null,
          accounts.map(account => h('option', { key: account.botId, value: account.botId },
            `${account.name} · ${t(`status.${account.state}`)}`)))) : null,
        h('button', {
          type: 'button', className: 'dpwa-refresh-btn', title: t('common.refresh'), 'aria-label': t('common.refresh'),
          onClick: () => void reloadAccounts(false),
        }, h(IconRefresh, { size: 16 })))),
    error ? h('div', { className: 'dpwa-error-banner', role: 'alert' },
      h('span', null, t('errors.dashboard', { message: error?.message || String(error) })),
      h('button', { type: 'button', className: 'dpwa-btn is-small', onClick: () => void reloadAccounts(false) }, t('common.retry'))) : null,
    h('div', { className: 'dpwa-content' }, content)),
  viewer ? h(MediaOverlay, {
    t, media: viewer, onClose: () => setViewer(null), onToast: showToast,
  }) : null,
  toast ? h('div', { className: 'dpwa-toast', role: 'status' }, h(IconSparkle, { size: 13 }), h('span', null, toast.message)) : null);
}

export function WhatsappPage(props) {
  return h(DpwaErrorBoundary, null, h(WhatsappPageInner, props));
}
