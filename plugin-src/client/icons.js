import * as React from 'react';

const h = React.createElement;

function make(paths, { viewBox = '0 0 24 24', fill = false } = {}) {
  return function Icon({ size = 18, className = '', ...rest }) {
    return h('svg', {
      width: size, height: size, viewBox, className, 'aria-hidden': true, focusable: false,
      fill: fill ? 'currentColor' : 'none',
      stroke: fill ? 'none' : 'currentColor',
      strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round',
      ...rest,
    }, paths.map((d, index) => (typeof d === 'string'
      ? h('path', { key: index, d })
      : h(d.tag, { key: index, ...d.attrs }))));
  };
}

export const IconChat = make(['M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 4v-4h0A2.5 2.5 0 0 1 4 13.5v-8Z']);
export const IconStatus = make([{ tag: 'circle', attrs: { cx: 12, cy: 12, r: 8 } }, { tag: 'circle', attrs: { cx: 12, cy: 12, r: 3.2 } }, 'M12 2v2M12 20v2M2 12h2M20 12h2']);
export const IconContacts = make([{ tag: 'circle', attrs: { cx: 12, cy: 8, r: 3.5 } }, 'M5 20c.8-3.4 3.5-5.5 7-5.5s6.2 2.1 7 5.5']);
export const IconMedia = make(['M3 6.5A2.5 2.5 0 0 1 5.5 4h13A2.5 2.5 0 0 1 21 6.5v11a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5v-11Z', { tag: 'circle', attrs: { cx: 8.5, cy: 9.5, r: 1.6 } }, 'm4 17 5-5 3.5 3.5L16 12l4 4.5']);
export const IconAccounts = make([{ tag: 'circle', attrs: { cx: 12, cy: 12, r: 8.5 } }, { tag: 'circle', attrs: { cx: 12, cy: 9, r: 2.8 } }, 'M6.5 18.2c1.2-2.2 3.1-3.4 5.5-3.4s4.3 1.2 5.5 3.4']);
export const IconSettings = make([{ tag: 'circle', attrs: { cx: 12, cy: 12, r: 3 } }, 'M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.56V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.11-1.56 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.56-1.03H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.65 8.9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34H9a1.7 1.7 0 0 0 1.03-1.56V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1.03 1.56 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87V9a1.7 1.7 0 0 0 1.56 1.03H21a2 2 0 1 1 0 4h-.09A1.7 1.7 0 0 0 19.4 15Z']);
export const IconSearch = make([{ tag: 'circle', attrs: { cx: 11, cy: 11, r: 6.5 } }, 'm16 16 4.5 4.5']);
export const IconInfo = make([{ tag: 'circle', attrs: { cx: 12, cy: 12, r: 9 } }, 'M12 11v6M12 7.5v.5']);
export const IconPin = make(['M9 4h6l-1 6 3 3v2H7v-2l3-3-1-6Z', 'M12 15v6']);
export const IconArchive = make(['M3 5.5A1.5 1.5 0 0 1 4.5 4h15A1.5 1.5 0 0 1 21 5.5v2A1.5 1.5 0 0 1 19.5 9h-15A1.5 1.5 0 0 1 3 7.5v-2Z', 'M5 9v9.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V9', 'M9.5 13h5']);
export const IconMore = make([{ tag: 'circle', attrs: { cx: 5, cy: 12, r: 1.3, fill: 'currentColor', stroke: 'none' } }, { tag: 'circle', attrs: { cx: 12, cy: 12, r: 1.3, fill: 'currentColor', stroke: 'none' } }, { tag: 'circle', attrs: { cx: 19, cy: 12, r: 1.3, fill: 'currentColor', stroke: 'none' } }]);
export const IconClose = make(['M6 6l12 12M18 6 6 18']);
export const IconPlus = make(['M12 5v14M5 12h14']);
export const IconRefresh = make(['M20 11a8 8 0 1 0-2.3 6.4', 'M20 5v6h-6']);
export const IconEmoji = make([{ tag: 'circle', attrs: { cx: 12, cy: 12, r: 9 } }, 'M8.5 14.2c.9 1.4 2.1 2.1 3.5 2.1s2.6-.7 3.5-2.1', { tag: 'circle', attrs: { cx: 9, cy: 9.8, r: 1, fill: 'currentColor', stroke: 'none' } }, { tag: 'circle', attrs: { cx: 15, cy: 9.8, r: 1, fill: 'currentColor', stroke: 'none' } }]);
export const IconAttach = make(['M21 11.5 12.5 20a5 5 0 0 1-7-7l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.7 1.7 0 0 1-2.4-2.4l7.8-7.8']);
export const IconSend = make(['M20.5 3.5 3.5 10.2l6.8 3 3 6.8 7.2-16.5Z', 'm10.3 13.2 4.7-4.7']);
export const IconReply = make(['M9 14 4 9l5-5', 'M4 9h9a7 7 0 0 1 7 7v3']);
export const IconForward = make(['M13 5l7 6-7 6v-4H8a4 4 0 0 0-4 4v-3a6 6 0 0 1 6-6h3V5Z']);
export const IconTrash = make(['M4 7h16', 'M9 7V4.5h6V7', 'M6.5 7 7.5 20h9L17.5 7', 'M10 11v5M14 11v5']);
export const IconEdit = make(['M4 20h4l10-10-4-4L4 16v4Z', 'm13.5 6.5 4 4']);
export const IconDownload = make(['M12 4v11', 'm7.5 10.5 4.5 4.5 4.5-4.5', 'M5 20h14']);
export const IconCheck = make(['m5 12.5 4.5 4.5L19 7.5']);
export const IconChevron = make(['m9 6 6 6-6 6']);
export const IconBack = make(['m15 6-6 6 6 6']);
export const IconMicrophone = make(['M12 15a3.5 3.5 0 0 0 3.5-3.5v-5a3.5 3.5 0 0 0-7 0v5A3.5 3.5 0 0 0 12 15Z', 'M5.5 11.5a6.5 6.5 0 0 0 13 0', 'M12 18v3M9 21h6']);
export const IconCamera = make(['M4 8h3l1.5-2.5h7L17 8h3a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 20 19H4a1.5 1.5 0 0 1-1.5-1.5v-8A1.5 1.5 0 0 1 4 8Z', { tag: 'circle', attrs: { cx: 12, cy: 13, r: 3.2 } }]);
export const IconStar = make(['m12 3.5 2.6 5.4 6 .8-4.3 4.2 1 5.9-5.3-2.8-5.3 2.8 1-5.9L3.4 9.7l6-.8L12 3.5Z'], { fill: true });
export const IconSparkle = make(['M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z', 'M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z'], { fill: true });
export const IconClock = make([{ tag: 'circle', attrs: { cx: 12, cy: 12, r: 9 } }, 'M12 7v5l3.5 2']);
export const IconEye = make(['M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z', { tag: 'circle', attrs: { cx: 12, cy: 12, r: 3 } }]);
export const IconLogout = make(['M9 4H5.5A1.5 1.5 0 0 0 4 5.5v13A1.5 1.5 0 0 0 5.5 20H9', 'M14 8l4 4-4 4', 'M18 12H9']);
export const IconWhatsapp = make(['M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3Z', 'M8.8 8.3c.4 2.7 2.8 5.1 5.6 5.8l1.3-1.7-2.2-1-.8.8c-1-.4-1.8-1.2-2.2-2.2l.8-.8-1-2.1-1.5 1.2Z']);

export const IconQr = make(['M4 4h6v6H4V4ZM14 4h6v6h-6V4ZM4 14h6v6H4v-6Z', 'M14 14h2v2h-2zM18 14h2v2h-2zM14 18h2v2h-2zM18 18h2v2h-2z'], { fill: true });
