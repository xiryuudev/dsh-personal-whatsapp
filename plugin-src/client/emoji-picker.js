import * as React from 'react';

import { EMOJI_CATEGORIES, EMOJIS } from './emoji-data.js';
import { IconClose, IconSearch } from './icons.js';

const h = React.createElement;
const { useState, useEffect, useMemo, useRef, useCallback } = React;
const RECENT_KEY = 'dpwa.emojiRecent';
const MAX_RECENT = 24;
export const QUICK_REACTIONS = ['👍', '❤️', '😂', '😮', '😢', '🙏'];

const INDEX = EMOJIS.map(([emoji, label, tags, group]) => ({
  emoji,
  label,
  group,
  haystack: `${label} ${tags}`.toLowerCase(),
}));

const CATEGORY_ORDER = Object.keys(EMOJI_CATEGORIES).map(Number);

function readRecent() {
  try {
    const raw = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    return Array.isArray(raw) ? raw.filter(item => typeof item === 'string').slice(0, MAX_RECENT) : [];
  } catch {
    return [];
  }
}

function rememberRecent(emoji) {
  try {
    const next = [emoji, ...readRecent().filter(item => item !== emoji)].slice(0, MAX_RECENT);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    return next;
  } catch {
    return [];
  }
}

export function EmojiPicker({ t, onPick, onClose, title, focusKey }) {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState(CATEGORY_ORDER[0]);
  const [recent, setRecent] = useState(readRecent);
  const inputRef = useRef(null);
  const gridRef = useRef(null);

  useEffect(() => {
    const el = inputRef.current;
    if (el) el.focus();
  }, [focusKey]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onClose?.();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  const normalized = query.trim().toLowerCase();
  const results = useMemo(() => {
    if (!normalized) return null;
    const tokens = normalized.split(/\s+/).filter(Boolean);
    const out = [];
    for (const item of INDEX) {
      if (tokens.every(token => item.haystack.includes(token))) {
        out.push(item);
        if (out.length >= 240) break;
      }
    }
    return out;
  }, [normalized]);

  const visible = useMemo(() => {
    if (results) return results;
    return INDEX.filter(item => item.group === group);
  }, [results, group]);

  const pick = useCallback((emoji) => {
    setRecent(rememberRecent(emoji));
    onPick(emoji);
  }, [onPick]);

  const onSearchKeyDown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      const first = (results || visible)[0];
      if (first) pick(first.emoji);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      gridRef.current?.querySelector('button')?.focus();
    }
  };

  return h('div', { className: 'dpwa-emoji-panel', role: 'dialog', 'aria-label': title || t('emoji.title') },
    h('div', { className: 'dpwa-emoji-head' },
      h('div', { className: 'dpwa-emoji-search' },
        h(IconSearch, { size: 15 }),
        h('input', {
          ref: inputRef,
          className: 'dpwa-emoji-input',
          type: 'text',
          value: query,
          placeholder: t('emoji.search'),
          'aria-label': t('emoji.search'),
          onChange: event => setQuery(event.target.value),
          onKeyDown: onSearchKeyDown,
        })),
      h('button', { type: 'button', className: 'dpwa-icon-plain', 'aria-label': t('common.close'), onClick: onClose }, h(IconClose, { size: 15 }))),
    (!results && recent.length > 0) ? h('div', { className: 'dpwa-emoji-recent' },
      h('div', { className: 'dpwa-emoji-label' }, t('emoji.recent')),
      h('div', { className: 'dpwa-emoji-grid is-recent' },
        recent.map(emoji => h('button', {
          key: `recent-${emoji}`, type: 'button', className: 'dpwa-emoji-btn', title: emoji,
          onClick: () => pick(emoji),
        }, emoji)))) : null,
    h('div', { className: 'dpwa-emoji-cats', role: 'tablist' },
      CATEGORY_ORDER.map(id => h('button', {
        key: id, type: 'button', role: 'tab',
        'aria-selected': !results && group === id,
        className: `dpwa-emoji-cat${!results && group === id ? ' is-active' : ''}`,
        onClick: () => { setQuery(''); setGroup(id); },
      }, EMOJI_CATEGORIES[id]))),
    h('div', { className: 'dpwa-emoji-body' },
      results && results.length === 0 ? h('div', { className: 'dpwa-emoji-empty' }, t('emoji.empty')) : null,
      results ? h('div', { className: 'dpwa-emoji-label' }, `${results.length} ${t('emoji.results')}`) : null,
      h('div', { className: 'dpwa-emoji-grid', ref: gridRef },
        visible.map((item) => h('button', {
          key: `${item.emoji}-${item.group}`,
          type: 'button',
          className: 'dpwa-emoji-btn',
          title: item.label,
          'aria-label': item.label,
          onClick: () => pick(item.emoji),
        }, item.emoji)))));
}

