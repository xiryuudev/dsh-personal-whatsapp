window.__ModuleLoader__.load({
  id: "dsh-personal-whatsapp",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name2 in all)
    __defProp(target, name2, { get: all[name2], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// plugin-src/client/index.js
var index_exports = {};
__export(index_exports, {
  apply: () => apply,
  inject: () => inject,
  name: () => name
});
module.exports = __toCommonJS(index_exports);
var React2 = __toESM(require("react"), 1);

// plugin-src/client/api.js
var token = null;
var apiBase = "/api/personal-whatsapp/v1";
var TOKEN_URL = "/api/personal-whatsapp/token";
async function loadToken() {
  const response = await fetch(TOKEN_URL, { cache: "no-store", credentials: "same-origin" });
  if (!response.ok) {
    const error = new Error(`HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }
  const value = await response.json();
  token = value.apiToken;
  apiBase = value.apiBase || apiBase;
  return token;
}
async function request(path, { method = "GET", body, raw = false } = {}) {
  if (!token) await loadToken();
  const send = async () => fetch(`${apiBase}${path}`, {
    method,
    credentials: "same-origin",
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
      ...body !== void 0 ? { "Content-Type": "application/json" } : {}
    },
    ...body !== void 0 ? { body: JSON.stringify(body) } : {}
  });
  let response = await send();
  if (response.status === 401) {
    token = null;
    await loadToken();
    response = await send();
  }
  if (!response.ok) {
    let payload = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
    const error = new Error(payload?.error?.message || `HTTP ${response.status}`);
    error.status = response.status;
    error.code = payload?.error?.code;
    throw error;
  }
  if (raw) return response;
  const type = response.headers.get("content-type") || "";
  return type.includes("application/json") ? response.json() : response.text();
}
async function blob(path) {
  const response = await request(path, { raw: true });
  return response.blob();
}
async function download(path, filename) {
  const value = await blob(path);
  const url = URL.createObjectURL(value);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename || "download";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 3e4);
}
async function rotateToken() {
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: "{}"
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const value = await response.json();
  token = value.apiToken;
  apiBase = value.apiBase || apiBase;
  return token;
}
function currentToken() {
  return token;
}
var api = {
  request,
  blob,
  download,
  rotateToken,
  loadToken,
  currentToken,
  reset() {
    token = null;
  }
};

// plugin-src/client/locale.js
var NS = "personal-whatsapp";
var PANEL_ID = "dsh-personal-whatsapp";
var en = {
  title: "Personal WhatsApp",
  "tab.chats": "Chats",
  "tab.contacts": "Contacts",
  "tab.media": "Media",
  "tab.accounts": "Accounts",
  "tab.settings": "Settings",
  "account.selectLabel": "Account",
  "status.connected": "Connected",
  "status.connecting": "Connecting\u2026",
  "status.reconnecting": "Reconnecting\u2026",
  "status.qr": "Scan QR",
  "status.error": "Error",
  "status.offline": "Offline",
  "status.logged-out": "Logged out",
  "common.loading": "Loading\u2026",
  "common.retry": "Retry",
  "common.refresh": "Refresh",
  "common.cancel": "Cancel",
  "common.close": "Close",
  "common.delete": "Delete",
  "common.error": "Something went wrong",
  "common.you": "You",
  "common.copy": "Copy",
  "common.copied": "Copied",
  "common.show": "Show",
  "common.hide": "Hide",
  "common.open": "Open",
  "common.download": "Download",
  "common.chat": "Chat",
  "chat.search": "Search chats or messages",
  "chat.empty": "Select a chat to read messages.",
  "chat.noChats": "No conversations yet.",
  "chat.noMessages": "No messages yet. Say hello!",
  "chat.placeholder": "Type a message",
  "chat.send": "Send",
  "chat.reply": "Reply",
  "chat.replyingTo": "Replying to",
  "chat.cancelReply": "Cancel reply",
  "chat.delete": "Delete for me",
  "chat.deleteConfirm": "Delete this message locally (for me only)?",
  "chat.export": "Export",
  "chat.markRead": "Mark as read",
  "chat.loadOlder": "Load older messages",
  "chat.attach": "Attach media",
  "chat.unreadDivider": "{count} unread messages",
  "chat.scrollBottom": "Scroll to latest",
  "chat.quotedNotFound": "Original message is not loaded",
  "chat.edit": "Edit",
  "chat.save": "Save",
  "chat.edited": "edited",
  "chat.editHistory": "Edit history",
  "chat.beforeEdit": "Before edit",
  "chat.currentVersion": "Current",
  "chat.editSaved": "Message edited",
  "chat.editEmpty": "Message cannot be empty",
  "chat.noEditHistory": "No previous versions",
  "chat.newChat": "New chat",
  "chat.numberPlaceholder": "Phone number or JID (0812\u2026 / 62812\u2026@s.whatsapp.net)",
  "chat.openChat": "Open chat",
  "chat.invalidNumber": "Enter a valid phone number or JID",
  "chat.file": "File",
  "chat.voiceNote": "Voice note",
  "chat.kind": "Send as",
  "chat.label.image": "Image",
  "chat.label.document": "Document",
  "chat.label.audio": "Audio",
  "chat.label.video": "Video",
  "chat.label.sticker": "Sticker",
  "chat.label.other": "Message",
  "chat.unnamed": "Unnamed chat",
  "chat.unknownSender": "Member",
  "chat.quickSwitch": "Quick switch",
  "chat.quickSwitchPlaceholder": "Jump to chat\u2026",
  "chat.quickSwitchEmpty": "No matching chats",
  "chat.quickSwitchHint": "\u2191\u2193 navigate \xB7 Enter open \xB7 Esc close",
  "chat.mentions": "Mention someone",
  "contacts.search": "Search contacts and groups",
  "contacts.empty": "No contacts yet.",
  "contacts.sync": "Sync names",
  "contacts.synced": "Contact names refreshed",
  "contacts.group": "Group",
  "contacts.members": "{count} members",
  "media.title": "Media",
  "media.all": "All",
  "media.empty": "No media found.",
  "media.from": "from {chat}",
  "media.zoomIn": "Zoom in",
  "media.zoomOut": "Zoom out",
  "media.reset": "Reset",
  "media.rotate": "Rotate",
  "media.unavailable": "Media not available",
  "media.previewUnavailable": "Preview unavailable",
  "media.retry": "Retry",
  "accounts.title": "WhatsApp accounts",
  "accounts.add": "Add account",
  "accounts.empty": "No WhatsApp account connected yet.",
  "accounts.scanHint": "Open WhatsApp \u2192 Linked devices \u2192 Link a device, then scan this QR.",
  "accounts.cancel": "Cancel pairing",
  "accounts.retryQr": "New QR",
  "accounts.reconnect": "Reconnect",
  "accounts.remove": "Remove",
  "accounts.removeConfirm": "Remove this account and its local data from the plugin?",
  "accounts.name": "Name",
  "accounts.jid": "Number / JID",
  "accounts.status": "Status",
  "accounts.stats": "Messages",
  "accounts.jidCopied": "JID copied",
  "settings.title": "RPC & data",
  "settings.endpoint": "RPC base URL",
  "settings.token": "API token",
  "settings.rotate": "Rotate token",
  "settings.rotateConfirm": "Rotate the API token? Existing scripts must use the new token.",
  "settings.tokenRotated": "Token rotated. Update your scripts.",
  "settings.dataDir": "Data directory",
  "settings.hint": "External scripts and the AI agent call this API with: Authorization: Bearer <token>",
  "settings.autoStart": "Connect accounts when the host starts",
  "settings.on": "On",
  "settings.off": "Off",
  "errors.dashboard": "Could not reach the Personal WhatsApp service: {message}",
  "msg.mediaMissing": "Media is not available anymore.",
  "msg.deleted": "Message deleted for you"
};
var id = {
  title: "Personal WhatsApp",
  "tab.chats": "Chat",
  "tab.contacts": "Kontak",
  "tab.media": "Media",
  "tab.accounts": "Akun",
  "tab.settings": "Pengaturan",
  "account.selectLabel": "Akun",
  "status.connected": "Terhubung",
  "status.connecting": "Menghubungkan\u2026",
  "status.reconnecting": "Menghubungkan ulang\u2026",
  "status.qr": "Scan QR",
  "status.error": "Error",
  "status.offline": "Offline",
  "status.logged-out": "Keluar",
  "common.loading": "Memuat\u2026",
  "common.retry": "Coba lagi",
  "common.refresh": "Muat ulang",
  "common.cancel": "Batal",
  "common.close": "Tutup",
  "common.delete": "Hapus",
  "common.error": "Terjadi kesalahan",
  "common.you": "Kamu",
  "common.copy": "Salin",
  "common.copied": "Tersalin",
  "common.show": "Lihat",
  "common.hide": "Sembunyikan",
  "common.open": "Buka",
  "common.download": "Unduh",
  "common.chat": "Chat",
  "chat.search": "Cari chat atau pesan",
  "chat.empty": "Pilih chat untuk membaca pesan.",
  "chat.noChats": "Belum ada percakapan.",
  "chat.noMessages": "Belum ada pesan. Mulai sapa!",
  "chat.placeholder": "Tulis pesan",
  "chat.send": "Kirim",
  "chat.reply": "Balas",
  "chat.replyingTo": "Membalas",
  "chat.cancelReply": "Batal balas",
  "chat.delete": "Hapus untuk saya",
  "chat.deleteConfirm": "Hapus pesan ini lokal (hanya untuk saya)?",
  "chat.export": "Ekspor",
  "chat.markRead": "Tandai dibaca",
  "chat.loadOlder": "Muat pesan lama",
  "chat.attach": "Lampirkan media",
  "chat.unreadDivider": "{count} pesan belum dibaca",
  "chat.scrollBottom": "Ke pesan terbaru",
  "chat.quotedNotFound": "Pesan asli belum dimuat",
  "chat.edit": "Edit",
  "chat.save": "Simpan",
  "chat.edited": "diedit",
  "chat.editHistory": "Riwayat edit",
  "chat.beforeEdit": "Sebelum edit",
  "chat.currentVersion": "Sekarang",
  "chat.editSaved": "Pesan diedit",
  "chat.editEmpty": "Pesan tidak boleh kosong",
  "chat.noEditHistory": "Belum ada versi sebelumnya",
  "chat.newChat": "Chat baru",
  "chat.numberPlaceholder": "Nomor telepon atau JID (0812\u2026 / 62812\u2026@s.whatsapp.net)",
  "chat.openChat": "Buka chat",
  "chat.invalidNumber": "Masukkan nomor telepon atau JID yang valid",
  "chat.file": "Berkas",
  "chat.voiceNote": "Pesan suara",
  "chat.kind": "Kirim sebagai",
  "chat.label.image": "Gambar",
  "chat.label.document": "Dokumen",
  "chat.label.audio": "Audio",
  "chat.label.video": "Video",
  "chat.label.sticker": "Stiker",
  "chat.label.other": "Pesan",
  "chat.unnamed": "Chat tanpa nama",
  "chat.unknownSender": "Anggota",
  "chat.quickSwitch": "Pindah chat cepat",
  "chat.quickSwitchPlaceholder": "Cari chat\u2026",
  "chat.quickSwitchEmpty": "Tidak ada chat yang cocok",
  "chat.quickSwitchHint": "\u2191\u2193 pilih \xB7 Enter buka \xB7 Esc tutup",
  "chat.mentions": "Tag seseorang",
  "contacts.search": "Cari kontak dan grup",
  "contacts.empty": "Belum ada kontak.",
  "contacts.sync": "Sinkron nama",
  "contacts.synced": "Nama kontak diperbarui",
  "contacts.group": "Grup",
  "contacts.members": "{count} anggota",
  "media.title": "Media",
  "media.all": "Semua",
  "media.empty": "Belum ada media.",
  "media.from": "dari {chat}",
  "media.zoomIn": "Perbesar",
  "media.zoomOut": "Perkecil",
  "media.reset": "Reset",
  "media.rotate": "Putar",
  "media.unavailable": "Media tidak tersedia",
  "media.previewUnavailable": "Preview tidak tersedia",
  "media.retry": "Coba lagi",
  "accounts.title": "Akun WhatsApp",
  "accounts.add": "Tambah akun",
  "accounts.empty": "Belum ada akun WhatsApp yang terhubung.",
  "accounts.scanHint": "Buka WhatsApp \u2192 Perangkat tertaut \u2192 Tautkan perangkat, lalu scan QR ini.",
  "accounts.cancel": "Batal pairing",
  "accounts.retryQr": "QR baru",
  "accounts.reconnect": "Sambung ulang",
  "accounts.remove": "Hapus",
  "accounts.removeConfirm": "Hapus akun ini beserta data lokalnya dari plugin?",
  "accounts.name": "Nama",
  "accounts.jid": "Nomor / JID",
  "accounts.status": "Status",
  "accounts.stats": "Pesan",
  "accounts.jidCopied": "JID tersalin",
  "settings.title": "RPC & data",
  "settings.endpoint": "Base URL RPC",
  "settings.token": "Token API",
  "settings.rotate": "Ganti token",
  "settings.rotateConfirm": "Ganti token API? Script yang ada harus memakai token baru.",
  "settings.tokenRotated": "Token diganti. Perbarui script kamu.",
  "settings.dataDir": "Folder data",
  "settings.hint": "Script eksternal dan agent AI memanggil API ini dengan: Authorization: Bearer <token>",
  "settings.autoStart": "Hubungkan akun saat host start",
  "settings.on": "Aktif",
  "settings.off": "Mati",
  "errors.dashboard": "Layanan Personal WhatsApp tidak bisa dihubungi: {message}",
  "msg.mediaMissing": "Media sudah tidak tersedia.",
  "msg.deleted": "Pesan dihapus untuk kamu"
};

// plugin-src/client/styles.js
var STYLE_ID = "dsh-personal-whatsapp-styles";
var CSS = String.raw`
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
function installStyles() {
  if (typeof document === "undefined") return () => {
  };
  const existing = document.querySelector(`style[data-plugin-css="${STYLE_ID}"]`);
  if (existing) return () => {
  };
  const style = document.createElement("style");
  style.dataset.plugin = "dsh-personal-whatsapp";
  style.dataset.pluginCss = STYLE_ID;
  style.textContent = CSS;
  document.head.appendChild(style);
  return () => style.remove();
}

// plugin-src/client/whatsapp-page.js
var React = __toESM(require("react"), 1);
var h = React.createElement;
var { useState, useEffect, useCallback, useMemo, useRef, useReducer } = React;
var TABS = ["chats", "contacts", "media", "accounts", "settings"];
var MEDIA_KINDS = ["image", "video", "audio", "document", "sticker"];
function cx(...values) {
  return values.filter(Boolean).join(" ");
}
function useT(locale) {
  const [, force] = useReducer((value) => value + 1, 0);
  useEffect(() => {
    if (!locale?.subscribe) return void 0;
    const unsubscribe = locale.subscribe(() => force());
    return () => {
      if (typeof unsubscribe === "function") unsubscribe();
    };
  }, [locale]);
  return useMemo(() => {
    if (!locale?.bind) return (key) => key;
    const bound = locale.bind(NS);
    return (key, params) => bound(key, params);
  }, [locale]);
}
function pad2(value) {
  return String(value).padStart(2, "0");
}
function fmtTime(ms) {
  const d = new Date(ms);
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}
function fmtListTime(ms) {
  if (!ms) return "";
  const d = new Date(ms);
  const now = /* @__PURE__ */ new Date();
  if (d.toDateString() === now.toDateString()) return fmtTime(ms);
  return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}`;
}
function fmtDay(ms) {
  const d = new Date(ms);
  return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}`;
}
function fmtBytes(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return "";
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  if (n < 1024 * 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(1)} MB`;
  return `${(n / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}
function shortJid(jid) {
  return String(jid ?? "").replace(/@(s\.whatsapp\.net|lid|g\.us|c\.us)$/u, "");
}
function renderMentions(text, mentions) {
  const content = String(text ?? "");
  if (!content) return content;
  const names = /* @__PURE__ */ new Map();
  for (const mention of Array.isArray(mentions) ? mentions : []) {
    if (!mention || typeof mention !== "object") continue;
    const name2 = mention.name || "";
    if (!name2) continue;
    const users = Array.isArray(mention.users) && mention.users.length > 0 ? mention.users : [String(mention.jid || "").split("@")[0]];
    for (const user of users) if (user) names.set(String(user), name2);
  }
  const parts = [];
  let lastIndex = 0;
  let key = 0;
  const pattern = /@(\d{5,20})|(https?:\/\/[^\s<>"']+|www\.[^\s<>"']+)/gi;
  let match;
  while ((match = pattern.exec(content)) !== null) {
    if (match[1]) {
      const name2 = names.get(match[1]);
      if (!name2) continue;
      if (match.index > lastIndex) parts.push(content.slice(lastIndex, match.index));
      parts.push(h("span", { key: `mention-${key++}`, className: "dpwa-mention" }, `@${name2}`));
      lastIndex = match.index + match[0].length;
      continue;
    }
    const raw = match[2];
    const trimmed = raw.replace(/[.,;:!?)\]}]+$/u, "");
    const trailing = raw.slice(trimmed.length);
    const href = /^www\./i.test(trimmed) ? `https://${trimmed}` : trimmed;
    if (match.index > lastIndex) parts.push(content.slice(lastIndex, match.index));
    parts.push(h("a", {
      key: `link-${key++}`,
      className: "dpwa-link",
      href,
      target: "_blank",
      rel: "noopener noreferrer"
    }, trimmed));
    lastIndex = match.index + trimmed.length;
    if (trailing) {
      parts.push(trailing);
      lastIndex += trailing.length;
    }
    pattern.lastIndex = lastIndex;
  }
  if (lastIndex === 0) return content;
  if (lastIndex < content.length) parts.push(content.slice(lastIndex));
  return parts;
}
function initialOf(name2, jid) {
  const text = String(name2 || shortJid(jid) || "?").trim();
  return (text[0] || "?").toUpperCase();
}
function statusClass(state) {
  if (state === "connected") return "is-ok";
  if (["connecting", "reconnecting", "qr"].includes(state)) return "is-warn";
  if (["error", "logged-out"].includes(state)) return "is-err";
  return "is-plain";
}
function defaultKindForFile(file) {
  const type = String(file.type || "").toLowerCase();
  if (type.startsWith("image/")) return "image";
  if (type.startsWith("video/")) return "video";
  if (type.startsWith("audio/")) return "audio";
  return "document";
}
function normalizeChatTarget(value) {
  const text = String(value ?? "").trim();
  if (!text) return null;
  if (text.includes("@")) return /^[A-Za-z0-9._:@-]{3,128}$/.test(text) ? text : null;
  const digits = text.replace(/[^\d]/g, "");
  if (digits.length < 5 || digits.length > 16) return null;
  const normalized = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  return `${normalized}@s.whatsapp.net`;
}
function mergeLatest(previous, latest) {
  if (!latest.length) return previous;
  const oldestLatest = latest[0].timestamp;
  const older = previous.filter((message) => message.timestamp < oldestLatest);
  const map = new Map(older.map((message) => [message.id, message]));
  for (const message of latest) map.set(message.id, message);
  return [...map.values()].sort((a, b) => a.timestamp - b.timestamp || a.receivedAt - b.receivedAt);
}
function Avatar({ name: name2, jid, group, accountId }) {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    if (!accountId || !jid) {
      setUrl(null);
      return void 0;
    }
    let cancelled = false;
    let currentUrl = null;
    let lastLoadedAt = 0;
    const load = async () => {
      lastLoadedAt = Date.now();
      try {
        const blob2 = await enqueueAvatar(() => api.blob(`/accounts/${accountId}/avatars/${encodeURIComponent(jid)}`));
        if (cancelled) return;
        const nextUrl = URL.createObjectURL(blob2);
        if (currentUrl) URL.revokeObjectURL(currentUrl);
        currentUrl = nextUrl;
        setUrl(nextUrl);
      } catch {
      }
    };
    setUrl(null);
    void load();
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void load();
    }, 5 * 60 * 1e3);
    const onFocus = () => {
      if (document.visibilityState === "visible" && Date.now() - lastLoadedAt > 6e4) void load();
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onFocus);
    return () => {
      cancelled = true;
      clearInterval(timer);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onFocus);
      if (currentUrl) URL.revokeObjectURL(currentUrl);
    };
  }, [accountId, jid]);
  return h(
    "div",
    { className: cx("dpwa-avatar", group && "is-group"), "aria-hidden": true },
    url ? h("img", { className: "dpwa-avatar-img", src: url, alt: "" }) : initialOf(name2, jid)
  );
}
function StatusBadge({ state, t }) {
  return h("span", { className: cx("dpwa-badge", statusClass(state)) }, t(`status.${state}`) || state);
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
var enqueueMedia = createTaskQueue(3);
var enqueueAvatar = createTaskQueue(4);
function useMediaUrl(path, { auto = true, available = true } = {}) {
  const [url, setUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [visible, setVisible] = useState(false);
  const [nonce, setNonce] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    if (!auto || !available) return void 0;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return void 0;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setVisible(true);
        observer.disconnect();
      }
    }, { rootMargin: "240px" });
    observer.observe(el);
    return () => observer.disconnect();
  }, [auto, available]);
  useEffect(() => {
    if (!auto || !available || !visible) return void 0;
    let cancelled = false;
    let objectUrl = null;
    setLoading(true);
    setError(null);
    enqueueMedia(() => api.blob(path)).then((blob2) => {
      if (cancelled) return;
      objectUrl = URL.createObjectURL(blob2);
      setUrl(objectUrl);
    }).catch((cause) => {
      if (!cancelled) setError(cause?.message || "error");
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [path, auto, available, visible, nonce]);
  const retry = useCallback(() => {
    setError(null);
    setNonce((value) => value + 1);
  }, []);
  return { ref, url, loading, error, retry, available };
}
function MediaOverlay({ t, media, onClose, onToast }) {
  const { path, type, name: name2, size } = media;
  const [url, setUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef(null);
  const isImage = type === "image" || type === "sticker";
  const isVideo = type === "video";
  const isAudio = type === "audio";
  useEffect(() => {
    let cancelled = false;
    let objectUrl = null;
    setLoading(true);
    setError(null);
    setUrl(null);
    setZoom(1);
    setRotation(0);
    setPan({ x: 0, y: 0 });
    api.blob(path).then((blob2) => {
      if (cancelled) return;
      objectUrl = URL.createObjectURL(blob2);
      setUrl(objectUrl);
    }).catch((cause) => {
      if (!cancelled) setError(cause?.message || t("msg.mediaMissing"));
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [path, t]);
  const reset = useCallback(() => {
    setZoom(1);
    setRotation(0);
    setPan({ x: 0, y: 0 });
  }, []);
  const zoomBy = useCallback((factor) => {
    setZoom((value) => Math.min(8, Math.max(0.25, value * factor)));
  }, []);
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (!isImage) return;
      if (event.key === "+" || event.key === "=") zoomBy(1.25);
      else if (event.key === "-") zoomBy(0.8);
      else if (event.key === "0") reset();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isImage, onClose, zoomBy, reset]);
  const download2 = useCallback(async () => {
    try {
      await api.download(path, name2);
    } catch (cause) {
      onToast(cause?.message || t("common.error"));
    }
  }, [path, name2, onToast, t]);
  const closeOnBackdrop = (event) => {
    if (event.target === event.currentTarget) onClose();
  };
  return h(
    "div",
    {
      className: "dpwa-overlay",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": name2 || t(`chat.label.${type}`),
      onMouseDown: closeOnBackdrop
    },
    h(
      "div",
      { className: "dpwa-overlay-head" },
      h(
        "div",
        { className: "dpwa-overlay-title" },
        h("strong", null, name2 || t(`chat.label.${type}`)),
        size ? h("span", { className: "dpwa-small dpwa-muted" }, fmtBytes(size)) : null
      ),
      h(
        "div",
        { className: "dpwa-overlay-actions" },
        isImage ? h(
          React.Fragment,
          null,
          h("button", { type: "button", className: "dpwa-btn is-small", title: t("media.zoomOut"), onClick: () => zoomBy(0.8) }, "\u2212"),
          h("span", { className: "dpwa-overlay-zoom" }, `${Math.round(zoom * 100)}%`),
          h("button", { type: "button", className: "dpwa-btn is-small", title: t("media.zoomIn"), onClick: () => zoomBy(1.25) }, "\uFF0B"),
          h("button", { type: "button", className: "dpwa-btn is-small", onClick: reset }, t("media.reset")),
          h("button", { type: "button", className: "dpwa-btn is-small", onClick: () => setRotation((value) => (value + 90) % 360) }, t("media.rotate"))
        ) : null,
        h("button", { type: "button", className: "dpwa-btn is-small is-primary", onClick: download2 }, t("common.download")),
        h("button", { type: "button", className: "dpwa-btn is-small", "aria-label": t("common.close"), onClick: onClose }, "\u2715")
      )
    ),
    h(
      "div",
      { className: "dpwa-overlay-body", onMouseDown: closeOnBackdrop },
      loading ? h("div", { className: "dpwa-overlay-status" }, t("common.loading")) : null,
      error ? h("div", { className: "dpwa-overlay-status" }, error) : null,
      url && isImage ? h("img", {
        className: "dpwa-overlay-img",
        src: url,
        alt: name2 || t(`chat.label.${type}`),
        draggable: false,
        style: {
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom}) rotate(${rotation}deg)`,
          cursor: zoom > 1 ? "grab" : "default"
        },
        onWheel: (event) => {
          event.preventDefault();
          zoomBy(event.deltaY < 0 ? 1.15 : 0.87);
        },
        onDoubleClick: () => zoom > 1 ? reset() : setZoom(2),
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
        onPointerUp: () => {
          dragRef.current = null;
        },
        onPointerCancel: () => {
          dragRef.current = null;
        }
      }) : null,
      url && isVideo ? h("video", { className: "dpwa-overlay-video", src: url, controls: true, autoPlay: true, playsInline: true }) : null,
      url && isAudio ? h("div", { className: "dpwa-overlay-audio" }, h("audio", { src: url, controls: true, autoPlay: true })) : null,
      url && !isImage && !isVideo && !isAudio ? h(
        "div",
        { className: "dpwa-overlay-doc" },
        h("div", { className: "dpwa-overlay-doc-icon", "aria-hidden": true }, "\u{1F4C4}"),
        h("div", { className: "dpwa-overlay-doc-name" }, name2 || t(`chat.label.${type}`)),
        h("div", { className: "dpwa-small dpwa-muted" }, size ? fmtBytes(size) : "")
      ) : null
    )
  );
}
function MessageMedia({ t, accountId, message, onToast, onOpenMedia }) {
  const media = message.media || {};
  const path = `/accounts/${accountId}/messages/${encodeURIComponent(message.chatJid)}/${encodeURIComponent(message.id)}/media`;
  const fallbackName = media.name || `${message.type}${message.id.slice(0, 6)}`;
  const label = t(`chat.label.${message.type}`) || message.type;
  const unavailable = media.error === "media-unavailable";
  const previewable = ["image", "sticker", "video", "audio"].includes(message.type);
  const isVisual = message.type === "image" || message.type === "sticker";
  const { ref, url, loading, error, retry } = useMediaUrl(path, {
    auto: previewable && !unavailable,
    available: !unavailable
  });
  const download2 = useCallback(async () => {
    try {
      await api.download(path, fallbackName);
    } catch (cause) {
      onToast(cause?.message || t("common.error"));
    }
  }, [path, fallbackName, onToast, t]);
  const openViewer = useCallback(() => {
    if (unavailable) return;
    onOpenMedia({ accountId, path, type: message.type, name: fallbackName, size: media.size });
  }, [accountId, path, message.type, fallbackName, media.size, unavailable, onOpenMedia]);
  return h(
    "div",
    { className: "dpwa-media-box", ref },
    h(
      "div",
      { className: "dpwa-media-meta" },
      h("span", null, label),
      media.name ? h("span", null, `\xB7 ${media.name}`) : null,
      media.size ? h("span", null, `\xB7 ${fmtBytes(media.size)}`) : null,
      message.type === "audio" && media.ptt ? h("span", null, `\xB7 ${t("chat.voiceNote")}`) : null
    ),
    unavailable ? h("div", { className: "dpwa-media-unavailable" }, t("media.unavailable")) : null,
    !unavailable && loading ? h("div", { className: "dpwa-media-placeholder" }, t("common.loading")) : null,
    !unavailable && error ? h(
      "div",
      { className: "dpwa-media-error" },
      h("span", null, t("media.previewUnavailable")),
      h("button", { type: "button", className: "dpwa-btn is-small", onClick: retry }, t("media.retry"))
    ) : null,
    url && isVisual ? h("img", {
      className: cx("dpwa-media-preview", "is-clickable", message.type === "sticker" && "is-sticker"),
      src: url,
      alt: media.name || label,
      role: "button",
      tabIndex: 0,
      onClick: openViewer,
      onKeyDown: (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openViewer();
        }
      }
    }) : null,
    url && message.type === "video" ? h("video", {
      className: "dpwa-media-preview is-clickable",
      src: url,
      muted: true,
      playsInline: true,
      preload: "metadata",
      role: "button",
      tabIndex: 0,
      onClick: openViewer,
      onKeyDown: (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openViewer();
        }
      }
    }) : null,
    url && message.type === "audio" ? h("audio", { src: url, controls: true }) : null,
    h(
      "div",
      { className: "dpwa-media-actions" },
      !unavailable && message.type === "document" ? h("button", {
        type: "button",
        className: "dpwa-btn is-small",
        onClick: openViewer
      }, t("common.open")) : null,
      !unavailable ? h("button", { type: "button", className: "dpwa-btn is-small", onClick: download2 }, t("common.download")) : null
    )
  );
}
function MessageItem({
  t,
  accountId,
  message,
  isGroup,
  onReply,
  onDelete,
  onToast,
  onOpenMedia,
  editing,
  editDraft,
  onEditDraftChange,
  onSaveEdit,
  onCancelEdit,
  savingEdit,
  onStartEdit,
  onToggleHistory,
  historyOpen,
  history,
  historyLoading,
  onJump
}) {
  const hasMedia = Boolean(message.media);
  const editable = message.fromMe && message.type === "text" && !message.deleted;
  const edited = Boolean(message.editedAt) || (message.editCount || 0) > 0;
  return h(
    "div",
    {
      className: cx("dpwa-msg-row", message.fromMe && "is-me"),
      "data-message-id": message.id,
      onDoubleClick: (event) => {
        if (editing) return;
        if (event.target.closest("button, a, input, textarea, select, .dpwa-bubble-quote, .dpwa-media-box")) return;
        event.preventDefault();
        onReply(message);
      }
    },
    !message.fromMe && isGroup ? h(
      "div",
      { className: "dpwa-msg-sender" },
      message.senderName || (message.senderId && message.senderId !== message.chatJid ? shortJid(message.senderId) : t("chat.unknownSender"))
    ) : null,
    h(
      "div",
      { className: "dpwa-bubble" },
      message.replyTo ? h(
        "div",
        {
          className: cx("dpwa-bubble-quote", message.replyTo.id && "is-clickable"),
          onClick: () => message.replyTo.id && onJump?.(message.replyTo.id)
        },
        h("strong", null, t("chat.replyingTo")),
        h("span", null, renderMentions(message.replyTo.text || message.replyTo.id || "", message.mentions))
      ) : null,
      hasMedia ? h(MessageMedia, { t, accountId, message, onToast, onOpenMedia }) : null,
      editing ? h(
        "div",
        { className: "dpwa-edit-box" },
        h("textarea", {
          className: "dpwa-edit-textarea",
          value: editDraft,
          autoFocus: true,
          rows: 2,
          "aria-label": t("chat.edit"),
          onChange: (event) => onEditDraftChange(event.target.value),
          onKeyDown: (event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              onCancelEdit();
            }
            if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
              event.preventDefault();
              onSaveEdit();
            }
          }
        }),
        h(
          "div",
          { className: "dpwa-edit-actions" },
          h(
            "button",
            { type: "button", className: "dpwa-btn is-small is-primary", disabled: savingEdit, onClick: onSaveEdit },
            savingEdit ? t("common.loading") : t("chat.save")
          ),
          h("button", { type: "button", className: "dpwa-btn is-small", disabled: savingEdit, onClick: onCancelEdit }, t("common.cancel"))
        )
      ) : message.text ? h("div", { className: "dpwa-bubble-text" }, renderMentions(message.text, message.mentions)) : null,
      !editing && !hasMedia && !message.text ? h("div", { className: "dpwa-bubble-text dpwa-muted" }, `[${message.type}]`) : null,
      h(
        "div",
        { className: "dpwa-bubble-meta" },
        edited ? h(
          "span",
          { className: "dpwa-edited-mark", title: message.editedAt ? fmtListTime(message.editedAt) : "" },
          `${t("chat.edited")}${message.editedAt ? ` ${fmtListTime(message.editedAt)}` : ""}`
        ) : null,
        h("span", null, fmtTime(message.timestamp)),
        message.fromMe ? h("span", null, message.isRead ? "\u2713\u2713" : "\u2713") : null
      )
    ),
    !editing ? h(
      "div",
      { className: "dpwa-bubble-actions" },
      h("button", { type: "button", className: "dpwa-btn is-ghost is-small", onClick: () => onReply(message) }, t("chat.reply")),
      h("button", { type: "button", className: "dpwa-btn is-ghost is-small", onClick: () => onDelete(message) }, t("chat.delete")),
      editable ? h("button", { type: "button", className: "dpwa-btn is-ghost is-small", onClick: () => onStartEdit(message) }, t("chat.edit")) : null,
      edited ? h("button", { type: "button", className: "dpwa-btn is-ghost is-small", onClick: () => onToggleHistory(message) }, t("chat.editHistory")) : null
    ) : null,
    historyOpen ? h(
      "div",
      { className: "dpwa-edit-history" },
      h("div", { className: "dpwa-edit-history-title" }, t("chat.editHistory")),
      historyLoading ? h("div", { className: "dpwa-small dpwa-muted" }, t("common.loading")) : null,
      !historyLoading && (!history || history.length === 0) ? h("div", { className: "dpwa-small dpwa-muted" }, t("chat.noEditHistory")) : null,
      (history || []).map((entry) => h(
        "div",
        { key: entry.version, className: "dpwa-edit-version" },
        h("div", { className: "dpwa-edit-version-meta" }, `${t("chat.beforeEdit")} #${entry.version} \xB7 ${fmtListTime(entry.editedAt)}`),
        h("div", { className: "dpwa-edit-version-text" }, entry.text || `[${entry.type}]`)
      )),
      message.editedAt ? h(
        "div",
        { className: "dpwa-edit-version-meta dpwa-edit-current" },
        `${t("chat.currentVersion")} \xB7 ${fmtListTime(message.editedAt)}`
      ) : null
    ) : null
  );
}
function ChatsTab({ t, account, openRequest, onOpenRequestHandled, onToast, onOpenMedia }) {
  const [chats, setChats] = useState([]);
  const [chatsLoading, setChatsLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [newChatValue, setNewChatValue] = useState("");
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [draft, setDraft] = useState("");
  const [replyTo, setReplyTo] = useState(null);
  const [pendingFile, setPendingFile] = useState(null);
  const [sending, setSending] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [historyOpenId, setHistoryOpenId] = useState(null);
  const [historyMap, setHistoryMap] = useState({});
  const [historyLoadingId, setHistoryLoadingId] = useState(null);
  const [unreadDividerId, setUnreadDividerId] = useState(null);
  const [unreadCountAtOpen, setUnreadCountAtOpen] = useState(0);
  const [showScrollDown, setShowScrollDown] = useState(false);
  const [mentionCandidates, setMentionCandidates] = useState([]);
  const [mentionState, setMentionState] = useState(null);
  const [pendingMentions, setPendingMentions] = useState([]);
  const [quickOpen, setQuickOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState("");
  const [quickChats, setQuickChats] = useState([]);
  const [quickIndex, setQuickIndex] = useState(0);
  const listRef = useRef(null);
  const fileInputRef = useRef(null);
  const composerRef = useRef(null);
  const nearBottomRef = useRef(true);
  const lastScrollTopRef = useRef(0);
  const initialScrollRef = useRef(false);
  const scrollTargetRef = useRef(null);
  const typingTimerRef = useRef(null);
  const lastTypingRef = useRef(0);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query.trim()), 250);
    return () => clearTimeout(timer);
  }, [query]);
  const loadChats = useCallback(async (silent = false) => {
    if (!account) {
      setChats([]);
      return;
    }
    if (!silent) setChatsLoading(true);
    try {
      const result = await api.request(`/accounts/${account.botId}/chats?q=${encodeURIComponent(debounced)}&limit=200`);
      setChats(result.chats || []);
    } catch (cause) {
      if (!silent) onToast(cause?.message || t("common.error"));
    } finally {
      if (!silent) setChatsLoading(false);
    }
  }, [account?.botId, debounced, onToast, t]);
  useEffect(() => {
    void loadChats(false);
  }, [loadChats]);
  useEffect(() => {
    if (!account) return void 0;
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void loadChats(true);
    }, 5e3);
    return () => clearInterval(timer);
  }, [loadChats, account?.botId]);
  useEffect(() => {
    setSelected(null);
    setMessages([]);
    setHasMore(false);
    setDraft("");
    setReplyTo(null);
    setPendingFile(null);
    setEditingId(null);
    setEditDraft("");
    setHistoryOpenId(null);
    setHistoryMap({});
    setChats([]);
    setMentionState(null);
    setMentionCandidates([]);
    setPendingMentions([]);
  }, [account?.botId]);
  const openChat = useCallback(async (chat) => {
    if (!account || !chat?.jid) return;
    const unread = Number(chat.unreadCount) || 0;
    nearBottomRef.current = unread === 0;
    initialScrollRef.current = true;
    scrollTargetRef.current = null;
    setShowScrollDown(false);
    setUnreadDividerId(null);
    setUnreadCountAtOpen(unread);
    setSelected({
      jid: chat.jid,
      name: chat.name || chat.jid,
      kind: chat.kind || (chat.jid.endsWith("@g.us") ? "group" : "direct"),
      unreadCount: unread,
      nonce: Date.now()
    });
    setDraft("");
    setReplyTo(null);
    setPendingFile(null);
    setEditingId(null);
    setEditDraft("");
    setHistoryOpenId(null);
    setMentionState(null);
    setPendingMentions([]);
  }, []);
  const openQuickSwitch = useCallback(async () => {
    if (!account) return;
    setQuickOpen(true);
    setQuickQuery("");
    setQuickIndex(0);
    try {
      const result = await api.request(`/accounts/${account.botId}/chats?q=&limit=200`);
      setQuickChats(result.chats || []);
    } catch (cause) {
      onToast(cause?.message || t("common.error"));
    }
  }, [account?.botId, onToast, t]);
  const quickFiltered = useMemo(() => {
    const q = quickQuery.trim().toLowerCase();
    if (!q) return quickChats;
    return quickChats.filter((chat) => [chat.name, chat.jid].some((value) => String(value ?? "").toLowerCase().includes(q)));
  }, [quickChats, quickQuery]);
  const chooseQuick = useCallback((chat) => {
    setQuickOpen(false);
    void openChat(chat);
  }, [openChat]);
  useEffect(() => {
    const onKey = (event) => {
      if (!event.altKey) return;
      if (event.code !== "KeyK" && String(event.key).toLowerCase() !== "k") return;
      event.preventDefault();
      event.stopPropagation();
      void openQuickSwitch();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [openQuickSwitch]);
  useEffect(() => {
    if (!quickOpen) return;
    setQuickIndex((index) => Math.min(index, Math.max(0, quickFiltered.length - 1)));
  }, [quickOpen, quickFiltered.length]);
  useEffect(() => {
    if (!quickOpen) return;
    document.querySelector(`.dpwa-quick-item[data-index="${quickIndex}"]`)?.scrollIntoView({ block: "nearest" });
  }, [quickOpen, quickIndex]);
  const submitNewChat = useCallback(async () => {
    const jid = normalizeChatTarget(newChatValue);
    if (!jid) {
      onToast(t("chat.invalidNumber"));
      return;
    }
    const name2 = jid.endsWith("@s.whatsapp.net") ? `+${jid.split("@")[0]}` : jid;
    setNewChatOpen(false);
    setNewChatValue("");
    await openChat({ jid, name: name2, kind: jid.endsWith("@g.us") ? "group" : "direct" });
  }, [newChatValue, openChat, onToast, t]);
  useEffect(() => {
    if (!openRequest || !account) return;
    if (openRequest.botId && openRequest.botId !== account.botId) return;
    void openChat(openRequest.chat);
    onOpenRequestHandled?.();
  }, [openRequest?.nonce, account?.botId]);
  const selectedJid = selected?.jid ?? null;
  const selectedKind = selected?.kind ?? (selectedJid?.endsWith("@g.us") ? "group" : "direct");
  useEffect(() => {
    if (!account || !selectedJid) {
      setMentionCandidates([]);
      return void 0;
    }
    let cancelled = false;
    (async () => {
      try {
        if (selectedKind === "group") {
          const info = await api.request(`/accounts/${account.botId}/groups/${encodeURIComponent(selectedJid)}`);
          if (cancelled) return;
          const list = (info.participants || []).map((participant) => {
            const jid = participant.jid;
            const digits = String(jid || "").split("@")[0];
            return {
              jid,
              name: participant.name || participant.phoneNumber || digits,
              digits
            };
          }).filter((item) => item.jid);
          setMentionCandidates(list);
        } else {
          const result = await api.request(`/accounts/${account.botId}/contacts?limit=500`);
          if (cancelled) return;
          const list = (result.contacts || []).filter((entry) => entry.kind !== "group").map((entry) => ({
            jid: entry.jid,
            name: entry.name || entry.jid,
            digits: String(entry.jid || "").split("@")[0]
          }));
          setMentionCandidates(list);
        }
      } catch {
        if (!cancelled) setMentionCandidates([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [account?.botId, selectedJid, selectedKind, selected?.nonce]);
  const loadLatest = useCallback(async (silent = true) => {
    if (!account || !selectedJid) return;
    try {
      const result = await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/messages?limit=50`);
      setMessages((previous) => mergeLatest(previous, result.messages || []));
    } catch (cause) {
      if (!silent) onToast(cause?.message || t("common.error"));
    }
  }, [account?.botId, selectedJid, onToast, t]);
  useEffect(() => {
    if (!account || !selected) return void 0;
    let cancelled = false;
    setMessagesLoading(true);
    setMessages([]);
    setHasMore(false);
    (async () => {
      try {
        const result = await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selected.jid)}/messages?limit=50`);
        if (cancelled) return;
        const list = result.messages || [];
        const firstUnread = list.find((item) => !item.fromMe && !item.isRead);
        scrollTargetRef.current = firstUnread?.id || null;
        setUnreadDividerId(firstUnread?.id || null);
        setMessages(list);
        setHasMore(result.hasMore === true);
        if ((selected.unreadCount || 0) > 0 || firstUnread) {
          void api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selected.jid)}/read`, {
            method: "POST",
            body: {}
          }).then(() => loadChats(true)).catch(() => void 0);
        }
      } catch (cause) {
        if (!cancelled) onToast(cause?.message || t("common.error"));
      } finally {
        if (!cancelled) setMessagesLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [account?.botId, selected?.nonce]);
  useEffect(() => {
    if (!account || !selectedJid) return void 0;
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void loadLatest(true);
    }, 2500);
    return () => clearInterval(timer);
  }, [loadLatest, account?.botId, selectedJid]);
  useEffect(() => {
    if (messagesLoading || !initialScrollRef.current) return;
    initialScrollRef.current = false;
    const el = listRef.current;
    if (!el) return;
    const targetId = scrollTargetRef.current;
    const target = targetId ? el.querySelector(`[data-message-id="${String(targetId).replace(/["\\]/g, "\\$&")}"]`) : null;
    if (target) {
      target.scrollIntoView({ block: "start" });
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
  const scrollToBottom = useCallback(() => {
    const el = listRef.current;
    if (!el) return;
    nearBottomRef.current = true;
    setShowScrollDown(false);
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    lastScrollTopRef.current = el.scrollTop;
  }, []);
  const jumpToMessage = useCallback((id2) => {
    if (!id2) return;
    const el = listRef.current?.querySelector(`[data-message-id="${String(id2).replace(/["\\]/g, "\\$&")}"]`);
    if (el) el.scrollIntoView({ block: "center", behavior: "smooth" });
    else onToast(t("chat.quotedNotFound"));
  }, [onToast, t]);
  useEffect(() => () => {
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
  }, []);
  const mentionQueryList = useMemo(() => {
    if (!mentionState) return [];
    const query2 = mentionState.query.trim().toLowerCase();
    const seen = /* @__PURE__ */ new Set();
    const items = [];
    for (const candidate of mentionCandidates) {
      if (!candidate?.jid || seen.has(candidate.jid)) continue;
      const haystack = `${candidate.name} ${candidate.digits} ${candidate.jid}`.toLowerCase();
      if (query2 && !haystack.includes(query2)) continue;
      seen.add(candidate.jid);
      items.push(candidate);
      if (items.length >= 8) break;
    }
    return items;
  }, [mentionState, mentionCandidates]);
  const detectMention = useCallback((value, cursor) => {
    const before = value.slice(0, cursor);
    const match = /(?:^|\s)@([^\s@]{0,40})$/.exec(before);
    if (!match) {
      setMentionState(null);
      return;
    }
    const start = cursor - match[1].length - 1;
    setMentionState({ start, end: cursor, query: match[1], activeIndex: 0 });
  }, []);
  const insertMention = useCallback((candidate) => {
    if (!candidate || !mentionState) return;
    const el = composerRef.current;
    const value = draft;
    const before = value.slice(0, mentionState.start);
    const after = value.slice(mentionState.end);
    const token2 = `@${candidate.digits} `;
    const nextValue = `${before}${token2}${after}`;
    setDraft(nextValue);
    setPendingMentions((previous) => previous.includes(candidate.jid) ? previous : [...previous, candidate.jid]);
    setMentionState(null);
    if (el) {
      const pos = before.length + token2.length;
      requestAnimationFrame(() => {
        el.focus();
        try {
          el.setSelectionRange(pos, pos);
        } catch {
        }
      });
    }
  }, [draft, mentionState]);
  const notifyTyping = useCallback((composing) => {
    if (!account || !selectedJid || !account.connected) return;
    const fire = (state) => {
      void api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/typing`, {
        method: "POST",
        body: { state }
      }).catch(() => void 0);
    };
    if (composing) {
      if (Date.now() - lastTypingRef.current > 8e3) {
        lastTypingRef.current = Date.now();
        fire("composing");
      }
    }
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      fire("paused");
    }, 4e3);
  }, [account?.botId, account?.connected, selectedJid]);
  const loadOlder = useCallback(async () => {
    if (!account || !selectedJid || loadingOlder || !hasMore || messages.length === 0) return;
    const el = listRef.current;
    const previousHeight = el ? el.scrollHeight : 0;
    setLoadingOlder(true);
    try {
      const before = messages[0]?.timestamp;
      const result = await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/messages?limit=50&before=${encodeURIComponent(before ?? "")}`);
      const incoming = result.messages || [];
      setMessages((previous) => {
        const map = new Map(previous.map((message) => [message.id, message]));
        for (const message of incoming) map.set(message.id, message);
        return [...map.values()].sort((a, b) => a.timestamp - b.timestamp || a.receivedAt - b.receivedAt);
      });
      setHasMore(result.hasMore === true);
      requestAnimationFrame(() => {
        const current = listRef.current;
        if (current) current.scrollTop = current.scrollHeight - previousHeight;
      });
    } catch (cause) {
      onToast(cause?.message || t("common.error"));
    } finally {
      setLoadingOlder(false);
    }
  }, [account?.botId, selectedJid, loadingOlder, hasMore, messages, onToast, t]);
  const readFile = useCallback((file) => {
    if (!file) return;
    if (file.size > 64 * 1024 * 1024) {
      onToast(t("errors.dashboard", { message: "> 64 MB" }));
      return;
    }
    const type = String(file.type || "application/octet-stream");
    const fallbackName = type.startsWith("image/") ? "pasted-image.png" : type.startsWith("video/") ? "pasted-video.mp4" : type.startsWith("audio/") ? "pasted-audio.mp3" : "pasted-file";
    const reader = new FileReader();
    reader.onload = () => {
      setPendingFile({
        name: file.name || fallbackName,
        mime: type,
        size: file.size,
        kind: defaultKindForFile(file),
        ptt: false,
        dataUrl: String(reader.result || "")
      });
    };
    reader.onerror = () => onToast(t("common.error"));
    reader.readAsDataURL(file);
  }, [onToast, t]);
  const handleFile = useCallback((event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    readFile(file);
  }, [readFile]);
  const handlePaste = useCallback((event) => {
    const clipboard = event.clipboardData;
    if (!clipboard) return;
    let file = clipboard.files && clipboard.files[0] ? clipboard.files[0] : null;
    if (!file && clipboard.items) {
      for (const item of clipboard.items) {
        if (item.kind === "file") {
          file = item.getAsFile();
          if (file) break;
        }
      }
    }
    if (!file) return;
    event.preventDefault();
    readFile(file);
  }, [readFile]);
  const send = useCallback(async () => {
    if (!account || !selectedJid || sending) return;
    const text = draft;
    if (!pendingFile && !text.trim()) return;
    setSending(true);
    try {
      if (pendingFile) {
        await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/media`, {
          method: "POST",
          body: {
            kind: pendingFile.kind,
            data: pendingFile.dataUrl,
            mimetype: pendingFile.mime,
            fileName: pendingFile.name,
            caption: text,
            replyTo: replyTo?.id ?? null,
            ptt: pendingFile.kind === "audio" ? pendingFile.ptt === true : false
          }
        });
      } else {
        const activeMentions = pendingMentions.filter((jid) => text.includes(`@${String(jid).split("@")[0]}`));
        await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/messages`, {
          method: "POST",
          body: { text, replyTo: replyTo?.id ?? null, mentions: activeMentions.length > 0 ? activeMentions : null }
        });
      }
      setDraft("");
      setPendingFile(null);
      setReplyTo(null);
      setMentionState(null);
      setPendingMentions([]);
      nearBottomRef.current = true;
      await loadLatest(false);
      void loadChats(true);
      void api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/typing`, {
        method: "POST",
        body: { state: "paused" }
      }).catch(() => void 0);
    } catch (cause) {
      onToast(cause?.message || t("common.error"));
    } finally {
      setSending(false);
    }
  }, [account?.botId, selectedJid, sending, draft, pendingFile, replyTo, pendingMentions, loadLatest, loadChats, onToast, t]);
  const deleteMessage = useCallback(async (message) => {
    if (!account || !selectedJid) return;
    if (!window.confirm(t("chat.deleteConfirm"))) return;
    try {
      await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/messages/${encodeURIComponent(message.id)}`, { method: "DELETE" });
      if (replyTo?.id === message.id) setReplyTo(null);
      const result = await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/messages?limit=50`);
      setMessages(result.messages || []);
      setHasMore(result.hasMore === true);
      void loadChats(true);
    } catch (cause) {
      onToast(cause?.message || t("common.error"));
    }
  }, [account?.botId, selectedJid, replyTo?.id, loadChats, onToast, t]);
  const startEdit = useCallback((message) => {
    setEditingId(message.id);
    setEditDraft(message.text || "");
    setHistoryOpenId(null);
  }, []);
  const cancelEdit = useCallback(() => {
    setEditingId(null);
    setEditDraft("");
  }, []);
  const saveEdit = useCallback(async (message) => {
    if (!account || !selectedJid || savingEdit) return;
    const text = editDraft.trim();
    if (!text) {
      onToast(t("chat.editEmpty"));
      return;
    }
    setSavingEdit(true);
    try {
      const result = await api.request(
        `/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/messages/${encodeURIComponent(message.id)}/edit`,
        { method: "POST", body: { text: editDraft } }
      );
      if (result?.message) {
        setMessages((previous) => previous.map((item) => item.id === result.message.id ? result.message : item));
      }
      setEditingId(null);
      setEditDraft("");
      onToast(t("chat.editSaved"));
      void loadChats(true);
      void loadLatest(true);
    } catch (cause) {
      onToast(cause?.message || t("common.error"));
    } finally {
      setSavingEdit(false);
    }
  }, [account?.botId, selectedJid, savingEdit, editDraft, onToast, t, loadChats, loadLatest]);
  const toggleHistory = useCallback(async (message) => {
    if (!account || !selectedJid) return;
    if (historyOpenId === message.id) {
      setHistoryOpenId(null);
      return;
    }
    setHistoryOpenId(message.id);
    if (historyMap[message.id]) return;
    setHistoryLoadingId(message.id);
    try {
      const result = await api.request(
        `/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/messages/${encodeURIComponent(message.id)}/edits`
      );
      setHistoryMap((previous) => ({ ...previous, [message.id]: result.edits || [] }));
    } catch (cause) {
      onToast(cause?.message || t("common.error"));
    } finally {
      setHistoryLoadingId(null);
    }
  }, [account?.botId, selectedJid, historyOpenId, historyMap, onToast, t]);
  const markReadNow = useCallback(async () => {
    if (!account || !selectedJid) return;
    try {
      await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/read`, { method: "POST", body: {} });
      void loadChats(true);
      await loadLatest(false);
    } catch (cause) {
      onToast(cause?.message || t("common.error"));
    }
  }, [account?.botId, selectedJid, loadChats, loadLatest, onToast, t]);
  const exportChat = useCallback(async () => {
    if (!account || !selectedJid) return;
    try {
      const safe = String(selected.name || selectedJid).replace(/[^A-Za-z0-9._-]+/g, "_").slice(0, 40) || "chat";
      await api.download(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/export?format=json`, `whatsapp-${safe}.json`);
    } catch (cause) {
      onToast(cause?.message || t("common.error"));
    }
  }, [account?.botId, selectedJid, selected?.name, onToast, t]);
  if (!account) {
    return h("div", { className: "dpwa-empty" }, t("accounts.empty"));
  }
  const isGroup = selected?.kind === "group";
  const connected = account.connected === true;
  useEffect(() => {
    if (!connected || sending || quickOpen) return;
    const el = composerRef.current;
    if (el && document.activeElement !== el) el.focus();
  }, [selected?.nonce, sending, connected, quickOpen]);
  const renderMessages = () => {
    const nodes = [];
    let lastDay = "";
    let dividerShown = false;
    for (const [index, message] of messages.entries()) {
      const day = fmtDay(message.timestamp);
      if (day !== lastDay) {
        nodes.push(h("div", { key: `day-${day}-${message.id}`, className: "dpwa-date" }, day));
        lastDay = day;
      }
      const showDivider = !dividerShown && (unreadDividerId && message.id === unreadDividerId || !unreadDividerId && index === 0 && unreadCountAtOpen > 0);
      if (showDivider) {
        dividerShown = true;
        nodes.push(h(
          "div",
          { key: "unread-divider", className: "dpwa-unread-divider" },
          h("span", null, t("chat.unreadDivider", { count: String(unreadCountAtOpen || 1) }))
        ));
      }
      nodes.push(h(MessageItem, {
        key: message.id,
        t,
        accountId: account.botId,
        message,
        isGroup,
        onReply: setReplyTo,
        onDelete: deleteMessage,
        onToast,
        onOpenMedia,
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
        historyLoading: historyLoadingId === message.id
      }));
    }
    return nodes;
  };
  const quickOverlay = quickOpen ? h(
    "div",
    {
      className: "dpwa-quick-backdrop",
      onMouseDown: (event) => {
        if (event.target === event.currentTarget) setQuickOpen(false);
      }
    },
    h(
      "div",
      { className: "dpwa-quick", role: "dialog", "aria-modal": "true", "aria-label": t("chat.quickSwitch") },
      h("input", {
        className: "dpwa-quick-input",
        autoFocus: true,
        value: quickQuery,
        placeholder: t("chat.quickSwitchPlaceholder"),
        "aria-label": t("chat.quickSwitchPlaceholder"),
        onChange: (event) => {
          setQuickQuery(event.target.value);
          setQuickIndex(0);
        },
        onKeyDown: (event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            setQuickIndex((index) => Math.min(index + 1, Math.max(0, quickFiltered.length - 1)));
          } else if (event.key === "ArrowUp") {
            event.preventDefault();
            setQuickIndex((index) => Math.max(index - 1, 0));
          } else if (event.key === "Enter") {
            event.preventDefault();
            const chat = quickFiltered[quickIndex];
            if (chat) chooseQuick(chat);
          } else if (event.key === "Escape") {
            event.preventDefault();
            setQuickOpen(false);
          }
        }
      }),
      h(
        "div",
        { className: "dpwa-quick-list" },
        quickFiltered.length === 0 ? h("div", { className: "dpwa-quick-empty" }, t("chat.quickSwitchEmpty")) : quickFiltered.map((chat, index) => h(
          "button",
          {
            key: chat.jid,
            type: "button",
            className: cx("dpwa-quick-item", index === quickIndex && "is-active"),
            "data-index": index,
            onMouseEnter: () => setQuickIndex(index),
            onClick: () => chooseQuick(chat)
          },
          h("span", { className: "dpwa-quick-name" }, chat.name || chat.jid),
          h("span", { className: "dpwa-quick-sub" }, `${chat.kind === "group" ? `${t("contacts.group")} \xB7 ` : ""}${chat.jid}`)
        ))
      ),
      h("div", { className: "dpwa-quick-hint" }, t("chat.quickSwitchHint"))
    )
  ) : null;
  return h(
    "div",
    { className: "dpwa-chats" },
    h(
      "aside",
      { className: cx("dpwa-chatlist", selected && "has-selection") },
      h(
        "div",
        { className: "dpwa-chatlist-head" },
        h("input", {
          className: "dpwa-input",
          type: "search",
          value: query,
          placeholder: t("chat.search"),
          "aria-label": t("chat.search"),
          onChange: (event) => setQuery(event.target.value)
        }),
        h(
          "div",
          { className: "dpwa-newchat-row" },
          h("button", {
            type: "button",
            className: "dpwa-btn is-small",
            "aria-expanded": newChatOpen,
            onClick: () => setNewChatOpen((open) => !open)
          }, `\uFF0B ${t("chat.newChat")}`)
        ),
        newChatOpen ? h(
          "form",
          {
            className: "dpwa-newchat-form",
            onSubmit: (event) => {
              event.preventDefault();
              void submitNewChat();
            }
          },
          h("input", {
            className: "dpwa-input",
            autoFocus: true,
            value: newChatValue,
            placeholder: t("chat.numberPlaceholder"),
            "aria-label": t("chat.numberPlaceholder"),
            onChange: (event) => setNewChatValue(event.target.value)
          }),
          h("button", {
            type: "submit",
            className: "dpwa-btn is-small is-primary",
            disabled: !newChatValue.trim()
          }, t("chat.openChat")),
          h("button", {
            type: "button",
            className: "dpwa-btn is-small",
            onClick: () => {
              setNewChatOpen(false);
              setNewChatValue("");
            }
          }, t("common.cancel"))
        ) : null
      ),
      h(
        "div",
        { className: "dpwa-chatlist-items" },
        chatsLoading && chats.length === 0 ? h("div", { className: "dpwa-empty" }, t("common.loading")) : null,
        !chatsLoading && chats.length === 0 ? h("div", { className: "dpwa-empty" }, t("chat.noChats")) : null,
        chats.map((chat) => h(
          "button",
          {
            key: chat.jid,
            type: "button",
            className: cx("dpwa-chatitem", selected?.jid === chat.jid && "is-active"),
            onClick: () => void openChat(chat)
          },
          h(Avatar, { name: chat.name, jid: chat.jid, group: chat.kind === "group", accountId: account.botId }),
          h(
            "span",
            { className: "dpwa-chatitem-main" },
            h(
              "span",
              { className: "dpwa-chatitem-top" },
              h("span", { className: "dpwa-chatitem-name" }, chat.name || chat.jid),
              h("span", { className: "dpwa-chatitem-time" }, fmtListTime(chat.lastMessageAt))
            ),
            h(
              "span",
              { className: "dpwa-chatitem-bottom" },
              h("span", { className: "dpwa-chatitem-preview" }, chat.lastMessagePreview || (chat.kind === "group" ? t("contacts.group") : shortJid(chat.jid))),
              chat.unreadCount > 0 ? h("span", { className: "dpwa-unread" }, chat.unreadCount > 99 ? "99+" : String(chat.unreadCount)) : null
            )
          )
        ))
      )
    ),
    h(
      "section",
      { className: cx("dpwa-thread", !selected && "is-empty") },
      !selected ? h("div", { className: "dpwa-empty", style: { margin: "auto" } }, t("chat.empty")) : h(
        React.Fragment,
        null,
        h(
          "header",
          { className: "dpwa-thread-head" },
          h(Avatar, { name: selected.name, jid: selected.jid, group: isGroup, accountId: account.botId }),
          h(
            "div",
            { className: "dpwa-thread-title" },
            h("div", { className: "dpwa-thread-name" }, selected.name || t("chat.unnamed")),
            h("div", { className: "dpwa-thread-sub" }, `${isGroup ? t("contacts.group") : ""}${isGroup ? " \xB7 " : ""}${selected.jid}`)
          ),
          h(
            "div",
            { className: "dpwa-thread-actions" },
            h("button", { type: "button", className: "dpwa-btn is-small", onClick: markReadNow }, t("chat.markRead")),
            h("button", { type: "button", className: "dpwa-btn is-small", onClick: exportChat }, t("chat.export"))
          )
        ),
        h(
          "div",
          {
            className: "dpwa-messages",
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
              } else if (scrolledUp || !nearBottomRef.current) {
                nearBottomRef.current = false;
                setShowScrollDown(true);
              }
            }
          },
          hasMore ? h(
            "div",
            { style: { alignSelf: "center" } },
            h(
              "button",
              { type: "button", className: "dpwa-btn is-small", disabled: loadingOlder, onClick: loadOlder },
              loadingOlder ? t("common.loading") : t("chat.loadOlder")
            )
          ) : null,
          messagesLoading && messages.length === 0 ? h("div", { className: "dpwa-empty" }, t("common.loading")) : null,
          !messagesLoading && messages.length === 0 ? h("div", { className: "dpwa-empty" }, t("chat.noMessages")) : null,
          renderMessages()
        ),
        showScrollDown ? h("button", {
          type: "button",
          className: "dpwa-scroll-bottom",
          "aria-label": t("chat.scrollBottom"),
          title: t("chat.scrollBottom"),
          onClick: scrollToBottom
        }, h(
          "svg",
          { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true },
          h("path", { d: "M12 5v14M5 12l7 7 7-7" })
        )) : null,
        h(
          "footer",
          { className: "dpwa-composer" },
          replyTo ? h(
            "div",
            { className: "dpwa-reply-banner" },
            h("span", null, `${t("chat.replyingTo")}: ${replyTo.text || replyTo.id}`),
            h("button", { type: "button", className: "dpwa-btn is-ghost is-small", onClick: () => setReplyTo(null) }, t("chat.cancelReply"))
          ) : null,
          pendingFile ? h(
            "div",
            { className: "dpwa-file-banner" },
            h("span", null, `${t("chat.file")}: ${pendingFile.name} (${fmtBytes(pendingFile.size)})`),
            h(
              "label",
              { className: "dpwa-small" },
              `${t("chat.kind")} `,
              h("select", {
                className: "dpwa-select",
                value: pendingFile.kind,
                onChange: (event) => setPendingFile((previous) => ({ ...previous, kind: event.target.value }))
              }, MEDIA_KINDS.map((kind) => h("option", { key: kind, value: kind }, t(`chat.label.${kind}`))))
            ),
            pendingFile.kind === "audio" ? h(
              "label",
              { className: "dpwa-small" },
              h("input", {
                type: "checkbox",
                checked: pendingFile.ptt === true,
                onChange: (event) => setPendingFile((previous) => ({ ...previous, ptt: event.target.checked }))
              }),
              ` ${t("chat.voiceNote")}`
            ) : null,
            h("button", { type: "button", className: "dpwa-btn is-ghost is-small", onClick: () => setPendingFile(null) }, t("common.cancel"))
          ) : null,
          mentionState && mentionQueryList.length > 0 ? h(
            "div",
            { className: "dpwa-mention-popup", role: "listbox", "aria-label": t("chat.mentions") },
            mentionQueryList.map((candidate, index) => h(
              "button",
              {
                key: candidate.jid,
                type: "button",
                role: "option",
                "aria-selected": index === (mentionState.activeIndex || 0),
                className: cx("dpwa-mention-item", index === (mentionState.activeIndex || 0) && "is-active"),
                onMouseEnter: () => setMentionState((previous) => previous ? { ...previous, activeIndex: index } : previous),
                onMouseDown: (event) => {
                  event.preventDefault();
                  insertMention(candidate);
                }
              },
              h("span", { className: "dpwa-mention-name" }, candidate.name),
              h("span", { className: "dpwa-mention-digits" }, `@${candidate.digits}`)
            ))
          ) : null,
          h(
            "div",
            { className: "dpwa-composer-row" },
            h("input", { type: "file", ref: fileInputRef, style: { display: "none" }, onChange: handleFile }),
            h("button", {
              type: "button",
              className: "dpwa-icon-btn",
              title: t("chat.attach"),
              disabled: !connected || sending,
              onClick: () => fileInputRef.current?.click()
            }, h(
              "svg",
              { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, "aria-hidden": true },
              h("path", { d: "M21 11.5 12.5 20a5 5 0 0 1-7-7l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.7 1.7 0 0 1-2.4-2.4l7.8-7.8" })
            )),
            h("textarea", {
              ref: composerRef,
              rows: 1,
              value: draft,
              placeholder: connected ? t("chat.placeholder") : t(`status.${account.state}`),
              "aria-label": t("chat.placeholder"),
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
                  if (event.key === "ArrowDown") {
                    event.preventDefault();
                    if (list.length) setMentionState((previous) => previous ? { ...previous, activeIndex: (previous.activeIndex + 1) % list.length } : previous);
                    return;
                  }
                  if (event.key === "ArrowUp") {
                    event.preventDefault();
                    if (list.length) setMentionState((previous) => previous ? { ...previous, activeIndex: (previous.activeIndex - 1 + list.length) % list.length } : previous);
                    return;
                  }
                  if (event.key === "Enter" || event.key === "Tab") {
                    if (list.length) {
                      event.preventDefault();
                      insertMention(list[Math.min(mentionState.activeIndex || 0, list.length - 1)]);
                      return;
                    }
                    if (event.key === "Tab") {
                      event.preventDefault();
                      return;
                    }
                  }
                  if (event.key === "Escape") {
                    event.preventDefault();
                    setMentionState(null);
                    return;
                  }
                }
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  void send();
                }
              }
            }),
            h("button", {
              type: "button",
              className: "dpwa-btn is-primary dpwa-send",
              disabled: !connected || sending || !draft.trim() && !pendingFile,
              onClick: () => void send()
            }, sending ? t("common.loading") : t("chat.send"))
          )
        )
      )
    ),
    quickOverlay
  );
}
function ContactsTab({ t, account, onOpenChat, onToast }) {
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query.trim()), 250);
    return () => clearTimeout(timer);
  }, [query]);
  const load = useCallback(async (silent = false) => {
    if (!account) {
      setItems([]);
      return;
    }
    if (!silent) setLoading(true);
    try {
      const result = await api.request(`/accounts/${account.botId}/contacts?q=${encodeURIComponent(debounced)}&limit=2000`);
      setItems(result.contacts || []);
    } catch (cause) {
      if (!silent) onToast(cause?.message || t("common.error"));
    } finally {
      if (!silent) setLoading(false);
    }
  }, [account?.botId, debounced, onToast, t]);
  const syncContacts = useCallback(async () => {
    if (!account) return;
    setLoading(true);
    try {
      await api.request(`/accounts/${account.botId}/contacts/refresh`, { method: "POST", body: {} });
      onToast(t("contacts.synced"));
      await load(true);
    } catch (cause) {
      onToast(cause?.message || t("common.error"));
    } finally {
      setLoading(false);
    }
  }, [account?.botId, load, onToast, t]);
  useEffect(() => {
    void load(false);
  }, [load]);
  useEffect(() => {
    setItems([]);
  }, [account?.botId]);
  if (!account) return h("div", { className: "dpwa-empty" }, t("accounts.empty"));
  return h(
    "div",
    { className: "dpwa-panel" },
    h(
      "div",
      { className: "dpwa-panel-head" },
      h("h2", { className: "dpwa-panel-title" }, t("tab.contacts")),
      h("input", {
        className: "dpwa-input",
        type: "search",
        value: query,
        placeholder: t("contacts.search"),
        "aria-label": t("contacts.search"),
        onChange: (event) => setQuery(event.target.value)
      }),
      h("button", { type: "button", className: "dpwa-btn is-small", disabled: loading, onClick: () => void syncContacts() }, t("contacts.sync")),
      h("button", { type: "button", className: "dpwa-btn is-small", onClick: () => void load(false) }, t("common.refresh"))
    ),
    loading && items.length === 0 ? h("div", { className: "dpwa-empty" }, t("common.loading")) : null,
    !loading && items.length === 0 ? h("div", { className: "dpwa-empty" }, t("contacts.empty")) : null,
    h(
      "div",
      { className: "dpwa-contact-grid" },
      items.map((item) => h(
        "div",
        { key: `${item.kind}-${item.jid}`, className: "dpwa-contact-card" },
        h(Avatar, { name: item.name, jid: item.jid, group: item.kind === "group", accountId: account.botId }),
        h(
          "div",
          { className: "dpwa-contact-main" },
          h("div", { className: "dpwa-contact-name" }, item.name || item.jid),
          h(
            "div",
            { className: "dpwa-contact-sub" },
            item.kind === "group" ? `${t("contacts.group")}${item.participants ? ` \xB7 ${t("contacts.members", { count: item.participants })}` : ""}` : shortJid(item.jid)
          )
        ),
        h("button", {
          type: "button",
          className: "dpwa-btn is-small",
          onClick: () => onOpenChat({ jid: item.jid, name: item.name, kind: item.kind })
        }, t("common.chat"))
      ))
    )
  );
}
function MediaCard({ t, accountId, item, onOpenChat, onToast, onOpenMedia }) {
  const media = item.media || {};
  const path = `/accounts/${accountId}/messages/${encodeURIComponent(item.chatJid)}/${encodeURIComponent(item.id)}/media`;
  const fallbackName = media.name || `${item.type}${item.id.slice(0, 6)}`;
  const label = t(`chat.label.${item.type}`) || item.type;
  const unavailable = media.error === "media-unavailable";
  const previewable = ["image", "sticker", "video", "audio"].includes(item.type);
  const isVisual = item.type === "image" || item.type === "sticker";
  const clickable = previewable && !unavailable;
  const { ref, url, loading, error, retry } = useMediaUrl(path, {
    auto: clickable,
    available: !unavailable
  });
  const openViewer = useCallback(() => {
    if (!clickable) return;
    onOpenMedia({ accountId, path, type: item.type, name: fallbackName, size: media.size });
  }, [accountId, path, item.type, fallbackName, media.size, clickable, onOpenMedia]);
  const download2 = useCallback(async () => {
    try {
      await api.download(path, fallbackName);
    } catch (cause) {
      onToast(cause?.message || t("common.error"));
    }
  }, [path, fallbackName, onToast, t]);
  return h(
    "article",
    { className: "dpwa-media-card", ref },
    h(
      "div",
      {
        className: cx("dpwa-media-thumb", clickable && "is-clickable"),
        role: clickable ? "button" : void 0,
        tabIndex: clickable ? 0 : void 0,
        onClick: clickable ? openViewer : void 0,
        onKeyDown: clickable ? (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openViewer();
          }
        } : void 0
      },
      unavailable ? h("span", null, t("media.unavailable")) : loading ? h("span", null, t("common.loading")) : error ? h(
        "span",
        { className: "dpwa-media-thumb-error" },
        t("media.previewUnavailable"),
        h("button", {
          type: "button",
          className: "dpwa-btn is-small",
          onClick: (event) => {
            event.stopPropagation();
            retry();
          }
        }, t("media.retry"))
      ) : url && isVisual ? h("img", { src: url, alt: media.name || label }) : url && item.type === "video" ? h(
        React.Fragment,
        null,
        h("video", { src: url, muted: true, playsInline: true, preload: "metadata" }),
        h("span", { className: "dpwa-media-play", "aria-hidden": true }, "\u25B6")
      ) : url && item.type === "audio" ? h("audio", {
        src: url,
        controls: true,
        onClick: (event) => event.stopPropagation()
      }) : h("span", null, label)
    ),
    h(
      "div",
      { className: "dpwa-media-card-body" },
      h("div", { className: "dpwa-media-card-title" }, item.text || media.name || label),
      h(
        "div",
        { className: "dpwa-media-card-sub" },
        `${t("media.from", { chat: item.chatName || shortJid(item.chatJid) })} \xB7 ${fmtListTime(item.timestamp)}${media.size ? ` \xB7 ${fmtBytes(media.size)}` : ""}`
      ),
      h(
        "div",
        { className: "dpwa-media-card-actions" },
        !unavailable && item.type === "document" ? h("button", { type: "button", className: "dpwa-btn is-small", onClick: openViewer }, t("common.open")) : null,
        !unavailable ? h("button", { type: "button", className: "dpwa-btn is-small", onClick: download2 }, t("common.download")) : null,
        h("button", {
          type: "button",
          className: "dpwa-btn is-small",
          onClick: () => onOpenChat({ jid: item.chatJid, name: item.chatName || shortJid(item.chatJid), kind: item.chatJid.endsWith("@g.us") ? "group" : "direct" })
        }, t("common.chat"))
      )
    )
  );
}
function MediaTab({ t, account, onOpenChat, onToast, onOpenMedia }) {
  const [kind, setKind] = useState("all");
  const [result, setResult] = useState({ messages: [], hasMore: false });
  const [loading, setLoading] = useState(false);
  const load = useCallback(async (silent = false) => {
    if (!account) {
      setResult({ messages: [], hasMore: false });
      return;
    }
    if (!silent) setLoading(true);
    try {
      const query = kind === "all" ? "" : `&kind=${encodeURIComponent(kind)}`;
      const value = await api.request(`/accounts/${account.botId}/media?limit=60${query}`);
      setResult({ messages: value.messages || [], hasMore: value.hasMore === true });
    } catch (cause) {
      if (!silent) onToast(cause?.message || t("common.error"));
    } finally {
      if (!silent) setLoading(false);
    }
  }, [account?.botId, kind, onToast, t]);
  useEffect(() => {
    void load(false);
  }, [load]);
  useEffect(() => {
    setResult({ messages: [], hasMore: false });
  }, [account?.botId]);
  if (!account) return h("div", { className: "dpwa-empty" }, t("accounts.empty"));
  const loadMore = async () => {
    const before = result.messages.at(-1)?.timestamp;
    if (before === void 0) return;
    setLoading(true);
    try {
      const query = kind === "all" ? "" : `&kind=${encodeURIComponent(kind)}`;
      const value = await api.request(`/accounts/${account.botId}/media?limit=60${query}&before=${encodeURIComponent(before)}`);
      setResult((previous) => ({ messages: [...previous.messages, ...value.messages || []], hasMore: value.hasMore === true }));
    } catch (cause) {
      onToast(cause?.message || t("common.error"));
    } finally {
      setLoading(false);
    }
  };
  return h(
    "div",
    { className: "dpwa-panel" },
    h(
      "div",
      { className: "dpwa-panel-head" },
      h("h2", { className: "dpwa-panel-title" }, t("media.title")),
      h("button", { type: "button", className: "dpwa-btn is-small", onClick: () => void load(false) }, t("common.refresh"))
    ),
    h(
      "div",
      { className: "dpwa-filter-row", role: "tablist", "aria-label": t("media.title") },
      ["all", ...MEDIA_KINDS].map((value) => h("button", {
        key: value,
        type: "button",
        className: cx("dpwa-chip", kind === value && "is-active"),
        onClick: () => setKind(value)
      }, value === "all" ? t("media.all") : t(`chat.label.${value}`)))
    ),
    loading && result.messages.length === 0 ? h("div", { className: "dpwa-empty" }, t("common.loading")) : null,
    !loading && result.messages.length === 0 ? h("div", { className: "dpwa-empty" }, t("media.empty")) : null,
    h(
      "div",
      { className: "dpwa-media-grid" },
      result.messages.map((item) => h(MediaCard, {
        key: `${item.chatJid}-${item.id}`,
        t,
        accountId: account.botId,
        item,
        onOpenChat,
        onToast,
        onOpenMedia
      }))
    ),
    result.hasMore ? h(
      "div",
      { style: { marginTop: 14, textAlign: "center" } },
      h(
        "button",
        { type: "button", className: "dpwa-btn is-small", disabled: loading, onClick: loadMore },
        loading ? t("common.loading") : t("chat.loadOlder")
      )
    ) : null
  );
}
function AccountsTab({
  t,
  accounts,
  provisioning,
  onStartProvision,
  onCancelProvision,
  onReconnect,
  onRemove
}) {
  const [busyId, setBusyId] = useState(null);
  const activeProvision = provisioning && ["starting", "pending", "connecting"].includes(provisioning.status);
  const handleReconnect = async (botId) => {
    setBusyId(botId);
    try {
      await onReconnect(botId);
    } finally {
      setBusyId(null);
    }
  };
  const handleRemove = async (botId) => {
    if (!window.confirm(t("accounts.removeConfirm"))) return;
    setBusyId(botId);
    try {
      await onRemove(botId);
    } finally {
      setBusyId(null);
    }
  };
  return h(
    "div",
    { className: "dpwa-panel" },
    h(
      "div",
      { className: "dpwa-panel-head" },
      h("h2", { className: "dpwa-panel-title" }, t("accounts.title")),
      h("button", {
        type: "button",
        className: "dpwa-btn is-primary",
        disabled: activeProvision,
        onClick: () => void onStartProvision()
      }, t("accounts.add"))
    ),
    accounts.length === 0 && !provisioning ? h("div", { className: "dpwa-empty" }, t("accounts.empty")) : null,
    h(
      "div",
      { className: "dpwa-accounts" },
      provisioning ? h(
        "div",
        { className: "dpwa-account-card", "aria-live": "polite" },
        h(
          "div",
          { className: "dpwa-account-head" },
          h("div", { className: "dpwa-account-name" }, t("accounts.add")),
          h(
            "span",
            { className: cx("dpwa-badge", activeProvision ? "is-warn" : provisioning.status === "connected" ? "is-ok" : "is-err") },
            activeProvision ? t("status.connecting") : provisioning.status === "failed" ? t("status.error") : provisioning.status
          )
        ),
        provisioning.qrCodeDataUrl ? h(
          "div",
          { className: "dpwa-qr-box" },
          h("img", { src: provisioning.qrCodeDataUrl, alt: "WhatsApp QR", width: 220, height: 220 }),
          h("span", null, t("accounts.scanHint"))
        ) : h("div", { className: "dpwa-qr-box" }, h("span", null, activeProvision ? t("status.connecting") : t("common.loading"))),
        provisioning.error?.message ? h("div", { className: "dpwa-small", style: { color: "var(--dsw-alias-state-danger-primary, #c53030)" } }, provisioning.error.message) : null,
        h(
          "div",
          { className: "dpwa-account-actions" },
          activeProvision && provisioning.attemptId ? h("button", { type: "button", className: "dpwa-btn is-small", onClick: () => void onCancelProvision() }, t("accounts.cancel")) : null,
          !activeProvision ? h("button", { type: "button", className: "dpwa-btn is-small is-primary", onClick: () => void onStartProvision() }, t("accounts.retryQr")) : null
        )
      ) : null,
      accounts.map((account) => h(
        "article",
        { key: account.botId, className: "dpwa-account-card" },
        h(
          "div",
          { className: "dpwa-account-head" },
          h(Avatar, { name: account.name, jid: account.accountJid, accountId: account.botId }),
          h("div", { className: "dpwa-account-name" }, account.name || t("chat.unnamed")),
          h(StatusBadge, { state: account.state, t })
        ),
        h(
          "dl",
          { className: "dpwa-account-meta" },
          h("dt", null, t("accounts.name")),
          h("dd", null, account.name || "\u2014"),
          h("dt", null, t("accounts.jid")),
          h("dd", null, account.accountJid || "\u2014"),
          h("dt", null, "Bot ID"),
          h("dd", null, h("code", null, account.botId)),
          h("dt", null, t("accounts.stats")),
          h("dd", null, `${account.stats?.messagesReceived ?? 0} \u2193 / ${account.stats?.messagesSent ?? 0} \u2191`)
        ),
        account.error?.message ? h("div", { className: "dpwa-small", style: { color: "var(--dsw-alias-state-danger-primary, #c53030)" } }, account.error.message) : null,
        account.qrCodeDataUrl ? h(
          "div",
          { className: "dpwa-qr-box" },
          h("img", { src: account.qrCodeDataUrl, alt: "QR", width: 220, height: 220 }),
          h("span", null, t("accounts.scanHint"))
        ) : null,
        h(
          "div",
          { className: "dpwa-account-actions" },
          h("button", {
            type: "button",
            className: "dpwa-btn is-small",
            disabled: busyId === account.botId,
            onClick: () => void handleReconnect(account.botId)
          }, t("accounts.reconnect")),
          h("button", {
            type: "button",
            className: "dpwa-btn is-small is-danger",
            disabled: busyId === account.botId,
            onClick: () => void handleRemove(account.botId)
          }, t("accounts.remove"))
        )
      ))
    )
  );
}
function SettingsTab({ t, onToast }) {
  const [token2, setToken] = useState("");
  const [showToken, setShowToken] = useState(false);
  const [info, setInfo] = useState(null);
  const [rotating, setRotating] = useState(false);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const value = await api.loadToken();
        if (!cancelled) setToken(value);
        const settingsInfo = await api.request("/settings");
        if (!cancelled) setInfo(settingsInfo);
      } catch (cause) {
        if (!cancelled) onToast(cause?.message || t("common.error"));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [onToast, t]);
  const copyToken = async () => {
    try {
      await navigator.clipboard.writeText(token2);
      onToast(t("common.copied"));
    } catch {
      onToast(t("common.error"));
    }
  };
  const rotate = async () => {
    if (!window.confirm(t("settings.rotateConfirm"))) return;
    setRotating(true);
    try {
      const value = await api.rotateToken();
      setToken(value);
      onToast(t("settings.tokenRotated"));
    } catch (cause) {
      onToast(cause?.message || t("common.error"));
    } finally {
      setRotating(false);
    }
  };
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const endpoint = `${origin}${info?.apiBase || "/api/personal-whatsapp/v1"}`;
  return h(
    "div",
    { className: "dpwa-panel" },
    h(
      "div",
      { className: "dpwa-settings" },
      h("h2", { className: "dpwa-panel-title" }, t("settings.title")),
      h(
        "div",
        { className: "dpwa-field" },
        h("div", { className: "dpwa-field-label" }, t("settings.endpoint")),
        h(
          "div",
          { className: "dpwa-field-row" },
          h("input", { className: "dpwa-input", readOnly: true, value: endpoint }),
          h("button", {
            type: "button",
            className: "dpwa-btn is-small",
            onClick: async () => {
              try {
                await navigator.clipboard.writeText(endpoint);
                onToast(t("common.copied"));
              } catch {
                onToast(t("common.error"));
              }
            }
          }, t("common.copy"))
        )
      ),
      h(
        "div",
        { className: "dpwa-field" },
        h("div", { className: "dpwa-field-label" }, t("settings.token")),
        h(
          "div",
          { className: "dpwa-field-row" },
          h("input", { className: "dpwa-input", readOnly: true, type: showToken ? "text" : "password", value: token2 }),
          h(
            "button",
            { type: "button", className: "dpwa-btn is-small", onClick: () => setShowToken((value) => !value) },
            showToken ? t("common.hide") : t("common.show")
          ),
          h("button", { type: "button", className: "dpwa-btn is-small", onClick: copyToken }, t("common.copy")),
          h(
            "button",
            { type: "button", className: "dpwa-btn is-small is-danger", disabled: rotating, onClick: rotate },
            rotating ? t("common.loading") : t("settings.rotate")
          )
        )
      ),
      h("p", { className: "dpwa-hint" }, t("settings.hint")),
      h(
        "div",
        { className: "dpwa-field" },
        h("div", { className: "dpwa-field-label" }, t("settings.dataDir")),
        h("input", { className: "dpwa-input", readOnly: true, value: info?.dataDir || "\u2014" })
      ),
      h(
        "div",
        { className: "dpwa-field" },
        h("div", { className: "dpwa-field-label" }, t("settings.autoStart")),
        h("div", { className: "dpwa-hint" }, info?.autoStart ? t("settings.on") : t("settings.off"))
      )
    )
  );
}
function WhatsappPage({ locale }) {
  const t = useT(locale);
  const [accountsData, setAccountsData] = useState({ accounts: [], totals: { configured: 0, connected: 0 }, provisioning: null });
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(null);
  const [botId, setBotId] = useState(() => {
    try {
      return localStorage.getItem("dpwa.activeBot") || "";
    } catch {
      return "";
    }
  });
  const [tab, setTab] = useState("chats");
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
    if (!toast) return void 0;
    const timer = setTimeout(() => {
      setToast((previous) => previous && previous.id === toast.id ? null : previous);
    }, 2800);
    return () => clearTimeout(timer);
  }, [toast]);
  const reloadAccounts = useCallback(async (silent = false) => {
    try {
      const data = await api.request("/accounts");
      setAccountsData(data);
      setLoaded(true);
      setError(null);
      if (data.provisioning) {
        setProvisioning((previous) => {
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
  useEffect(() => {
    void reloadAccounts(false);
  }, [reloadAccounts]);
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void reloadAccounts(true);
    }, 8e3);
    return () => clearInterval(timer);
  }, [reloadAccounts]);
  const accounts = accountsData.accounts || [];
  const activeAccount = useMemo(() => accounts.find((account) => account.botId === botId) || null, [accounts, botId]);
  useEffect(() => {
    if (accounts.length === 0) return;
    if (!accounts.some((account) => account.botId === botId)) {
      const next = accounts.find((account) => account.connected) || accounts[0];
      setBotId(next.botId);
    }
  }, [accounts, botId]);
  useEffect(() => {
    if (!botId) return;
    try {
      localStorage.setItem("dpwa.activeBot", botId);
    } catch {
    }
  }, [botId]);
  useEffect(() => {
    if (!provisioning?.attemptId) return void 0;
    if (!["starting", "pending", "connecting"].includes(provisioning.status)) return void 0;
    let cancelled = false;
    const tick = async () => {
      try {
        const value = await api.request(`/accounts/provision/${provisioning.attemptId}`);
        if (cancelled) return;
        if (value.status === "connected") {
          setProvisioning(null);
          await reloadAccounts(true);
          if (value.botId) setBotId(value.botId);
        } else {
          setProvisioning(value);
        }
      } catch (cause) {
        if (!cancelled) {
          setProvisioning((previous) => previous ? { ...previous, status: "failed", error: { code: "provision-poll-failed", message: cause?.message || String(cause) } } : previous);
        }
      }
    };
    const timer = setInterval(tick, 1200);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [provisioning?.attemptId, provisioning?.status, reloadAccounts]);
  const startProvision = useCallback(async () => {
    try {
      const value = await api.request("/accounts/provision", { method: "POST", body: {} });
      setProvisioning(value);
    } catch (cause) {
      showToast(cause?.message || t("common.error"));
    }
  }, [showToast]);
  const cancelProvision = useCallback(async () => {
    if (!provisioning?.attemptId) {
      setProvisioning(null);
      return;
    }
    try {
      const value = await api.request(`/accounts/provision/${provisioning.attemptId}/cancel`, { method: "POST", body: {} });
      setProvisioning(value);
    } catch (cause) {
      showToast(cause?.message || t("common.error"));
      setProvisioning(null);
    }
  }, [provisioning?.attemptId, showToast]);
  const reconnectAccount = useCallback(async (id2) => {
    try {
      const account = await api.request(`/accounts/${id2}/reconnect`, { method: "POST", body: {} });
      showToast(`${account.name} \xB7 ${t(`status.${account.state}`)}`);
      await reloadAccounts(true);
    } catch (cause) {
      showToast(cause?.message || t("common.error"));
    }
  }, [reloadAccounts, showToast]);
  const removeAccount = useCallback(async (id2) => {
    try {
      await api.request(`/accounts/${id2}`, { method: "DELETE" });
      await reloadAccounts(true);
      if (botId === id2) setBotId("");
    } catch (cause) {
      showToast(cause?.message || t("common.error"));
    }
  }, [reloadAccounts, showToast, botId]);
  const openChat = useCallback((chat) => {
    if (!activeAccount) return;
    setOpenRequest({ botId: activeAccount.botId, chat, nonce: Date.now() });
    setTab("chats");
  }, [activeAccount]);
  const handleOpenRequestHandled = useCallback(() => setOpenRequest(null), []);
  const openMedia = useCallback((media) => setViewer(media), []);
  let content;
  if (!loaded) {
    content = h("div", { className: "dpwa-empty" }, t("common.loading"));
  } else if (tab === "chats") {
    content = h(ChatsTab, {
      t,
      account: activeAccount,
      openRequest,
      onOpenRequestHandled: handleOpenRequestHandled,
      onToast: showToast,
      onOpenMedia: openMedia
    });
  } else if (tab === "contacts") {
    content = h(ContactsTab, { t, account: activeAccount, onOpenChat: openChat, onToast: showToast });
  } else if (tab === "media") {
    content = h(MediaTab, { t, account: activeAccount, onOpenChat: openChat, onToast: showToast, onOpenMedia: openMedia });
  } else if (tab === "accounts") {
    content = h(AccountsTab, {
      t,
      accounts,
      provisioning,
      onStartProvision: startProvision,
      onCancelProvision: cancelProvision,
      onReconnect: reconnectAccount,
      onRemove: removeAccount
    });
  } else {
    content = h(SettingsTab, { t, onToast: showToast });
  }
  return h(
    "div",
    { className: "dpwa-page" },
    h(
      "header",
      { className: "dpwa-topbar" },
      h(
        "div",
        { className: "dpwa-brand" },
        h(
          "span",
          { className: "dpwa-brand-mark", "aria-hidden": true },
          h(
            "svg",
            { width: 18, height: 18, viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: 1.4, strokeLinecap: "round", strokeLinejoin: "round" },
            h("path", { d: "M8 1.5a6.5 6.5 0 0 0-5.6 9.8L1.5 14.5l3.3-.9A6.5 6.5 0 1 0 8 1.5Z" })
          )
        ),
        h("span", null, t("title"))
      ),
      h(
        "nav",
        { className: "dpwa-tabs", role: "tablist", "aria-label": t("title") },
        TABS.map((key) => h("button", {
          key,
          type: "button",
          role: "tab",
          "aria-selected": tab === key,
          className: cx("dpwa-tab", tab === key && "is-active"),
          onClick: () => setTab(key)
        }, t(`tab.${key}`)))
      ),
      h(
        "div",
        { className: "dpwa-topbar-right" },
        accounts.length > 0 ? h(
          "select",
          {
            className: "dpwa-select",
            "aria-label": t("account.selectLabel"),
            value: activeAccount?.botId || "",
            onChange: (event) => setBotId(event.target.value)
          },
          !activeAccount ? h("option", { value: "", disabled: true }, t("common.loading")) : null,
          accounts.map((account) => h(
            "option",
            { key: account.botId, value: account.botId },
            `${account.name} \xB7 ${t(`status.${account.state}`)}`
          ))
        ) : null,
        h("button", { type: "button", className: "dpwa-btn is-small", onClick: () => void reloadAccounts(false) }, t("common.refresh"))
      )
    ),
    error ? h(
      "div",
      { className: "dpwa-error-banner", role: "alert" },
      h("span", null, t("errors.dashboard", { message: error?.message || String(error) })),
      h("button", { type: "button", className: "dpwa-btn is-small", onClick: () => void reloadAccounts(false) }, t("common.retry"))
    ) : null,
    h("div", { className: "dpwa-content" }, content),
    viewer ? h(MediaOverlay, {
      t,
      media: viewer,
      onClose: () => setViewer(null),
      onToast: showToast
    }) : null,
    toast ? h("div", { className: "dpwa-toast", role: "status" }, toast.message) : null
  );
}

// plugin-src/client/index.js
var name = "personal-whatsapp-client";
var inject = ["slots", "locale"];
function SidebarIcon({ size = 16 }) {
  return React2.createElement(
    "svg",
    {
      "aria-hidden": true,
      focusable: false,
      width: size,
      height: size,
      viewBox: "0 0 16 16",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 1.2,
      strokeLinecap: "round",
      strokeLinejoin: "round"
    },
    React2.createElement("path", { d: "M8 1.5a6.5 6.5 0 0 0-5.6 9.8L1.5 14.5l3.3-.9A6.5 6.5 0 1 0 8 1.5Z" }),
    React2.createElement("path", { d: "M5.8 5.3c.3 2 2.1 3.8 4.3 4.4l1-1.3-1.7-.8-.6.6c-.7-.3-1.2-.8-1.5-1.5l.6-.6-.8-1.6-1.3.8Z" })
  );
}
function apply(ctx) {
  ctx.effect(() => ctx.locale.register(NS, { en, id }), "personal-whatsapp: locale dictionaries");
  ctx.effect(() => {
    if (typeof ctx.locale.addLanguage !== "function") return () => {
    };
    try {
      const dispose = ctx.locale.addLanguage({ id: "id", label: "Bahasa Indonesia", fallback: "en" });
      return typeof dispose === "function" ? dispose : () => {
      };
    } catch {
      return () => {
      };
    }
  }, "personal-whatsapp: indonesian language");
  ctx.effect(() => installStyles(), "personal-whatsapp: styles");
  const mount = (pageCtx) => {
    pageCtx.slots.inject("main", () => pageCtx.slots.register({
      name: "main",
      key: PANEL_ID,
      locale: NS,
      inject: () => ({ locale: pageCtx.locale })
    }, WhatsappPage));
    pageCtx.slots.inject("sidebar.panellist", () => pageCtx.slots.register({
      name: "sidebar.panellist",
      id: PANEL_ID,
      order: 12,
      label: () => pageCtx.locale.bind(NS)("title"),
      locale: NS
    }, SidebarIcon));
  };
  if (typeof ctx.inject === "function") ctx.inject(["layout"], mount);
  else mount(ctx);
}

    return module.exports;
  }
});
