const STYLE_ID = 'dsh-personal-whatsapp-styles';

const CSS = String.raw`
.dpwa-page {
  height: 100%;
  min-height: 0;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  color: var(--dsw-alias-label-primary, #1f2329);
  background: var(--dsw-alias-bg-layer-3, #ffffff);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
}
.dpwa-page *, .dpwa-page *::before, .dpwa-page *::after { box-sizing: border-box; }
.dpwa-topbar {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
  padding: 12px 20px;
  border-bottom: 1px solid var(--dsw-alias-border-l2, #e5e7eb);
  background: var(--dsw-alias-bg-layer-1, #ffffff);
}
.dpwa-brand { display: flex; align-items: center; gap: 10px; font-weight: 700; font-size: 15px; white-space: nowrap; }
.dpwa-brand-mark {
  width: 30px; height: 30px; border-radius: 9px; display: grid; place-items: center;
  background: #25d366; color: #fff;
}
.dpwa-tabs { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; flex: 1 1 auto; }
.dpwa-tab {
  appearance: none; border: 0; background: transparent; color: var(--dsw-alias-label-secondary, #646a73);
  padding: 8px 14px; border-radius: 8px; font: inherit; font-size: 13px; font-weight: 550; cursor: pointer; white-space: nowrap;
}
.dpwa-tab:hover { background: var(--dsw-alias-interactive-bg-hover, #f2f3f5); color: var(--dsw-alias-label-primary, #1f2329); }
.dpwa-tab.is-active { background: color-mix(in srgb, #25d366 14%, transparent); color: var(--dsw-alias-label-primary, #1f2329); }
.dpwa-tab:focus-visible, .dpwa-btn:focus-visible, .dpwa-select:focus-visible, button:focus-visible, select:focus-visible, textarea:focus-visible, input:focus-visible {
  outline: 2px solid var(--dsw-alias-state-business-primary, #2563eb); outline-offset: 2px;
}
.dpwa-topbar-right { display: flex; align-items: center; gap: 8px; margin-left: auto; flex-wrap: wrap; }
.dpwa-select, .dpwa-input {
  font: inherit; font-size: 13px; color: var(--dsw-alias-label-primary, #1f2329);
  background: var(--dsw-alias-bg-layer-1, #ffffff); border: 1px solid var(--dsw-alias-border-l2, #d9dce1);
  border-radius: 8px; padding: 7px 10px; min-height: 34px; max-width: 100%;
}
.dpwa-btn {
  appearance: none; font: inherit; font-size: 13px; font-weight: 550; cursor: pointer;
  color: var(--dsw-alias-label-primary, #1f2329); background: var(--dsw-alias-bg-layer-1, #ffffff);
  border: 1px solid var(--dsw-alias-border-l2, #d9dce1); border-radius: 8px; padding: 7px 12px; min-height: 34px;
  display: inline-flex; align-items: center; justify-content: center; gap: 6px; white-space: nowrap;
}
.dpwa-btn:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover, #f2f3f5); }
.dpwa-btn:disabled { opacity: .55; cursor: default; }
.dpwa-btn.is-primary { background: #25d366; border-color: #25d366; color: #062b16; }
.dpwa-btn.is-primary:hover:not(:disabled) { background: #1ebe5b; }
.dpwa-btn.is-danger { color: var(--dsw-alias-state-danger-primary, #c53030); }
.dpwa-btn.is-ghost { border-color: transparent; background: transparent; color: var(--dsw-alias-label-secondary, #646a73); padding: 5px 8px; min-height: 28px; }
.dpwa-btn.is-ghost:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover, #f2f3f5); color: var(--dsw-alias-label-primary, #1f2329); }
.dpwa-btn.is-small { padding: 4px 9px; min-height: 28px; font-size: 12px; }
.dpwa-badge {
  display: inline-flex; align-items: center; gap: 5px; font-size: 11px; font-weight: 650;
  border-radius: 999px; padding: 2px 9px; background: var(--dsw-alias-bg-layer-2, #f2f3f5);
  color: var(--dsw-alias-label-secondary, #646a73); white-space: nowrap;
}
.dpwa-badge::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: currentColor; opacity: .7; }
.dpwa-badge.is-ok { background: #e7f8ee; color: #128c4a; }
.dpwa-badge.is-warn { background: #fff4e0; color: #b45309; }
.dpwa-badge.is-err { background: #fdecec; color: #c53030; }
.dpwa-badge.is-plain::before { display: none; }
.dpwa-content { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
.dpwa-error-banner {
  margin: 12px 20px 0; padding: 10px 12px; border-radius: 8px;
  background: #fdecec; color: #a61b1b; font-size: 13px; display: flex; gap: 10px; align-items: center; justify-content: space-between;
}
.dpwa-empty { padding: 28px 20px; text-align: center; color: var(--dsw-alias-label-secondary, #646a73); font-size: 13px; }
.dpwa-muted { color: var(--dsw-alias-label-secondary, #646a73); }
.dpwa-small { font-size: 12px; }

/* Chats */
.dpwa-chats { flex: 1 1 auto; min-height: 0; display: grid; grid-template-columns: minmax(240px, 320px) 1fr; }
.dpwa-chatlist { border-right: 1px solid var(--dsw-alias-border-l2, #e5e7eb); display: flex; flex-direction: column; min-height: 0; min-width: 0; }
.dpwa-chatlist-head { padding: 10px 10px 8px; border-bottom: 1px solid var(--dsw-alias-border-l1, #eef0f3); }
.dpwa-chatlist-head .dpwa-input { width: 100%; }
.dpwa-newchat-row { display: flex; margin-top: 8px; }
.dpwa-newchat-form { display: flex; gap: 6px; margin-top: 8px; }
.dpwa-newchat-form .dpwa-input { flex: 1 1 auto; min-width: 0; }
.dpwa-chatlist-items { flex: 1 1 auto; overflow-y: auto; min-height: 0; }
.dpwa-chatitem {
  width: 100%; border: 0; background: transparent; text-align: left; font: inherit; cursor: pointer;
  display: flex; gap: 10px; align-items: center; padding: 10px 12px; border-bottom: 1px solid var(--dsw-alias-border-l1, #f2f3f5);
  color: var(--dsw-alias-label-primary, #1f2329);
}
.dpwa-chatitem:hover { background: var(--dsw-alias-interactive-bg-hover, #f7f8fa); }
.dpwa-chatitem.is-active { background: color-mix(in srgb, #25d366 10%, transparent); }
.dpwa-avatar {
  width: 38px; height: 38px; border-radius: 50%; flex: 0 0 auto; display: grid; place-items: center;
  background: color-mix(in srgb, #25d366 20%, transparent); color: #0b6b3a; font-weight: 700; font-size: 14px;
  overflow: hidden;
}
.dpwa-avatar.is-group { background: #e8f0fe; color: #1a56c4; }
.dpwa-avatar-img { width: 100%; height: 100%; object-fit: cover; display: block; }
.dpwa-chatitem-main { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.dpwa-chatitem-top { display: flex; align-items: baseline; gap: 8px; justify-content: space-between; }
.dpwa-chatitem-name { font-size: 13px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dpwa-chatitem-time { font-size: 11px; color: var(--dsw-alias-label-tertiary, #8f959e); flex: 0 0 auto; }
.dpwa-chatitem-bottom { display: flex; align-items: center; gap: 8px; justify-content: space-between; }
.dpwa-chatitem-preview { font-size: 12px; color: var(--dsw-alias-label-secondary, #646a73); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dpwa-unread {
  flex: 0 0 auto; min-width: 18px; height: 18px; padding: 0 5px; border-radius: 999px; background: #25d366; color: #062b16;
  font-size: 11px; font-weight: 700; display: inline-grid; place-items: center;
}

.dpwa-thread { position: relative; display: flex; flex-direction: column; min-width: 0; min-height: 0; background: var(--dsw-alias-bg-layer-1, #fff); }
.dpwa-thread-head {
  display: flex; align-items: center; gap: 10px; padding: 10px 16px; border-bottom: 1px solid var(--dsw-alias-border-l2, #e5e7eb);
  min-height: 54px; flex-wrap: wrap;
}
.dpwa-thread-title { display: flex; flex-direction: column; min-width: 0; flex: 1 1 auto; }
.dpwa-thread-name { font-size: 14px; font-weight: 650; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dpwa-thread-sub { font-size: 11px; color: var(--dsw-alias-label-tertiary, #8f959e); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dpwa-thread-actions { display: flex; gap: 6px; flex-wrap: wrap; }
.dpwa-messages { flex: 1 1 auto; overflow-y: auto; min-height: 0; padding: 16px 18px; display: flex; flex-direction: column; gap: 8px; background: var(--dsw-alias-bg-layer-2, #f7f8fa); }
.dpwa-date { align-self: center; font-size: 11px; color: var(--dsw-alias-label-tertiary, #8f959e); background: var(--dsw-alias-bg-layer-1, #fff); padding: 2px 10px; border-radius: 999px; margin: 4px 0; }
.dpwa-msg-row { display: flex; flex-direction: column; align-items: flex-start; width: 100%; }
.dpwa-msg-row.is-me { align-self: flex-end; align-items: flex-end; }
.dpwa-msg-sender { font-size: 11px; color: var(--dsw-alias-label-secondary, #646a73); margin: 0 4px 2px; }
.dpwa-bubble {
  background: var(--dsw-alias-bg-layer-1, #fff); border: 1px solid var(--dsw-alias-border-l1, #eef0f3);
  border-radius: 12px; padding: 8px 10px; font-size: 13px; line-height: 1.45; min-width: 90px;
  box-shadow: 0 1px 1px rgb(0 0 0 / 4%); max-width: 78%;
}
.dpwa-msg-row.is-me .dpwa-bubble { background: #dcf8c6; border-color: #c8ebae; color: #102a14; }
.dpwa-bubble-text { white-space: pre-wrap; overflow-wrap: anywhere; }
.dpwa-bubble-quote {
  border-left: 3px solid #25d366; background: color-mix(in srgb, #25d366 8%, transparent);
  border-radius: 6px; padding: 4px 8px; margin-bottom: 6px; font-size: 12px; color: var(--dsw-alias-label-secondary, #4b5563);
}
.dpwa-bubble-quote strong { display: block; font-weight: 600; margin-bottom: 1px; }
.dpwa-bubble-quote span { white-space: pre-wrap; overflow-wrap: anywhere; }
.dpwa-bubble-meta { display: flex; align-items: center; gap: 6px; justify-content: flex-end; margin-top: 4px; font-size: 10px; color: var(--dsw-alias-label-tertiary, #8f959e); }
.dpwa-bubble-actions { display: flex; gap: 2px; margin-top: 2px; }
.dpwa-media-box { margin: 2px 0 6px; display: flex; flex-direction: column; gap: 6px; }
.dpwa-media-preview { max-width: 280px; max-height: 280px; border-radius: 8px; display: block; object-fit: contain; background: #000; }
.dpwa-media-preview.is-sticker { background: transparent; }
.dpwa-media-meta { font-size: 12px; color: var(--dsw-alias-label-secondary, #646a73); display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.dpwa-media-actions { display: flex; gap: 6px; flex-wrap: wrap; }
.dpwa-bubble audio { max-width: 260px; }

.dpwa-composer { border-top: 1px solid var(--dsw-alias-border-l2, #e5e7eb); padding: 10px 12px; display: flex; flex-direction: column; gap: 8px; background: var(--dsw-alias-bg-layer-1, #fff); }
.dpwa-reply-banner { display: flex; align-items: center; justify-content: space-between; gap: 8px; background: var(--dsw-alias-bg-layer-2, #f2f3f5); border-left: 3px solid #25d366; border-radius: 6px; padding: 6px 10px; font-size: 12px; color: var(--dsw-alias-label-secondary, #4b5563); }
.dpwa-reply-banner span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dpwa-file-banner { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; background: var(--dsw-alias-bg-layer-2, #f2f3f5); border-radius: 8px; padding: 6px 10px; font-size: 12px; }
.dpwa-composer-row { display: flex; align-items: flex-end; gap: 8px; }
.dpwa-composer textarea { flex: 1 1 auto; resize: none; min-height: 40px; max-height: 160px; font: inherit; font-size: 13px; line-height: 1.4; padding: 9px 11px; border-radius: 10px; border: 1px solid var(--dsw-alias-border-l2, #d9dce1); background: var(--dsw-alias-bg-layer-1, #fff); color: var(--dsw-alias-label-primary, #1f2329); }
.dpwa-send { min-height: 40px; padding: 0 16px; }
.dpwa-icon-btn { border: 1px solid var(--dsw-alias-border-l2, #d9dce1); background: var(--dsw-alias-bg-layer-1, #fff); color: var(--dsw-alias-label-secondary, #646a73); border-radius: 10px; width: 40px; height: 40px; display: grid; place-items: center; cursor: pointer; flex: 0 0 auto; }
.dpwa-icon-btn:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover, #f2f3f5); color: var(--dsw-alias-label-primary, #1f2329); }
.dpwa-icon-btn:disabled { opacity: .5; cursor: default; }

/* list panels */
.dpwa-panel { flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 16px 20px 28px; }
.dpwa-panel-head { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 14px; }
.dpwa-panel-title { font-size: 15px; font-weight: 650; margin: 0; }
.dpwa-panel-head .dpwa-input { min-width: 220px; flex: 1 1 220px; max-width: 420px; }
.dpwa-filter-row { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 14px; }
.dpwa-chip { border: 1px solid var(--dsw-alias-border-l2, #d9dce1); background: var(--dsw-alias-bg-layer-1, #fff); color: var(--dsw-alias-label-secondary, #646a73); border-radius: 999px; padding: 5px 12px; font: inherit; font-size: 12px; cursor: pointer; }
.dpwa-chip.is-active { background: var(--dsw-alias-label-primary, #1f2329); border-color: var(--dsw-alias-label-primary, #1f2329); color: var(--dsw-alias-bg-layer-1, #fff); }

.dpwa-contact-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 10px; }
.dpwa-contact-card { display: flex; align-items: center; gap: 10px; border: 1px solid var(--dsw-alias-border-l2, #e5e7eb); border-radius: 10px; padding: 10px 12px; background: var(--dsw-alias-bg-layer-1, #fff); min-width: 0; }
.dpwa-contact-main { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.dpwa-contact-name { font-size: 13px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dpwa-contact-sub { font-size: 11px; color: var(--dsw-alias-label-tertiary, #8f959e); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.dpwa-media-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 12px; }
.dpwa-media-card { border: 1px solid var(--dsw-alias-border-l2, #e5e7eb); border-radius: 10px; overflow: hidden; background: var(--dsw-alias-bg-layer-1, #fff); display: flex; flex-direction: column; }
.dpwa-media-thumb { height: 150px; background: var(--dsw-alias-bg-layer-2, #f2f3f5); display: grid; place-items: center; overflow: hidden; color: var(--dsw-alias-label-tertiary, #8f959e); font-size: 12px; }
.dpwa-media-thumb img { max-width: 100%; max-height: 100%; object-fit: contain; display: block; }
.dpwa-media-thumb video { max-width: 100%; max-height: 100%; }
.dpwa-media-card-body { padding: 9px 10px; display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.dpwa-media-card-title { font-size: 12px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dpwa-media-card-sub { font-size: 11px; color: var(--dsw-alias-label-tertiary, #8f959e); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dpwa-media-card-actions { display: flex; gap: 6px; margin-top: 4px; flex-wrap: wrap; }

.dpwa-accounts { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 12px; align-items: start; }
.dpwa-account-card { border: 1px solid var(--dsw-alias-border-l2, #e5e7eb); border-radius: 12px; padding: 14px; background: var(--dsw-alias-bg-layer-1, #fff); display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.dpwa-account-head { display: flex; align-items: center; gap: 10px; }
.dpwa-account-name { font-size: 14px; font-weight: 650; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1 1 auto; }
.dpwa-account-meta { display: grid; grid-template-columns: auto 1fr; gap: 2px 10px; font-size: 12px; }
.dpwa-account-meta dt { color: var(--dsw-alias-label-tertiary, #8f959e); margin: 0; }
.dpwa-account-meta dd { margin: 0; overflow-wrap: anywhere; }
.dpwa-account-actions { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 2px; }
.dpwa-qr-box { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 14px; border: 1px dashed var(--dsw-alias-border-l2, #d9dce1); border-radius: 10px; background: var(--dsw-alias-bg-layer-2, #f7f8fa); text-align: center; font-size: 12px; }
.dpwa-qr-box img { width: 220px; height: 220px; background: #fff; border-radius: 8px; padding: 6px; }

.dpwa-settings { display: flex; flex-direction: column; gap: 14px; max-width: 760px; }
.dpwa-field { display: flex; flex-direction: column; gap: 6px; }
.dpwa-field-label { font-size: 12px; font-weight: 600; color: var(--dsw-alias-label-secondary, #646a73); }
.dpwa-field-row { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
.dpwa-field-row .dpwa-input { flex: 1 1 280px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; }
.dpwa-hint { font-size: 12px; color: var(--dsw-alias-label-secondary, #646a73); line-height: 1.5; margin: 0; }
.dpwa-toast { position: sticky; bottom: 12px; align-self: center; background: #1f2329; color: #fff; padding: 7px 14px; border-radius: 999px; font-size: 12px; }


.dpwa-media-preview.is-clickable, .dpwa-media-thumb.is-clickable { cursor: zoom-in; }
.dpwa-media-placeholder, .dpwa-media-unavailable { font-size: 12px; color: var(--dsw-alias-label-tertiary, #8f959e); padding: 6px 0; }
.dpwa-media-error { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; font-size: 12px; color: var(--dsw-alias-state-danger-primary, #c53030); padding: 6px 0; }
.dpwa-media-thumb-error { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 8px; text-align: center; }
.dpwa-media-thumb video { max-width: 100%; max-height: 100%; display: block; }
.dpwa-media-thumb.is-clickable { position: relative; }
.dpwa-media-play {
  position: absolute; width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center;
  background: rgb(0 0 0 / 55%); color: #fff; font-size: 18px; pointer-events: none;
}
.dpwa-overlay {
  position: fixed; inset: 0; z-index: 2000; display: flex; flex-direction: column;
  background: rgb(10 12 15 / 92%); color: #fff; backdrop-filter: blur(2px);
}
.dpwa-overlay-head {
  display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
  padding: 12px 18px; border-bottom: 1px solid rgb(255 255 255 / 12%);
}
.dpwa-overlay-title { display: flex; align-items: baseline; gap: 10px; min-width: 0; }
.dpwa-overlay-title strong { font-size: 14px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 50vw; }
.dpwa-overlay-head .dpwa-btn { color: #f5f5f5; background: rgb(255 255 255 / 10%); border-color: rgb(255 255 255 / 22%); }
.dpwa-overlay-head .dpwa-btn:hover:not(:disabled) { background: rgb(255 255 255 / 20%); }
.dpwa-overlay-head .dpwa-btn.is-primary { background: #25d366; border-color: #25d366; color: #062b16; }
.dpwa-overlay-actions { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.dpwa-overlay-zoom { font-size: 12px; min-width: 44px; text-align: center; color: #d6d6d6; }
.dpwa-overlay-body { flex: 1 1 auto; min-height: 0; display: flex; align-items: center; justify-content: center; padding: 18px; overflow: hidden; }
.dpwa-overlay-status { font-size: 13px; color: #d6d6d6; }
.dpwa-overlay-img { max-width: 100%; max-height: 100%; object-fit: contain; user-select: none; touch-action: none; transition: transform .08s linear; }
.dpwa-overlay-video { max-width: 100%; max-height: 100%; border-radius: 8px; background: #000; }
.dpwa-overlay-audio { padding: 24px; background: rgb(255 255 255 / 8%); border-radius: 12px; }
.dpwa-overlay-audio audio { min-width: min(360px, 80vw); }
.dpwa-overlay-doc { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 28px 36px; background: rgb(255 255 255 / 8%); border-radius: 12px; text-align: center; }
.dpwa-overlay-doc-icon { font-size: 44px; }
.dpwa-overlay-doc-name { font-size: 14px; font-weight: 600; overflow-wrap: anywhere; }


.dpwa-edit-box { display: flex; flex-direction: column; gap: 6px; min-width: 220px; }
.dpwa-edit-textarea { width: 100%; min-height: 60px; max-height: 200px; resize: vertical; font: inherit; font-size: 13px; line-height: 1.4; padding: 7px 8px; border-radius: 8px; border: 1px solid var(--dsw-alias-border-l2, #d9dce1); background: var(--dsw-alias-bg-layer-1, #fff); color: var(--dsw-alias-label-primary, #1f2329); }
.dpwa-edit-actions { display: flex; gap: 6px; justify-content: flex-end; }
.dpwa-edited-mark { color: var(--dsw-alias-label-tertiary, #8f959e); font-style: italic; }
.dpwa-edit-history { margin-top: 4px; padding: 8px 10px; border: 1px solid var(--dsw-alias-border-l2, #e5e7eb); border-radius: 8px; background: var(--dsw-alias-bg-layer-1, #fff); display: flex; flex-direction: column; gap: 6px; max-width: 78%; }
.dpwa-edit-history-title { font-size: 12px; font-weight: 650; color: var(--dsw-alias-label-secondary, #646a73); }
.dpwa-edit-version { border-left: 3px solid var(--dsw-alias-border-l2, #d9dce1); padding-left: 8px; display: flex; flex-direction: column; gap: 2px; }
.dpwa-edit-version-meta { font-size: 11px; color: var(--dsw-alias-label-tertiary, #8f959e); }
.dpwa-edit-version-text { font-size: 12px; line-height: 1.4; white-space: pre-wrap; overflow-wrap: anywhere; }
.dpwa-edit-current { border-left: 3px solid #25d366; padding-left: 8px; }


.dpwa-mention { color: var(--dsw-alias-state-business-primary, #2563eb); font-weight: 600; }
.dpwa-link { color: var(--dsw-alias-state-business-primary, #2563eb); text-decoration: underline; overflow-wrap: anywhere; }
.dpwa-bubble-quote.is-clickable { cursor: pointer; }
.dpwa-bubble-quote.is-clickable:hover { background: color-mix(in srgb, #25d366 16%, transparent); }
.dpwa-unread-divider { align-self: stretch; display: flex; align-items: center; gap: 10px; margin: 6px 0; color: #128c4a; font-size: 11px; font-weight: 650; }
.dpwa-unread-divider::before, .dpwa-unread-divider::after { content: ""; flex: 1 1 auto; height: 1px; background: color-mix(in srgb, #25d366 45%, transparent); }
.dpwa-scroll-bottom {
  position: absolute; right: 20px; bottom: 92px; z-index: 6; width: 40px; height: 40px; border-radius: 50%;
  display: grid; place-items: center; cursor: pointer; border: 1px solid var(--dsw-alias-border-l2, #d9dce1);
  background: var(--dsw-alias-bg-layer-1, #fff); color: var(--dsw-alias-label-secondary, #646a73);
  box-shadow: 0 4px 14px rgb(0 0 0 / 16%);
}
.dpwa-scroll-bottom:hover { background: var(--dsw-alias-interactive-bg-hover, #f2f3f5); color: var(--dsw-alias-label-primary, #1f2329); }
.dpwa-quick-backdrop { position: fixed; inset: 0; z-index: 2100; display: flex; justify-content: center; align-items: flex-start; padding-top: 12vh; background: rgb(0 0 0 / 35%); }
.dpwa-quick { width: min(560px, 92vw); max-height: 70vh; display: flex; flex-direction: column; overflow: hidden; border-radius: 12px; border: 1px solid var(--dsw-alias-border-l2, #e5e7eb); background: var(--dsw-alias-bg-layer-1, #fff); color: var(--dsw-alias-label-primary, #1f2329); box-shadow: 0 12px 40px rgb(0 0 0 / 30%); }
.dpwa-quick-input { border: 0; border-bottom: 1px solid var(--dsw-alias-border-l2, #e5e7eb); padding: 12px 14px; font: inherit; font-size: 14px; background: transparent; color: inherit; outline: none; }
.dpwa-quick-list { overflow-y: auto; padding: 6px; display: flex; flex-direction: column; gap: 2px; min-height: 0; }
.dpwa-quick-item { display: flex; flex-direction: column; align-items: flex-start; gap: 1px; width: 100%; padding: 8px 10px; border: 0; border-radius: 8px; background: transparent; color: inherit; text-align: left; cursor: pointer; font: inherit; }
.dpwa-quick-item.is-active, .dpwa-quick-item:hover { background: var(--dsw-alias-interactive-bg-hover, #f2f3f5); }
.dpwa-quick-name { max-width: 100%; font-size: 13px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dpwa-quick-sub { max-width: 100%; font-size: 11px; color: var(--dsw-alias-label-tertiary, #8f959e); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dpwa-quick-empty { padding: 18px; text-align: center; font-size: 12px; color: var(--dsw-alias-label-tertiary, #8f959e); }
.dpwa-quick-hint { padding: 7px 12px; border-top: 1px solid var(--dsw-alias-border-l2, #e5e7eb); font-size: 11px; color: var(--dsw-alias-label-tertiary, #8f959e); }
.dpwa-mention-popup { display: flex; flex-direction: column; gap: 2px; max-height: 220px; overflow-y: auto; border: 1px solid var(--dsw-alias-border-l2, #e5e7eb); border-radius: 10px; background: var(--dsw-alias-bg-layer-1, #fff); padding: 4px; box-shadow: 0 6px 18px rgb(0 0 0 / 12%); }
.dpwa-mention-item { display: flex; align-items: center; justify-content: space-between; gap: 10px; width: 100%; padding: 7px 9px; border: 0; border-radius: 7px; background: transparent; color: inherit; font: inherit; text-align: left; cursor: pointer; }
.dpwa-mention-item.is-active, .dpwa-mention-item:hover { background: var(--dsw-alias-interactive-bg-hover, #f2f3f5); }
.dpwa-mention-name { font-size: 13px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dpwa-mention-digits { font-size: 11px; color: var(--dsw-alias-label-tertiary, #8f959e); flex: 0 0 auto; }

@media (max-width: 860px) {
  .dpwa-chats { grid-template-columns: 1fr; }
  .dpwa-chatlist { border-right: 0; }
  .dpwa-chatlist.has-selection { display: none; }
  .dpwa-thread.is-empty { display: none; }
  .dpwa-bubble, .dpwa-edit-history { max-width: 92%; }
  .dpwa-topbar { padding: 10px 12px; gap: 8px; }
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
