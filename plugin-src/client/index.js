import * as React from 'react';

import { api } from './api.js';
import { NS, PANEL_ID, en, id } from './locale.js';
import { installStyles } from './styles.js';
import { WhatsappPage } from './whatsapp-page.js';

export const name = 'personal-whatsapp-client';
export const inject = ['slots', 'locale'];

function SidebarIcon({ size = 16 }) {
  return React.createElement('svg', {
    'aria-hidden': true,
    focusable: false,
    width: size,
    height: size,
    viewBox: '0 0 16 16',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  },
  React.createElement('path', { d: 'M8 1.5a6.5 6.5 0 0 0-5.6 9.8L1.5 14.5l3.3-.9A6.5 6.5 0 1 0 8 1.5Z' }),
  React.createElement('path', { d: 'M5.8 5.3c.3 2 2.1 3.8 4.3 4.4l1-1.3-1.7-.8-.6.6c-.7-.3-1.2-.8-1.5-1.5l.6-.6-.8-1.6-1.3.8Z' }));
}

export function apply(ctx) {
  ctx.effect(() => ctx.locale.register(NS, { en, id }), 'personal-whatsapp: locale dictionaries');
  ctx.effect(() => {
    if (typeof ctx.locale.addLanguage !== 'function') return () => {};
    try {
      const dispose = ctx.locale.addLanguage({ id: 'id', label: 'Bahasa Indonesia', fallback: 'en' });
      return typeof dispose === 'function' ? dispose : () => {};
    } catch {
      return () => {};
    }
  }, 'personal-whatsapp: indonesian language');
  ctx.effect(() => installStyles(), 'personal-whatsapp: styles');

  const mount = (pageCtx) => {
    pageCtx.slots.inject('main', () => pageCtx.slots.register({
      name: 'main',
      key: PANEL_ID,
      locale: NS,
      inject: () => ({ locale: pageCtx.locale }),
    }, WhatsappPage));
    pageCtx.slots.inject('sidebar.panellist', () => pageCtx.slots.register({
      name: 'sidebar.panellist',
      id: PANEL_ID,
      order: 12,
      label: () => pageCtx.locale.bind(NS)('title'),
      locale: NS,
    }, SidebarIcon));
  };
  if (typeof ctx.inject === 'function') ctx.inject(['layout'], mount);
  else mount(ctx);
}
