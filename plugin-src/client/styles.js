const STYLE_ID = 'dsh-personal-whatsapp-styles';

const CSS = String.raw`
.dpwa-page {
  --dpwa-bg: #020611;
  --dpwa-panel: rgba(7, 18, 42, 0.82);
  --dpwa-panel-2: rgba(10, 26, 56, 0.72);
  --dpwa-line: rgba(112, 174, 255, 0.22);
  --dpwa-line-strong: rgba(126, 198, 255, 0.48);
  --dpwa-text: #e8f2ff;
  --dpwa-muted: #8ba8ca;
  --dpwa-dim: #627fa5;
  --dpwa-accent: #4aa8ff;
  --dpwa-accent-2: #6ee7ff;
  --dpwa-gold: #e8c47a;
  --dpwa-gold-dim: rgba(232, 196, 122, 0.42);
  --dpwa-green: #3ddc84;
  --dpwa-danger: #ff7c8a;
  position: relative;
  height: 100%;
  min-height: 0;
  box-sizing: border-box;
  display: flex;
  gap: 12px;
  padding: 12px;
  overflow: hidden;
  color: var(--dpwa-text);
  font-family: "Segoe UI", Inter, ui-sans-serif, system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif;
  background:
    radial-gradient(1100px 700px at 82% -10%, rgba(48, 112, 210, 0.32), transparent 62%),
    radial-gradient(900px 640px at -10% 105%, rgba(24, 130, 210, 0.2), transparent 60%),
    #020611;
  isolation: isolate;
}
.dpwa-page::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -2;
  background: var(--dpwa-bg-app) center / cover no-repeat;
  opacity: 0.32;
  filter: saturate(1.15);
  pointer-events: none;
}
.dpwa-page-glow {
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background:
    radial-gradient(520px 320px at 0% 0%, rgba(232, 196, 122, 0.1), transparent 70%),
    radial-gradient(640px 420px at 100% 100%, rgba(110, 231, 255, 0.1), transparent 70%),
    linear-gradient(180deg, rgba(2, 6, 17, 0.12), rgba(2, 6, 17, 0.55));
}
.dpwa-page *, .dpwa-page *::before, .dpwa-page *::after { box-sizing: border-box; }
.dpwa-page ::-webkit-scrollbar { width: 8px; height: 8px; }
.dpwa-page ::-webkit-scrollbar-track { background: transparent; }
.dpwa-page ::-webkit-scrollbar-thumb {
  background: rgba(96, 162, 240, 0.3); border-radius: 999px; border: 2px solid transparent; background-clip: padding-box;
}
.dpwa-page ::-webkit-scrollbar-thumb:hover { background: rgba(126, 200, 255, 0.5); background-clip: padding-box; }
.dpwa-page button, .dpwa-page input, .dpwa-page textarea, .dpwa-page select { font-family: inherit; }
.dpwa-page :focus-visible { outline: 2px solid rgba(232, 196, 122, 0.85); outline-offset: 2px; }

/* ---------- rail ---------- */
.dpwa-rail {
  flex: 0 0 auto; width: 68px; z-index: 3;
  display: flex; flex-direction: column; align-items: center; gap: 18px;
  padding: 14px 0 12px; border-radius: 22px;
  border: 1px solid var(--dpwa-line);
  background: linear-gradient(180deg, rgba(10, 26, 56, 0.88), rgba(3, 9, 22, 0.94));
  box-shadow: inset 0 1px 0 rgba(160, 210, 255, 0.08), 0 14px 40px rgba(0, 0, 0, 0.45), 0 0 24px rgba(38, 110, 220, 0.12);
}
.dpwa-rail-logo {
  position: relative; width: 44px; height: 44px; border-radius: 50%;
  display: grid; place-items: center; color: #f4fbff;
  background: radial-gradient(circle at 30% 25%, #43b9ff, #1d5cc8 62%, #0f2f72);
  border: 1px solid rgba(232, 196, 122, 0.7);
  box-shadow: 0 0 18px rgba(74, 168, 255, 0.5), inset 0 0 12px rgba(255, 255, 255, 0.25);
}
.dpwa-rail-sparkle { position: absolute; top: -4px; right: -5px; color: var(--dpwa-gold); filter: drop-shadow(0 0 4px rgba(232, 196, 122, 0.9)); }
.dpwa-rail-nav { display: flex; flex-direction: column; align-items: center; gap: 10px; flex: 1 1 auto; }
.dpwa-rail-btn {
  position: relative; width: 44px; height: 44px; border-radius: 50%;
  display: grid; place-items: center; cursor: pointer;
  color: #8fb2dc; background: transparent; border: 1px solid transparent;
  transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease, transform 0.15s ease;
}
.dpwa-rail-btn:hover { color: #eaf6ff; background: rgba(74, 168, 255, 0.12); border-color: rgba(120, 190, 255, 0.25); transform: translateY(-1px); }
.dpwa-rail-btn.is-active {
  color: #fff; border-color: rgba(126, 204, 255, 0.6);
  background: linear-gradient(145deg, rgba(66, 160, 255, 0.42), rgba(24, 78, 170, 0.32));
  box-shadow: 0 0 18px rgba(74, 168, 255, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.18);
}
.dpwa-rail-btn.is-active::before {
  content: ""; position: absolute; left: -12px; top: 50%; width: 4px; height: 22px; transform: translateY(-50%);
  border-radius: 4px; background: linear-gradient(180deg, var(--dpwa-gold), var(--dpwa-accent-2)); box-shadow: 0 0 10px rgba(232, 196, 122, 0.8);
}
.dpwa-rail-tip {
  position: absolute; left: 54px; top: 50%; transform: translate(-6px, -50%);
  padding: 5px 10px; border-radius: 8px; white-space: nowrap; pointer-events: none;
  font-size: 11.5px; font-weight: 600; color: #eaf4ff;
  background: rgba(6, 18, 42, 0.96); border: 1px solid var(--dpwa-line-strong);
  opacity: 0; transition: opacity 0.12s ease, transform 0.12s ease; z-index: 60;
}
.dpwa-rail-btn:hover .dpwa-rail-tip, .dpwa-rail-btn:focus-visible .dpwa-rail-tip { opacity: 1; transform: translate(0, -50%); }
.dpwa-rail-foot { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.dpwa-rail-status {
  width: 11px; height: 11px; border-radius: 50%; background: #5c7698; border: 1px solid rgba(255, 255, 255, 0.2);
}
.dpwa-rail-status.is-online { background: var(--dpwa-green); box-shadow: 0 0 10px rgba(61, 220, 132, 0.8); }
.dpwa-rail-status.is-offline { background: #7d5a68; }

/* ---------- main / topbar ---------- */
.dpwa-main { flex: 1 1 auto; min-width: 0; min-height: 0; display: flex; flex-direction: column; gap: 10px; position: relative; z-index: 2; }
.dpwa-topbar {
  flex: 0 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap;
  padding: 10px 16px; border-radius: 18px; border: 1px solid var(--dpwa-line);
  background: linear-gradient(180deg, rgba(10, 26, 56, 0.86), rgba(4, 12, 28, 0.8));
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(160, 210, 255, 0.08);
  backdrop-filter: blur(14px);
}
.dpwa-brand { display: flex; align-items: center; gap: 11px; min-width: 0; }
.dpwa-brand-mark {
  width: 38px; height: 38px; border-radius: 13px; display: grid; place-items: center; color: #f2faff;
  background: linear-gradient(145deg, #34a7ff, #1a56c8 65%, #0d2b68);
  border: 1px solid rgba(232, 196, 122, 0.55);
  box-shadow: 0 0 16px rgba(74, 168, 255, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.25);
}
.dpwa-brand-text { display: flex; flex-direction: column; min-width: 0; }
.dpwa-brand-title {
  font-size: 15px; font-weight: 750; letter-spacing: 0.5px;
  background: linear-gradient(90deg, #f4fbff, #a8dcff 55%, #e8c47a);
  -webkit-background-clip: text; background-clip: text; color: transparent;
}
.dpwa-brand-sub { font-size: 11px; color: var(--dpwa-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dpwa-topbar-right { display: flex; align-items: center; gap: 8px; margin-left: auto; flex-wrap: wrap; }
.dpwa-account-pill {
  display: flex; align-items: center; gap: 8px; padding: 5px 10px 5px 12px; border-radius: 999px;
  background: rgba(5, 16, 38, 0.85); border: 1px solid var(--dpwa-line);
  box-shadow: inset 0 0 14px rgba(74, 168, 255, 0.08);
}
.dpwa-status-dot { width: 8px; height: 8px; border-radius: 50%; flex: 0 0 auto; }
.dpwa-status-dot.is-online { background: var(--dpwa-green); box-shadow: 0 0 8px rgba(61, 220, 132, 0.85); }
.dpwa-status-dot.is-offline { background: #7c5f6d; }
.dpwa-select, .dpwa-input {
  font: inherit; font-size: 12.5px; color: var(--dpwa-text);
  background: rgba(4, 12, 28, 0.78); border: 1px solid var(--dpwa-line);
  border-radius: 10px; padding: 7px 10px; min-height: 34px; max-width: 100%;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
.dpwa-select option { background: #07152e; color: #e8f2ff; }
.dpwa-account-select { background: transparent; border: 0; padding: 2px 4px; min-height: 26px; font-size: 12px; max-width: 230px; }
.dpwa-select:focus, .dpwa-input:focus, .dpwa-input-pill:focus-within {
  border-color: rgba(232, 196, 122, 0.55); outline: none;
  box-shadow: 0 0 0 2px rgba(74, 168, 255, 0.14), inset 0 0 12px rgba(74, 168, 255, 0.08);
}
.dpwa-refresh-btn {
  width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; cursor: pointer;
  color: #b7d4f4; background: rgba(10, 28, 58, 0.7); border: 1px solid var(--dpwa-line);
  transition: transform 0.2s ease, border-color 0.15s ease, color 0.15s ease;
}
.dpwa-refresh-btn:hover { color: #fff; border-color: var(--dpwa-gold-dim); transform: rotate(35deg); }
.dpwa-error-banner {
  margin: 0; padding: 9px 12px; border-radius: 12px; font-size: 12.5px;
  display: flex; gap: 10px; align-items: center; justify-content: space-between;
  background: rgba(64, 14, 26, 0.7); border: 1px solid rgba(255, 124, 138, 0.4); color: #ffc9d0;
}
.dpwa-content { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
.dpwa-empty { padding: 28px 20px; text-align: center; color: var(--dpwa-muted); font-size: 13px; }
.dpwa-muted { color: var(--dpwa-muted) !important; }
.dpwa-small { font-size: 11.5px; }

/* ---------- buttons ---------- */
.dpwa-btn {
  appearance: none; font: inherit; font-size: 12.5px; font-weight: 600; cursor: pointer;
  color: #dbeaff; background: linear-gradient(180deg, rgba(17, 44, 88, 0.85), rgba(8, 24, 52, 0.9));
  border: 1px solid rgba(120, 180, 255, 0.32); border-radius: 10px; padding: 7px 12px; min-height: 34px;
  display: inline-flex; align-items: center; justify-content: center; gap: 6px; white-space: nowrap;
  transition: border-color 0.15s ease, background 0.15s ease, transform 0.1s ease, box-shadow 0.15s ease;
}
.dpwa-btn:hover:not(:disabled) { border-color: rgba(232, 196, 122, 0.55); background: linear-gradient(180deg, rgba(24, 60, 116, 0.92), rgba(10, 32, 70, 0.95)); }
.dpwa-btn:active:not(:disabled) { transform: translateY(1px); }
.dpwa-btn:disabled { opacity: 0.5; cursor: default; }
.dpwa-btn.is-primary {
  background: linear-gradient(135deg, #3aa7ff, #1f63d8); border-color: rgba(150, 220, 255, 0.72); color: #f6fbff;
  box-shadow: 0 4px 16px rgba(47, 140, 255, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.28); font-weight: 700;
}
.dpwa-btn.is-primary:hover:not(:disabled) { filter: brightness(1.1); }
.dpwa-btn.is-danger { color: #ffb3bc; border-color: rgba(255, 124, 138, 0.4); background: rgba(60, 16, 28, 0.6); }
.dpwa-btn.is-glass { background: rgba(12, 34, 70, 0.62); border-color: rgba(120, 180, 255, 0.26); }
.dpwa-btn.is-ghost { border-color: transparent; background: transparent; color: #9dbbdf; padding: 5px 8px; min-height: 28px; }
.dpwa-btn.is-ghost:hover:not(:disabled) { background: rgba(74, 168, 255, 0.12); border-color: transparent; color: #fff; }
.dpwa-btn.is-small { padding: 4px 9px; min-height: 28px; font-size: 11.5px; border-radius: 8px; }
.dpwa-iconbtn {
  width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; cursor: pointer; flex: 0 0 auto;
  color: #a9c8ee; background: rgba(10, 28, 58, 0.66); border: 1px solid rgba(120, 180, 255, 0.26);
  transition: color 0.15s ease, border-color 0.15s ease, background 0.15s ease, box-shadow 0.15s ease;
}
.dpwa-iconbtn:hover:not(:disabled) { color: #fff; border-color: rgba(232, 196, 122, 0.6); background: rgba(24, 60, 116, 0.85); box-shadow: 0 0 14px rgba(74, 168, 255, 0.25); }
.dpwa-iconbtn:disabled { opacity: 0.45; cursor: default; }
.dpwa-icon-plain {
  width: 28px; height: 28px; border-radius: 50%; border: 0; background: transparent; color: #9dbbdf;
  display: grid; place-items: center; cursor: pointer; flex: 0 0 auto;
}
.dpwa-icon-plain:hover { background: rgba(74, 168, 255, 0.16); color: #fff; }
.dpwa-badge {
  display: inline-flex; align-items: center; gap: 5px; font-size: 11px; font-weight: 650;
  border-radius: 999px; padding: 2px 9px; background: rgba(10, 28, 58, 0.7);
  border: 1px solid var(--dpwa-line); color: #a9c8ee; white-space: nowrap;
}
.dpwa-badge::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: currentColor; opacity: 0.8; }
.dpwa-badge.is-ok { color: #8ff2bd; border-color: rgba(61, 220, 132, 0.35); background: rgba(14, 52, 38, 0.6); }
.dpwa-badge.is-warn { color: #ffd796; border-color: rgba(232, 196, 122, 0.4); background: rgba(60, 44, 16, 0.6); }
.dpwa-badge.is-err { color: #ffb3bc; border-color: rgba(255, 124, 138, 0.4); background: rgba(64, 16, 28, 0.6); }
.dpwa-badge.is-plain::before { display: none; }

/* ---------- chats layout ---------- */
.dpwa-chats { flex: 1 1 auto; min-height: 0; display: grid; grid-template-columns: minmax(250px, 318px) minmax(0, 1fr); gap: 12px; }
.dpwa-chatlist {
  position: relative; min-height: 0; min-width: 0; display: flex; flex-direction: column;
  border-radius: 20px; border: 1px solid var(--dpwa-line); overflow: visible;
  background: linear-gradient(180deg, rgba(8, 22, 48, 0.88), rgba(3, 9, 22, 0.94));
  box-shadow: 0 14px 40px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(160, 210, 255, 0.07);
}
.dpwa-chatlist-head { flex: 0 0 auto; padding: 14px 12px 8px; display: flex; flex-direction: column; gap: 10px; }
.dpwa-chatlist-title-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 0 2px; }
.dpwa-chatlist-title {
  margin: 0; font-size: 17px; font-weight: 750; letter-spacing: 0.4px;
  display: flex; align-items: center; gap: 7px;
  background: linear-gradient(90deg, #f2f9ff, #9fdcff 60%, #e8c47a);
  -webkit-background-clip: text; background-clip: text; color: transparent;
}
.dpwa-chatlist-title::before { content: "✦"; font-size: 11px; color: var(--dpwa-gold); -webkit-text-fill-color: var(--dpwa-gold); filter: drop-shadow(0 0 5px rgba(232, 196, 122, 0.8)); }
.dpwa-newchat-btn {
  display: inline-flex; align-items: center; gap: 4px; cursor: pointer; font: inherit; font-size: 11px; font-weight: 650;
  color: #dff2ff; padding: 5px 9px; border-radius: 999px;
  border: 1px solid rgba(126, 198, 255, 0.4); background: linear-gradient(135deg, rgba(66, 160, 255, 0.3), rgba(24, 78, 170, 0.22));
  box-shadow: 0 0 12px rgba(74, 168, 255, 0.16); transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
.dpwa-newchat-btn:hover { border-color: rgba(232, 196, 122, 0.65); box-shadow: 0 0 14px rgba(232, 196, 122, 0.25); }
.dpwa-search-wrap { position: relative; display: flex; align-items: center; color: #88a9d0; }
.dpwa-search-wrap > svg { position: absolute; left: 11px; pointer-events: none; opacity: 0.8; }
.dpwa-input { width: 100%; outline: none; }
.dpwa-input::placeholder { color: #6e8cb3; }
.dpwa-chat-search { padding-left: 33px; border-radius: 12px; background: rgba(3, 11, 26, 0.78); }
.dpwa-newchat-form { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.dpwa-newchat-form .dpwa-input { flex: 1 1 100%; }
.dpwa-chatlist-items { flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 2px 8px 12px; display: flex; flex-direction: column; gap: 4px; }
.dpwa-list-label {
  display: flex; align-items: center; gap: 5px; padding: 8px 8px 2px;
  font-size: 9.5px; font-weight: 700; letter-spacing: 1.3px; text-transform: uppercase; color: rgba(232, 196, 122, 0.85);
}
.dpwa-chatitem {
  position: relative; display: flex; align-items: center; gap: 10px; min-height: 62px; padding: 8px 34px 8px 9px;
  border-radius: 15px; border: 1px solid transparent; cursor: pointer; outline: none;
  transition: background 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease, transform 0.15s ease;
  content-visibility: auto; contain-intrinsic-size: auto 62px;
}
.dpwa-chatitem:hover { background: rgba(74, 168, 255, 0.08); border-color: rgba(120, 180, 255, 0.16); }
.dpwa-chatitem.is-active {
  background: linear-gradient(135deg, rgba(40, 98, 178, 0.55), rgba(14, 40, 84, 0.72));
  border-color: rgba(232, 196, 122, 0.45);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 0 20px rgba(74, 168, 255, 0.16);
}
.dpwa-chatitem.is-active::before {
  content: ""; position: absolute; left: -1px; top: 18%; bottom: 18%; width: 3px; border-radius: 4px;
  background: linear-gradient(180deg, var(--dpwa-gold), var(--dpwa-accent-2)); box-shadow: 0 0 8px rgba(232, 196, 122, 0.8);
}
.dpwa-avatar-ring {
  flex: 0 0 auto; padding: 2px; border-radius: 50%; display: grid; place-items: center;
  background: conic-gradient(from 210deg, rgba(110, 231, 255, 0.9), rgba(74, 168, 255, 0.3), rgba(232, 196, 122, 0.85), rgba(110, 231, 255, 0.9));
  box-shadow: 0 0 10px rgba(74, 168, 255, 0.22);
}
.dpwa-avatar-ring.is-status { background: conic-gradient(from 120deg, var(--dpwa-gold), #ffe7ad, #2d7ad8, var(--dpwa-gold)); }
.dpwa-chatitem-main { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.dpwa-chatitem-top { display: flex; align-items: baseline; gap: 6px; justify-content: space-between; min-width: 0; }
.dpwa-chatitem-top-right { display: flex; align-items: center; gap: 4px; flex: 0 0 auto; }
.dpwa-chat-pinmark { color: var(--dpwa-gold); transform: rotate(28deg); }
.dpwa-chatitem-name { font-size: 12.5px; font-weight: 650; color: #edf5ff; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dpwa-chatitem-time { font-size: 10px; color: #7e9bc0; flex: 0 0 auto; }
.dpwa-chatitem-bottom { display: flex; align-items: center; gap: 8px; justify-content: space-between; min-width: 0; }
.dpwa-chatitem-preview { font-size: 11.5px; color: #8ba8ca; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dpwa-unread {
  flex: 0 0 auto; min-width: 19px; height: 19px; padding: 0 5px; border-radius: 999px;
  background: linear-gradient(135deg, #54b6ff, #2a6fe0); color: #f5fbff;
  font-size: 10px; font-weight: 750; display: inline-grid; place-items: center;
  box-shadow: 0 0 9px rgba(74, 168, 255, 0.6);
}
.dpwa-chat-more {
  position: absolute; right: 6px; top: 7px; width: 24px; height: 24px; border-radius: 8px; display: grid; place-items: center;
  background: rgba(6, 18, 40, 0.92); border: 1px solid rgba(120, 180, 255, 0.28); color: #a9c8ee; cursor: pointer;
  opacity: 0; transition: opacity 0.12s ease; z-index: 3;
}
.dpwa-chatitem:hover .dpwa-chat-more, .dpwa-chatitem:focus-within .dpwa-chat-more, .dpwa-chatitem.is-active .dpwa-chat-more { opacity: 1; }
.dpwa-chat-menu {
  position: absolute; right: 8px; top: 36px; z-index: 45; min-width: 168px; padding: 5px;
  display: flex; flex-direction: column; gap: 2px; border-radius: 12px;
  background: linear-gradient(180deg, #0e2448, #07152e); border: 1px solid rgba(120, 180, 255, 0.4);
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.6), 0 0 18px rgba(74, 168, 255, 0.12);
}
.dpwa-chat-menu-item {
  display: flex; align-items: center; gap: 8px; width: 100%; padding: 8px 9px; border-radius: 8px;
  border: 0; background: transparent; color: #dbe9ff; font-size: 12px; font-weight: 550; cursor: pointer; text-align: left;
}
.dpwa-chat-menu-item:hover { background: rgba(74, 168, 255, 0.18); color: #fff; }
.dpwa-archive-toggle {
  display: flex; align-items: center; gap: 6px; margin: 8px 2px 2px; padding: 8px 9px; border-radius: 11px; cursor: pointer;
  background: rgba(6, 18, 40, 0.4); border: 1px dashed rgba(232, 196, 122, 0.28); color: rgba(232, 196, 122, 0.9);
  font-size: 10.5px; font-weight: 650; letter-spacing: 0.3px;
}
.dpwa-archive-toggle:hover { border-color: rgba(232, 196, 122, 0.55); background: rgba(232, 196, 122, 0.07); }
.dpwa-archive-toggle svg { transition: transform 0.15s ease; }
.dpwa-archive-toggle svg.is-open { transform: rotate(90deg); }

/* ---------- avatars ---------- */
.dpwa-avatar {
  width: 38px; height: 38px; border-radius: 50%; flex: 0 0 auto; display: grid; place-items: center;
  overflow: hidden; font-size: 13.5px; font-weight: 750; color: #d6ecff;
  background: linear-gradient(145deg, #17427e, #0a1c3c);
  border: 1px solid rgba(150, 208, 255, 0.3);
  text-transform: uppercase; letter-spacing: 0.4px;
}
.dpwa-avatar.is-group { background: linear-gradient(145deg, #1b4a8c, #0d2856); border-color: rgba(232, 196, 122, 0.4); }
.dpwa-avatar.is-sm { width: 32px; height: 32px; font-size: 12px; }
.dpwa-avatar-img { width: 100%; height: 100%; object-fit: cover; display: block; }

/* ---------- thread ---------- */
.dpwa-thread {
  position: relative; min-width: 0; min-height: 0; display: flex; flex-direction: column; overflow: hidden;
  border-radius: 20px; border: 1px solid rgba(120, 180, 255, 0.26);
  background:
    linear-gradient(180deg, rgba(4, 12, 28, 0.72), rgba(2, 8, 20, 0.84)),
    var(--dpwa-bg-thread) center / cover no-repeat;
  box-shadow: inset 0 0 70px rgba(0, 0, 0, 0.5), 0 14px 40px rgba(0, 0, 0, 0.38), 0 0 28px rgba(38, 110, 220, 0.1);
}
.dpwa-thread-head {
  position: relative; z-index: 3; flex: 0 0 auto; display: flex; align-items: center; gap: 12px; padding: 10px 16px;
  border-bottom: 1px solid rgba(120, 180, 255, 0.16);
  background: linear-gradient(180deg, rgba(8, 22, 48, 0.9), rgba(5, 15, 34, 0.6)); backdrop-filter: blur(12px);
}
.dpwa-thread-head .dpwa-avatar { width: 44px; height: 44px; box-shadow: 0 0 0 2px rgba(232, 196, 122, 0.32), 0 0 16px rgba(74, 168, 255, 0.35); }
.dpwa-thread-title { display: flex; flex-direction: column; gap: 1px; min-width: 0; flex: 1 1 auto; }
.dpwa-thread-name { font-size: 14.5px; font-weight: 700; color: #f0f7ff; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; letter-spacing: 0.2px; }
.dpwa-thread-sub { font-size: 10.5px; color: #8fafd4; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dpwa-presence { display: inline-flex; align-items: center; gap: 4px; font-size: 10px; margin-top: 1px; }
.dpwa-presence::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.dpwa-presence.is-online { color: #7de8b4; }
.dpwa-presence.is-offline { color: #b18a72; }
.dpwa-thread-actions { display: flex; gap: 6px; flex: 0 0 auto; flex-wrap: wrap; }
.dpwa-thread-esc {
  display: inline-flex; align-items: center; gap: 4px; flex: 0 0 auto; cursor: pointer;
  padding: 4px 7px; border-radius: 8px; border: 1px solid rgba(130, 180, 255, 0.32);
  background: rgba(8, 22, 48, 0.7); color: #bcd7f5; font: inherit; font-size: 10.5px;
}
.dpwa-thread-esc:hover { border-color: rgba(232, 196, 122, 0.55); color: #f0d29a; background: rgba(20, 40, 80, 0.85); }
.dpwa-thread-esc-label {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 9.5px; letter-spacing: 0.3px;
  padding: 0 3px; border-radius: 4px; border: 1px solid currentColor; opacity: 0.85;
}
.dpwa-thread-search {
  position: relative; z-index: 3; flex: 0 0 auto; display: flex; align-items: center; gap: 8px; padding: 8px 14px;
  background: rgba(5, 16, 38, 0.9); border-bottom: 1px solid rgba(120, 180, 255, 0.16); color: #8fb3d9;
}
.dpwa-thread-search-input {
  flex: 1 1 auto; min-width: 0; border: 0; outline: none; background: transparent; color: #eef6ff; font-size: 12.5px;
}
.dpwa-thread-search-input::placeholder { color: #6e8cb3; }
.dpwa-search-count { font-size: 10.5px; color: var(--dpwa-gold); white-space: nowrap; }
.dpwa-messages {
  flex: 1 1 auto; min-height: 0; overflow-y: auto; position: relative; z-index: 2;
  padding: 16px 22px 12px; display: flex; flex-direction: column; gap: 10px;
}
.dpwa-thread-empty {
  margin: auto; display: flex; flex-direction: column; align-items: center; gap: 10px; text-align: center;
  padding: 30px; position: relative; z-index: 2; max-width: 420px;
}
.dpwa-thread-empty-ornament { font-size: 24px; color: var(--dpwa-gold); filter: drop-shadow(0 0 12px rgba(232, 196, 122, 0.8)); animation: dpwaPulse 3.4s ease-in-out infinite; }
.dpwa-thread-empty-mark {
  width: 86px; height: 86px; border-radius: 28px; display: grid; place-items: center; color: #eaf6ff;
  background: linear-gradient(145deg, rgba(40, 110, 200, 0.5), rgba(8, 24, 56, 0.8));
  border: 1px solid rgba(232, 196, 122, 0.5);
  box-shadow: 0 0 34px rgba(74, 168, 255, 0.3), inset 0 0 22px rgba(255, 255, 255, 0.08);
}
.dpwa-thread-empty-title {
  font-size: 22px; font-weight: 800; letter-spacing: 2px;
  background: linear-gradient(90deg, #f6fbff, #9fdcff 50%, #e8c47a);
  -webkit-background-clip: text; background-clip: text; color: transparent;
}
.dpwa-thread-empty-sub { font-size: 13px; color: #b6d0ec; }
.dpwa-thread-empty-hint { font-size: 11.5px; color: #7f9ec5; line-height: 1.55; }

/* ---------- ornaments & dividers ---------- */
.dpwa-divider {
  display: flex; align-items: center; align-self: center; gap: 9px; width: min(100%, 520px); margin: 8px 0;
  color: rgba(232, 196, 122, 0.85); font-size: 10px; letter-spacing: 1px; text-transform: uppercase;
}
.dpwa-divider-line { flex: 1 1 auto; height: 1px; background: linear-gradient(90deg, transparent, rgba(232, 196, 122, 0.38), transparent); }
.dpwa-divider-mark { font-size: 9px; color: var(--dpwa-gold); text-shadow: 0 0 8px rgba(232, 196, 122, 0.8); }
.dpwa-divider-label {
  padding: 3px 12px; border-radius: 999px; font-weight: 650; color: #f3dfb0;
  background: rgba(6, 18, 42, 0.82); border: 1px solid rgba(232, 196, 122, 0.35);
  box-shadow: 0 0 14px rgba(232, 196, 122, 0.12);
}
.dpwa-unread-divider {
  align-self: center; display: flex; align-items: center; gap: 6px; padding: 4px 14px; border-radius: 999px;
  font-size: 10.5px; font-weight: 650; color: #aef3cd; background: rgba(12, 52, 40, 0.62);
  border: 1px solid rgba(61, 220, 132, 0.36); box-shadow: 0 0 14px rgba(61, 220, 132, 0.15);
}

/* ---------- message rows & bubbles ---------- */
.dpwa-msg-row { display: flex; flex-direction: column; align-items: flex-start; width: 100%; position: relative; }
.dpwa-msg-row.is-me { align-items: flex-end; }
.dpwa-msg-sender { font-size: 10.5px; font-weight: 650; color: #d9b877; margin: 0 6px 3px; letter-spacing: 0.2px; }
.dpwa-bubble-wrap { position: relative; display: flex; flex-direction: column; align-items: flex-start; max-width: 78%; min-width: 0; }
.dpwa-msg-row.is-me .dpwa-bubble-wrap { align-items: flex-end; }
.dpwa-bubble {
  position: relative; max-width: 100%; padding: 8px 12px 6px; border-radius: 14px 14px 14px 4px;
  font-size: 13px; line-height: 1.5; overflow-wrap: anywhere;
  color: #e9f3ff; border: 1px solid rgba(120, 188, 255, 0.34);
  background: linear-gradient(160deg, rgba(14, 38, 78, 0.92), rgba(7, 21, 46, 0.92));
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.06), inset 0 0 16px rgba(74, 168, 255, 0.05);
}
.dpwa-bubble::after {
  content: ""; position: absolute; inset: 3px; border-radius: 11px; pointer-events: none;
  border: 1px solid rgba(232, 196, 122, 0.08);
}
.dpwa-msg-row.is-me .dpwa-bubble {
  border-radius: 14px 14px 4px 14px; border-color: rgba(232, 196, 122, 0.42);
  background: linear-gradient(150deg, rgba(30, 90, 158, 0.94), rgba(12, 44, 92, 0.95));
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.32), inset 0 0 20px rgba(74, 168, 255, 0.16), 0 0 14px rgba(74, 168, 255, 0.14);
  color: #f2f8ff;
}
.dpwa-bubble-text { white-space: pre-wrap; overflow-wrap: anywhere; }

/* ---------- WhatsApp text formatting ---------- */
.dpwa-md-line { display: block; min-height: 1.35em; }
.dpwa-md-bold { font-weight: 750; color: inherit; }
.dpwa-md-italic { font-style: italic; }
.dpwa-md-strike { text-decoration: line-through; opacity: 0.78; }
.dpwa-md-code, .dpwa-md-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;
  font-size: 0.92em; color: #ffe8b7;
}
.dpwa-md-code {
  padding: 0 5px; border-radius: 5px; background: rgba(232, 196, 122, 0.13);
  border: 1px solid rgba(232, 196, 122, 0.22);
}
.dpwa-md-mono {
  padding: 0 4px; border-radius: 4px; background: rgba(74, 168, 255, 0.12);
  color: #d9ecff;
}
.dpwa-md-list { display: flex; flex-direction: column; gap: 2px; margin: 2px 0; }
.dpwa-md-list-item {
  display: grid; grid-template-columns: 1.15em minmax(0, 1fr); column-gap: 3px; align-items: start;
}
.dpwa-md-list-marker { color: var(--dpwa-gold); font-weight: 700; user-select: none; }
.dpwa-md-list-content { min-width: 0; white-space: pre-wrap; overflow-wrap: anywhere; }
.dpwa-md-quotes {
  display: flex; flex-direction: column; gap: 2px; margin: 3px 0; padding: 2px 8px 2px 9px;
  border-left: 3px solid rgba(232, 196, 122, 0.68); border-radius: 0 7px 7px 0;
  background: linear-gradient(90deg, rgba(232, 196, 122, 0.09), transparent 75%);
  color: #d3e5fb;
}
.dpwa-md-quote-line { min-width: 0; white-space: pre-wrap; overflow-wrap: anywhere; }
.dpwa-bubble-quote {
  border-left: 3px solid var(--dpwa-gold); background: rgba(74, 168, 255, 0.1);
  border-radius: 7px; padding: 5px 8px; margin-bottom: 6px; font-size: 11.5px; color: #bfd8f5;
}
.dpwa-bubble-quote.is-clickable { cursor: pointer; }
.dpwa-bubble-quote.is-clickable:hover { background: rgba(232, 196, 122, 0.14); }
.dpwa-bubble-quote strong { display: block; font-weight: 650; margin-bottom: 1px; color: var(--dpwa-gold); font-size: 10.5px; letter-spacing: 0.2px; }
.dpwa-bubble-quote span { white-space: pre-wrap; overflow-wrap: anywhere; }
.dpwa-bubble-meta { display: flex; align-items: center; gap: 5px; justify-content: flex-end; margin-top: 3px; font-size: 9.5px; color: rgba(184, 208, 240, 0.62); }
.dpwa-edited-mark { font-style: italic; }
.dpwa-tick { color: rgba(184, 208, 240, 0.55); letter-spacing: -1px; }
.dpwa-tick.is-read { color: #86e2ff; }
.dpwa-mention { color: #ffe0a3; font-weight: 650; background: rgba(232, 196, 122, 0.14); padding: 0 3px; border-radius: 4px; }
.dpwa-link { color: #8ee0ff; text-decoration: underline; text-underline-offset: 2px; overflow-wrap: anywhere; }
.dpwa-link:hover { color: #c4f1ff; }
.dpwa-bubble audio { max-width: min(280px, 100%); }
.dpwa-media-box { margin: 2px 0 6px; display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.dpwa-media-meta { font-size: 10.5px; color: #9ab8dc; display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
.dpwa-media-preview { max-width: 100%; max-height: 320px; border-radius: 10px; display: block; object-fit: contain; background: rgba(0, 0, 0, 0.32); }
.dpwa-media-preview.is-sticker { background: transparent; max-width: 150px; }
.dpwa-media-preview.is-clickable { cursor: zoom-in; }
.dpwa-media-actions { display: flex; gap: 6px; flex-wrap: wrap; }
.dpwa-media-placeholder, .dpwa-media-unavailable, .dpwa-media-error { font-size: 11.5px; color: #9ab8dc; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }

/* ---------- reactions ---------- */
.dpwa-react-bar {
  position: absolute; bottom: calc(100% + 5px); left: 0; z-index: 12;
  display: flex; align-items: center; gap: 1px; padding: 4px 6px; border-radius: 999px;
  background: rgba(5, 16, 38, 0.97); border: 1px solid rgba(120, 188, 255, 0.38);
  box-shadow: 0 10px 26px rgba(0, 0, 0, 0.5), 0 0 16px rgba(74, 168, 255, 0.14);
  opacity: 0; pointer-events: none; transform: translateY(4px); transition: opacity 0.13s ease, transform 0.13s ease;
}
.dpwa-react-bar::after {
  /* invisible hover bridge so moving up from the bubble does not drop the bar */
  content: ""; position: absolute; left: 0; right: 0; top: 100%; height: 12px;
}
.dpwa-msg-row.is-me .dpwa-react-bar { left: auto; right: 0; }
.dpwa-msg-row:hover .dpwa-react-bar, .dpwa-msg-row:focus-within .dpwa-react-bar, .dpwa-msg-row.is-react-hover .dpwa-react-bar { opacity: 1; pointer-events: auto; transform: translateY(0); }
.dpwa-react-quick {
  width: 28px; height: 28px; display: grid; place-items: center; border-radius: 50%; border: 0; cursor: pointer;
  background: transparent; font-size: 16px; line-height: 1; padding: 0; transition: transform 0.1s ease, background 0.1s ease;
}
.dpwa-react-quick:hover { background: rgba(74, 168, 255, 0.22); transform: scale(1.18); }
.dpwa-react-more { color: #9cc6f5; }
.dpwa-reactions { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 4px; }
.dpwa-msg-row.is-me .dpwa-reactions { justify-content: flex-end; }
.dpwa-reaction-chip {
  display: inline-flex; align-items: center; gap: 3px; padding: 2px 7px; border-radius: 999px; cursor: pointer;
  background: rgba(6, 20, 46, 0.92); border: 1px solid rgba(120, 180, 255, 0.34); color: #d6e9ff; font-size: 11px;
  transition: transform 0.1s ease, border-color 0.15s ease;
}
.dpwa-reaction-chip:hover { transform: translateY(-1px); border-color: rgba(140, 210, 255, 0.6); }
.dpwa-reaction-chip.is-mine { border-color: rgba(232, 196, 122, 0.68); background: rgba(64, 48, 18, 0.74); box-shadow: 0 0 9px rgba(232, 196, 122, 0.22); }
.dpwa-reaction-emoji { font-size: 12.5px; line-height: 1; }
.dpwa-reaction-count { font-size: 10px; font-weight: 700; color: #e8f2ff; }

/* ---------- message actions / edit ---------- */
.dpwa-bubble-actions { display: flex; gap: 3px; margin-top: 3px; min-height: 18px; opacity: 0; pointer-events: none; transition: opacity 0.13s ease; }
.dpwa-msg-row:hover .dpwa-bubble-actions, .dpwa-msg-row:focus-within .dpwa-bubble-actions { opacity: 1; pointer-events: auto; }

/* forward action button (round, right of bubble on hover) */
.dpwa-forward-btn {
  position: absolute; top: 50%; left: calc(100% + 8px); z-index: 6;
  width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center;
  padding: 0; cursor: pointer; color: #e8f3ff;
  background: linear-gradient(160deg, rgba(18, 44, 88, 0.96), rgba(5, 15, 36, 0.98));
  border: 1px solid rgba(232, 196, 122, 0.55);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.45), 0 0 16px rgba(74, 168, 255, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.08);
  opacity: 0; pointer-events: none; transform: translateY(-50%) scale(0.86);
  transition: opacity 0.14s ease, transform 0.14s ease, border-color 0.14s ease, color 0.14s ease, box-shadow 0.14s ease;
}
.dpwa-msg-row.is-me .dpwa-forward-btn { left: auto; right: calc(100% + 8px); }
.dpwa-msg-row:hover .dpwa-forward-btn, .dpwa-msg-row:focus-within .dpwa-forward-btn {
  opacity: 1; pointer-events: auto; transform: translateY(-50%) scale(1);
}
.dpwa-forward-btn:hover, .dpwa-forward-btn:focus-visible {
  color: #fff4d6; border-color: rgba(255, 224, 158, 0.9);
  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.5), 0 0 22px rgba(232, 196, 122, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.12);
}
.dpwa-forward-dialog { width: min(480px, 92vw); }
.dpwa-forward-head { display: flex; align-items: center; gap: 8px; padding: 12px 14px 8px; color: #e8f2ff; }
.dpwa-forward-head strong { flex: 1 1 auto; font-size: 13.5px; letter-spacing: 0.3px; color: var(--dpwa-gold); }
.dpwa-forward-head-icon { display: grid; place-items: center; width: 26px; height: 26px; border-radius: 50%; color: #f0d29a; background: rgba(232, 196, 122, 0.12); border: 1px solid rgba(232, 196, 122, 0.3); }
.dpwa-forward-preview { display: flex; flex-direction: column; gap: 3px; margin: 0 14px 10px; padding: 8px 10px; border-radius: 10px; background: rgba(74, 168, 255, 0.08); border: 1px solid rgba(120, 180, 255, 0.18); }
.dpwa-forward-preview-label { font-size: 10px; letter-spacing: 0.4px; text-transform: uppercase; color: #8fb4de; }
.dpwa-forward-preview-text { font-size: 12px; color: #e8f2ff; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dpwa-forward-item { flex-direction: row; align-items: center; gap: 9px; }
.dpwa-forward-item:disabled { opacity: 0.5; cursor: default; }
.dpwa-forward-item-text { display: flex; flex-direction: column; align-items: flex-start; gap: 1px; min-width: 0; flex: 1 1 auto; }
.dpwa-act {
  background: transparent; border: 0; border-radius: 5px; padding: 2px 5px; cursor: pointer;
  font-size: 10px; color: #8fb0d6; white-space: nowrap;
}
.dpwa-act:hover { background: rgba(74, 168, 255, 0.14); color: #e4f3ff; }
.dpwa-act.is-danger:hover { color: #ff9aa5; background: rgba(255, 124, 138, 0.12); }
.dpwa-edit-box { display: flex; flex-direction: column; gap: 6px; min-width: 220px; }
.dpwa-edit-textarea {
  width: 100%; resize: vertical; border-radius: 8px; padding: 7px 8px; font: inherit; font-size: 12.5px;
  background: rgba(3, 11, 26, 0.8); color: #eef6ff; border: 1px solid rgba(120, 180, 255, 0.35); outline: none;
}
.dpwa-edit-actions { display: flex; gap: 6px; }
.dpwa-edit-history {
  margin-top: 4px; padding: 8px 10px; border-radius: 10px; display: flex; flex-direction: column; gap: 6px; max-width: 100%;
  border: 1px solid rgba(120, 180, 255, 0.26); background: rgba(6, 18, 42, 0.92); color: #d6e7fa; font-size: 11.5px;
}
.dpwa-edit-history-title { font-size: 11px; font-weight: 700; color: var(--dpwa-gold); letter-spacing: 0.3px; }
.dpwa-edit-version { padding-top: 5px; border-top: 1px solid rgba(120, 180, 255, 0.12); }
.dpwa-edit-version-meta { font-size: 10px; color: #8fb0d6; }
.dpwa-edit-version-text { white-space: pre-wrap; overflow-wrap: anywhere; margin-top: 2px; }
.dpwa-edit-current { color: var(--dpwa-gold); }

/* ---------- composer ---------- */
.dpwa-composer {
  position: relative; z-index: 6; flex: 0 0 auto; display: flex; flex-direction: column; gap: 8px;
  padding: 10px 14px 12px; border-top: 1px solid rgba(120, 180, 255, 0.18);
  background: linear-gradient(180deg, rgba(6, 16, 38, 0.74), rgba(3, 10, 24, 0.94));
  backdrop-filter: blur(12px);
}
.dpwa-reply-banner, .dpwa-file-banner {
  display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 7px 10px; border-radius: 10px;
  font-size: 11.5px; color: #d3e4f8; background: rgba(8, 24, 52, 0.82); border: 1px solid rgba(120, 180, 255, 0.2);
  border-left: 3px solid var(--dpwa-gold); flex-wrap: wrap;
}
.dpwa-reply-banner span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
.dpwa-file-banner-multi { flex-direction: column; align-items: stretch; gap: 6px; }
.dpwa-file-items { display: flex; flex-direction: column; gap: 4px; max-height: 170px; overflow-y: auto; }
.dpwa-file-item {
  display: flex; align-items: center; gap: 6px; min-width: 0; padding: 3px 4px; border-radius: 8px;
  background: rgba(74, 168, 255, 0.08); border: 1px solid rgba(120, 180, 255, 0.14);
}
.dpwa-file-thumb {
  width: 34px; height: 34px; border-radius: 6px; flex: 0 0 auto; object-fit: cover;
  display: grid; place-items: center; font-size: 15px; background: rgba(4, 14, 32, 0.6);
  border: 1px solid rgba(120, 180, 255, 0.2);
}
.dpwa-file-item-name { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11px; color: #dbeaff; }
.dpwa-file-kind { width: auto; max-width: 96px; padding: 2px 4px; font-size: 10px; }
.dpwa-file-ptt { flex: 0 0 auto; font-size: 10px; }
.dpwa-file-remove {
  flex: 0 0 auto; width: 24px; height: 24px; border-radius: 50%; display: grid; place-items: center; padding: 0;
  border: 1px solid rgba(255, 120, 140, 0.25); background: rgba(255, 80, 110, 0.1); color: #ffb3c0; cursor: pointer;
}
.dpwa-file-remove:hover { background: rgba(255, 80, 110, 0.22); }
.dpwa-file-banner-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.dpwa-composer-row { display: flex; align-items: flex-end; gap: 8px; }
.dpwa-attach-btn { width: 40px; height: 40px; border-radius: 50%; }
.dpwa-input-pill {
  flex: 1 1 auto; min-width: 0; display: flex; align-items: flex-end; gap: 4px; padding: 4px 5px 4px 14px; border-radius: 18px;
  background: rgba(4, 14, 32, 0.9); border: 1px solid rgba(120, 180, 255, 0.3);
  box-shadow: inset 0 0 16px rgba(74, 168, 255, 0.07), 0 4px 14px rgba(0, 0, 0, 0.25);
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
.dpwa-input-pill textarea {
  flex: 1 1 auto; min-width: 0; resize: none; border: 0; outline: none; background: transparent; color: #eef6ff;
  font: inherit; font-size: 13px; line-height: 1.45; padding: 7px 0; min-height: 30px; max-height: 120px;
}
.dpwa-input-pill textarea::placeholder { color: #6d89ad; }
.dpwa-emoji-trigger {
  width: 34px; height: 34px; border-radius: 50%; border: 0; background: transparent; color: #93b6dc;
  display: grid; place-items: center; cursor: pointer; flex: 0 0 auto; transition: background 0.15s ease, color 0.15s ease;
}
.dpwa-emoji-trigger:hover { background: rgba(74, 168, 255, 0.16); color: #fff; }
.dpwa-send {
  width: 44px; height: 44px; border-radius: 50%; border: 1px solid rgba(232, 196, 122, 0.6); cursor: pointer;
  display: grid; place-items: center; color: #f7fbff; flex: 0 0 auto;
  background: linear-gradient(135deg, #3aa9ff, #1f63d8);
  box-shadow: 0 4px 16px rgba(47, 140, 255, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.32);
  transition: filter 0.15s ease, transform 0.1s ease;
}
.dpwa-send:hover:not(:disabled) { filter: brightness(1.12); }
.dpwa-send:active:not(:disabled) { transform: scale(0.96); }
.dpwa-send:disabled { opacity: 0.42; cursor: default; }
.dpwa-send-spinner {
  width: 16px; height: 16px; border-radius: 50%; border: 2px solid rgba(255, 255, 255, 0.35); border-top-color: #fff;
  animation: dpwaSpin 0.8s linear infinite;
}
.dpwa-mention-popup {
  display: flex; flex-direction: column; gap: 2px; max-height: 200px; overflow-y: auto; padding: 4px;
  border-radius: 12px; border: 1px solid rgba(120, 180, 255, 0.32); background: rgba(6, 18, 42, 0.97);
  box-shadow: 0 10px 26px rgba(0, 0, 0, 0.45);
}
.dpwa-mention-item {
  display: flex; align-items: center; justify-content: space-between; gap: 10px; width: 100%; padding: 7px 9px;
  border: 0; border-radius: 8px; background: transparent; color: #e8f2ff; font-size: 12px; text-align: left; cursor: pointer;
}
.dpwa-mention-item.is-active, .dpwa-mention-item:hover { background: rgba(74, 168, 255, 0.2); }
.dpwa-mention-name { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dpwa-mention-digits { font-size: 10.5px; color: var(--dpwa-gold); flex: 0 0 auto; }
.dpwa-emoji-popover {
  position: absolute; right: 14px; bottom: calc(100% + 8px); z-index: 25; width: min(380px, calc(100% - 28px));
}
.dpwa-emoji-panel {
  display: flex; flex-direction: column; overflow: hidden; border-radius: 16px; color: #e8f2ff;
  background: linear-gradient(180deg, rgba(9, 24, 52, 0.98), rgba(4, 13, 32, 0.99));
  border: 1px solid rgba(120, 180, 255, 0.38);
  box-shadow: 0 20px 54px rgba(0, 0, 0, 0.6), 0 0 26px rgba(74, 168, 255, 0.14);
}
.dpwa-emoji-head { display: flex; align-items: center; gap: 8px; padding: 10px 10px 8px; border-bottom: 1px solid rgba(120, 180, 255, 0.15); }
.dpwa-emoji-search {
  flex: 1 1 auto; display: flex; align-items: center; gap: 6px; padding: 5px 9px; border-radius: 10px;
  background: rgba(4, 12, 28, 0.8); border: 1px solid rgba(120, 180, 255, 0.24); color: #8fb3d9;
}
.dpwa-emoji-input { flex: 1 1 auto; min-width: 0; border: 0; outline: none; background: transparent; color: #eef6ff; font-size: 12.5px; }
.dpwa-emoji-input::placeholder { color: #6e8cb3; }
.dpwa-emoji-cats { display: flex; gap: 4px; overflow-x: auto; padding: 6px 8px; border-bottom: 1px solid rgba(120, 180, 255, 0.12); }
.dpwa-emoji-cat {
  flex: 0 0 auto; padding: 4px 8px; border-radius: 999px; border: 1px solid transparent; background: transparent;
  color: #8fb3d9; font-size: 10px; font-weight: 600; cursor: pointer; white-space: nowrap;
}
.dpwa-emoji-cat:hover { background: rgba(74, 168, 255, 0.12); color: #dff1ff; }
.dpwa-emoji-cat.is-active { background: rgba(74, 168, 255, 0.22); border-color: rgba(120, 180, 255, 0.42); color: #fff; }
.dpwa-emoji-body { max-height: 232px; overflow-y: auto; padding: 2px 8px 10px; }
.dpwa-emoji-recent { padding: 4px 8px 0; border-bottom: 1px solid rgba(120, 180, 255, 0.12); padding-bottom: 6px; }
.dpwa-emoji-label { padding: 6px 4px 4px; font-size: 9.5px; font-weight: 700; letter-spacing: 1.1px; text-transform: uppercase; color: rgba(232, 196, 122, 0.9); }
.dpwa-emoji-grid { display: grid; grid-template-columns: repeat(9, minmax(0, 1fr)); gap: 2px; }
.dpwa-emoji-grid.is-recent { grid-template-columns: repeat(12, minmax(0, 1fr)); }
.dpwa-emoji-btn {
  width: 100%; aspect-ratio: 1; display: grid; place-items: center; border: 0; border-radius: 8px; background: transparent;
  font-size: 18px; line-height: 1; cursor: pointer; padding: 0; transition: background 0.1s ease, transform 0.1s ease;
}
.dpwa-emoji-btn:hover, .dpwa-emoji-btn:focus-visible { background: rgba(74, 168, 255, 0.22); transform: scale(1.12); }
.dpwa-emoji-empty { padding: 22px 12px; text-align: center; font-size: 12px; color: #8fa9c9; }

/* ---------- quick switch ---------- */
.dpwa-quick-backdrop {
  position: fixed; inset: 0; z-index: 2100; display: flex; justify-content: center; align-items: flex-start;
  padding-top: 12vh; background: rgba(1, 4, 12, 0.72); backdrop-filter: blur(6px);
}
.dpwa-quick {
  width: min(560px, 92vw); max-height: 70vh; display: flex; flex-direction: column; overflow: hidden; border-radius: 18px;
  border: 1px solid rgba(120, 180, 255, 0.38);
  background: linear-gradient(180deg, rgba(10, 26, 56, 0.98), rgba(4, 12, 28, 0.99));
  box-shadow: 0 26px 70px rgba(0, 0, 0, 0.65), 0 0 40px rgba(74, 168, 255, 0.16);
}
.dpwa-quick-head { display: flex; align-items: center; gap: 8px; padding: 12px 14px; border-bottom: 1px solid rgba(120, 180, 255, 0.16); color: #9cc6f5; }
.dpwa-quick-input { flex: 1 1 auto; border: 0; outline: none; background: transparent; color: #eef6ff; font-size: 13.5px; }
.dpwa-quick-input::placeholder { color: #6e8cb3; }
.dpwa-quick-list { overflow-y: auto; padding: 6px; display: flex; flex-direction: column; gap: 2px; min-height: 0; }
.dpwa-quick-item {
  display: flex; flex-direction: column; align-items: flex-start; gap: 1px; width: 100%; padding: 8px 10px; border-radius: 10px;
  border: 0; background: transparent; color: #dbeaff; text-align: left; cursor: pointer;
}
.dpwa-quick-item.is-active, .dpwa-quick-item:hover { background: rgba(74, 168, 255, 0.17); }
.dpwa-quick-name { max-width: 100%; font-size: 12.5px; font-weight: 650; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dpwa-quick-sub { max-width: 100%; font-size: 10.5px; color: #829fc4; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dpwa-quick-empty { padding: 20px; text-align: center; font-size: 12px; color: #8fa9c9; }
.dpwa-quick-hint { padding: 7px 12px; border-top: 1px solid rgba(120, 180, 255, 0.14); font-size: 10.5px; color: #7d9bbf; }

/* ---------- albums ---------- */
.dpwa-msg-row.is-album .dpwa-bubble-wrap { width: min(420px, 78%); max-width: 78%; }
.dpwa-album-bubble { width: 100%; padding: 8px; }
.dpwa-album-bubble .dpwa-forwarded { margin: 0 0 6px 2px; }
.dpwa-album-grid { display: grid; gap: 3px; width: 100%; border-radius: 10px; overflow: hidden; grid-template-columns: repeat(2, minmax(0, 1fr)); }
.dpwa-album-grid.is-count-1 { grid-template-columns: 1fr; }
.dpwa-album-grid.is-count-3, .dpwa-album-grid.is-count-5, .dpwa-album-grid.is-count-6,
.dpwa-album-grid.is-count-7, .dpwa-album-grid.is-count-8, .dpwa-album-grid.is-count-9,
.dpwa-album-grid.is-count-10 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.dpwa-album-tile {
  position: relative; aspect-ratio: 1 / 1; min-width: 0; overflow: hidden; cursor: zoom-in;
  border-radius: 7px; background: rgba(4, 14, 32, 0.62); border: 1px solid rgba(120, 180, 255, 0.18);
  display: flex; align-items: center; justify-content: center;
}
.dpwa-album-tile:hover, .dpwa-album-tile:focus-visible { border-color: rgba(232, 196, 122, 0.55); }
.dpwa-album-tile.is-unavailable { cursor: default; }
.dpwa-album-tile-media { width: 100%; height: 100%; object-fit: cover; display: block; }
.dpwa-album-tile-state { padding: 8px; font-size: 10.5px; color: #a9c4e4; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 5px; }
.dpwa-album-play {
  position: absolute; inset: 0; display: grid; place-items: center; font-size: 22px; color: #fff;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.8); background: rgba(0, 0, 0, 0.16); pointer-events: none;
}
.dpwa-album-caption { margin-top: 6px; padding: 0 2px; }

/* ---------- context menu, selection, search ---------- */
.dpwa-context-menu {
  position: fixed; z-index: 2600; min-width: 190px; padding: 5px; border-radius: 12px;
  background: linear-gradient(180deg, rgba(10, 26, 56, 0.99), rgba(4, 12, 28, 0.99));
  border: 1px solid rgba(232, 196, 122, 0.45);
  box-shadow: 0 18px 46px rgba(0, 0, 0, 0.6), 0 0 24px rgba(74, 168, 255, 0.18);
  color: #e8f2ff; font-size: 12px;
}
.dpwa-ctx-item {
  display: flex; align-items: center; justify-content: space-between; gap: 10px; width: 100%;
  padding: 7px 9px; border: 0; border-radius: 8px; background: transparent; color: inherit;
  text-align: left; cursor: pointer; font: inherit;
}
.dpwa-ctx-item:hover:not(:disabled), .dpwa-ctx-item:focus-visible { background: rgba(74, 168, 255, 0.17); }
.dpwa-ctx-item:disabled { opacity: 0.38; cursor: default; }
.dpwa-ctx-item.is-danger { color: #ffb3c0; }
.dpwa-ctx-group { position: relative; }
.dpwa-ctx-submenu {
  position: absolute; top: 0; min-width: 185px; padding: 5px; border-radius: 12px; z-index: 2601;
  background: linear-gradient(180deg, rgba(10, 26, 56, 0.99), rgba(4, 12, 28, 0.99));
  border: 1px solid rgba(232, 196, 122, 0.45);
  box-shadow: 0 18px 46px rgba(0, 0, 0, 0.6), 0 0 24px rgba(74, 168, 255, 0.18);
}
.dpwa-ctx-submenu.is-right { left: calc(100% + 5px); }
.dpwa-ctx-submenu.is-left { right: calc(100% + 5px); }
.dpwa-ctx-arrow { opacity: 0.65; font-size: 10px; }
.dpwa-select-bar {
  display: flex; align-items: center; gap: 7px; flex-wrap: wrap; margin: 0 12px 4px; padding: 8px 12px;
  border-radius: 12px; position: relative; z-index: 4; color: #e8f2ff; font-size: 11.5px;
  background: linear-gradient(180deg, rgba(10, 28, 60, 0.96), rgba(4, 14, 34, 0.96));
  border: 1px solid rgba(232, 196, 122, 0.42);
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.25);
}
.dpwa-select-count { font-weight: 700; color: var(--dpwa-gold); margin-right: auto; }
.dpwa-select-check {
  position: absolute; top: 50%; left: calc(100% + 8px); transform: translateY(-50%); z-index: 7;
  width: 26px; height: 26px; padding: 0; border-radius: 8px; display: grid; place-items: center; cursor: pointer;
  border: 1px solid rgba(232, 196, 122, 0.55); background: rgba(6, 18, 42, 0.92); color: #f5f9ff;
  font-size: 14px; font-weight: 800; box-shadow: 0 4px 14px rgba(0, 0, 0, 0.4);
}
.dpwa-msg-row.is-me .dpwa-select-check { left: auto; right: calc(100% + 8px); }
.dpwa-select-check.is-checked {
  background: linear-gradient(160deg, #f4d28c, #d7a84c); border-color: rgba(255, 234, 190, 0.9); color: #1a1203;
}
.dpwa-msg-row.is-selecting { cursor: pointer; border-radius: 14px; }
.dpwa-msg-row.is-selecting:hover { background: rgba(74, 168, 255, 0.07); }
.dpwa-msg-row.is-selected { background: rgba(232, 196, 122, 0.09); border-radius: 14px; }
.dpwa-msg-row.is-selecting .dpwa-bubble { pointer-events: none; }
.dpwa-msg-row.is-selecting .dpwa-bubble-actions,
.dpwa-msg-row.is-selecting .dpwa-reactions,
.dpwa-msg-row.is-selecting .dpwa-react-bar { display: none; }
.dpwa-media-search {
  display: flex; align-items: center; gap: 8px; padding: 6px 10px; margin: 0 0 10px;
  border-radius: 10px; color: #8fb3d9;
  background: rgba(5, 16, 38, 0.9); border: 1px solid rgba(120, 180, 255, 0.2);
}
.dpwa-info-member.is-busy { opacity: 0.5; pointer-events: none; }
/* mention indicators */
.dpwa-mentioned-badge {
  display: inline-flex; align-items: center; gap: 4px; margin-bottom: 4px; padding: 1px 8px 1px 4px;
  border-radius: 999px; width: fit-content; font-size: 9.5px; font-weight: 700; letter-spacing: 0.35px;
  text-transform: uppercase; color: #fff4d6; background: rgba(232, 196, 122, 0.16);
  border: 1px solid rgba(232, 196, 122, 0.5); text-shadow: none;
}
.dpwa-mentioned-mark {
  display: grid; place-items: center; width: 13px; height: 13px; border-radius: 50%;
  background: var(--dpwa-gold); color: #1a1203; font-size: 9px; font-weight: 900;
}
.dpwa-msg-row.is-mentioned-me .dpwa-bubble {
  border-color: rgba(232, 196, 122, 0.78);
  box-shadow: 0 0 0 1px rgba(232, 196, 122, 0.2), 0 8px 24px rgba(0, 0, 0, 0.34), 0 0 20px rgba(232, 196, 122, 0.14);
}
.dpwa-chatitem.has-mention {
  border-color: rgba(232, 196, 122, 0.58);
  box-shadow: inset 0 0 0 1px rgba(232, 196, 122, 0.14), 0 0 18px rgba(232, 196, 122, 0.12);
}
.dpwa-mention-badge {
  display: inline-grid; place-items: center; flex: 0 0 auto; min-width: 20px; height: 20px; padding: 0 5px;
  border-radius: 999px; font-size: 12px; font-weight: 800; line-height: 1; color: #1a1203;
  background: linear-gradient(160deg, #f4d28c, #d7a84c);
  box-shadow: 0 0 10px rgba(232, 196, 122, 0.35);
}

/* ---------- info drawer ---------- */
.dpwa-drawer-backdrop { position: absolute; inset: 0; z-index: 30; background: rgba(2, 6, 16, 0.55); backdrop-filter: blur(3px); }
.dpwa-info-drawer {
  position: absolute; right: 0; top: 0; bottom: 0; z-index: 31; width: min(340px, 92%); overflow-y: auto;
  display: flex; flex-direction: column; gap: 12px; padding: 14px; color: #e8f2ff;
  background: linear-gradient(180deg, rgba(9, 24, 52, 0.98), rgba(4, 12, 28, 0.99));
  border-left: 1px solid rgba(120, 180, 255, 0.32); box-shadow: -18px 0 50px rgba(0, 0, 0, 0.55);
}
.dpwa-info-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.dpwa-info-head strong { font-size: 13px; letter-spacing: 0.3px; color: var(--dpwa-gold); }
.dpwa-info-main { display: flex; flex-direction: column; align-items: center; gap: 5px; text-align: center; padding: 6px 0 4px; }
.dpwa-info-main .dpwa-avatar { width: 68px; height: 68px; font-size: 22px; box-shadow: 0 0 0 2px rgba(232, 196, 122, 0.4), 0 0 22px rgba(74, 168, 255, 0.35); }
.dpwa-info-name { font-size: 15px; font-weight: 700; margin-top: 4px; }
.dpwa-info-sub { font-size: 11px; color: #8fafd4; }
.dpwa-info-about { margin-top: 6px; font-size: 12px; color: #c6dcf5; background: rgba(74, 168, 255, 0.1); border: 1px solid rgba(120, 180, 255, 0.2); border-radius: 10px; padding: 7px 10px; max-width: 100%; white-space: pre-wrap; overflow-wrap: anywhere; }
.dpwa-info-meta { display: grid; grid-template-columns: auto 1fr; gap: 5px 10px; margin: 0; font-size: 11px; }
.dpwa-info-meta dt { color: var(--dpwa-gold); font-weight: 650; }
.dpwa-info-meta dd { margin: 0; color: #cfe2f8; overflow-wrap: anywhere; white-space: pre-wrap; }
.dpwa-info-members { display: flex; flex-direction: column; gap: 6px; }
.dpwa-info-section-title { font-size: 10px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; color: var(--dpwa-gold); }
.dpwa-info-member-list { display: flex; flex-direction: column; gap: 4px; }
.dpwa-info-member { display: flex; align-items: center; gap: 8px; padding: 4px 5px; border-radius: 8px; }
.dpwa-info-member:hover { background: rgba(74, 168, 255, 0.1); }
.dpwa-info-member-avatar { width: 24px; height: 24px; border-radius: 50%; display: grid; place-items: center; flex: 0 0 auto; font-size: 10px; font-weight: 700; color: #d6ecff; background: linear-gradient(145deg, #17427e, #0a1c3c); border: 1px solid rgba(150, 208, 255, 0.25); }
.dpwa-info-member-name { flex: 1 1 auto; min-width: 0; font-size: 11.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dpwa-info-member-tag { font-size: 11px; color: var(--dpwa-gold); flex: 0 0 auto; }
.dpwa-info-more { font-size: 10.5px; color: #8fa9c9; text-align: center; padding: 4px; }
.dpwa-info-empty { padding: 18px 6px; text-align: center; font-size: 12px; color: #8fa9c9; }

/* ---------- status tab ---------- */
.dpwa-panel { flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 16px 22px 30px; display: flex; flex-direction: column; gap: 14px; }
.dpwa-panel-head { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.dpwa-panel-title {
  margin: 0 auto 0 0; font-size: 18px; font-weight: 750; letter-spacing: 0.5px;
  display: flex; align-items: center; gap: 8px;
  background: linear-gradient(90deg, #f3faff, #9fdfff 55%, #e8c47a);
  -webkit-background-clip: text; background-clip: text; color: transparent;
}
.dpwa-panel-title::before { content: "✦"; font-size: 12px; color: var(--dpwa-gold); -webkit-text-fill-color: var(--dpwa-gold); filter: drop-shadow(0 0 5px rgba(232, 196, 122, 0.8)); }
.dpwa-status-composer {
  position: relative; display: flex; flex-direction: column; gap: 10px; padding: 14px 16px; border-radius: 18px;
  border: 1px solid rgba(120, 180, 255, 0.24);
  background: linear-gradient(160deg, rgba(12, 34, 72, 0.82), rgba(5, 16, 36, 0.9));
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(160, 210, 255, 0.08);
}
.dpwa-status-composer-head { display: flex; align-items: center; gap: 8px; color: var(--dpwa-gold); }
.dpwa-status-composer-head strong { font-size: 13px; color: #eef6ff; }
.dpwa-status-composer-row { display: flex; gap: 10px; flex-wrap: wrap; align-items: stretch; }
.dpwa-status-input {
  flex: 1 1 240px; min-height: 56px; resize: vertical; font: inherit; font-size: 13px; color: #eef6ff;
  background: rgba(3, 11, 26, 0.78); border: 1px solid rgba(120, 180, 255, 0.26); border-radius: 12px; padding: 9px 11px; outline: none;
}
.dpwa-status-input::placeholder { color: #6e8cb3; }
.dpwa-status-input:focus { border-color: rgba(232, 196, 122, 0.55); box-shadow: 0 0 0 2px rgba(74, 168, 255, 0.12); }
.dpwa-status-composer-actions { display: flex; flex-direction: column; gap: 6px; justify-content: flex-end; }
.dpwa-status-preview { font-size: 11px; color: #9bb9dd; }
.dpwa-status-own-list { display: flex; flex-direction: column; gap: 3px; border-top: 1px dashed rgba(120, 180, 255, 0.2); padding-top: 8px; }
.dpwa-status-own-item { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 11.5px; }
.dpwa-status-own-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #d8e9fc; }
.dpwa-status-groups { display: flex; flex-direction: column; gap: 8px; }
.dpwa-status-card-item {
  display: flex; align-items: center; gap: 12px; width: 100%; padding: 10px 12px; cursor: pointer; text-align: left;
  color: inherit; font: inherit; border-radius: 16px; border: 1px solid rgba(120, 180, 255, 0.18);
  background: rgba(7, 20, 44, 0.72); transition: border-color 0.15s ease, background 0.15s ease, transform 0.15s ease;
}
.dpwa-status-card-item:hover { border-color: rgba(232, 196, 122, 0.55); background: rgba(14, 38, 80, 0.82); transform: translateX(2px); }
.dpwa-status-card-item.is-own { border-color: rgba(232, 196, 122, 0.3); }
.dpwa-status-card-item > svg { color: #7d9dc4; flex: 0 0 auto; }
.dpwa-status-card-main { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.dpwa-status-card-name { font-size: 13px; font-weight: 650; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dpwa-status-card-sub { font-size: 10.5px; color: #8fafd4; }

/* ---------- status viewer ---------- */
.dpwa-status-viewer {
  position: fixed; inset: 0; z-index: 2300; display: flex; align-items: center; justify-content: center; padding: 18px;
  background: rgba(1, 4, 12, 0.84); backdrop-filter: blur(12px);
}
.dpwa-status-card {
  position: relative; width: min(430px, 94vw); height: min(760px, 88vh); border-radius: 22px; overflow: hidden;
  display: flex; flex-direction: column; color: #eef6ff; border: 1px solid rgba(232, 196, 122, 0.45);
  background: linear-gradient(170deg, #0b2a55, #06132c 55%, #030a18);
  box-shadow: 0 26px 84px rgba(0, 0, 0, 0.72), 0 0 54px rgba(74, 168, 255, 0.2);
}
.dpwa-status-card-bg {
  position: absolute; inset: 0; pointer-events: none; opacity: 0.85;
  background: linear-gradient(180deg, rgba(3, 10, 26, 0.25), rgba(2, 8, 20, 0.78)), var(--dpwa-bg-thread) center / cover;
}
.dpwa-status-progress { position: relative; z-index: 2; display: flex; gap: 4px; padding: 10px 10px 0; }
.dpwa-status-seg { flex: 1 1 0; height: 3px; border-radius: 99px; background: rgba(255, 255, 255, 0.24); overflow: hidden; }
.dpwa-status-seg.is-done { background: rgba(255, 255, 255, 0.78); }
.dpwa-status-seg.is-current { background: rgba(255, 255, 255, 0.34); }
.dpwa-status-seg-fill { display: block; height: 100%; width: 100%; transform-origin: left; background: linear-gradient(90deg, #6ee7ff, #e8c47a); animation: dpwaStatusProgress 5s linear forwards; }
.dpwa-status-top { position: relative; z-index: 2; display: flex; align-items: center; gap: 8px; padding: 10px 12px; }
.dpwa-status-who { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; }
.dpwa-status-who strong { font-size: 12.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dpwa-status-who span { font-size: 10px; color: rgba(230, 240, 255, 0.72); }
.dpwa-status-close { width: 30px; height: 30px; border-radius: 50%; border: 0; background: transparent; color: #fff; display: grid; place-items: center; cursor: pointer; flex: 0 0 auto; }
.dpwa-status-close:hover { background: rgba(255, 255, 255, 0.15); }
.dpwa-status-body { position: relative; z-index: 2; flex: 1 1 auto; min-height: 0; display: flex; align-items: center; justify-content: center; padding: 10px 12px; }
.dpwa-status-text { width: 100%; max-height: 100%; overflow-y: auto; padding: 20px; text-align: center; font-size: 22px; font-weight: 600; line-height: 1.45; white-space: pre-wrap; overflow-wrap: anywhere; color: #fff; text-shadow: 0 2px 16px rgba(0, 0, 0, 0.65); }
.dpwa-status-media { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; min-height: 0; }
.dpwa-status-media img.dpwa-status-img, .dpwa-status-video { max-width: 100%; max-height: 100%; border-radius: 12px; object-fit: contain; background: #000; box-shadow: 0 8px 30px rgba(0, 0, 0, 0.55); }
.dpwa-status-media-state { display: flex; flex-direction: column; align-items: center; gap: 8px; font-size: 12px; color: #cfe2f8; }
.dpwa-status-nav { position: absolute; top: 50%; transform: translateY(-50%); z-index: 4; width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; cursor: pointer; color: #fff; background: rgba(4, 12, 28, 0.58); border: 1px solid rgba(255, 255, 255, 0.25); opacity: 0.72; }
.dpwa-status-nav:hover { opacity: 1; border-color: rgba(232, 196, 122, 0.6); }
.dpwa-status-nav.is-prev { left: 8px; }
.dpwa-status-nav.is-next { right: 8px; }
.dpwa-status-actions { position: relative; z-index: 2; display: flex; align-items: center; gap: 8px; padding: 10px 12px 12px; background: linear-gradient(0deg, rgba(2, 8, 20, 0.85), transparent); }
.dpwa-status-pos { margin-left: auto; font-size: 10.5px; color: rgba(220, 235, 255, 0.72); }

/* ---------- contacts ---------- */
.dpwa-contact-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 10px; }
.dpwa-contact-card {
  display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 16px;
  border: 1px solid rgba(120, 180, 255, 0.18); background: rgba(7, 20, 44, 0.68);
  transition: border-color 0.15s ease, background 0.15s ease;
}
.dpwa-contact-card:hover { border-color: rgba(232, 196, 122, 0.45); background: rgba(12, 32, 68, 0.8); }
.dpwa-contact-main { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.dpwa-contact-name { font-size: 12.5px; font-weight: 650; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dpwa-contact-sub { font-size: 10.5px; color: #8fafd4; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dpwa-filter-row { display: flex; gap: 6px; flex-wrap: wrap; }
.dpwa-chip {
  border: 1px solid rgba(120, 180, 255, 0.24); background: rgba(6, 18, 42, 0.7); color: #a9c8ee;
  padding: 5px 11px; border-radius: 999px; font-size: 11px; font-weight: 600; cursor: pointer;
}
.dpwa-chip:hover { border-color: rgba(120, 180, 255, 0.5); color: #fff; }
.dpwa-chip.is-active { background: linear-gradient(135deg, rgba(66, 160, 255, 0.36), rgba(24, 78, 170, 0.3)); border-color: rgba(232, 196, 122, 0.55); color: #fff; }

/* ---------- media ---------- */
.dpwa-media-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 12px; }
.dpwa-media-card {
  display: flex; flex-direction: column; overflow: hidden; border-radius: 16px;
  border: 1px solid rgba(120, 180, 255, 0.2); background: rgba(7, 20, 44, 0.72);
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
.dpwa-media-card:hover { border-color: rgba(232, 196, 122, 0.45); box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35), 0 0 18px rgba(74, 168, 255, 0.1); }
.dpwa-media-thumb {
  position: relative; min-height: 140px; display: flex; align-items: center; justify-content: center;
  background: rgba(2, 8, 20, 0.64); color: #8fa9c9; font-size: 12px; overflow: hidden;
}
.dpwa-media-thumb.is-clickable { cursor: zoom-in; }
.dpwa-media-thumb img, .dpwa-media-thumb video { max-width: 100%; max-height: 220px; display: block; object-fit: contain; }
.dpwa-media-thumb audio { width: 90%; }
.dpwa-media-card-body { padding: 10px 12px; display: flex; flex-direction: column; gap: 4px; }
.dpwa-media-card-title { font-size: 12.5px; font-weight: 650; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dpwa-media-card-sub { font-size: 10.5px; color: #8fafd4; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dpwa-media-card-actions { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 4px; }
.dpwa-media-play { position: absolute; width: 42px; height: 42px; border-radius: 50%; display: grid; place-items: center; background: rgba(4, 12, 28, 0.72); border: 1px solid rgba(232, 196, 122, 0.55); color: #fff; font-size: 16px; }

/* ---------- accounts & settings ---------- */
.dpwa-accounts { display: flex; flex-direction: column; gap: 12px; }
.dpwa-account-card {
  display: flex; flex-direction: column; gap: 10px; padding: 14px 16px; border-radius: 18px;
  border: 1px solid rgba(120, 180, 255, 0.22); background: rgba(7, 20, 44, 0.72);
  box-shadow: 0 8px 26px rgba(0, 0, 0, 0.28);
}
.dpwa-account-head { display: flex; align-items: center; gap: 10px; }
.dpwa-account-name { flex: 1 1 auto; font-size: 13.5px; font-weight: 650; }
.dpwa-account-meta { display: grid; grid-template-columns: auto 1fr; gap: 5px 12px; margin: 0; font-size: 11.5px; }
.dpwa-account-meta dt { color: var(--dpwa-gold); font-weight: 650; }
.dpwa-account-meta dd { margin: 0; color: #d6e7fa; overflow-wrap: anywhere; }
.dpwa-account-actions { display: flex; gap: 6px; flex-wrap: wrap; }
.dpwa-qr-box { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 12px; border-radius: 12px; background: rgba(2, 8, 20, 0.65); font-size: 11.5px; color: #a9c8ee; }
.dpwa-qr-box img { border-radius: 8px; }
.dpwa-settings { max-width: 780px; width: 100%; display: flex; flex-direction: column; gap: 14px; }
.dpwa-field { display: flex; flex-direction: column; gap: 6px; }
.dpwa-field-label { font-size: 10px; font-weight: 700; letter-spacing: 1.1px; text-transform: uppercase; color: var(--dpwa-gold); }
.dpwa-field-row { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
.dpwa-field-row .dpwa-input { flex: 1 1 220px; min-width: 0; }
.dpwa-hint { font-size: 11.5px; color: #8fa9c9; line-height: 1.55; margin: 0; }

/* ---------- overlays & toast ---------- */
.dpwa-overlay {
  position: fixed; inset: 0; z-index: 2400; display: flex; flex-direction: column;
  background: rgba(1, 4, 12, 0.93); backdrop-filter: blur(10px); color: #eaf3ff;
}
.dpwa-overlay-head {
  display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
  padding: 10px 16px; border-bottom: 1px solid rgba(120, 180, 255, 0.2); background: rgba(6, 16, 38, 0.8);
}
.dpwa-overlay-title { display: flex; align-items: baseline; gap: 10px; min-width: 0; }
.dpwa-overlay-title strong { font-size: 13.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 50vw; }
.dpwa-overlay-actions { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.dpwa-overlay-zoom { font-size: 11.5px; min-width: 44px; text-align: center; color: #cfe2f8; }
.dpwa-overlay-body { flex: 1 1 auto; min-height: 0; display: flex; align-items: center; justify-content: center; padding: 18px; overflow: hidden; }
.dpwa-overlay-status { font-size: 13px; color: #cfe2f8; }
.dpwa-overlay-img { max-width: 100%; max-height: 100%; object-fit: contain; user-select: none; touch-action: none; transition: transform 0.08s linear; }
.dpwa-overlay-video { max-width: 100%; max-height: 100%; border-radius: 10px; background: #000; }
.dpwa-overlay-audio { padding: 24px; border-radius: 12px; background: rgba(255, 255, 255, 0.06); }
.dpwa-overlay-audio audio { min-width: min(360px, 80vw); }
.dpwa-overlay-doc { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 28px 36px; border-radius: 12px; background: rgba(255, 255, 255, 0.06); text-align: center; }
.dpwa-overlay-body.is-pdf { padding: 12px 16px 16px; align-items: stretch; justify-content: stretch; }
.dpwa-overlay-pdf { flex: 1 1 auto; width: 100%; height: 100%; min-height: 0; border: 0; border-radius: 12px; background: #0a1428; }
.dpwa-overlay-pdf .dpwa-overlay-doc { margin: auto; }
.dpwa-overlay-doc-icon { font-size: 44px; }
.dpwa-overlay-doc-name { font-size: 14px; font-weight: 600; overflow-wrap: anywhere; }
.dpwa-scroll-bottom {
  position: absolute; right: 20px; bottom: 96px; z-index: 8; width: 40px; height: 40px; border-radius: 50%; cursor: pointer;
  display: grid; place-items: center; font-size: 18px; color: #d6ecff;
  background: linear-gradient(145deg, rgba(18, 48, 96, 0.96), rgba(7, 22, 52, 0.96));
  border: 1px solid rgba(120, 180, 255, 0.5);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.5), 0 0 16px rgba(74, 168, 255, 0.28);
}
.dpwa-scroll-bottom:hover { border-color: rgba(232, 196, 122, 0.7); color: #fff; }
.dpwa-toast {
  position: fixed; left: 50%; bottom: 22px; transform: translateX(-50%); z-index: 2600;
  display: flex; align-items: center; gap: 8px; padding: 10px 16px; border-radius: 999px; max-width: 90vw;
  font-size: 12.5px; color: #f0f7ff; background: linear-gradient(135deg, rgba(14, 40, 84, 0.97), rgba(6, 18, 42, 0.97));
  border: 1px solid rgba(232, 196, 122, 0.45);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.55), 0 0 22px rgba(74, 168, 255, 0.2);
  animation: dpwaToastIn 0.22s ease-out;
}
.dpwa-toast svg { color: var(--dpwa-gold); flex: 0 0 auto; }


/* ================= ornate deluxe pass ================= */
.dpwa-page::before {
  opacity: 0.58;
  filter: saturate(1.25) brightness(1.1);
}
.dpwa-page::after {
  content: "";
  position: absolute; inset: 0; z-index: -1; pointer-events: none;
  background:
    radial-gradient(700px 420px at 96% 4%, rgba(74, 168, 255, 0.18), transparent 68%),
    radial-gradient(560px 380px at 2% 96%, rgba(232, 196, 122, 0.12), transparent 68%),
    radial-gradient(500px 360px at 60% 100%, rgba(110, 231, 255, 0.1), transparent 70%);
}
.dpwa-page-glow {
  background:
    radial-gradient(circle at 16% 22%, rgba(255, 255, 255, 0.6) 0 1px, transparent 1.7px) 0 0 / 230px 200px,
    radial-gradient(circle at 76% 58%, rgba(160, 225, 255, 0.5) 0 1px, transparent 1.7px) 60px 30px / 310px 270px,
    radial-gradient(circle at 44% 78%, rgba(232, 196, 122, 0.45) 0 1px, transparent 1.6px) 120px 90px / 390px 330px,
    radial-gradient(560px 360px at 0% 0%, rgba(232, 196, 122, 0.14), transparent 70%),
    radial-gradient(700px 460px at 100% 100%, rgba(110, 231, 255, 0.14), transparent 70%),
    linear-gradient(180deg, rgba(2, 6, 17, 0.04), rgba(2, 6, 17, 0.42));
}

/* corner ornaments */
.dpwa-ornaments { position: absolute; inset: 0; pointer-events: none; z-index: 1; }
.dpwa-orn {
  position: absolute; width: 78px; height: 78px; opacity: 0.95;
  filter: drop-shadow(0 0 4px rgba(120, 210, 255, 0.55));
}
.dpwa-orn.is-tl { top: 1px; left: 1px; }
.dpwa-orn.is-tr { top: 1px; right: 1px; transform: scaleX(-1); }
.dpwa-orn.is-bl { bottom: 1px; left: 1px; transform: scaleY(-1); }
.dpwa-orn.is-br { bottom: 1px; right: 1px; transform: scale(-1, -1); }
.dpwa-orn-cyan { stroke: rgba(132, 222, 255, 0.95); color: rgba(132, 222, 255, 0.92); }
.dpwa-orn-gold { stroke: rgba(255, 214, 135, 1); color: rgba(255, 214, 135, 0.98); }
.dpwa-ornaments.is-topbar .dpwa-orn { width: 56px; height: 56px; opacity: 0.95; }
.dpwa-ornaments.is-chatlist .dpwa-orn { width: 82px; height: 82px; opacity: 0.88; }
.dpwa-ornaments.is-thread .dpwa-orn { width: 132px; height: 132px; opacity: 0.95; filter: drop-shadow(0 0 4px rgba(120, 210, 255, 0.55)); }
.dpwa-ornaments.is-panel .dpwa-orn { width: 76px; height: 76px; opacity: 0.8; }
.dpwa-ornaments.is-composer .dpwa-orn { width: 58px; height: 58px; opacity: 0.9; }
.dpwa-ornaments.is-quick .dpwa-orn { width: 64px; height: 64px; opacity: 0.9; }
.dpwa-ornaments.is-viewer .dpwa-orn { width: 84px; height: 84px; opacity: 0.86; }

/* content above ornaments */
.dpwa-topbar > :not(.dpwa-ornaments), .dpwa-chatlist > :not(.dpwa-ornaments),
.dpwa-status-composer > :not(.dpwa-ornaments), .dpwa-quick > :not(.dpwa-ornaments) { position: relative; z-index: 2; }
.dpwa-panel { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; overflow: hidden; padding: 0; gap: 0; }
.dpwa-panel-scroll {
  position: relative; z-index: 2; flex: 1 1 auto; min-height: 0; overflow-y: auto;
  padding: 16px 22px 30px; display: flex; flex-direction: column; gap: 14px;
}
.dpwa-panel-scroll > * { flex: 0 0 auto; }
.dpwa-status-card-bg { z-index: 0; }

/* double-line glass frames */
.dpwa-topbar, .dpwa-chatlist, .dpwa-thread, .dpwa-panel, .dpwa-status-composer, .dpwa-quick, .dpwa-status-card { position: relative; }
.dpwa-topbar::after, .dpwa-chatlist::after, .dpwa-thread::after, .dpwa-panel::after, .dpwa-status-composer::after, .dpwa-quick::after, .dpwa-status-card::after {
  content: ""; position: absolute; inset: 4px; border-radius: 14px; pointer-events: none; z-index: 4;
  border: 1px solid rgba(255, 214, 135, 0.34);
  box-shadow: inset 0 0 24px rgba(74, 168, 255, 0.1), inset 0 0 0 2px rgba(5, 18, 44, 0.5);
}
.dpwa-status-card::after { border-radius: 18px; border-color: rgba(232, 196, 122, 0.22); }

/* topbar */
.dpwa-topbar {
  background: linear-gradient(180deg, rgba(12, 34, 72, 0.82), rgba(4, 14, 34, 0.88));
  border: 1.5px solid rgba(126, 214, 255, 0.62);
  box-shadow: 0 10px 34px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(190, 230, 255, 0.12), 0 0 28px rgba(60, 150, 255, 0.14);
}
.dpwa-brand-mark {
  border: 1px solid rgba(232, 196, 122, 0.78);
  box-shadow: 0 0 0 3px rgba(7, 22, 50, 0.85), 0 0 0 4px rgba(126, 204, 255, 0.28), 0 0 22px rgba(74, 168, 255, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.3);
}
.dpwa-account-pill {
  border-color: rgba(232, 196, 122, 0.32);
  box-shadow: inset 0 0 14px rgba(74, 168, 255, 0.12), 0 0 12px rgba(74, 168, 255, 0.12);
}

/* rail */
.dpwa-rail {
  position: relative;
  background: linear-gradient(180deg, rgba(11, 30, 66, 0.9), rgba(3, 9, 22, 0.95));
  border: 1.5px solid rgba(126, 214, 255, 0.55);
  box-shadow: inset 0 0 0 3px rgba(3, 10, 26, 0.55), inset 0 0 0 4px rgba(232, 196, 122, 0.16), 0 14px 40px rgba(0, 0, 0, 0.45), 0 0 30px rgba(38, 110, 220, 0.22);
}
.dpwa-rail::after {
  content: "✦  ✧  ✦"; position: absolute; bottom: 46px; left: 0; right: 0; text-align: center;
  font-size: 7px; letter-spacing: 2px; color: rgba(232, 196, 122, 0.7);
  text-shadow: 0 0 6px rgba(232, 196, 122, 0.6); pointer-events: none;
}
.dpwa-rail-btn.is-active {
  box-shadow: 0 0 0 2px rgba(7, 20, 46, 0.7), 0 0 0 3px rgba(232, 196, 122, 0.42), 0 0 20px rgba(74, 168, 255, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.22);
}
.dpwa-rail-logo { box-shadow: 0 0 0 3px rgba(7, 22, 50, 0.7), 0 0 0 4px rgba(232, 196, 122, 0.32), 0 0 22px rgba(74, 168, 255, 0.6), inset 0 0 12px rgba(255, 255, 255, 0.3); }

/* chat list */
.dpwa-chatlist {
  background: linear-gradient(180deg, rgba(9, 26, 58, 0.6), rgba(3, 9, 22, 0.8));
  border: 1.5px solid rgba(126, 214, 255, 0.58);
  box-shadow: 0 14px 40px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(190, 230, 255, 0.08), 0 0 26px rgba(38, 110, 220, 0.14);
}
.dpwa-chatlist-title {
  text-shadow: 0 0 16px rgba(74, 168, 255, 0.25);
}
.dpwa-chatitem { border-radius: 15px; }
.dpwa-chatitem.is-active {
  background:
    linear-gradient(135deg, rgba(34, 96, 180, 0.82), rgba(8, 28, 66, 0.94)),
    var(--dpwa-bg-thread) center / cover no-repeat;
  border-color: rgba(232, 196, 122, 0.62);
  box-shadow: inset 0 0 0 1px rgba(140, 215, 255, 0.22), inset 0 0 24px rgba(74, 168, 255, 0.16), 0 0 20px rgba(74, 168, 255, 0.22);
}
.dpwa-chatitem.is-active::after {
  content: ""; position: absolute; inset: 4px; border-radius: 11px; pointer-events: none;
  border: 1px solid rgba(232, 196, 122, 0.28);
}
.dpwa-chatitem:not(.is-active):hover {
  background: linear-gradient(135deg, rgba(30, 74, 140, 0.22), rgba(10, 28, 60, 0.42));
  border-color: rgba(130, 200, 255, 0.24);
}
.dpwa-avatar-ring {
  background: conic-gradient(from 210deg, #8ee7ff, #2d7ad8, #e8c47a, #8ee7ff);
  box-shadow: 0 0 0 1px rgba(6, 18, 44, 0.85), 0 0 12px rgba(74, 168, 255, 0.35);
  padding: 2px;
}
.dpwa-avatar { border-color: rgba(6, 18, 44, 0.9); }
.dpwa-input-pill, .dpwa-input, .dpwa-select { box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.04); }
.dpwa-chat-search { background: rgba(3, 11, 26, 0.86); border-color: rgba(126, 204, 255, 0.24); }

/* thread */
.dpwa-thread {
  border: 1.5px solid rgba(126, 214, 255, 0.62);
  background:
    linear-gradient(180deg, rgba(4, 12, 28, 0.4), rgba(2, 8, 20, 0.6)),
    var(--dpwa-bg-thread) center / cover no-repeat;
  box-shadow: inset 0 0 95px rgba(0, 0, 0, 0.46), 0 14px 44px rgba(0, 0, 0, 0.42), 0 0 32px rgba(60, 150, 255, 0.18);
}
.dpwa-thread::before {
  content: ""; position: absolute; inset: 0; z-index: 1; pointer-events: none;
  background:
    radial-gradient(1.4px 1.4px at 14% 22%, rgba(255, 255, 255, 0.65), transparent 65%),
    radial-gradient(1.2px 1.2px at 78% 64%, rgba(160, 225, 255, 0.5), transparent 65%),
    radial-gradient(1.3px 1.3px at 52% 86%, rgba(232, 196, 122, 0.45), transparent 65%);
  background-size: 280px 240px, 350px 310px, 420px 360px;
  opacity: 0.55;
}
.dpwa-thread-head {
  background: linear-gradient(180deg, rgba(10, 28, 62, 0.92), rgba(5, 16, 38, 0.74));
  border-bottom-color: rgba(130, 204, 255, 0.26);
  box-shadow: 0 1px 0 rgba(232, 196, 122, 0.14), 0 8px 24px rgba(0, 0, 0, 0.25);
}
.dpwa-thread-head .dpwa-avatar {
  box-shadow: 0 0 0 2px rgba(232, 196, 122, 0.42), 0 0 0 4px rgba(7, 20, 46, 0.8), 0 0 18px rgba(74, 168, 255, 0.45);
}
.dpwa-thread-name { text-shadow: 0 0 14px rgba(74, 168, 255, 0.28); }
.dpwa-divider-label {
  color: #f6e2b4; background: linear-gradient(90deg, rgba(9, 26, 58, 0.92), rgba(5, 16, 38, 0.92));
  border-color: rgba(232, 196, 122, 0.5);
  box-shadow: 0 0 16px rgba(232, 196, 122, 0.2), inset 0 0 10px rgba(232, 196, 122, 0.06);
}
.dpwa-divider-mark { font-size: 11px; }

/* message bubbles with gold corner brackets */
.dpwa-bubble {
  border-color: rgba(130, 204, 255, 0.55);
  background: linear-gradient(160deg, rgba(18, 48, 96, 0.96), rgba(7, 22, 52, 0.97));
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.36), 0 0 18px rgba(60, 150, 255, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.09), inset 0 0 18px rgba(74, 168, 255, 0.08);
}
.dpwa-bubble > * { position: relative; z-index: 1; }
.dpwa-bubble::before {
  content: ""; position: absolute; inset: 3px; border-radius: 10px; pointer-events: none; z-index: 0;
  background:
    linear-gradient(var(--dpwa-gold), var(--dpwa-gold)) left top / 17px 2px no-repeat,
    linear-gradient(var(--dpwa-gold), var(--dpwa-gold)) left top / 2px 17px no-repeat,
    linear-gradient(var(--dpwa-gold), var(--dpwa-gold)) right bottom / 17px 2px no-repeat,
    linear-gradient(var(--dpwa-gold), var(--dpwa-gold)) right bottom / 2px 17px no-repeat;
  opacity: 0.72;
}
.dpwa-bubble::after {
  inset: 3px; border-radius: 10px; border-color: rgba(232, 196, 122, 0.14);
}
.dpwa-msg-row.is-me .dpwa-bubble {
  border-color: rgba(232, 196, 122, 0.65);
  background: linear-gradient(150deg, rgba(40, 108, 192, 0.97), rgba(13, 52, 110, 0.98));
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.38), 0 0 24px rgba(74, 168, 255, 0.28), inset 0 0 22px rgba(130, 205, 255, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.14);
  color: #f4f9ff;
}
.dpwa-msg-row.is-me .dpwa-bubble::before { opacity: 0.95; }
.dpwa-bubble-text { text-shadow: 0 1px 2px rgba(0, 8, 20, 0.35); }
.dpwa-forwarded {
  display: inline-flex; align-items: center; gap: 4px; margin-bottom: 4px;
  padding: 1px 7px 1px 5px; border-radius: 999px; width: fit-content;
  font-size: 9.5px; font-weight: 700; letter-spacing: 0.35px; text-transform: uppercase;
  color: #f0d29a; background: rgba(232, 196, 122, 0.11); border: 1px solid rgba(232, 196, 122, 0.26);
  text-shadow: none;
}
.dpwa-forwarded svg { flex: 0 0 auto; opacity: 0.9; }
.dpwa-msg-row.is-me .dpwa-tick { color: #ffe6b3; }
.dpwa-msg-row.is-me .dpwa-bubble-meta { color: rgba(232, 244, 255, 0.7); }
.dpwa-media-preview { border: 1px solid rgba(130, 200, 255, 0.3); box-shadow: 0 4px 16px rgba(0, 0, 0, 0.35); }
.dpwa-reaction-chip {
  background: rgba(5, 18, 42, 0.94); border-color: rgba(130, 204, 255, 0.42);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}
.dpwa-reaction-chip.is-mine {
  border-color: rgba(232, 196, 122, 0.8); background: rgba(72, 54, 20, 0.82);
  box-shadow: 0 0 12px rgba(232, 196, 122, 0.28);
}

/* composer */
.dpwa-composer {
  border-top-color: rgba(130, 204, 255, 0.24);
  background: linear-gradient(180deg, rgba(7, 19, 44, 0.76), rgba(3, 10, 24, 0.95));
  box-shadow: 0 -10px 30px rgba(0, 0, 0, 0.22);
}
.dpwa-composer::before {
  content: "✦"; position: absolute; top: -9px; left: 50%; transform: translateX(-50%);
  width: 30px; height: 18px; display: grid; place-items: center; font-size: 10px;
  color: var(--dpwa-gold); background: rgba(4, 14, 32, 0.96);
  border: 1px solid rgba(232, 196, 122, 0.45); border-radius: 999px;
  box-shadow: 0 0 12px rgba(232, 196, 122, 0.35); pointer-events: none;
}
.dpwa-input-pill {
  border-color: rgba(130, 204, 255, 0.42);
  background: rgba(3, 12, 30, 0.92);
  box-shadow: inset 0 0 0 3px rgba(5, 16, 38, 0.5), inset 0 0 0 4px rgba(130, 204, 255, 0.12), inset 0 0 18px rgba(74, 168, 255, 0.09), 0 4px 16px rgba(0, 0, 0, 0.3);
}
.dpwa-input-pill:focus-within {
  border-color: rgba(232, 196, 122, 0.7);
  box-shadow: inset 0 0 0 3px rgba(5, 16, 38, 0.5), inset 0 0 0 4px rgba(232, 196, 122, 0.16), inset 0 0 22px rgba(74, 168, 255, 0.14), 0 0 18px rgba(74, 168, 255, 0.18);
}
.dpwa-composer .dpwa-iconbtn, .dpwa-emoji-trigger {
  box-shadow: inset 0 0 0 1px rgba(130, 200, 255, 0.16), 0 0 12px rgba(74, 168, 255, 0.12);
}
.dpwa-send {
  box-shadow: 0 0 0 2px rgba(7, 20, 46, 0.8), 0 0 0 3px rgba(232, 196, 122, 0.5), 0 4px 18px rgba(47, 140, 255, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.38);
}
.dpwa-send:hover:not(:disabled) { filter: brightness(1.14); box-shadow: 0 0 0 2px rgba(7, 20, 46, 0.8), 0 0 0 3px rgba(232, 196, 122, 0.8), 0 6px 24px rgba(47, 140, 255, 0.7); }
.dpwa-reply-banner { background: linear-gradient(90deg, rgba(12, 34, 72, 0.9), rgba(7, 20, 46, 0.88)); border-color: rgba(130, 200, 255, 0.26); }
.dpwa-reply-banner.is-status-reply { border-left-color: var(--dpwa-gold); }

/* status tab cards & buttons */
.dpwa-status-composer {
  border-color: rgba(126, 204, 255, 0.34);
  background: linear-gradient(160deg, rgba(14, 38, 80, 0.86), rgba(5, 16, 38, 0.92));
  box-shadow: 0 12px 34px rgba(0, 0, 0, 0.38), inset 0 1px 0 rgba(190, 230, 255, 0.08), 0 0 24px rgba(60, 150, 255, 0.12);
}
.dpwa-status-card-item {
  position: relative; overflow: hidden;
  background:
    linear-gradient(135deg, rgba(14, 38, 80, 0.82), rgba(5, 16, 38, 0.9)),
    var(--dpwa-bg-thread) center / cover no-repeat;
  border-color: rgba(126, 204, 255, 0.28);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 6px 18px rgba(0, 0, 0, 0.22);
}
.dpwa-status-card-item::after {
  content: ""; position: absolute; inset: 4px; border-radius: 12px; pointer-events: none;
  border: 1px solid rgba(232, 196, 122, 0.14);
}
.dpwa-status-card-item:hover {
  border-color: rgba(232, 196, 122, 0.65);
  box-shadow: 0 0 22px rgba(74, 168, 255, 0.22), inset 0 0 18px rgba(74, 168, 255, 0.12);
}
.dpwa-status-card {
  border-color: rgba(232, 196, 122, 0.55);
  box-shadow: 0 26px 84px rgba(0, 0, 0, 0.72), 0 0 64px rgba(74, 168, 255, 0.26), inset 0 0 40px rgba(74, 168, 255, 0.08);
}
.dpwa-badge.is-ok { box-shadow: 0 0 10px rgba(61, 220, 132, 0.16); }

/* other panels and dialogs */
.dpwa-panel { position: relative; }
.dpwa-contact-card, .dpwa-media-card, .dpwa-account-card {
  background:
    linear-gradient(160deg, rgba(12, 34, 72, 0.76), rgba(5, 16, 38, 0.86)),
    var(--dpwa-bg-thread) center / cover no-repeat;
  border-color: rgba(126, 204, 255, 0.24);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05), 0 6px 18px rgba(0, 0, 0, 0.22);
}
.dpwa-contact-card:hover, .dpwa-media-card:hover {
  border-color: rgba(232, 196, 122, 0.55);
  box-shadow: 0 0 20px rgba(74, 168, 255, 0.18), inset 0 0 16px rgba(74, 168, 255, 0.08);
}
.dpwa-info-drawer {
  background: linear-gradient(180deg, rgba(10, 28, 62, 0.98), rgba(4, 12, 28, 0.99));
  border-left-color: rgba(232, 196, 122, 0.35);
}
.dpwa-quick {
  border-color: rgba(232, 196, 122, 0.42);
  box-shadow: 0 26px 70px rgba(0, 0, 0, 0.65), 0 0 44px rgba(74, 168, 255, 0.2), inset 0 0 30px rgba(74, 168, 255, 0.05);
}
.dpwa-emoji-panel, .dpwa-mention-popup, .dpwa-chat-menu {
  border-color: rgba(232, 196, 122, 0.35);
  box-shadow: 0 20px 54px rgba(0, 0, 0, 0.6), 0 0 26px rgba(74, 168, 255, 0.18), inset 0 0 20px rgba(74, 168, 255, 0.04);
}
.dpwa-empty { color: #a9c4e4; }
.dpwa-toast {
  border-color: rgba(232, 196, 122, 0.6);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.55), 0 0 26px rgba(74, 168, 255, 0.28);
}
@media (prefers-reduced-motion: reduce) {
  .dpwa-thread-empty-ornament, .dpwa-toast { animation: none !important; }
  .dpwa-status-seg-fill { display: none; }
  .dpwa-send, .dpwa-btn, .dpwa-chatitem, .dpwa-rail-btn, .dpwa-refresh-btn,
  .dpwa-status-card-item, .dpwa-contact-card, .dpwa-media-card, .dpwa-emoji-btn, .dpwa-forward-btn { transition: none !important; }
  .dpwa-status-card-item:hover, .dpwa-contact-card:hover, .dpwa-media-card:hover { transform: none !important; }
}
@media (max-width: 960px) {
  .dpwa-ornaments.is-thread .dpwa-orn { width: 72px; height: 72px; }
  .dpwa-ornaments.is-chatlist .dpwa-orn { width: 48px; height: 48px; }
  .dpwa-ornaments.is-topbar .dpwa-orn { width: 34px; height: 34px; }
  .dpwa-ornaments.is-panel .dpwa-orn { width: 44px; height: 44px; }
}

@keyframes dpwaSpin { to { transform: rotate(360deg); } }
@keyframes dpwaStatusProgress { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes dpwaPulse { 0%, 100% { opacity: 0.75; transform: scale(1); } 50% { opacity: 1; transform: scale(1.14); } }
@keyframes dpwaToastIn { from { opacity: 0; transform: translate(-50%, 8px); } to { opacity: 1; transform: translate(-50%, 0); } }

@media (max-width: 960px) {
  .dpwa-page { padding: 8px; gap: 8px; }
  .dpwa-rail { width: 56px; }
  .dpwa-rail-btn { width: 38px; height: 38px; }
  .dpwa-rail-logo { width: 38px; height: 38px; }
  .dpwa-rail-btn.is-active::before { left: -8px; }
  .dpwa-chats { grid-template-columns: 1fr; }
  .dpwa-chatlist.has-selection { display: none; }
  .dpwa-thread.is-empty { display: none; }
  .dpwa-bubble-wrap { max-width: 86%; }
  .dpwa-msg-row.is-album .dpwa-bubble-wrap { width: min(420px, 86%); max-width: 86%; }
  .dpwa-forward-btn { width: 30px; height: 30px; left: calc(100% + 6px); }
  .dpwa-msg-row.is-me .dpwa-forward-btn { right: calc(100% + 6px); }
  .dpwa-select-check { width: 22px; height: 22px; left: calc(100% + 6px); }
  .dpwa-msg-row.is-me .dpwa-select-check { right: calc(100% + 6px); }
  .dpwa-select-bar { margin: 0 6px 4px; padding: 6px 8px; }
  .dpwa-thread-head { padding: 8px 10px; }
  .dpwa-messages { padding: 12px 10px 10px; }
  .dpwa-composer { padding: 8px 10px 10px; }
  .dpwa-emoji-grid { grid-template-columns: repeat(8, minmax(0, 1fr)); }
  .dpwa-emoji-popover { right: 8px; width: calc(100% - 16px); }
}
`;

export function installStyles() {
  if (typeof document === 'undefined') return () => {};
  const existing = document.querySelector(`style[data-plugin-css="${STYLE_ID}"]`);
  if (existing) return () => {};
  const style = document.createElement('style');
  style.dataset.plugin = 'dsh-personal-whatsapp';
  style.dataset.pluginCss = STYLE_ID;
  style.textContent = CSS;
  document.head.appendChild(style);
  return () => style.remove();
}
