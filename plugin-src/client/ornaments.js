import * as React from 'react';

const h = React.createElement;

const CYAN_PATHS = [
  'M4 72 L4 28 Q4 4 28 4 L72 4',
  'M12 64 C22 56, 34 51, 48 53 C41 46, 35 37, 33 26',
  'M64 12 C56 22, 51 34, 53 48 C46 41, 37 35, 26 33',
  'M20 20 C40 17, 60 26, 64 44 C67 56, 56 64, 47 59 C39 54, 39 44, 47 42 C52 41, 55 45, 53 49',
  'M88 6 C102 8, 114 15, 124 27',
  'M6 88 C8 102, 15 114, 27 124',
  'M78 78 C86 82, 92 88, 96 96',
];

const GOLD_PATHS = [
  'M6 40 C14 28, 26 20, 40 16',
  'M36 8 C48 6, 60 8, 70 12',
  'M10 32 C16 38, 24 38, 28 32',
  'M56 56 C66 54, 78 56, 90 62',
  'M122 10 C130 14, 136 20, 140 28',
  'M10 122 C14 130, 20 136, 28 140',
];

const GOLD_DOTS = [
  [118, 22, 1.8], [22, 118, 1.8], [96, 54, 1.3], [54, 96, 1.3],
  [104, 72, 1.1], [72, 104, 1.1], [134, 46, 1.4], [46, 134, 1.4],
];

const CYAN_DOTS = [
  [136, 70, 1.2], [70, 136, 1.2], [12, 96, 1.1], [96, 12, 1.1], [144, 96, 1], [96, 144, 1],
];

function CornerSvg({ className }) {
  return h('svg', {
    className: `dpwa-orn ${className || ''}`.trim(),
    viewBox: '0 0 160 160',
    fill: 'none',
    'aria-hidden': true,
    focusable: false,
  },
  h('g', { className: 'dpwa-orn-cyan', strokeWidth: 1.35, strokeLinecap: 'round', strokeLinejoin: 'round' },
    CYAN_PATHS.map((d) => h('path', { key: d, d }))),
  h('g', { className: 'dpwa-orn-gold', strokeWidth: 1.15, strokeLinecap: 'round', strokeLinejoin: 'round' },
    GOLD_PATHS.map((d) => h('path', { key: d, d }))),
  h('g', { className: 'dpwa-orn-gold' },
    GOLD_DOTS.map(([cx, cy, r]) => h('circle', { key: `${cx}-${cy}`, cx, cy, r, fill: 'currentColor', stroke: 'none' }))),
  h('g', { className: 'dpwa-orn-cyan' },
    CYAN_DOTS.map(([cx, cy, r]) => h('circle', { key: `${cx}-${cy}`, cx, cy, r, fill: 'currentColor', stroke: 'none' }))));
}

export function PanelOrnaments({ variant = '' }) {
  const cls = variant ? ` is-${variant}` : '';
  return h('div', { className: `dpwa-ornaments${cls}`, 'aria-hidden': true },
    h(CornerSvg, { className: 'is-tl' }),
    h(CornerSvg, { className: 'is-tr' }),
    h(CornerSvg, { className: 'is-bl' }),
    h(CornerSvg, { className: 'is-br' }));
}
