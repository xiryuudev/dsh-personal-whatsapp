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
var React5 = __toESM(require("react"), 1);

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
  "msg.deleted": "Message deleted for you",
  "tab.status": "Status",
  "chat.direct": "Direct chat",
  "chat.emptyHint": "Quiet in here. Start a conversation from the chat list, or press Alt+K to jump quickly.",
  "chat.searchInChat": "Search messages in this chat\u2026",
  "chat.searchResults": "matching messages",
  "chat.noSearchResults": "No matching messages",
  "chat.react": "React",
  "chat.moreReactions": "Pick another reaction",
  "chat.reactTitle": "Choose a reaction",
  "chat.pinnedSection": "Pinned",
  "chat.archivedSection": "Archived",
  "chat.pin": "Pin chat",
  "chat.unpin": "Unpin chat",
  "chat.archive": "Archive chat",
  "chat.unarchive": "Unarchive chat",
  "chat.moreActions": "Chat actions",
  "emoji.title": "Emoji",
  "emoji.search": "Search emoji\u2026",
  "emoji.empty": "No emoji found",
  "emoji.recent": "Recently used",
  "emoji.results": "emoji",
  "info.title": "Chat info",
  "info.members": "members",
  "info.about": "About",
  "info.description": "Deskripsi",
  "info.moreMembers": "more members",
  "status.title": "Status",
  "status.updateTitle": "My status",
  "status.updateHint": "Share a moment, visible for 24 hours.",
  "status.textPlaceholder": "Write a status\u2026",
  "status.addMedia": "Media",
  "status.publish": "Post status",
  "status.posted": "Status posted",
  "status.viewed": "viewed",
  "status.unseen": "not viewed",
  "status.empty": "No statuses from contacts yet.",
  "status.you": "My status",
  "status.items": "statuses",
  "status.reply": "Reply",
  "status.replyingStatus": "Replying to status",
  "status.deleteConfirm": "Delete this status?",
  "status.deleted": "Status deleted",
  "status.prev": "Previous",
  "status.next": "Next"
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
  "msg.deleted": "Pesan dihapus untuk kamu",
  "tab.status": "Status",
  "chat.direct": "Chat pribadi",
  "chat.emptyHint": "Pst, di sini masih sunyi. Mulai percakapan dari daftar chat, atau tekan Alt+K untuk lompat cepat.",
  "chat.searchInChat": "Cari pesan di chat ini\u2026",
  "chat.searchResults": "pesan cocok",
  "chat.noSearchResults": "Tidak ada pesan yang cocok",
  "chat.react": "Beri reaksi",
  "chat.moreReactions": "Pilih reaksi lain",
  "chat.reactTitle": "Pilih reaksi",
  "chat.pinnedSection": "Disematkan",
  "chat.archivedSection": "Diarsipkan",
  "chat.pin": "Sematkan chat",
  "chat.unpin": "Lepas sematan",
  "chat.archive": "Arsipkan chat",
  "chat.unarchive": "Keluarkan dari arsip",
  "chat.moreActions": "Aksi chat",
  "emoji.title": "Emoji",
  "emoji.search": "Cari emoji\u2026",
  "emoji.empty": "Emoji tidak ditemukan",
  "emoji.recent": "Sering dipakai",
  "emoji.results": "emoji",
  "info.title": "Info chat",
  "info.members": "anggota",
  "info.about": "Tentang",
  "info.description": "Deskripsi",
  "info.moreMembers": "anggota lainnya",
  "status.title": "Status",
  "status.updateTitle": "Status saya",
  "status.updateHint": "Bagikan momen, berlaku 24 jam.",
  "status.textPlaceholder": "Tulis status\u2026",
  "status.addMedia": "Media",
  "status.publish": "Pasang status",
  "status.posted": "Status dipasang",
  "status.viewed": "sudah dilihat",
  "status.unseen": "belum dilihat",
  "status.empty": "Belum ada status dari kontak.",
  "status.you": "Status saya",
  "status.items": "status",
  "status.reply": "Balas",
  "status.replyingStatus": "Membalas status",
  "status.deleteConfirm": "Hapus status ini?",
  "status.deleted": "Status dihapus",
  "status.prev": "Sebelumnya",
  "status.next": "Berikutnya"
};

// plugin-src/client/styles.js
var STYLE_ID = "dsh-personal-whatsapp-styles";
var CSS = String.raw`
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
.dpwa-flourish {
  position: absolute; width: 116px; height: 116px; z-index: 1; pointer-events: none;
  color: rgba(232, 196, 122, 0.55); fill: none; stroke: currentColor; stroke-width: 1.25; stroke-linecap: round;
  filter: drop-shadow(0 0 6px rgba(74, 168, 255, 0.35)); opacity: 0.85;
}
.dpwa-flourish.is-tl { top: 8px; left: 8px; }
.dpwa-flourish.is-tr { top: 8px; right: 8px; transform: scaleX(-1); }
.dpwa-flourish.is-bl { bottom: 8px; left: 8px; transform: scaleY(-1); }
.dpwa-flourish.is-br { bottom: 8px; right: 8px; transform: scale(-1, -1); }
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
.dpwa-msg-row.is-me .dpwa-react-bar { left: auto; right: 0; }
.dpwa-msg-row:hover .dpwa-react-bar, .dpwa-msg-row:focus-within .dpwa-react-bar { opacity: 1; pointer-events: auto; transform: translateY(0); }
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
.dpwa-ornaments { position: absolute; inset: 0; pointer-events: none; z-index: 6; }
.dpwa-orn {
  position: absolute; width: 78px; height: 78px; opacity: 0.95;
  filter: drop-shadow(0 0 4px rgba(120, 210, 255, 0.6)) drop-shadow(0 0 8px rgba(232, 196, 122, 0.25));
}
.dpwa-orn.is-tl { top: 1px; left: 1px; }
.dpwa-orn.is-tr { top: 1px; right: 1px; transform: scaleX(-1); }
.dpwa-orn.is-bl { bottom: 1px; left: 1px; transform: scaleY(-1); }
.dpwa-orn.is-br { bottom: 1px; right: 1px; transform: scale(-1, -1); }
.dpwa-orn-cyan { stroke: rgba(132, 222, 255, 0.95); color: rgba(132, 222, 255, 0.92); }
.dpwa-orn-gold { stroke: rgba(255, 214, 135, 1); color: rgba(255, 214, 135, 0.98); }
.dpwa-ornaments.is-topbar .dpwa-orn { width: 56px; height: 56px; opacity: 0.95; }
.dpwa-ornaments.is-chatlist .dpwa-orn { width: 82px; height: 82px; opacity: 0.88; }
.dpwa-ornaments.is-thread .dpwa-orn { width: 132px; height: 132px; opacity: 0.95; filter: drop-shadow(0 0 5px rgba(120, 210, 255, 0.6)) drop-shadow(0 0 10px rgba(232, 196, 122, 0.25)); }
.dpwa-ornaments.is-panel .dpwa-orn { width: 76px; height: 76px; opacity: 0.8; }
.dpwa-ornaments.is-composer .dpwa-orn { width: 58px; height: 58px; opacity: 0.9; }
.dpwa-ornaments.is-quick .dpwa-orn { width: 64px; height: 64px; opacity: 0.9; }
.dpwa-ornaments.is-viewer .dpwa-orn { width: 84px; height: 84px; opacity: 0.86; }

/* double-line glass frames */
.dpwa-topbar, .dpwa-chatlist, .dpwa-thread, .dpwa-panel, .dpwa-status-composer, .dpwa-quick, .dpwa-status-card, .dpwa-info-drawer { position: relative; }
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
  isolation: isolate;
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
  .dpwa-thread-empty-ornament, .dpwa-toast, .dpwa-status-seg-fill { animation: none !important; }
  .dpwa-send, .dpwa-btn, .dpwa-chatitem, .dpwa-rail-btn, .dpwa-refresh-btn { transition: none !important; }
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
  .dpwa-bubble-wrap { max-width: 92%; }
  .dpwa-thread-head { padding: 8px 10px; }
  .dpwa-messages { padding: 12px 10px 10px; }
  .dpwa-composer { padding: 8px 10px 10px; }
  .dpwa-flourish { width: 78px; height: 78px; }
  .dpwa-emoji-grid { grid-template-columns: repeat(8, minmax(0, 1fr)); }
  .dpwa-emoji-popover { right: 8px; width: calc(100% - 16px); }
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
var React4 = __toESM(require("react"), 1);

// plugin-src/client/assets/bg-app.webp
var bg_app_default = "data:image/webp;base64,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";

// plugin-src/client/assets/bg-thread.webp
var bg_thread_default = "data:image/webp;base64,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";

// plugin-src/client/emoji-picker.js
var React2 = __toESM(require("react"), 1);

// plugin-src/client/emoji-data.js
var EMOJI_CATEGORIES = { "0": "Smileys & Emotion", "1": "People & Body", "3": "Animals & Nature", "4": "Food & Drink", "5": "Travel & Places", "6": "Activities", "7": "Objects", "8": "Symbols", "9": "Flags" };
var EMOJIS = [["\u{1F600}", "grinning face", "cheerful cheery face grin grinning happy laugh nice smile smiling", 0], ["\u{1F603}", "grinning face with big eyes", "awesome big eyes face grin grinning happy mouth open smile", 0], ["\u{1F604}", "grinning face with smiling eyes", "eye eyes face grin grinning happy laugh lol mouth open", 0], ["\u{1F601}", "beaming face with smiling eyes", "beaming eye eyes face grin grinning happy nice smile smiling", 0], ["\u{1F606}", "grinning squinting face", "closed eyes face grinning haha hahaha happy laugh lol mouth", 0], ["\u{1F605}", "grinning face with sweat", "cold dejected excited face grinning mouth nervous open smile smiling", 0], ["\u{1F923}", "rolling on the floor laughing", "crying face floor funny haha happy hehe hilarious joy laugh", 0], ["\u{1F602}", "face with tears of joy", "crying face feels funny haha happy hehe hilarious joy laugh", 0], ["\u{1F642}", "slightly smiling face", "face happy slightly smile smiling", 0], ["\u{1F643}", "upside-down face", "face hehe smile upside-down", 0], ["\u{1FAE0}", "melting face", "disappear dissolve embarrassed face haha heat hot liquid lol melt", 0], ["\u{1FAEB}", "cracking face", "breaking crumbling masking resilience reveal tension transformation", 0], ["\u{1F609}", "winking face", "face flirt heartbreaker sexy slide tease wink winking winks", 0], ["\u{1F60A}", "smiling face with smiling eyes", "blush eye eyes face glad satisfied smile smiling", 0], ["\u{1F607}", "smiling face with halo", "angel angelic angels blessed face fairy fairytale fantasy halo happy", 0], ["\u{1F970}", "smiling face with hearts", "3 adore crush face heart hearts ily love romance smile", 0], ["\u{1F60D}", "smiling face with heart-eyes", "143 bae eye face feels heart-eyes hearts ily kisses love", 0], ["\u{1F929}", "star-struck", "excited eyes face grinning smile star starry-eyed wow", 0], ["\u{1F618}", "face blowing a kiss", "adorbs bae blowing face flirt heart ily kiss love lover", 0], ["\u{1F617}", "kissing face", "143 date dating face flirt ily kiss love smooch smooches", 0], ["\u263A\uFE0F", "smiling face", "face happy outlined relaxed smile smiling", 0], ["\u{1F61A}", "kissing face with closed eyes", "143 bae blush closed date dating eye eyes face flirt", 0], ["\u{1F619}", "kissing face with smiling eyes", "143 closed date dating eye eyes face flirt ily kiss", 0], ["\u{1F972}", "smiling face with tear", "face glad grateful happy joy pain proud relieved smile smiley", 0], ["\u{1F60B}", "face savoring food", "delicious eat face food full hungry savor smile smiling tasty", 0], ["\u{1F61B}", "face with tongue", "awesome cool face nice party stuck-out sweet tongue", 0], ["\u{1F61C}", "winking face with tongue", "crazy epic eye face funny joke loopy nutty party stuck-out", 0], ["\u{1F92A}", "zany face", "crazy eye eyes face goofy large small zany", 0], ["\u{1F61D}", "squinting face with tongue", "closed eye eyes face gross horrible omg squinting stuck-out taste", 0], ["\u{1F911}", "money-mouth face", "face money money-mouth mouth paid", 0], ["\u{1F917}", "smiling face with open hands", "face hands hug hugging open smiling", 0], ["\u{1F92D}", "face with hand over mouth", "face giggle giggling hand mouth oops realization secret shock sudden", 0], ["\u{1FAE2}", "face with open eyes and hand over mouth", "amazement awe disbelief embarrass eyes face gasp hand mouth omg", 0], ["\u{1FAE3}", "face with peeking eye", "captivated embarrass eye face hide hiding peek peeking peep scared", 0], ["\u{1F92B}", "shushing face", "face quiet shh shush shushing", 0], ["\u{1F914}", "thinking face", "chin consider face hmm ponder pondering thinking wondering", 0], ["\u{1FAE1}", "saluting face", "OK face good luck ma\u2019am respect salute saluting sir troops", 0], ["\u{1F910}", "zipper-mouth face", "face keep mouth quiet secret shut zip zipper zipper-mouth", 0], ["\u{1F928}", "face with raised eyebrow", "disapproval disbelief distrust emoji eyebrow face hmm mild raised skeptic", 0], ["\u{1F610}", "neutral face", "awkward blank deadpan expressionless face fine jealous meh neutral oh", 0], ["\u{1F611}", "expressionless face", "awkward dead expressionless face fine inexpressive jealous meh not oh", 0], ["\u{1F636}", "face without mouth", "awkward blank expressionless face mouth mouthless mute quiet secret silence", 0], ["\u{1FAE5}", "dotted line face", "depressed disappear dotted face hidden hide introvert invisible line meh", 0], ["\u{1F636}\u200D\u{1F32B}\uFE0F", "face in clouds", "absentminded clouds face fog head", 0], ["\u{1F60F}", "smirking face", "boss dapper face flirt homie kidding leer shade slick sly", 0], ["\u{1F612}", "unamused face", "... bored face fine jealous jel jelly pissed smh ugh", 0], ["\u{1F644}", "face with rolling eyes", "eyeroll eyes face rolling shade ugh whatever", 0], ["\u{1F62C}", "grimacing face", "awk awkward dentist face grimace grimacing grinning smile smiling", 0], ["\u{1F62E}\u200D\u{1F4A8}", "face exhaling", "blow blowing exhale exhaling exhausted face gasp groan relief sigh", 0], ["\u{1F925}", "lying face", "face liar lie lying pinocchio", 0], ["\u{1FAE8}", "shaking face", "crazy daze earthquake face omg panic shaking shock surprise vibrate", 0], ["\u{1F642}\u200D\u2194\uFE0F", "head shaking horizontally", "head horizontally no shake shaking", 0], ["\u{1F642}\u200D\u2195\uFE0F", "head shaking vertically", "head nod shaking vertically yes", 0], ["\u{1F60C}", "relieved face", "calm face peace relief relieved zen", 0], ["\u{1F614}", "pensive face", "awful bored dejected died disappointed face losing lost pensive sad", 0], ["\u{1F62A}", "sleepy face", "crying face good night sad sleep sleeping sleepy tired", 0], ["\u{1F924}", "drooling face", "drooling face", 0], ["\u{1F634}", "sleeping face", "bed bedtime face good goodnight nap night sleep sleeping tired", 0], ["\u{1FAE9}", "face with bags under eyes", "bags bored exhausted eyes face fatigued late sleepy tired weary", 0], ["\u{1F637}", "face with medical mask", "cold dentist dermatologist doctor dr face germs mask medical medicine", 0], ["\u{1F912}", "face with thermometer", "face ill sick thermometer", 0], ["\u{1F915}", "face with head-bandage", "bandage face head-bandage hurt injury ouch", 0], ["\u{1F922}", "nauseated face", "face gross nasty nauseated sick vomit", 0], ["\u{1F92E}", "face vomiting", "barf ew face gross puke sick spew throw up vomit", 0], ["\u{1F927}", "sneezing face", "face fever flu gesundheit sick sneeze sneezing", 0], ["\u{1F975}", "hot face", "dying face feverish heat hot panting red-faced stroke sweating tongue", 0], ["\u{1F976}", "cold face", "blue blue-faced cold face freezing frostbite icicles subzero teeth", 0], ["\u{1F974}", "woozy face", "dizzy drunk eyes face intoxicated mouth tipsy uneven wavy woozy", 0], ["\u{1F635}", "face with crossed-out eyes", "crossed-out dead dizzy eyes face feels knocked out sick tired", 0], ["\u{1F635}\u200D\u{1F4AB}", "face with spiral eyes", "confused dizzy eyes face hypnotized omg smiley spiral trouble whoa", 0], ["\u{1F92F}", "exploding head", "blown explode exploding head mind mindblown no shocked way", 0], ["\u{1F920}", "cowboy hat face", "cowboy cowgirl face hat", 0], ["\u{1F973}", "partying face", "bday birthday celebrate celebration excited face happy hat hooray horn", 0], ["\u{1F978}", "disguised face", "disguise eyebrow face glasses incognito moustache mustache nose person spy", 0], ["\u{1F60E}", "smiling face with sunglasses", "awesome beach bright bro chilling cool face rad relaxed shades", 0], ["\u{1F913}", "nerd face", "brainy clever expert face geek gifted glasses intelligent nerd smart", 0], ["\u{1F9D0}", "face with monocle", "classy face fancy monocle rich stuffy wealthy", 0], ["\u{1F615}", "confused face", "befuddled confused confusing dunno face frown hm meh not sad", 0], ["\u{1FAE4}", "face with diagonal mouth", "confused confusion diagonal disappointed doubt doubtful face frustrated frustration meh", 0], ["\u{1F61F}", "worried face", "anxious butterflies face nerves nervous sad stress stressed surprised worried", 0], ["\u{1F641}", "slightly frowning face", "face frown frowning sad slightly", 0], ["\u2639\uFE0F", "frowning face", "face frown frowning sad", 0], ["\u{1F62E}", "face with open mouth", "believe face forgot mouth omg open shocked surprised sympathy unbelievable", 0], ["\u{1F62F}", "hushed face", "epic face hushed omg stunned surprised whoa woah", 0], ["\u{1F632}", "astonished face", "astonished cost face no omg shocked totally way", 0], ["\u{1F633}", "flushed face", "amazed awkward crazy dazed dead disbelief embarrassed face flushed geez", 0], ["\u{1FAEA}", "distorted face", "anxiety bloated panic shocked surprised vulnerable", 0], ["\u{1F97A}", "pleading face", "begging big eyes face mercy not pleading please pretty puppy", 0], ["\u{1F979}", "face holding back tears", "admiration aww back cry embarrassed face feelings grateful gratitude holding", 0], ["\u{1F626}", "frowning face with open mouth", "caught face frown frowning guard mouth open scared scary surprise", 0], ["\u{1F627}", "anguished face", "anguished face forgot scared scary stressed surprise unhappy what wow", 0], ["\u{1F628}", "fearful face", "afraid anxious blame face fear fearful scared worried", 0], ["\u{1F630}", "anxious face with sweat", "anxious blue cold eek face mouth nervous open rushed scared", 0], ["\u{1F625}", "sad but relieved face", "anxious call close complicated disappointed face not relieved sad sweat", 0], ["\u{1F622}", "crying face", "awful cry crying face feels miss sad tear triste unhappy", 0], ["\u{1F62D}", "loudly crying face", "bawling cry crying face loudly sad sob tear tears unhappy", 0], ["\u{1F631}", "face screaming in fear", "epic face fear fearful munch scared scream screamer screaming shocked", 0], ["\u{1F616}", "confounded face", "annoyed confounded confused cringe distraught face feels frustrated mad sad", 0], ["\u{1F623}", "persevering face", "concentrate concentration face focus headache persevere persevering", 0], ["\u{1F61E}", "disappointed face", "awful blame dejected disappointed face fail losing sad unhappy", 0], ["\u{1F613}", "downcast face with sweat", "close cold downcast face feels headache nervous sad scared sweat", 0], ["\u{1F629}", "weary face", "crying face fail feels hungry mad nooo sad sleepy tired", 0], ["\u{1F62B}", "tired face", "cost face feels nap sad sneeze tired", 0], ["\u{1F971}", "yawning face", "bedtime bored face goodnight nap night sleep sleepy tired whatever", 0], ["\u{1F624}", "face with steam from nose", "anger angry face feels fume fuming furious fury mad nose", 0], ["\u{1F621}", "enraged face", "anger angry enraged face feels mad maddening pouting rage red", 0], ["\u{1F620}", "angry face", "anger angry blame face feels frustrated mad maddening rage shade", 0], ["\u{1F92C}", "face with symbols on mouth", "censor cursing cussing face mad mouth pissed swearing symbols", 0], ["\u{1F608}", "smiling face with horns", "demon devil evil face fairy fairytale fantasy horns purple shade", 0], ["\u{1F47F}", "angry face with horns", "angry demon devil evil face fairy fairytale fantasy horns imp", 0], ["\u{1F480}", "skull", "body dead death face fairy fairytale i\u2019m lmao monster tale", 0], ["\u2620\uFE0F", "skull and crossbones", "bone crossbones dead death face monster skull", 0], ["\u{1F4A9}", "pile of poo", "bs comic doo dung face fml monster pile poo poop", 0], ["\u{1F921}", "clown face", "clown face", 0], ["\u{1F479}", "ogre", "creature devil face fairy fairytale fantasy mask monster scary tale", 0], ["\u{1F47A}", "goblin", "angry creature face fairy fairytale fantasy mask mean monster tale", 0], ["\u{1F47B}", "ghost", "boo creature excited face fairy fairytale fantasy halloween haunting monster", 0], ["\u{1F47D}", "alien", "creature extraterrestrial face fairy fairytale fantasy monster space tale ufo", 0], ["\u{1F47E}", "alien monster", "alien creature extraterrestrial face fairy fairytale fantasy game gamer games", 0], ["\u{1F916}", "robot", "face monster", 0], ["\u{1F63A}", "grinning cat", "animal cat face grinning mouth open smile smiling", 0], ["\u{1F638}", "grinning cat with smiling eyes", "animal cat eye eyes face grin grinning smile smiling", 0], ["\u{1F639}", "cat with tears of joy", "animal cat face joy laugh laughing lol tear tears", 0], ["\u{1F63B}", "smiling cat with heart-eyes", "animal cat eye face heart heart-eyes love smile smiling", 0], ["\u{1F63C}", "cat with wry smile", "animal cat face ironic smile wry", 0], ["\u{1F63D}", "kissing cat", "animal cat closed eye eyes face kiss kissing", 0], ["\u{1F640}", "weary cat", "animal cat face oh surprised weary", 0], ["\u{1F63F}", "crying cat", "animal cat cry crying face sad tear", 0], ["\u{1F63E}", "pouting cat", "animal cat face pouting", 0], ["\u{1F648}", "see-no-evil monkey", "embarrassed evil face forbidden forgot gesture hide monkey no omg", 0], ["\u{1F649}", "hear-no-evil monkey", "animal ears evil face forbidden gesture hear listen monkey no", 0], ["\u{1F64A}", "speak-no-evil monkey", "animal evil face forbidden gesture monkey no not oops prohibited", 0], ["\u{1F48C}", "love letter", "heart letter love mail romance valentine", 0], ["\u{1F498}", "heart with arrow", "143 adorbs arrow cupid date emotion heart ily love romance", 0], ["\u{1F49D}", "heart with ribbon", "143 anniversary emotion heart ily kisses ribbon valentine xoxo", 0], ["\u{1F496}", "sparkling heart", "143 emotion excited good heart ily kisses morning night sparkle", 0], ["\u{1F497}", "growing heart", "143 emotion excited growing heart heartpulse ily kisses muah nervous", 0], ["\u{1F493}", "beating heart", "143 beating cardio emotion heart heartbeat ily love pulsating pulse", 0], ["\u{1F49E}", "revolving hearts", "143 adorbs anniversary emotion heart hearts revolving", 0], ["\u{1F495}", "two hearts", "143 anniversary date dating emotion heart hearts ily kisses love", 0], ["\u{1F49F}", "heart decoration", "143 decoration emotion heart hearth purple white", 0], ["\u2763\uFE0F", "heart exclamation", "bang exclamation heart heavy mark punctuation", 0], ["\u{1F494}", "broken heart", "break broken crushed emotion heart heartbroken lonely sad", 0], ["\u2764\uFE0F\u200D\u{1F525}", "heart on fire", "burn fire heart love lust sacred", 0], ["\u2764\uFE0F\u200D\u{1FA79}", "mending heart", "healthier heart improving mending recovering recuperating well", 0], ["\u2764\uFE0F", "red heart", "emotion heart love red", 0], ["\u{1FA77}", "pink heart", "143 adorable cute emotion heart ily like love pink special", 0], ["\u{1F9E1}", "orange heart", "143 heart orange", 0], ["\u{1F49B}", "yellow heart", "143 cardiac emotion heart ily love yellow", 0], ["\u{1F49A}", "green heart", "143 emotion green heart ily love romantic", 0], ["\u{1F499}", "blue heart", "143 blue emotion heart ily love romance", 0], ["\u{1FA75}", "light blue heart", "143 blue cute cyan emotion heart ily light like love", 0], ["\u{1F49C}", "purple heart", "143 bestest emotion heart ily love purple", 0], ["\u{1F90E}", "brown heart", "143 brown heart", 0], ["\u{1F5A4}", "black heart", "black evil heart wicked", 0], ["\u{1FA76}", "grey heart", "143 emotion gray grey heart ily love silver slate special", 0], ["\u{1F90D}", "white heart", "143 heart white", 0], ["\u{1F48B}", "kiss mark", "dating emotion heart kiss kissing lips mark romance sexy", 0], ["\u{1F4AF}", "hundred points", "100 TRUE a+ agree clearly definitely faithful fleek full hundred", 0], ["\u{1F4A2}", "anger symbol", "anger angry comic mad symbol upset", 0], ["\u{1FAEF}", "fight cloud", "argument brawl debate disagreement fight ruckus wrestle", 0], ["\u{1F4A5}", "collision", "bomb boom collide comic explode", 0], ["\u{1F4AB}", "dizzy", "comic shining shooting star stars", 0], ["\u{1F4A6}", "sweat droplets", "comic drip droplet droplets drops splashing squirt sweat water wet", 0], ["\u{1F4A8}", "dashing away", "away cloud comic dash dashing fart fast go gone gotta", 0], ["\u{1F573}\uFE0F", "hole", "hole", 0], ["\u{1F4AC}", "speech balloon", "balloon bubble comic dialog message sms speech talk text typing", 0], ["\u{1F441}\uFE0F\u200D\u{1F5E8}\uFE0F", "eye in speech bubble", "balloon bubble eye speech witness", 0], ["\u{1F5E8}\uFE0F", "left speech bubble", "balloon bubble dialog left speech", 0], ["\u{1F5EF}\uFE0F", "right anger bubble", "anger angry balloon bubble mad right", 0], ["\u{1F4AD}", "thought balloon", "balloon bubble cartoon cloud comic daydream decisions dream idea invent", 0], ["\u{1F4A4}", "ZZZ", "comic good goodnight night sleep sleeping sleepy tired zzz", 0], ["\u{1F44B}", "waving hand", "bye cya g2g greetings gtg hand hello hey hi later", 1], ["\u{1F91A}", "raised back of hand", "back backhand hand raised", 1], ["\u{1F590}\uFE0F", "hand with fingers splayed", "finger fingers hand raised splayed stop", 1], ["\u270B", "raised hand", "5 five hand high raised stop", 1], ["\u{1F596}", "vulcan salute", "Vulcan finger hand hands salute", 1], ["\u{1FAF1}", "rightwards hand", "hand handshake hold reach right rightward rightwards shake", 1], ["\u{1FAF2}", "leftwards hand", "hand handshake hold left leftward leftwards reach shake", 1], ["\u{1FAF3}", "palm down hand", "dismiss down drop dropped hand palm pick shoo up", 1], ["\u{1FAF4}", "palm up hand", "beckon catch come hand hold know lift me offer palm", 1], ["\u{1FAF7}", "leftwards pushing hand", "block five halt hand high hold leftward leftwards pause push", 1], ["\u{1FAF8}", "rightwards pushing hand", "block five halt hand high hold pause push pushing refuse", 1], ["\u{1F44C}", "OK hand", "OK awesome bet dope fleek fosho got gotcha hand legit", 1], ["\u{1F90C}", "pinched fingers", "fingers gesture hand hold huh interrogation patience pinched relax sarcastic", 1], ["\u{1F90F}", "pinching hand", "amount bit fingers hand little pinching small sort", 1], ["\u270C\uFE0F", "victory hand", "hand peace v victory", 1], ["\u{1F91E}", "crossed fingers", "cross crossed finger fingers hand luck", 1], ["\u{1FAF0}", "hand with index finger and thumb crossed", "<3 crossed expensive finger hand heart index love money snap", 1], ["\u{1F91F}", "love-you gesture", "ILY fingers gesture hand love love-you three you", 1], ["\u{1F918}", "sign of the horns", "finger hand horns rock-on sign", 1], ["\u{1F919}", "call me hand", "Shaka call hand hang loose me", 1], ["\u{1F448}", "backhand index pointing left", "backhand finger hand index left point pointing", 1], ["\u{1F449}", "backhand index pointing right", "backhand finger hand index point pointing right", 1], ["\u{1F446}", "backhand index pointing up", "backhand finger hand index point pointing up", 1], ["\u{1F595}", "middle finger", "finger hand middle", 1], ["\u{1F447}", "backhand index pointing down", "backhand down finger hand index point pointing", 1], ["\u261D\uFE0F", "index pointing up", "finger hand index point pointing this up", 1], ["\u{1FAF5}", "index pointing at the viewer", "at finger hand index pointing poke viewer you", 1], ["\u{1F44D}", "thumbs up", "+1 good hand like thumb up yes", 1], ["\u{1F44E}", "thumbs down", "-1 bad dislike down good hand no nope thumb thumbs", 1], ["\u{1FAF9}", "leftwards thumb sign", "grip left neutral point that this", 1], ["\u{1FAFA}", "rightwards thumb sign", "grip neutral point right that this", 1], ["\u270A", "raised fist", "clenched fist hand punch raised solidarity", 1], ["\u{1F44A}", "oncoming fist", "absolutely agree boom bro bruh bump clenched correct fist hand", 1], ["\u{1F91B}", "left-facing fist", "fist left-facing leftwards", 1], ["\u{1F91C}", "right-facing fist", "fist right-facing rightwards", 1], ["\u{1F44F}", "clapping hands", "applause approval awesome clap congrats congratulations excited good great hand", 1], ["\u{1F64C}", "raising hands", "celebration gesture hand hands hooray praise raised raising", 1], ["\u{1FAF6}", "heart hands", "<3 hands heart love you", 1], ["\u{1F450}", "open hands", "hand hands hug jazz open swerve", 1], ["\u{1F932}", "palms up together", "cupped dua hands palms pray prayer together up wish", 1], ["\u{1F91D}", "handshake", "agreement deal hand meeting shake", 1], ["\u{1F64F}", "folded hands", "appreciate ask beg blessed bow cmon five folded gesture hand", 1], ["\u270D\uFE0F", "writing hand", "hand write writing", 1], ["\u{1F485}", "nail polish", "bored care cosmetics done makeup manicure nail polish whatever", 1], ["\u{1F933}", "selfie", "camera phone", 1], ["\u{1F4AA}", "flexed biceps", "arm beast bench biceps bodybuilder bro curls flex gains gym", 1], ["\u{1F9BE}", "mechanical arm", "accessibility arm mechanical prosthetic", 1], ["\u{1F9BF}", "mechanical leg", "accessibility leg mechanical prosthetic", 1], ["\u{1F9B5}", "leg", "bent foot kick knee limb", 1], ["\u{1F9B6}", "foot", "ankle feet kick stomp", 1], ["\u{1F442}", "ear", "body ears hear hearing listen listening sound", 1], ["\u{1F9BB}", "ear with hearing aid", "accessibility aid ear hard hearing", 1], ["\u{1F443}", "nose", "body noses nosey odor smell smells", 1], ["\u{1F9E0}", "brain", "intelligent smart", 1], ["\u{1FAC0}", "anatomical heart", "anatomical beat cardiology heart heartbeat organ pulse real red", 1], ["\u{1FAC1}", "lungs", "breath breathe exhalation inhalation lung organ respiration", 1], ["\u{1F9B7}", "tooth", "dentist pearly teeth white", 1], ["\u{1F9B4}", "bone", "bones dog skeleton wishbone", 1], ["\u{1F440}", "eyes", "body eye face googly look looking omg peep see seeing", 1], ["\u{1F441}\uFE0F", "eye", "1 body one", 1], ["\u{1F445}", "tongue", "body lick slurp", 1], ["\u{1F444}", "mouth", "beauty body kiss kissing lips lipstick", 1], ["\u{1FAE6}", "biting lip", "anxious bite biting fear flirt flirting kiss lip lipstick nervous", 1], ["\u{1F476}", "baby", "babies children goo infant newborn pregnant young", 1], ["\u{1F9D2}", "child", "bright-eyed grandchild kid young younger", 1], ["\u{1F466}", "boy", "bright-eyed child grandson kid son young younger", 1], ["\u{1F467}", "girl", "Virgo bright-eyed child daughter granddaughter kid young younger zodiac", 1], ["\u{1F9D1}", "person", "adult", 1], ["\u{1F471}", "person: blond hair", "blond blond-haired human person", 1], ["\u{1F468}", "man", "adult bro", 1], ["\u{1F9D4}", "person: beard", "beard bearded person whiskers", 1], ["\u{1F9D4}\u200D\u2642\uFE0F", "man: beard", "beard bearded man whiskers", 1], ["\u{1F9D4}\u200D\u2640\uFE0F", "woman: beard", "beard bearded whiskers woman", 1], ["\u{1F468}\u200D\u{1F9B0}", "man: red hair", "adult bro man red hair", 1], ["\u{1F468}\u200D\u{1F9B1}", "man: curly hair", "adult bro curly hair man", 1], ["\u{1F468}\u200D\u{1F9B3}", "man: white hair", "adult bro man white hair", 1], ["\u{1F468}\u200D\u{1F9B2}", "man: bald", "adult bald bro man", 1], ["\u{1F469}", "woman", "adult lady", 1], ["\u{1F469}\u200D\u{1F9B0}", "woman: red hair", "adult lady red hair woman", 1], ["\u{1F9D1}\u200D\u{1F9B0}", "person: red hair", "adult person red hair", 1], ["\u{1F469}\u200D\u{1F9B1}", "woman: curly hair", "adult curly hair lady woman", 1], ["\u{1F9D1}\u200D\u{1F9B1}", "person: curly hair", "adult curly hair person", 1], ["\u{1F469}\u200D\u{1F9B3}", "woman: white hair", "adult lady white hair woman", 1], ["\u{1F9D1}\u200D\u{1F9B3}", "person: white hair", "adult person white hair", 1], ["\u{1F469}\u200D\u{1F9B2}", "woman: bald", "adult bald lady woman", 1], ["\u{1F9D1}\u200D\u{1F9B2}", "person: bald", "adult bald person", 1], ["\u{1F471}\u200D\u2640\uFE0F", "woman: blond hair", "blond blond-haired blonde hair woman", 1], ["\u{1F471}\u200D\u2642\uFE0F", "man: blond hair", "blond blond-haired hair man", 1], ["\u{1F9D3}", "older person", "adult elderly grandparent old person wise", 1], ["\u{1F474}", "old man", "adult bald elderly gramps grandfather grandpa man old wise", 1], ["\u{1F475}", "old woman", "adult elderly grandma grandmother granny lady old wise woman", 1], ["\u{1F64D}", "person frowning", "annoyed disappointed disgruntled disturbed frown frowning frustrated gesture irritated person", 1], ["\u{1F64D}\u200D\u2642\uFE0F", "man frowning", "annoyed disappointed disgruntled disturbed frown frowning frustrated gesture irritated man", 1], ["\u{1F64D}\u200D\u2640\uFE0F", "woman frowning", "annoyed disappointed disgruntled disturbed frown frowning frustrated gesture irritated upset", 1], ["\u{1F64E}", "person pouting", "disappointed downtrodden frown grimace person pouting scowl sulk upset whine", 1], ["\u{1F64E}\u200D\u2642\uFE0F", "man pouting", "disappointed downtrodden frown grimace man pouting scowl sulk upset whine", 1], ["\u{1F64E}\u200D\u2640\uFE0F", "woman pouting", "disappointed downtrodden frown grimace pouting scowl sulk upset whine woman", 1], ["\u{1F645}", "person gesturing NO", "NO forbidden gesture hand not person prohibit", 1], ["\u{1F645}\u200D\u2642\uFE0F", "man gesturing NO", "NO forbidden gesture hand man not prohibit", 1], ["\u{1F645}\u200D\u2640\uFE0F", "woman gesturing NO", "NO forbidden gesture hand not prohibit woman", 1], ["\u{1F646}", "person gesturing OK", "OK exercise gesture gesturing hand omg person", 1], ["\u{1F646}\u200D\u2642\uFE0F", "man gesturing OK", "OK exercise gesture gesturing hand man omg", 1], ["\u{1F646}\u200D\u2640\uFE0F", "woman gesturing OK", "OK exercise gesture gesturing hand omg woman", 1], ["\u{1F481}", "person tipping hand", "fetch flick flip gossip hand person sarcasm sarcastic sassy seriously", 1], ["\u{1F481}\u200D\u2642\uFE0F", "man tipping hand", "fetch flick flip gossip hand man sarcasm sarcastic sassy seriously", 1], ["\u{1F481}\u200D\u2640\uFE0F", "woman tipping hand", "fetch flick flip gossip hand sarcasm sarcastic sassy seriously tipping", 1], ["\u{1F64B}", "person raising hand", "gesture hand here know me person pick question raise raising", 1], ["\u{1F64B}\u200D\u2642\uFE0F", "man raising hand", "gesture hand here know man me pick question raise raising", 1], ["\u{1F64B}\u200D\u2640\uFE0F", "woman raising hand", "gesture hand here know me pick question raise raising woman", 1], ["\u{1F9CF}", "deaf person", "accessibility deaf ear gesture hear person", 1], ["\u{1F9CF}\u200D\u2642\uFE0F", "deaf man", "accessibility deaf ear gesture hear man", 1], ["\u{1F9CF}\u200D\u2640\uFE0F", "deaf woman", "accessibility deaf ear gesture hear woman", 1], ["\u{1F647}", "person bowing", "apology ask beg bow bowing favor forgive gesture meditate meditation", 1], ["\u{1F647}\u200D\u2642\uFE0F", "man bowing", "apology ask beg bow bowing favor forgive gesture man meditate", 1], ["\u{1F647}\u200D\u2640\uFE0F", "woman bowing", "apology ask beg bow bowing favor forgive gesture meditate meditation", 1], ["\u{1F926}", "person facepalming", "again bewilder disbelief exasperation facepalm no not oh omg person", 1], ["\u{1F926}\u200D\u2642\uFE0F", "man facepalming", "again bewilder disbelief exasperation facepalm man no not oh omg", 1], ["\u{1F926}\u200D\u2640\uFE0F", "woman facepalming", "again bewilder disbelief exasperation facepalm no not oh omg shock", 1], ["\u{1F937}", "person shrugging", "doubt dunno guess idk ignorance indifference knows maybe person shrug", 1], ["\u{1F937}\u200D\u2642\uFE0F", "man shrugging", "doubt dunno guess idk ignorance indifference knows man maybe shrug", 1], ["\u{1F937}\u200D\u2640\uFE0F", "woman shrugging", "doubt dunno guess idk ignorance indifference knows maybe shrug shrugging", 1], ["\u{1F9D1}\u200D\u2695\uFE0F", "health worker", "doctor health healthcare nurse therapist worker", 1], ["\u{1F468}\u200D\u2695\uFE0F", "man health worker", "doctor health healthcare man nurse therapist worker", 1], ["\u{1F469}\u200D\u2695\uFE0F", "woman health worker", "doctor health healthcare nurse therapist woman worker", 1], ["\u{1F9D1}\u200D\u{1F393}", "student", "graduate", 1], ["\u{1F468}\u200D\u{1F393}", "man student", "graduate man student", 1], ["\u{1F469}\u200D\u{1F393}", "woman student", "graduate student woman", 1], ["\u{1F9D1}\u200D\u{1F3EB}", "teacher", "instructor lecturer professor", 1], ["\u{1F468}\u200D\u{1F3EB}", "man teacher", "instructor lecturer man professor teacher", 1], ["\u{1F469}\u200D\u{1F3EB}", "woman teacher", "instructor lecturer professor teacher woman", 1], ["\u{1F9D1}\u200D\u2696\uFE0F", "judge", "justice law scales", 1], ["\u{1F468}\u200D\u2696\uFE0F", "man judge", "judge justice law man scales", 1], ["\u{1F469}\u200D\u2696\uFE0F", "woman judge", "judge justice law scales woman", 1], ["\u{1F9D1}\u200D\u{1F33E}", "farmer", "gardener rancher", 1], ["\u{1F468}\u200D\u{1F33E}", "man farmer", "farmer gardener man rancher", 1], ["\u{1F469}\u200D\u{1F33E}", "woman farmer", "farmer gardener rancher woman", 1], ["\u{1F9D1}\u200D\u{1F373}", "cook", "chef", 1], ["\u{1F468}\u200D\u{1F373}", "man cook", "chef cook man", 1], ["\u{1F469}\u200D\u{1F373}", "woman cook", "chef cook woman", 1], ["\u{1F9D1}\u200D\u{1F527}", "mechanic", "electrician plumber tradesperson", 1], ["\u{1F468}\u200D\u{1F527}", "man mechanic", "electrician man mechanic plumber tradesperson", 1], ["\u{1F469}\u200D\u{1F527}", "woman mechanic", "electrician mechanic plumber tradesperson woman", 1], ["\u{1F9D1}\u200D\u{1F3ED}", "factory worker", "assembly factory industrial worker", 1], ["\u{1F468}\u200D\u{1F3ED}", "man factory worker", "assembly factory industrial man worker", 1], ["\u{1F469}\u200D\u{1F3ED}", "woman factory worker", "assembly factory industrial woman worker", 1], ["\u{1F9D1}\u200D\u{1F4BC}", "office worker", "architect business manager office white-collar worker", 1], ["\u{1F468}\u200D\u{1F4BC}", "man office worker", "architect business man manager office white-collar worker", 1], ["\u{1F469}\u200D\u{1F4BC}", "woman office worker", "architect business manager office white-collar woman worker", 1], ["\u{1F9D1}\u200D\u{1F52C}", "scientist", "biologist chemist engineer mathematician physicist", 1], ["\u{1F468}\u200D\u{1F52C}", "man scientist", "biologist chemist engineer man mathematician physicist scientist", 1], ["\u{1F469}\u200D\u{1F52C}", "woman scientist", "biologist chemist engineer mathematician physicist scientist woman", 1], ["\u{1F9D1}\u200D\u{1F4BB}", "technologist", "coder computer developer inventor software", 1], ["\u{1F468}\u200D\u{1F4BB}", "man technologist", "coder computer developer inventor man software technologist", 1], ["\u{1F469}\u200D\u{1F4BB}", "woman technologist", "coder computer developer inventor software technologist woman", 1], ["\u{1F9D1}\u200D\u{1F3A4}", "singer", "actor entertainer rock rockstar star", 1], ["\u{1F468}\u200D\u{1F3A4}", "man singer", "actor entertainer man rock rockstar singer star", 1], ["\u{1F469}\u200D\u{1F3A4}", "woman singer", "actor entertainer rock rockstar singer star woman", 1], ["\u{1F9D1}\u200D\u{1F3A8}", "artist", "palette", 1], ["\u{1F468}\u200D\u{1F3A8}", "man artist", "artist man palette", 1], ["\u{1F469}\u200D\u{1F3A8}", "woman artist", "artist palette woman", 1], ["\u{1F9D1}\u200D\u2708\uFE0F", "pilot", "plane", 1], ["\u{1F468}\u200D\u2708\uFE0F", "man pilot", "man pilot plane", 1], ["\u{1F469}\u200D\u2708\uFE0F", "woman pilot", "pilot plane woman", 1], ["\u{1F9D1}\u200D\u{1F680}", "astronaut", "rocket space", 1], ["\u{1F468}\u200D\u{1F680}", "man astronaut", "astronaut man rocket space", 1], ["\u{1F469}\u200D\u{1F680}", "woman astronaut", "astronaut rocket space woman", 1], ["\u{1F9D1}\u200D\u{1F692}", "firefighter", "fire firetruck", 1], ["\u{1F468}\u200D\u{1F692}", "man firefighter", "fire firefighter firetruck man", 1], ["\u{1F469}\u200D\u{1F692}", "woman firefighter", "fire firefighter firetruck woman", 1], ["\u{1F46E}", "police officer", "apprehend arrest citation cop law officer over police pulled undercover", 1], ["\u{1F46E}\u200D\u2642\uFE0F", "man police officer", "apprehend arrest citation cop law man officer over police pulled", 1], ["\u{1F46E}\u200D\u2640\uFE0F", "woman police officer", "apprehend arrest citation cop law officer over police pulled undercover", 1], ["\u{1F575}\uFE0F", "detective", "sleuth spy", 1], ["\u{1F575}\uFE0F\u200D\u2642\uFE0F", "man detective", "detective man sleuth spy", 1], ["\u{1F575}\uFE0F\u200D\u2640\uFE0F", "woman detective", "detective sleuth spy woman", 1], ["\u{1F482}", "guard", "buckingham helmet london palace", 1], ["\u{1F482}\u200D\u2642\uFE0F", "man guard", "buckingham guard helmet london man palace", 1], ["\u{1F482}\u200D\u2640\uFE0F", "woman guard", "buckingham guard helmet london palace woman", 1], ["\u{1F977}", "ninja", "assassin fight fighter hidden person secret skills sly soldier stealth", 1], ["\u{1F477}", "construction worker", "build construction fix hardhat hat man person rebuild remodel repair", 1], ["\u{1F477}\u200D\u2642\uFE0F", "man construction worker", "build construction fix hardhat hat man rebuild remodel repair work", 1], ["\u{1F477}\u200D\u2640\uFE0F", "woman construction worker", "build construction fix hardhat hat man rebuild remodel repair woman", 1], ["\u{1FAC5}", "person with crown", "crown monarch noble person regal royal royalty", 1], ["\u{1F934}", "prince", "crown fairy fairytale fantasy king royal royalty tale", 1], ["\u{1F478}", "princess", "crown fairy fairytale fantasy queen royal royalty tale", 1], ["\u{1F473}", "person wearing turban", "person turban wearing", 1], ["\u{1F473}\u200D\u2642\uFE0F", "man wearing turban", "man turban wearing", 1], ["\u{1F473}\u200D\u2640\uFE0F", "woman wearing turban", "turban wearing woman", 1], ["\u{1F472}", "person with skullcap", "Chinese cap gua guapi hat mao person pi skullcap", 1], ["\u{1F9D5}", "woman with headscarf", "bandana head headscarf hijab kerchief mantilla tichel woman", 1], ["\u{1F935}", "person in tuxedo", "formal person tuxedo wedding", 1], ["\u{1F935}\u200D\u2642\uFE0F", "man in tuxedo", "formal groom man tuxedo wedding", 1], ["\u{1F935}\u200D\u2640\uFE0F", "woman in tuxedo", "formal tuxedo wedding woman", 1], ["\u{1F470}", "person with veil", "person veil wedding", 1], ["\u{1F470}\u200D\u2642\uFE0F", "man with veil", "man veil wedding", 1], ["\u{1F470}\u200D\u2640\uFE0F", "woman with veil", "bride veil wedding woman", 1], ["\u{1F930}", "pregnant woman", "pregnant woman", 1], ["\u{1FAC3}", "pregnant man", "belly bloated full man overeat pregnant", 1], ["\u{1FAC4}", "pregnant person", "belly bloated full overeat person pregnant stuffed", 1], ["\u{1F931}", "breast-feeding", "baby breast feeding mom mother nursing woman", 1], ["\u{1F469}\u200D\u{1F37C}", "woman feeding baby", "baby feed feeding mom mother nanny newborn nursing woman", 1], ["\u{1F468}\u200D\u{1F37C}", "man feeding baby", "baby dad father feed feeding man nanny newborn nursing", 1], ["\u{1F9D1}\u200D\u{1F37C}", "person feeding baby", "baby feed feeding nanny newborn nursing parent", 1], ["\u{1F47C}", "baby angel", "angel baby church face fairy fairytale fantasy tale", 1], ["\u{1F385}", "Santa Claus", "Christmas celebration claus fairy fantasy father holiday merry santa tale", 1], ["\u{1F936}", "Mrs. Claus", "Christmas Mrs celebration claus fairy fantasy holiday merry mother santa", 1], ["\u{1F9D1}\u200D\u{1F384}", "Mx Claus", "Christmas Mx celebration claus fairy fantasy holiday merry santa tale", 1], ["\u{1F9B8}", "superhero", "good hero superpower", 1], ["\u{1F9B8}\u200D\u2642\uFE0F", "man superhero", "good hero man superhero superpower", 1], ["\u{1F9B8}\u200D\u2640\uFE0F", "woman superhero", "good hero heroine superhero superpower woman", 1], ["\u{1F9B9}", "supervillain", "bad criminal evil superpower villain", 1], ["\u{1F9B9}\u200D\u2642\uFE0F", "man supervillain", "bad criminal evil man superpower supervillain villain", 1], ["\u{1F9B9}\u200D\u2640\uFE0F", "woman supervillain", "bad criminal evil superpower supervillain villain woman", 1], ["\u{1F9D9}", "mage", "fantasy magic play sorcerer sorceress sorcery spell summon witch wizard", 1], ["\u{1F9D9}\u200D\u2642\uFE0F", "man mage", "fantasy mage magic man play sorcerer sorceress sorcery spell summon", 1], ["\u{1F9D9}\u200D\u2640\uFE0F", "woman mage", "fantasy mage magic play sorcerer sorceress sorcery spell summon witch", 1], ["\u{1F9DA}", "fairy", "fairytale fantasy myth person pixie tale wings", 1], ["\u{1F9DA}\u200D\u2642\uFE0F", "man fairy", "Oberon Puck fairy fairytale fantasy man myth person pixie tale", 1], ["\u{1F9DA}\u200D\u2640\uFE0F", "woman fairy", "Titania fairy fairytale fantasy myth person pixie tale wings woman", 1], ["\u{1F9DB}", "vampire", "Dracula blood fangs halloween scary supernatural teeth undead", 1], ["\u{1F9DB}\u200D\u2642\uFE0F", "man vampire", "blood fangs halloween man scary supernatural teeth undead vampire", 1], ["\u{1F9DB}\u200D\u2640\uFE0F", "woman vampire", "blood fangs halloween scary supernatural teeth undead vampire woman", 1], ["\u{1F9DC}", "merperson", "creature fairytale folklore ocean sea siren trident", 1], ["\u{1F9DC}\u200D\u2642\uFE0F", "merman", "Neptune Poseidon Triton creature fairytale folklore ocean sea siren trident", 1], ["\u{1F9DC}\u200D\u2640\uFE0F", "mermaid", "creature fairytale folklore merwoman ocean sea siren trident", 1], ["\u{1F9DD}", "elf", "elves enchantment fantasy folklore magic magical myth", 1], ["\u{1F9DD}\u200D\u2642\uFE0F", "man elf", "elf elves enchantment fantasy folklore magic magical man myth", 1], ["\u{1F9DD}\u200D\u2640\uFE0F", "woman elf", "elf elves enchantment fantasy folklore magic magical myth woman", 1], ["\u{1F9DE}", "genie", "djinn fantasy jinn lamp myth rub wishes", 1], ["\u{1F9DE}\u200D\u2642\uFE0F", "man genie", "djinn fantasy genie jinn lamp man myth rub wishes", 1], ["\u{1F9DE}\u200D\u2640\uFE0F", "woman genie", "djinn fantasy genie jinn lamp myth rub wishes woman", 1], ["\u{1F9DF}", "zombie", "apocalypse dead halloween horror scary undead walking", 1], ["\u{1F9DF}\u200D\u2642\uFE0F", "man zombie", "apocalypse dead halloween horror man scary undead walking zombie", 1], ["\u{1F9DF}\u200D\u2640\uFE0F", "woman zombie", "apocalypse dead halloween horror scary undead walking woman zombie", 1], ["\u{1F9CC}", "troll", "fairy fantasy monster tale trolling", 1], ["\u{1FAC8}", "hairy creature", "bigfoot cryptid forest giant hairy sasquatch woodwose yeti", 1], ["\u{1F486}", "person getting massage", "face getting headache massage person relax relaxing salon soothe spa", 1], ["\u{1F486}\u200D\u2642\uFE0F", "man getting massage", "face getting headache man massage relax relaxing salon soothe spa", 1], ["\u{1F486}\u200D\u2640\uFE0F", "woman getting massage", "face getting headache massage relax relaxing salon soothe spa tension", 1], ["\u{1F487}", "person getting haircut", "barber beauty chop cosmetology cut groom hair haircut parlor person", 1], ["\u{1F487}\u200D\u2642\uFE0F", "man getting haircut", "barber beauty chop cosmetology cut groom hair haircut man parlor", 1], ["\u{1F487}\u200D\u2640\uFE0F", "woman getting haircut", "barber beauty chop cosmetology cut groom hair haircut parlor person", 1], ["\u{1F6B6}", "person walking", "amble gait hike man pace pedestrian person stride stroll walk", 1], ["\u{1F6B6}\u200D\u2642\uFE0F", "man walking", "amble gait hike man pace pedestrian stride stroll walk walking", 1], ["\u{1F6B6}\u200D\u2640\uFE0F", "woman walking", "amble gait hike man pace pedestrian stride stroll walk walking", 1], ["\u{1F6B6}\u200D\u27A1\uFE0F", "person walking: facing right", "amble facing gait hike man pace pedestrian person right stride", 1], ["\u{1F6B6}\u200D\u2640\uFE0F\u200D\u27A1\uFE0F", "woman walking: facing right", "amble facing gait hike man pace pedestrian right stride stroll", 1], ["\u{1F6B6}\u200D\u2642\uFE0F\u200D\u27A1\uFE0F", "man walking: facing right", "amble facing gait hike man pace pedestrian right stride stroll", 1], ["\u{1F9CD}", "person standing", "person stand standing", 1], ["\u{1F9CD}\u200D\u2642\uFE0F", "man standing", "man stand standing", 1], ["\u{1F9CD}\u200D\u2640\uFE0F", "woman standing", "stand standing woman", 1], ["\u{1F9CE}", "person kneeling", "kneel kneeling knees person", 1], ["\u{1F9CE}\u200D\u2642\uFE0F", "man kneeling", "kneel kneeling knees man", 1], ["\u{1F9CE}\u200D\u2640\uFE0F", "woman kneeling", "kneel kneeling knees woman", 1], ["\u{1F9CE}\u200D\u27A1\uFE0F", "person kneeling: facing right", "facing kneel kneeling knees person right", 1], ["\u{1F9CE}\u200D\u2640\uFE0F\u200D\u27A1\uFE0F", "woman kneeling: facing right", "facing kneel kneeling knees right woman", 1], ["\u{1F9CE}\u200D\u2642\uFE0F\u200D\u27A1\uFE0F", "man kneeling: facing right", "facing kneel kneeling knees man right", 1], ["\u{1F9D1}\u200D\u{1F9AF}", "person with white cane", "accessibility blind cane person probing white", 1], ["\u{1F9D1}\u200D\u{1F9AF}\u200D\u27A1\uFE0F", "person with white cane: facing right", "accessibility blind cane facing person probing right white", 1], ["\u{1F468}\u200D\u{1F9AF}", "man with white cane", "accessibility blind cane man probing white", 1], ["\u{1F468}\u200D\u{1F9AF}\u200D\u27A1\uFE0F", "man with white cane: facing right", "accessibility blind cane facing man probing right white", 1], ["\u{1F469}\u200D\u{1F9AF}", "woman with white cane", "accessibility blind cane probing white woman", 1], ["\u{1F469}\u200D\u{1F9AF}\u200D\u27A1\uFE0F", "woman with white cane: facing right", "accessibility blind cane facing probing right white woman", 1], ["\u{1F9D1}\u200D\u{1F9BC}", "person in motorized wheelchair", "accessibility motorized person wheelchair", 1], ["\u{1F9D1}\u200D\u{1F9BC}\u200D\u27A1\uFE0F", "person in motorized wheelchair: facing right", "accessibility facing motorized person right wheelchair", 1], ["\u{1F468}\u200D\u{1F9BC}", "man in motorized wheelchair", "accessibility man motorized wheelchair", 1], ["\u{1F468}\u200D\u{1F9BC}\u200D\u27A1\uFE0F", "man in motorized wheelchair: facing right", "accessibility facing man motorized right wheelchair", 1], ["\u{1F469}\u200D\u{1F9BC}", "woman in motorized wheelchair", "accessibility motorized wheelchair woman", 1], ["\u{1F469}\u200D\u{1F9BC}\u200D\u27A1\uFE0F", "woman in motorized wheelchair: facing right", "accessibility facing motorized right wheelchair woman", 1], ["\u{1F9D1}\u200D\u{1F9BD}", "person in manual wheelchair", "accessibility manual person wheelchair", 1], ["\u{1F9D1}\u200D\u{1F9BD}\u200D\u27A1\uFE0F", "person in manual wheelchair: facing right", "accessibility facing manual person right wheelchair", 1], ["\u{1F468}\u200D\u{1F9BD}", "man in manual wheelchair", "accessibility man manual wheelchair", 1], ["\u{1F468}\u200D\u{1F9BD}\u200D\u27A1\uFE0F", "man in manual wheelchair: facing right", "accessibility facing man manual right wheelchair", 1], ["\u{1F469}\u200D\u{1F9BD}", "woman in manual wheelchair", "accessibility manual wheelchair woman", 1], ["\u{1F469}\u200D\u{1F9BD}\u200D\u27A1\uFE0F", "woman in manual wheelchair: facing right", "accessibility facing manual right wheelchair woman", 1], ["\u{1F3C3}", "person running", "fast hurry marathon move person quick race racing run rush", 1], ["\u{1F3C3}\u200D\u2642\uFE0F", "man running", "fast hurry man marathon move quick race racing run rush", 1], ["\u{1F3C3}\u200D\u2640\uFE0F", "woman running", "fast hurry marathon move quick race racing run rush speed", 1], ["\u{1F3C3}\u200D\u27A1\uFE0F", "person running: facing right", "facing fast hurry marathon move person quick race racing right", 1], ["\u{1F3C3}\u200D\u2640\uFE0F\u200D\u27A1\uFE0F", "woman running: facing right", "facing fast hurry marathon move quick race racing right run", 1], ["\u{1F3C3}\u200D\u2642\uFE0F\u200D\u27A1\uFE0F", "man running: facing right", "facing fast hurry man marathon move quick race racing right", 1], ["\u{1F9D1}\u200D\u{1FA70}", "ballet dancer", "ballet dancer", 1], ["\u{1F483}", "woman dancing", "dance dancer dancing elegant festive flair flamenco groove let\u2019s salsa", 1], ["\u{1F57A}", "man dancing", "dance dancer dancing elegant festive flair flamenco groove let\u2019s man", 1], ["\u{1F574}\uFE0F", "person in suit levitating", "business levitating person suit", 1], ["\u{1F46F}", "people with bunny ears", "bestie bff bunny counterpart dancer double ear identical pair party", 1], ["\u{1F46F}\u200D\u2642\uFE0F", "men with bunny ears", "bestie bff bunny counterpart dancer double ear identical men pair", 1], ["\u{1F46F}\u200D\u2640\uFE0F", "women with bunny ears", "bestie bff bunny counterpart dancer double ear identical pair party", 1], ["\u{1F9D6}", "person in steamy room", "day luxurious pamper person relax room sauna spa steam steambath", 1], ["\u{1F9D6}\u200D\u2642\uFE0F", "man in steamy room", "day luxurious man pamper relax room sauna spa steam steambath", 1], ["\u{1F9D6}\u200D\u2640\uFE0F", "woman in steamy room", "day luxurious pamper relax room sauna spa steam steambath unwind", 1], ["\u{1F9D7}", "person climbing", "climb climber climbing mountain person rock scale up", 1], ["\u{1F9D7}\u200D\u2642\uFE0F", "man climbing", "climb climber climbing man mountain rock scale up", 1], ["\u{1F9D7}\u200D\u2640\uFE0F", "woman climbing", "climb climber climbing mountain rock scale up woman", 1], ["\u{1F93A}", "person fencing", "fencer fencing person sword", 1], ["\u{1F3C7}", "horse racing", "horse jockey racehorse racing riding sport", 1], ["\u26F7\uFE0F", "skier", "ski snow", 1], ["\u{1F3C2}", "snowboarder", "ski snow snowboard sport", 1], ["\u{1F3CC}\uFE0F", "person golfing", "ball birdie caddy driving golf golfing green person pga putt", 1], ["\u{1F3CC}\uFE0F\u200D\u2642\uFE0F", "man golfing", "ball birdie caddy driving golf golfing green man pga putt", 1], ["\u{1F3CC}\uFE0F\u200D\u2640\uFE0F", "woman golfing", "ball birdie caddy driving golf golfing green pga putt range", 1], ["\u{1F3C4}", "person surfing", "beach ocean person sport surf surfer surfing swell waves", 1], ["\u{1F3C4}\u200D\u2642\uFE0F", "man surfing", "beach man ocean sport surf surfer surfing swell waves", 1], ["\u{1F3C4}\u200D\u2640\uFE0F", "woman surfing", "beach ocean person sport surf surfer surfing swell waves", 1], ["\u{1F6A3}", "person rowing boat", "boat canoe cruise fishing lake oar paddle person raft river", 1], ["\u{1F6A3}\u200D\u2642\uFE0F", "man rowing boat", "boat canoe cruise fishing lake man oar paddle raft river", 1], ["\u{1F6A3}\u200D\u2640\uFE0F", "woman rowing boat", "boat canoe cruise fishing lake oar paddle raft river row", 1], ["\u{1F3CA}", "person swimming", "freestyle person sport swim swimmer swimming triathlon", 1], ["\u{1F3CA}\u200D\u2642\uFE0F", "man swimming", "freestyle man sport swim swimmer swimming triathlon", 1], ["\u{1F3CA}\u200D\u2640\uFE0F", "woman swimming", "freestyle man sport swim swimmer swimming triathlon", 1], ["\u26F9\uFE0F", "person bouncing ball", "athletic ball basketball bouncing championship dribble net person player throw", 1], ["\u26F9\uFE0F\u200D\u2642\uFE0F", "man bouncing ball", "athletic ball basketball bouncing championship dribble man net player throw", 1], ["\u26F9\uFE0F\u200D\u2640\uFE0F", "woman bouncing ball", "athletic ball basketball bouncing championship dribble net player throw woman", 1], ["\u{1F3CB}\uFE0F", "person lifting weights", "barbell bodybuilder deadlift lifter lifting person powerlifting weight weightlifter weights", 1], ["\u{1F3CB}\uFE0F\u200D\u2642\uFE0F", "man lifting weights", "barbell bodybuilder deadlift lifter lifting man powerlifting weight weightlifter weights", 1], ["\u{1F3CB}\uFE0F\u200D\u2640\uFE0F", "woman lifting weights", "barbell bodybuilder deadlift lifter lifting powerlifting weight weightlifter weights woman", 1], ["\u{1F6B4}", "person biking", "bicycle bicyclist bike biking cycle cyclist person riding sport", 1], ["\u{1F6B4}\u200D\u2642\uFE0F", "man biking", "bicycle bicyclist bike biking cycle cyclist man riding sport", 1], ["\u{1F6B4}\u200D\u2640\uFE0F", "woman biking", "bicycle bicyclist bike biking cycle cyclist riding sport woman", 1], ["\u{1F6B5}", "person mountain biking", "bicycle bicyclist bike biking cycle cyclist mountain person riding sport", 1], ["\u{1F6B5}\u200D\u2642\uFE0F", "man mountain biking", "bicycle bicyclist bike biking cycle cyclist man mountain riding sport", 1], ["\u{1F6B5}\u200D\u2640\uFE0F", "woman mountain biking", "bicycle bicyclist bike biking cycle cyclist mountain riding sport woman", 1], ["\u{1F938}", "person cartwheeling", "active cartwheel cartwheeling excited flip gymnastics happy person somersault", 1], ["\u{1F938}\u200D\u2642\uFE0F", "man cartwheeling", "active cartwheel cartwheeling excited flip gymnastics happy man somersault", 1], ["\u{1F938}\u200D\u2640\uFE0F", "woman cartwheeling", "active cartwheel cartwheeling excited flip gymnastics happy somersault woman", 1], ["\u{1F93C}", "people wrestling", "combat duel grapple people ring tournament wrestle wrestling", 1], ["\u{1F93C}\u200D\u2642\uFE0F", "men wrestling", "combat duel grapple men ring tournament wrestle wrestling", 1], ["\u{1F93C}\u200D\u2640\uFE0F", "women wrestling", "combat duel grapple ring tournament women wrestle wrestling", 1], ["\u{1F93D}", "person playing water polo", "person playing polo sport swimming water waterpolo", 1], ["\u{1F93D}\u200D\u2642\uFE0F", "man playing water polo", "man playing polo sport swimming water waterpolo", 1], ["\u{1F93D}\u200D\u2640\uFE0F", "woman playing water polo", "playing polo sport swimming water waterpolo woman", 1], ["\u{1F93E}", "person playing handball", "athletics ball catch chuck handball hurl lob person pitch playing", 1], ["\u{1F93E}\u200D\u2642\uFE0F", "man playing handball", "athletics ball catch chuck handball hurl lob man pitch playing", 1], ["\u{1F93E}\u200D\u2640\uFE0F", "woman playing handball", "athletics ball catch chuck handball hurl lob pitch playing sport", 1], ["\u{1F939}", "person juggling", "act balance balancing handle juggle juggling manage multitask person skill", 1], ["\u{1F939}\u200D\u2642\uFE0F", "man juggling", "act balance balancing handle juggle juggling man manage multitask skill", 1], ["\u{1F939}\u200D\u2640\uFE0F", "woman juggling", "act balance balancing handle juggle juggling manage multitask skill woman", 1], ["\u{1F9D8}", "person in lotus position", "cross legged legs lotus meditation peace person position relax serenity", 1], ["\u{1F9D8}\u200D\u2642\uFE0F", "man in lotus position", "cross legged legs lotus man meditation peace position relax serenity", 1], ["\u{1F9D8}\u200D\u2640\uFE0F", "woman in lotus position", "cross legged legs lotus meditation peace position relax serenity woman", 1], ["\u{1F6C0}", "person taking bath", "bath bathtub person taking tub", 1], ["\u{1F6CC}", "person in bed", "bed bedtime good goodnight hotel nap night person sleep tired", 1], ["\u{1F9D1}\u200D\u{1F91D}\u200D\u{1F9D1}", "people holding hands", "bae bestie bff couple dating flirt friends hand hold people", 1], ["\u{1F46D}", "women holding hands", "bae bestie bff couple dating flirt friends girls hand hold", 1], ["\u{1F46B}", "woman and man holding hands", "bae bestie bff couple dating flirt friends hand hold man", 1], ["\u{1F46C}", "men holding hands", "bae bestie bff boys brothers couple dating flirt friends hand", 1], ["\u{1F48F}", "kiss", "anniversary babe bae couple date dating heart love mwah person", 1], ["\u{1F469}\u200D\u2764\uFE0F\u200D\u{1F48B}\u200D\u{1F468}", "kiss: woman, man", "anniversary babe bae couple date dating heart kiss love man", 1], ["\u{1F468}\u200D\u2764\uFE0F\u200D\u{1F48B}\u200D\u{1F468}", "kiss: man, man", "anniversary babe bae couple date dating heart kiss love man", 1], ["\u{1F469}\u200D\u2764\uFE0F\u200D\u{1F48B}\u200D\u{1F469}", "kiss: woman, woman", "anniversary babe bae couple date dating heart kiss love mwah", 1], ["\u{1F491}", "couple with heart", "anniversary babe bae couple dating heart kiss love person relationship", 1], ["\u{1F469}\u200D\u2764\uFE0F\u200D\u{1F468}", "couple with heart: woman, man", "anniversary babe bae couple dating heart kiss love man person", 1], ["\u{1F468}\u200D\u2764\uFE0F\u200D\u{1F468}", "couple with heart: man, man", "anniversary babe bae couple dating heart kiss love man person", 1], ["\u{1F469}\u200D\u2764\uFE0F\u200D\u{1F469}", "couple with heart: woman, woman", "anniversary babe bae couple dating heart kiss love person relationship", 1], ["\u{1F468}\u200D\u{1F469}\u200D\u{1F466}", "family: man, woman, boy", "boy child family man woman", 1], ["\u{1F468}\u200D\u{1F469}\u200D\u{1F467}", "family: man, woman, girl", "child family girl man woman", 1], ["\u{1F468}\u200D\u{1F469}\u200D\u{1F467}\u200D\u{1F466}", "family: man, woman, girl, boy", "boy child family girl man woman", 1], ["\u{1F468}\u200D\u{1F469}\u200D\u{1F466}\u200D\u{1F466}", "family: man, woman, boy, boy", "boy child family man woman", 1], ["\u{1F468}\u200D\u{1F469}\u200D\u{1F467}\u200D\u{1F467}", "family: man, woman, girl, girl", "child family girl man woman", 1], ["\u{1F468}\u200D\u{1F468}\u200D\u{1F466}", "family: man, man, boy", "boy child family man", 1], ["\u{1F468}\u200D\u{1F468}\u200D\u{1F467}", "family: man, man, girl", "child family girl man", 1], ["\u{1F468}\u200D\u{1F468}\u200D\u{1F467}\u200D\u{1F466}", "family: man, man, girl, boy", "boy child family girl man", 1], ["\u{1F468}\u200D\u{1F468}\u200D\u{1F466}\u200D\u{1F466}", "family: man, man, boy, boy", "boy child family man", 1], ["\u{1F468}\u200D\u{1F468}\u200D\u{1F467}\u200D\u{1F467}", "family: man, man, girl, girl", "child family girl man", 1], ["\u{1F469}\u200D\u{1F469}\u200D\u{1F466}", "family: woman, woman, boy", "boy child family woman", 1], ["\u{1F469}\u200D\u{1F469}\u200D\u{1F467}", "family: woman, woman, girl", "child family girl woman", 1], ["\u{1F469}\u200D\u{1F469}\u200D\u{1F467}\u200D\u{1F466}", "family: woman, woman, girl, boy", "boy child family girl woman", 1], ["\u{1F469}\u200D\u{1F469}\u200D\u{1F466}\u200D\u{1F466}", "family: woman, woman, boy, boy", "boy child family woman", 1], ["\u{1F469}\u200D\u{1F469}\u200D\u{1F467}\u200D\u{1F467}", "family: woman, woman, girl, girl", "child family girl woman", 1], ["\u{1F468}\u200D\u{1F466}", "family: man, boy", "boy child family man", 1], ["\u{1F468}\u200D\u{1F466}\u200D\u{1F466}", "family: man, boy, boy", "boy child family man", 1], ["\u{1F468}\u200D\u{1F467}", "family: man, girl", "child family girl man", 1], ["\u{1F468}\u200D\u{1F467}\u200D\u{1F466}", "family: man, girl, boy", "boy child family girl man", 1], ["\u{1F468}\u200D\u{1F467}\u200D\u{1F467}", "family: man, girl, girl", "child family girl man", 1], ["\u{1F469}\u200D\u{1F466}", "family: woman, boy", "boy child family woman", 1], ["\u{1F469}\u200D\u{1F466}\u200D\u{1F466}", "family: woman, boy, boy", "boy child family woman", 1], ["\u{1F469}\u200D\u{1F467}", "family: woman, girl", "child family girl woman", 1], ["\u{1F469}\u200D\u{1F467}\u200D\u{1F466}", "family: woman, girl, boy", "boy child family girl woman", 1], ["\u{1F469}\u200D\u{1F467}\u200D\u{1F467}", "family: woman, girl, girl", "child family girl woman", 1], ["\u{1F5E3}\uFE0F", "speaking head", "face head silhouette speak speaking", 1], ["\u{1F464}", "bust in silhouette", "bust mysterious shadow silhouette", 1], ["\u{1F465}", "busts in silhouette", "bff bust busts everyone friend friends people silhouette", 1], ["\u{1FAC2}", "people hugging", "comfort embrace farewell friendship goodbye hello hug hugging love people", 1], ["\u{1F46A}", "family", "child", 1], ["\u{1F9D1}\u200D\u{1F9D1}\u200D\u{1F9D2}", "family: adult, adult, child", "adult child family", 1], ["\u{1F9D1}\u200D\u{1F9D1}\u200D\u{1F9D2}\u200D\u{1F9D2}", "family: adult, adult, child, child", "adult child family", 1], ["\u{1F9D1}\u200D\u{1F9D2}", "family: adult, child", "adult child family", 1], ["\u{1F9D1}\u200D\u{1F9D2}\u200D\u{1F9D2}", "family: adult, child, child", "adult child family", 1], ["\u{1F463}", "footprints", "barefoot clothing footprint omw print walk", 1], ["\u{1FAC6}", "fingerprint", "clue crime detective forensics identity mystery print safety trace", 1], ["\u{1F435}", "monkey face", "animal banana face monkey", 3], ["\u{1F412}", "monkey", "animal banana", 3], ["\u{1F98D}", "gorilla", "animal", 3], ["\u{1F9A7}", "orangutan", "animal ape monkey", 3], ["\u{1F436}", "dog face", "adorbs animal dog face pet puppies puppy", 3], ["\u{1F415}", "dog", "animal animals dogs pet", 3], ["\u{1F9AE}", "guide dog", "accessibility animal blind dog guide", 3], ["\u{1F415}\u200D\u{1F9BA}", "service dog", "accessibility animal assistance dog service", 3], ["\u{1F429}", "poodle", "animal dog fluffy", 3], ["\u{1F43A}", "wolf", "animal face", 3], ["\u{1F98A}", "fox", "animal face", 3], ["\u{1F99D}", "raccoon", "animal curious sly", 3], ["\u{1F431}", "cat face", "animal cat face kitten kitty pet", 3], ["\u{1F408}", "cat", "animal animals cats kitten pet", 3], ["\u{1F408}\u200D\u2B1B", "black cat", "animal black cat feline halloween meow unlucky", 3], ["\u{1F981}", "lion", "Leo alpha animal face mane order rawr roar safari strong", 3], ["\u{1F42F}", "tiger face", "animal big cat face predator tiger", 3], ["\u{1F405}", "tiger", "animal big cat predator zoo", 3], ["\u{1F406}", "leopard", "animal big cat predator zoo", 3], ["\u{1F434}", "horse face", "animal dressage equine face farm horse horses", 3], ["\u{1FACE}", "moose", "alces animal antlers elk mammal", 3], ["\u{1FACF}", "donkey", "animal ass burro hinny mammal mule stubborn", 3], ["\u{1F40E}", "horse", "animal equestrian farm racehorse racing", 3], ["\u{1F984}", "unicorn", "face", 3], ["\u{1F993}", "zebra", "animal stripe", 3], ["\u{1F98C}", "deer", "animal", 3], ["\u{1F9AC}", "bison", "animal buffalo herd wisent", 3], ["\u{1F42E}", "cow face", "animal cow face farm milk moo", 3], ["\u{1F402}", "ox", "Taurus animal animals bull farm zodiac", 3], ["\u{1F403}", "water buffalo", "animal buffalo water zoo", 3], ["\u{1F404}", "cow", "animal animals farm milk moo", 3], ["\u{1F437}", "pig face", "animal bacon face farm pig pork", 3], ["\u{1F416}", "pig", "animal bacon farm pork sow", 3], ["\u{1F417}", "boar", "animal pig", 3], ["\u{1F43D}", "pig nose", "animal face farm nose pig smell snout", 3], ["\u{1F40F}", "ram", "Aries animal horns male sheep zodiac zoo", 3], ["\u{1F411}", "ewe", "animal baa farm female fluffy lamb sheep wool", 3], ["\u{1F410}", "goat", "Capricorn animal farm milk zodiac", 3], ["\u{1F42A}", "camel", "animal desert dromedary hump one", 3], ["\u{1F42B}", "two-hump camel", "animal bactrian camel desert hump two two-hump", 3], ["\u{1F999}", "llama", "alpaca animal guanaco vicu\xF1a wool", 3], ["\u{1F992}", "giraffe", "animal spots", 3], ["\u{1F418}", "elephant", "animal", 3], ["\u{1F9A3}", "mammoth", "animal extinction large tusk wooly", 3], ["\u{1F98F}", "rhinoceros", "animal", 3], ["\u{1F99B}", "hippopotamus", "animal hippo", 3], ["\u{1F42D}", "mouse face", "animal face mouse", 3], ["\u{1F401}", "mouse", "animal animals", 3], ["\u{1F400}", "rat", "animal", 3], ["\u{1F439}", "hamster", "animal face pet", 3], ["\u{1F430}", "rabbit face", "animal bunny face pet rabbit", 3], ["\u{1F407}", "rabbit", "animal bunny pet", 3], ["\u{1F43F}\uFE0F", "chipmunk", "animal squirrel", 3], ["\u{1F9AB}", "beaver", "animal dam teeth", 3], ["\u{1F994}", "hedgehog", "animal spiny", 3], ["\u{1F987}", "bat", "animal vampire", 3], ["\u{1F43B}", "bear", "animal face grizzly growl honey", 3], ["\u{1F43B}\u200D\u2744\uFE0F", "polar bear", "animal arctic bear polar white", 3], ["\u{1F428}", "koala", "animal australia bear down face marsupial under", 3], ["\u{1F43C}", "panda", "animal bamboo face", 3], ["\u{1F9A5}", "sloth", "lazy slow", 3], ["\u{1F9A6}", "otter", "animal fishing playful", 3], ["\u{1F9A8}", "skunk", "animal stink", 3], ["\u{1F998}", "kangaroo", "animal joey jump marsupial", 3], ["\u{1F9A1}", "badger", "animal honey pester", 3], ["\u{1F43E}", "paw prints", "feet paw paws print prints", 3], ["\u{1F983}", "turkey", "bird gobble thanksgiving", 3], ["\u{1F414}", "chicken", "animal bird ornithology", 3], ["\u{1F413}", "rooster", "animal bird ornithology", 3], ["\u{1F423}", "hatching chick", "animal baby bird chick egg hatching", 3], ["\u{1F424}", "baby chick", "animal baby bird chick ornithology", 3], ["\u{1F425}", "front-facing baby chick", "animal baby bird chick front-facing newborn ornithology", 3], ["\u{1F426}", "bird", "animal ornithology", 3], ["\u{1F427}", "penguin", "animal antarctica bird ornithology", 3], ["\u{1F54A}\uFE0F", "dove", "bird fly ornithology peace", 3], ["\u{1F985}", "eagle", "animal bird ornithology", 3], ["\u{1F986}", "duck", "animal bird ornithology", 3], ["\u{1F9A2}", "swan", "animal bird cygnet duckling ornithology ugly", 3], ["\u{1F989}", "owl", "animal bird ornithology wise", 3], ["\u{1F9A4}", "dodo", "animal bird extinction large ornithology", 3], ["\u{1FAB6}", "feather", "bird flight light plumage", 3], ["\u{1F9A9}", "flamingo", "animal bird flamboyant ornithology tropical", 3], ["\u{1F99A}", "peacock", "animal bird colorful ornithology ostentatious peahen pretty proud", 3], ["\u{1F99C}", "parrot", "animal bird ornithology pirate talk", 3], ["\u{1FABD}", "wing", "angelic ascend aviation bird fly flying heavenly mythology soar", 3], ["\u{1F426}\u200D\u2B1B", "black bird", "animal beak bird black caw corvid crow ornithology raven rook", 3], ["\u{1FABF}", "goose", "animal bird duck flock fowl gaggle gander geese honk ornithology", 3], ["\u{1F426}\u200D\u{1F525}", "phoenix", "ascend ascension emerge fantasy firebird glory immortal rebirth reincarnation reinvent", 3], ["\u{1F438}", "frog", "animal face", 3], ["\u{1F40A}", "crocodile", "animal zoo", 3], ["\u{1F422}", "turtle", "animal terrapin tortoise", 3], ["\u{1F98E}", "lizard", "animal reptile", 3], ["\u{1F40D}", "snake", "Ophiuchus animal bearer serpent zodiac", 3], ["\u{1F432}", "dragon face", "animal dragon face fairy fairytale tale", 3], ["\u{1F409}", "dragon", "animal fairy fairytale knights tale", 3], ["\u{1F995}", "sauropod", "brachiosaurus brontosaurus dinosaur diplodocus", 3], ["\u{1F996}", "T-Rex", "Rex T Tyrannosaurus dinosaur", 3], ["\u{1F433}", "spouting whale", "animal beach face ocean spouting whale", 3], ["\u{1F40B}", "whale", "animal beach ocean", 3], ["\u{1F42C}", "dolphin", "animal beach flipper ocean", 3], ["\u{1FACD}", "orca", "marine ocean whale", 3], ["\u{1F9AD}", "seal", "animal lion ocean sea", 3], ["\u{1F41F}", "fish", "Pisces animal dinner fishes fishing zodiac", 3], ["\u{1F420}", "tropical fish", "animal fish fishes tropical", 3], ["\u{1F421}", "blowfish", "animal fish", 3], ["\u{1F988}", "shark", "animal fish", 3], ["\u{1F419}", "octopus", "animal creature ocean", 3], ["\u{1F41A}", "spiral shell", "animal beach conch sea shell spiral", 3], ["\u{1FAB8}", "coral", "change climate ocean reef sea", 3], ["\u{1FABC}", "jellyfish", "animal aquarium burn invertebrate jelly life marine ocean ouch plankton", 3], ["\u{1F980}", "crab", "Cancer zodiac", 3], ["\u{1F99E}", "lobster", "animal bisque claws seafood", 3], ["\u{1F990}", "shrimp", "food shellfish small", 3], ["\u{1F991}", "squid", "animal food mollusk", 3], ["\u{1F9AA}", "oyster", "diving pearl", 3], ["\u{1F40C}", "snail", "animal escargot garden nature slug", 3], ["\u{1F98B}", "butterfly", "insect pretty", 3], ["\u{1FACC}", "monarch butterfly", "caterpillar change fragile hope insect metamorphosis migration transformation", 3], ["\u{1F41B}", "bug", "animal garden insect", 3], ["\u{1F41C}", "ant", "animal garden insect", 3], ["\u{1F41D}", "honeybee", "animal bee bumblebee honey insect nature spring", 3], ["\u{1FAB2}", "beetle", "animal bug insect", 3], ["\u{1F41E}", "lady beetle", "animal beetle garden insect lady ladybird ladybug nature", 3], ["\u{1F997}", "cricket", "Orthoptera animal bug grasshopper insect", 3], ["\u{1FAB3}", "cockroach", "animal insect pest roach", 3], ["\u{1F577}\uFE0F", "spider", "animal insect", 3], ["\u{1F578}\uFE0F", "spider web", "spider web", 3], ["\u{1F982}", "scorpion", "Scorpio Scorpius zodiac", 3], ["\u{1F99F}", "mosquito", "bite disease fever insect malaria pest virus", 3], ["\u{1FAB0}", "fly", "animal disease insect maggot pest rotting", 3], ["\u{1FAB1}", "worm", "animal annelid earthworm parasite", 3], ["\u{1F9A0}", "microbe", "amoeba bacteria science virus", 3], ["\u{1F490}", "bouquet", "anniversary birthday date flower love plant romance", 3], ["\u{1F338}", "cherry blossom", "blossom cherry flower plant spring springtime", 3], ["\u{1F4AE}", "white flower", "flower white", 3], ["\u{1FAB7}", "lotus", "Buddhism Hinduism beauty calm flower peace purity serenity", 3], ["\u{1F3F5}\uFE0F", "rosette", "plant", 3], ["\u{1F339}", "rose", "beauty elegant flower love plant red valentine", 3], ["\u{1F940}", "wilted flower", "dying flower wilted", 3], ["\u{1F33A}", "hibiscus", "flower plant", 3], ["\u{1F33B}", "sunflower", "flower outdoors plant sun", 3], ["\u{1F33C}", "blossom", "buttercup dandelion flower plant", 3], ["\u{1F337}", "tulip", "blossom flower growth plant", 3], ["\u{1FABB}", "hyacinth", "bloom bluebonnet flower indigo lavender lilac lupine plant purple shrub", 3], ["\u{1F331}", "seedling", "plant sapling sprout young", 3], ["\u{1FAB4}", "potted plant", "decor grow house nurturing plant pot potted", 3], ["\u{1F332}", "evergreen tree", "christmas evergreen forest pine tree", 3], ["\u{1F333}", "deciduous tree", "deciduous forest green habitat shedding tree", 3], ["\u{1F334}", "palm tree", "beach palm plant tree tropical", 3], ["\u{1F335}", "cactus", "desert drought nature plant", 3], ["\u{1F33E}", "sheaf of rice", "ear grain grains plant rice sheaf", 3], ["\u{1F33F}", "herb", "leaf plant", 3], ["\u2618\uFE0F", "shamrock", "irish plant", 3], ["\u{1F340}", "four leaf clover", "4 clover four four-leaf irish leaf lucky plant", 3], ["\u{1F341}", "maple leaf", "falling leaf maple", 3], ["\u{1F342}", "fallen leaf", "autumn fall fallen falling leaf", 3], ["\u{1F343}", "leaf fluttering in wind", "blow flutter fluttering leaf wind", 3], ["\u{1FAB9}", "empty nest", "branch empty home nest nesting", 3], ["\u{1FABA}", "nest with eggs", "bird branch egg eggs nest nesting", 3], ["\u{1F344}", "mushroom", "fungus toadstool", 3], ["\u{1FABE}", "leafless tree", "bare barren branches dead drought leafless tree trunk winter wood", 3], ["\u{1F347}", "grapes", "Dionysus fruit grape", 4], ["\u{1F348}", "melon", "cantaloupe fruit", 4], ["\u{1F349}", "watermelon", "fruit", 4], ["\u{1F34A}", "tangerine", "c citrus fruit nectarine orange vitamin", 4], ["\u{1F34B}", "lemon", "citrus fruit sour", 4], ["\u{1F34B}\u200D\u{1F7E9}", "lime", "acidity citrus cocktail fruit garnish key margarita mojito refreshing salsa", 4], ["\u{1F34C}", "banana", "fruit potassium", 4], ["\u{1F34D}", "pineapple", "colada fruit pina tropical", 4], ["\u{1F96D}", "mango", "food fruit tropical", 4], ["\u{1F34E}", "red apple", "apple diet food fruit health red ripe", 4], ["\u{1F34F}", "green apple", "apple fruit green", 4], ["\u{1F350}", "pear", "fruit", 4], ["\u{1F351}", "peach", "fruit", 4], ["\u{1F352}", "cherries", "berries cherry fruit red", 4], ["\u{1F353}", "strawberry", "berry fruit", 4], ["\u{1FAD0}", "blueberries", "berries berry bilberry blue blueberry food fruit", 4], ["\u{1F95D}", "kiwi fruit", "food fruit kiwi", 4], ["\u{1F345}", "tomato", "food fruit vegetable", 4], ["\u{1FAD2}", "olive", "food", 4], ["\u{1F965}", "coconut", "colada palm pi\xF1a", 4], ["\u{1F951}", "avocado", "food fruit", 4], ["\u{1F346}", "eggplant", "aubergine vegetable", 4], ["\u{1F954}", "potato", "food vegetable", 4], ["\u{1F955}", "carrot", "food vegetable", 4], ["\u{1F33D}", "ear of corn", "corn crops ear farm maize maze", 4], ["\u{1F336}\uFE0F", "hot pepper", "hot pepper", 4], ["\u{1FAD1}", "bell pepper", "bell capsicum food pepper vegetable", 4], ["\u{1F952}", "cucumber", "food pickle vegetable", 4], ["\u{1FADD}", "pickle", "brine condiment cucumber ferment gherkin relish trouble", 4], ["\u{1F96C}", "leafy green", "bok burgers cabbage choy green kale leafy lettuce salad", 4], ["\u{1F966}", "broccoli", "cabbage wild", 4], ["\u{1F9C4}", "garlic", "flavoring", 4], ["\u{1F9C5}", "onion", "flavoring", 4], ["\u{1F95C}", "peanuts", "food nut peanut vegetable", 4], ["\u{1FAD8}", "beans", "food kidney legume small", 4], ["\u{1F330}", "chestnut", "almond plant", 4], ["\u{1FADA}", "ginger root", "beer ginger health herb natural root spice", 4], ["\u{1FADB}", "pea pod", "beans beanstalk edamame legume pea pod soybean vegetable veggie", 4], ["\u{1F344}\u200D\u{1F7EB}", "brown mushroom", "food fungi fungus mushroom nature pizza portobello shiitake shroom spore", 4], ["\u{1FADC}", "root vegetable", "beet food garden radish root salad turnip vegetable vegetarian", 4], ["\u{1F35E}", "bread", "carbs food grain loaf restaurant toast wheat", 4], ["\u{1F950}", "croissant", "bread breakfast crescent food french roll", 4], ["\u{1F956}", "baguette bread", "baguette bread food french", 4], ["\u{1FAD3}", "flatbread", "arepa bread food gordita lavash naan pita", 4], ["\u{1F968}", "pretzel", "convoluted twisted", 4], ["\u{1F96F}", "bagel", "bakery bread breakfast schmear", 4], ["\u{1F95E}", "pancakes", "breakfast cr\xEApe food hotcake pancake", 4], ["\u{1F9C7}", "waffle", "breakfast indecisive iron", 4], ["\u{1F9C0}", "cheese wedge", "cheese wedge", 4], ["\u{1F356}", "meat on bone", "bone meat", 4], ["\u{1F357}", "poultry leg", "bone chicken drumstick hungry leg poultry turkey", 4], ["\u{1F969}", "cut of meat", "chop cut lambchop meat porkchop red steak", 4], ["\u{1F953}", "bacon", "breakfast food meat", 4], ["\u{1F354}", "hamburger", "burger eat fast food hungry", 4], ["\u{1F35F}", "french fries", "fast food french fries", 4], ["\u{1F355}", "pizza", "cheese food hungry pepperoni slice", 4], ["\u{1F32D}", "hot dog", "dog frankfurter hot hotdog sausage", 4], ["\u{1F96A}", "sandwich", "bread", 4], ["\u{1F32E}", "taco", "mexican", 4], ["\u{1F32F}", "burrito", "mexican wrap", 4], ["\u{1FAD4}", "tamale", "food mexican pamonha wrapped", 4], ["\u{1F959}", "stuffed flatbread", "falafel flatbread food gyro kebab stuffed", 4], ["\u{1F9C6}", "falafel", "chickpea meatball", 4], ["\u{1F95A}", "egg", "breakfast food", 4], ["\u{1F373}", "cooking", "breakfast easy egg fry frying over pan restaurant side sunny", 4], ["\u{1F958}", "shallow pan of food", "casserole food paella pan shallow", 4], ["\u{1F372}", "pot of food", "food pot soup stew", 4], ["\u{1FAD5}", "fondue", "cheese chocolate food melted pot ski", 4], ["\u{1F963}", "bowl with spoon", "bowl breakfast cereal congee oatmeal porridge spoon", 4], ["\u{1F957}", "green salad", "food green salad", 4], ["\u{1F37F}", "popcorn", "corn movie pop", 4], ["\u{1F9C8}", "butter", "dairy", 4], ["\u{1F9C2}", "salt", "condiment flavor mad salty shaker taste upset", 4], ["\u{1F96B}", "canned food", "can canned food", 4], ["\u{1F371}", "bento box", "bento box food", 4], ["\u{1F358}", "rice cracker", "cracker food rice", 4], ["\u{1F359}", "rice ball", "Japanese ball food rice", 4], ["\u{1F35A}", "cooked rice", "cooked food rice", 4], ["\u{1F35B}", "curry rice", "curry food rice", 4], ["\u{1F35C}", "steaming bowl", "bowl chopsticks food noodle pho ramen soup steaming", 4], ["\u{1F35D}", "spaghetti", "food meatballs pasta restaurant", 4], ["\u{1F360}", "roasted sweet potato", "food potato roasted sweet", 4], ["\u{1F362}", "oden", "food kebab restaurant seafood skewer stick", 4], ["\u{1F363}", "sushi", "food", 4], ["\u{1F364}", "fried shrimp", "fried prawn shrimp tempura", 4], ["\u{1F365}", "fish cake with swirl", "cake fish food pastry restaurant swirl", 4], ["\u{1F96E}", "moon cake", "autumn cake festival moon yu\xE8b\u01D0ng", 4], ["\u{1F361}", "dango", "Japanese dessert skewer stick sweet", 4], ["\u{1F95F}", "dumpling", "empanada gy\u014Dza jiaozi pierogi potsticker", 4], ["\u{1F960}", "fortune cookie", "cookie fortune prophecy", 4], ["\u{1F961}", "takeout box", "box chopsticks delivery food oyster pail takeout", 4], ["\u{1F366}", "soft ice cream", "cream dessert food ice icecream restaurant serve soft sweet", 4], ["\u{1F367}", "shaved ice", "dessert ice restaurant shaved sweet", 4], ["\u{1F368}", "ice cream", "cream dessert food ice restaurant sweet", 4], ["\u{1F369}", "doughnut", "breakfast dessert donut food sweet", 4], ["\u{1F36A}", "cookie", "chip chocolate dessert sweet", 4], ["\u{1F382}", "birthday cake", "bday birthday cake celebration dessert happy pastry sweet", 4], ["\u{1F370}", "shortcake", "cake dessert pastry slice sweet", 4], ["\u{1F9C1}", "cupcake", "bakery dessert sprinkles sugar sweet treat", 4], ["\u{1F967}", "pie", "apple filling fruit meat pastry pumpkin slice", 4], ["\u{1F36B}", "chocolate bar", "bar candy chocolate dessert halloween sweet tooth", 4], ["\u{1F36C}", "candy", "cavities dessert halloween restaurant sweet tooth wrapper", 4], ["\u{1F36D}", "lollipop", "candy dessert food restaurant sweet", 4], ["\u{1F36E}", "custard", "dessert pudding sweet", 4], ["\u{1F36F}", "honey pot", "barrel bear food honey honeypot jar pot sweet", 4], ["\u{1F37C}", "baby bottle", "babies baby birth born bottle drink infant milk newborn", 4], ["\u{1F95B}", "glass of milk", "drink glass milk", 4], ["\u2615", "hot beverage", "beverage cafe caffeine chai coffee drink hot morning steaming tea", 4], ["\u{1FAD6}", "teapot", "brew drink food pot tea", 4], ["\u{1F375}", "teacup without handle", "beverage cup drink handle oolong tea teacup", 4], ["\u{1F376}", "sake", "bar beverage bottle cup drink restaurant", 4], ["\u{1F37E}", "bottle with popping cork", "bar bottle cork drink popping", 4], ["\u{1F377}", "wine glass", "alcohol bar beverage booze club drink drinking drinks glass restaurant", 4], ["\u{1F378}", "cocktail glass", "alcohol bar booze club cocktail drink drinking drinks glass mad", 4], ["\u{1F379}", "tropical drink", "alcohol bar booze club cocktail drink drinking drinks drunk mai", 4], ["\u{1F37A}", "beer mug", "alcohol ale bar beer booze drink drinking drinks mug octoberfest", 4], ["\u{1F37B}", "clinking beer mugs", "alcohol bar beer booze bottoms cheers clink clinking drinking drinks", 4], ["\u{1F942}", "clinking glasses", "celebrate clink clinking drink glass glasses", 4], ["\u{1F943}", "tumbler glass", "glass liquor scotch shot tumbler whiskey whisky", 4], ["\u{1FAD7}", "pouring liquid", "accident drink empty glass liquid oops pour pouring spill water", 4], ["\u{1F964}", "cup with straw", "cup drink juice malt soda soft straw water", 4], ["\u{1F9CB}", "bubble tea", "boba bubble food milk pearl tea", 4], ["\u{1F9C3}", "beverage box", "beverage box juice straw sweet", 4], ["\u{1F9C9}", "mate", "drink", 4], ["\u{1F9CA}", "ice", "cold cube iceberg", 4], ["\u{1F962}", "chopsticks", "hashi jeotgarak kuaizi", 4], ["\u{1F37D}\uFE0F", "fork and knife with plate", "cooking dinner eat fork knife plate", 4], ["\u{1F374}", "fork and knife", "breakfast breaky cooking cutlery delicious dinner eat feed food fork", 4], ["\u{1F944}", "spoon", "eat tableware", 4], ["\u{1F52A}", "kitchen knife", "chef cooking hocho kitchen knife tool weapon", 4], ["\u{1FAD9}", "jar", "condiment container empty nothing sauce store", 4], ["\u{1F3FA}", "amphora", "Aquarius cooking drink jug tool weapon zodiac", 4], ["\u{1F30D}", "globe showing Europe-Africa", "Africa Europe Europe-Africa earth globe showing world", 5], ["\u{1F30E}", "globe showing Americas", "Americas earth globe showing world", 5], ["\u{1F30F}", "globe showing Asia-Australia", "Asia Asia-Australia Australia earth globe showing world", 5], ["\u{1F310}", "globe with meridians", "earth globe internet meridians web world worldwide", 5], ["\u{1F5FA}\uFE0F", "world map", "map world", 5], ["\u{1F5FE}", "map of Japan", "Japan map", 5], ["\u{1F9ED}", "compass", "direction magnetic navigation orienteering", 5], ["\u{1F3D4}\uFE0F", "snow-capped mountain", "cold mountain snow snow-capped", 5], ["\u26F0\uFE0F", "mountain", "mountain", 5], ["\u{1F6D8}", "landslide", "avalanche danger disaster earthquake mountain mudslide rocks", 5], ["\u{1F30B}", "volcano", "eruption mountain nature", 5], ["\u{1F5FB}", "mount fuji", "fuji mount mountain nature", 5], ["\u{1F3D5}\uFE0F", "camping", "camping", 5], ["\u{1F3D6}\uFE0F", "beach with umbrella", "beach umbrella", 5], ["\u{1F3DC}\uFE0F", "desert", "desert", 5], ["\u{1F3DD}\uFE0F", "desert island", "desert island", 5], ["\u{1F3DE}\uFE0F", "national park", "national park", 5], ["\u{1F3DF}\uFE0F", "stadium", "stadium", 5], ["\u{1F3DB}\uFE0F", "classical building", "building classical", 5], ["\u{1F3D7}\uFE0F", "building construction", "building construction crane", 5], ["\u{1F9F1}", "brick", "bricks clay mortar wall", 5], ["\u{1FAA8}", "rock", "boulder heavy solid stone tough", 5], ["\u{1FAB5}", "wood", "log lumber timber", 5], ["\u{1F6D6}", "hut", "home house roundhouse shelter yurt", 5], ["\u{1F3D8}\uFE0F", "houses", "house", 5], ["\u{1F3DA}\uFE0F", "derelict house", "derelict home house", 5], ["\u{1F3E0}", "house", "building country heart home ranch settle simple suburban suburbia where", 5], ["\u{1F3E1}", "house with garden", "building country garden heart home house ranch settle simple suburban", 5], ["\u{1F3E2}", "office building", "building city cubical job office", 5], ["\u{1F3E3}", "Japanese post office", "Japanese building office post", 5], ["\u{1F3E4}", "post office", "European building office post", 5], ["\u{1F3E5}", "hospital", "building doctor medicine", 5], ["\u{1F3E6}", "bank", "building", 5], ["\u{1F3E8}", "hotel", "building", 5], ["\u{1F3E9}", "love hotel", "building hotel love", 5], ["\u{1F3EA}", "convenience store", "24 building convenience hours store", 5], ["\u{1F3EB}", "school", "building", 5], ["\u{1F3EC}", "department store", "building department store", 5], ["\u{1F3ED}", "factory", "building", 5], ["\u{1F3EF}", "Japanese castle", "Japanese building castle", 5], ["\u{1F3F0}", "castle", "European building", 5], ["\u{1F492}", "wedding", "chapel hitched nuptials romance", 5], ["\u{1F5FC}", "Tokyo tower", "Tokyo tower", 5], ["\u{1F5FD}", "Statue of Liberty", "Liberty Statue liberty new ny nyc statue york", 5], ["\u26EA", "church", "Christian bless chapel cross religion", 5], ["\u{1F54C}", "mosque", "Muslim islam masjid religion", 5], ["\u{1F6D5}", "hindu temple", "hindu temple", 5], ["\u{1F54D}", "synagogue", "Jew Jewish judaism religion temple", 5], ["\u26E9\uFE0F", "shinto shrine", "religion shinto shrine", 5], ["\u{1F54B}", "kaaba", "Muslim hajj islam religion umrah", 5], ["\u26F2", "fountain", "fountain", 5], ["\u26FA", "tent", "camping", 5], ["\u{1F301}", "foggy", "fog", 5], ["\u{1F303}", "night with stars", "night star stars", 5], ["\u{1F3D9}\uFE0F", "cityscape", "city", 5], ["\u{1F304}", "sunrise over mountains", "morning mountains over sun sunrise", 5], ["\u{1F305}", "sunrise", "morning nature sun", 5], ["\u{1F306}", "cityscape at dusk", "at building city cityscape dusk evening landscape sun sunset", 5], ["\u{1F307}", "sunset", "building dusk sun", 5], ["\u{1F309}", "bridge at night", "at bridge night", 5], ["\u2668\uFE0F", "hot springs", "hot hotsprings springs steaming", 5], ["\u{1F3A0}", "carousel horse", "carousel entertainment horse", 5], ["\u{1F6DD}", "playground slide", "amusement park play playground playing slide sliding theme", 5], ["\u{1F3A1}", "ferris wheel", "amusement ferris park theme wheel", 5], ["\u{1F3A2}", "roller coaster", "amusement coaster park roller theme", 5], ["\u{1F488}", "barber pole", "barber cut fresh haircut pole shave", 5], ["\u{1F3AA}", "circus tent", "circus tent", 5], ["\u{1F682}", "locomotive", "caboose engine railway steam train trains travel", 5], ["\u{1F683}", "railway car", "car electric railway train tram travel trolleybus", 5], ["\u{1F684}", "high-speed train", "high-speed railway shinkansen speed train", 5], ["\u{1F685}", "bullet train", "bullet high-speed nose railway shinkansen speed train travel", 5], ["\u{1F686}", "train", "arrived choo railway", 5], ["\u{1F687}", "metro", "subway travel", 5], ["\u{1F688}", "light rail", "arrived light monorail rail railway", 5], ["\u{1F689}", "station", "railway train", 5], ["\u{1F68A}", "tram", "trolleybus", 5], ["\u{1F69D}", "monorail", "vehicle", 5], ["\u{1F69E}", "mountain railway", "car mountain railway trip", 5], ["\u{1F68B}", "tram car", "bus car tram trolley trolleybus", 5], ["\u{1F68C}", "bus", "school vehicle", 5], ["\u{1F68D}", "oncoming bus", "bus cars oncoming", 5], ["\u{1F68E}", "trolleybus", "bus tram trolley", 5], ["\u{1F690}", "minibus", "bus drive van vehicle", 5], ["\u{1F691}", "ambulance", "emergency vehicle", 5], ["\u{1F692}", "fire engine", "engine fire truck", 5], ["\u{1F693}", "police car", "5\u20130 car cops patrol police", 5], ["\u{1F694}", "oncoming police car", "car oncoming police", 5], ["\u{1F695}", "taxi", "cab cabbie car drive vehicle yellow", 5], ["\u{1F696}", "oncoming taxi", "cab cabbie cars drove hail oncoming taxi yellow", 5], ["\u{1F697}", "automobile", "car driving vehicle", 5], ["\u{1F698}", "oncoming automobile", "automobile car cars drove oncoming vehicle", 5], ["\u{1F699}", "sport utility vehicle", "car drive recreational sport sportutility utility vehicle", 5], ["\u{1F6FB}", "pickup truck", "automobile car flatbed pick-up pickup transportation truck", 5], ["\u{1F69A}", "delivery truck", "car delivery drive truck vehicle", 5], ["\u{1F69B}", "articulated lorry", "articulated car drive lorry move semi truck vehicle", 5], ["\u{1F69C}", "tractor", "vehicle", 5], ["\u{1F3CE}\uFE0F", "racing car", "car racing zoom", 5], ["\u{1F3CD}\uFE0F", "motorcycle", "racing", 5], ["\u{1F6F5}", "motor scooter", "motor scooter", 5], ["\u{1F9BD}", "manual wheelchair", "accessibility manual wheelchair", 5], ["\u{1F9BC}", "motorized wheelchair", "accessibility motorized wheelchair", 5], ["\u{1F6FA}", "auto rickshaw", "auto rickshaw tuk", 5], ["\u{1F6B2}", "bicycle", "bike class cycle cycling cyclist gang ride spin spinning", 5], ["\u{1F6F4}", "kick scooter", "kick scooter", 5], ["\u{1F6F9}", "skateboard", "board skate skater wheels", 5], ["\u{1F6FC}", "roller skate", "blades roller skate skates sport", 5], ["\u{1F68F}", "bus stop", "bus busstop stop", 5], ["\u{1F6E3}\uFE0F", "motorway", "highway road", 5], ["\u{1F6E4}\uFE0F", "railway track", "railway track train", 5], ["\u{1F6E2}\uFE0F", "oil drum", "drum oil", 5], ["\u26FD", "fuel pump", "diesel fuel fuelpump gas gasoline pump station", 5], ["\u{1F6DE}", "wheel", "car circle tire turn vehicle", 5], ["\u{1F6A8}", "police car light", "alarm alert beacon car emergency light police revolving siren", 5], ["\u{1F6A5}", "horizontal traffic light", "horizontal intersection light signal stop stoplight traffic", 5], ["\u{1F6A6}", "vertical traffic light", "drove intersection light signal stop stoplight traffic vertical", 5], ["\u{1F6D1}", "stop sign", "octagonal sign stop", 5], ["\u{1F6A7}", "construction", "barrier", 5], ["\u{1F6D9}", "lighthouse", "beacon enlightenment guidance hope light maritime navigation sea signal", 5], ["\u2693", "anchor", "ship tool", 5], ["\u{1F6DF}", "ring buoy", "buoy float life lifesaver preserver rescue ring safety save saver", 5], ["\u26F5", "sailboat", "boat resort sailing sea yacht", 5], ["\u{1F6F6}", "canoe", "boat", 5], ["\u{1F6A4}", "speedboat", "billionaire boat lake luxury millionaire summer travel", 5], ["\u{1F6F3}\uFE0F", "passenger ship", "passenger ship", 5], ["\u26F4\uFE0F", "ferry", "boat passenger", 5], ["\u{1F6E5}\uFE0F", "motor boat", "boat motor motorboat", 5], ["\u{1F6A2}", "ship", "boat passenger travel", 5], ["\u2708\uFE0F", "airplane", "aeroplane fly flying jet plane travel", 5], ["\u{1F6E9}\uFE0F", "small airplane", "aeroplane airplane plane small", 5], ["\u{1F6EB}", "airplane departure", "aeroplane airplane check-in departure departures plane", 5], ["\u{1F6EC}", "airplane arrival", "aeroplane airplane arrival arrivals arriving landing plane", 5], ["\u{1FA82}", "parachute", "hang-glide parasail skydive", 5], ["\u{1F4BA}", "seat", "chair", 5], ["\u{1F681}", "helicopter", "copter roflcopter travel vehicle", 5], ["\u{1F69F}", "suspension railway", "railway suspension", 5], ["\u{1F6A0}", "mountain cableway", "cable cableway gondola lift mountain ski", 5], ["\u{1F6A1}", "aerial tramway", "aerial cable car gondola ropeway tramway", 5], ["\u{1F6F0}\uFE0F", "satellite", "space", 5], ["\u{1F680}", "rocket", "launch rockets space travel", 5], ["\u{1F6F8}", "flying saucer", "UFO aliens extra flying saucer terrestrial", 5], ["\u{1F6CE}\uFE0F", "bellhop bell", "bell bellhop hotel", 5], ["\u{1F9F3}", "luggage", "bag packing roller suitcase travel", 5], ["\u231B", "hourglass done", "done hourglass sand time timer", 5], ["\u23F3", "hourglass not done", "done flowing hourglass hours not sand timer waiting yolo", 5], ["\u231A", "watch", "clock time", 5], ["\u23F0", "alarm clock", "alarm clock hours hrs late time waiting", 5], ["\u23F1\uFE0F", "stopwatch", "clock time", 5], ["\u23F2\uFE0F", "timer clock", "clock timer", 5], ["\u{1F570}\uFE0F", "mantelpiece clock", "clock mantelpiece time", 5], ["\u{1F55B}", "twelve o\u2019clock", "12 12:00 clock o\u2019clock time twelve", 5], ["\u{1F567}", "twelve-thirty", "12 12:30 30 clock thirty time twelve", 5], ["\u{1F550}", "one o\u2019clock", "1 1:00 clock one o\u2019clock time", 5], ["\u{1F55C}", "one-thirty", "1 1:30 30 clock one thirty time", 5], ["\u{1F551}", "two o\u2019clock", "2 2:00 clock o\u2019clock time two", 5], ["\u{1F55D}", "two-thirty", "2 2:30 30 clock thirty time two", 5], ["\u{1F552}", "three o\u2019clock", "3 3:00 clock o\u2019clock three time", 5], ["\u{1F55E}", "three-thirty", "3 30 3:30 clock thirty three time", 5], ["\u{1F553}", "four o\u2019clock", "4 4:00 clock four o\u2019clock time", 5], ["\u{1F55F}", "four-thirty", "30 4 4:30 clock four thirty time", 5], ["\u{1F554}", "five o\u2019clock", "5 5:00 clock five o\u2019clock time", 5], ["\u{1F560}", "five-thirty", "30 5 5:30 clock five thirty time", 5], ["\u{1F555}", "six o\u2019clock", "6 6:00 clock o\u2019clock six time", 5], ["\u{1F561}", "six-thirty", "30 6 6:30 clock six thirty", 5], ["\u{1F556}", "seven o\u2019clock", "0 7 7:00 clock o\u2019clock seven", 5], ["\u{1F562}", "seven-thirty", "30 7 7:30 clock seven thirty", 5], ["\u{1F557}", "eight o\u2019clock", "8 8:00 clock eight o\u2019clock time", 5], ["\u{1F563}", "eight-thirty", "30 8 8:30 clock eight thirty time", 5], ["\u{1F558}", "nine o\u2019clock", "9 9:00 clock nine o\u2019clock time", 5], ["\u{1F564}", "nine-thirty", "30 9 9:30 clock nine thirty time", 5], ["\u{1F559}", "ten o\u2019clock", "0 10 10:00 clock o\u2019clock ten", 5], ["\u{1F565}", "ten-thirty", "10 10:30 30 clock ten thirty time", 5], ["\u{1F55A}", "eleven o\u2019clock", "11 11:00 clock eleven o\u2019clock time", 5], ["\u{1F566}", "eleven-thirty", "11 11:30 30 clock eleven thirty time", 5], ["\u{1F311}", "new moon", "dark moon new space", 5], ["\u{1F312}", "waxing crescent moon", "crescent dreams moon space waxing", 5], ["\u{1F313}", "first quarter moon", "first moon quarter space", 5], ["\u{1F314}", "waxing gibbous moon", "gibbous moon space waxing", 5], ["\u{1F315}", "full moon", "full moon space", 5], ["\u{1F316}", "waning gibbous moon", "gibbous moon space waning", 5], ["\u{1F317}", "last quarter moon", "last moon quarter space", 5], ["\u{1F318}", "waning crescent moon", "crescent moon space waning", 5], ["\u{1F319}", "crescent moon", "crescent moon ramadan space", 5], ["\u{1F31A}", "new moon face", "face moon new space", 5], ["\u{1F31B}", "first quarter moon face", "face first moon quarter space", 5], ["\u{1F31C}", "last quarter moon face", "dreams face last moon quarter", 5], ["\u{1F321}\uFE0F", "thermometer", "weather", 5], ["\u2600\uFE0F", "sun", "bright rays space sunny weather", 5], ["\u{1F31D}", "full moon face", "bright face full moon", 5], ["\u{1F31E}", "sun with face", "beach bright day face heat shine sun sunny sunshine weather", 5], ["\u{1FA90}", "ringed planet", "planet ringed saturn saturnine", 5], ["\u2B50", "star", "astronomy medium stars white", 5], ["\u{1F31F}", "glowing star", "glittery glow glowing night shining sparkle star win", 5], ["\u{1F320}", "shooting star", "falling night shooting space star", 5], ["\u{1F30C}", "milky way", "milky space way", 5], ["\u2601\uFE0F", "cloud", "weather", 5], ["\u26C5", "sun behind cloud", "behind cloud cloudy sun weather", 5], ["\u26C8\uFE0F", "cloud with lightning and rain", "cloud lightning rain thunder thunderstorm", 5], ["\u{1F324}\uFE0F", "sun behind small cloud", "behind cloud sun weather", 5], ["\u{1F325}\uFE0F", "sun behind large cloud", "behind cloud sun weather", 5], ["\u{1F326}\uFE0F", "sun behind rain cloud", "behind cloud rain sun weather", 5], ["\u{1F327}\uFE0F", "cloud with rain", "cloud rain weather", 5], ["\u{1F328}\uFE0F", "cloud with snow", "cloud cold snow weather", 5], ["\u{1F329}\uFE0F", "cloud with lightning", "cloud lightning weather", 5], ["\u{1F32A}\uFE0F", "tornado", "cloud weather whirlwind", 5], ["\u{1F32B}\uFE0F", "fog", "cloud weather", 5], ["\u{1F32C}\uFE0F", "wind face", "blow cloud face wind", 5], ["\u{1F300}", "cyclone", "dizzy hurricane twister typhoon weather", 5], ["\u{1F308}", "rainbow", "gay genderqueer glbt glbtq lesbian lgbt lgbtq lgbtqia nature pride", 5], ["\u{1F302}", "closed umbrella", "closed clothing rain umbrella", 5], ["\u2602\uFE0F", "umbrella", "clothing rain", 5], ["\u2614", "umbrella with rain drops", "clothing drop drops rain umbrella weather", 5], ["\u26F1\uFE0F", "umbrella on ground", "ground rain sun umbrella", 5], ["\u26A1", "high voltage", "danger electric electricity high lightning nature thunder thunderbolt voltage zap", 5], ["\u2744\uFE0F", "snowflake", "cold snow weather", 5], ["\u2603\uFE0F", "snowman", "cold man snow", 5], ["\u26C4", "snowman without snow", "cold man snow snowman", 5], ["\u2604\uFE0F", "comet", "space", 5], ["\u{1FA8B}", "meteor", "apocalypse falling fireball gravity rock space star", 5], ["\u{1F525}", "fire", "af burn flame hot lit litaf tool", 5], ["\u{1F4A7}", "droplet", "cold comic drop nature sad sweat tear water weather", 5], ["\u{1F30A}", "water wave", "nature ocean surf surfer surfing water wave", 5], ["\u{1F383}", "jack-o-lantern", "celebration halloween jack lantern pumpkin", 6], ["\u{1F384}", "Christmas tree", "Christmas celebration tree", 6], ["\u{1F386}", "fireworks", "boom celebration entertainment yolo", 6], ["\u{1F387}", "sparkler", "boom celebration fireworks sparkle", 6], ["\u{1F9E8}", "firecracker", "dynamite explosive fire fireworks light pop popping spark", 6], ["\u2728", "sparkles", "* magic sparkle star", 6], ["\u{1F388}", "balloon", "birthday celebrate celebration", 6], ["\u{1F389}", "party popper", "awesome birthday celebrate celebration excited hooray party popper tada woohoo", 6], ["\u{1F38A}", "confetti ball", "ball celebrate celebration confetti party woohoo", 6], ["\u{1F38B}", "tanabata tree", "Japanese banner celebration tanabata tree", 6], ["\u{1F38D}", "pine decoration", "Japanese bamboo celebration decoration pine plant", 6], ["\u{1F38E}", "Japanese dolls", "Japanese celebration doll dolls festival", 6], ["\u{1F38F}", "carp streamer", "carp celebration streamer", 6], ["\u{1F390}", "wind chime", "bell celebration chime wind", 6], ["\u{1F391}", "moon viewing ceremony", "celebration ceremony moon viewing", 6], ["\u{1F9E7}", "red envelope", "envelope gift good h\xF3ngb\u0101o lai luck money red see", 6], ["\u{1F380}", "ribbon", "celebration", 6], ["\u{1F381}", "wrapped gift", "birthday bow box celebration christmas gift present surprise wrapped", 6], ["\u{1F397}\uFE0F", "reminder ribbon", "celebration reminder ribbon", 6], ["\u{1F39F}\uFE0F", "admission tickets", "admission ticket tickets", 6], ["\u{1F3AB}", "ticket", "admission stub", 6], ["\u{1F396}\uFE0F", "military medal", "award celebration medal military", 6], ["\u{1F3C6}", "trophy", "champion champs prize slay sport victory win winning", 6], ["\u{1F3C5}", "sports medal", "award gold medal sports winner", 6], ["\u{1F947}", "1st place medal", "1st first gold medal place", 6], ["\u{1F948}", "2nd place medal", "2nd medal place second silver", 6], ["\u{1F949}", "3rd place medal", "3rd bronze medal place third", 6], ["\u26BD", "soccer ball", "ball football futbol soccer sport", 6], ["\u26BE", "baseball", "ball sport", 6], ["\u{1F94E}", "softball", "ball glove sports underarm", 6], ["\u{1F3C0}", "basketball", "ball hoop sport", 6], ["\u{1F3D0}", "volleyball", "ball game", 6], ["\u{1F3C8}", "american football", "american ball bowl football sport super", 6], ["\u{1F3C9}", "rugby football", "ball football rugby sport", 6], ["\u{1F3BE}", "tennis", "ball racquet sport", 6], ["\u{1F94F}", "flying disc", "disc flying ultimate", 6], ["\u{1F3B3}", "bowling", "ball game sport strike", 6], ["\u{1F3CF}", "cricket game", "ball bat cricket game", 6], ["\u{1F3D1}", "field hockey", "ball field game hockey stick", 6], ["\u{1F3D2}", "ice hockey", "game hockey ice puck stick", 6], ["\u{1F94D}", "lacrosse", "ball goal sports stick", 6], ["\u{1F3D3}", "ping pong", "ball bat game paddle ping pingpong pong table tennis", 6], ["\u{1F3F8}", "badminton", "birdie game racquet shuttlecock", 6], ["\u{1F94A}", "boxing glove", "boxing glove", 6], ["\u{1F94B}", "martial arts uniform", "arts judo karate martial taekwondo uniform", 6], ["\u{1F945}", "goal net", "goal net", 6], ["\u26F3", "flag in hole", "flag golf hole sport", 6], ["\u26F8\uFE0F", "ice skate", "ice skate skating", 6], ["\u{1F3A3}", "fishing pole", "entertainment fish fishing pole sport", 6], ["\u{1F93F}", "diving mask", "diving mask scuba snorkeling", 6], ["\u{1F3BD}", "running shirt", "athletics running sash shirt", 6], ["\u{1F3BF}", "skis", "ski snow sport", 6], ["\u{1F6F7}", "sled", "luge sledge sleigh snow toboggan", 6], ["\u{1F94C}", "curling stone", "curling game rock stone", 6], ["\u{1F3AF}", "bullseye", "bull dart direct entertainment game hit target", 6], ["\u{1FA80}", "yo-yo", "fluctuate toy", 6], ["\u{1FA81}", "kite", "fly soar", 6], ["\u{1F52B}", "water pistol", "gun handgun pistol revolver tool water weapon", 6], ["\u{1F3B1}", "pool 8 ball", "8 8ball ball billiard eight game pool", 6], ["\u{1F52E}", "crystal ball", "ball crystal fairy fairytale fantasy fortune future magic tale tool", 6], ["\u{1FA84}", "magic wand", "magic magician wand witch wizard", 6], ["\u{1F3AE}", "video game", "controller entertainment game video", 6], ["\u{1F579}\uFE0F", "joystick", "game video videogame", 6], ["\u{1F3B0}", "slot machine", "casino gamble gambling game machine slot slots", 6], ["\u{1F3B2}", "game die", "dice die entertainment game", 6], ["\u{1F9E9}", "puzzle piece", "clue interlocking jigsaw piece puzzle", 6], ["\u{1F9F8}", "teddy bear", "bear plaything plush stuffed teddy toy", 6], ["\u{1FA85}", "pi\xF1ata", "candy celebrate celebration cinco de festive mayo party pinada pinata", 6], ["\u{1FAA9}", "mirror ball", "ball dance disco glitter mirror party", 6], ["\u{1FA86}", "nesting dolls", "babooshka baboushka babushka doll dolls matryoshka nesting russia", 6], ["\u2660\uFE0F", "spade suit", "card game spade suit", 6], ["\u2665\uFE0F", "heart suit", "card emotion game heart hearts suit", 6], ["\u2666\uFE0F", "diamond suit", "card diamond game suit", 6], ["\u2663\uFE0F", "club suit", "card club clubs game suit", 6], ["\u265F\uFE0F", "chess pawn", "chess dupe expendable pawn", 6], ["\u{1F0CF}", "joker", "card game wildcard", 6], ["\u{1F004}", "mahjong red dragon", "dragon game mahjong red", 6], ["\u{1F3B4}", "flower playing cards", "Japanese card cards flower game playing", 6], ["\u{1F3AD}", "performing arts", "actor actress art arts entertainment mask performing theater theatre thespian", 6], ["\u{1F5BC}\uFE0F", "framed picture", "art frame framed museum painting picture", 6], ["\u{1F3A8}", "artist palette", "art artist artsy arty colorful creative entertainment museum painter painting", 6], ["\u{1F9F5}", "thread", "needle sewing spool string", 6], ["\u{1FAA1}", "sewing needle", "embroidery needle sew sewing stitches sutures tailoring thread", 6], ["\u{1F9F6}", "yarn", "ball crochet knit", 6], ["\u{1FAA2}", "knot", "cord rope tangled tie twine twist", 6], ["\u{1F453}", "glasses", "clothing eye eyeglasses eyewear", 7], ["\u{1F576}\uFE0F", "sunglasses", "dark eye eyewear glasses", 7], ["\u{1F97D}", "goggles", "dive eye protection scuba swimming welding", 7], ["\u{1F97C}", "lab coat", "clothes coat doctor dr experiment jacket lab scientist white", 7], ["\u{1F9BA}", "safety vest", "emergency safety vest", 7], ["\u{1F454}", "necktie", "clothing employed serious shirt tie", 7], ["\u{1F455}", "t-shirt", "blue casual clothes clothing collar dressed shirt shopping tshirt weekend", 7], ["\u{1F456}", "jeans", "blue casual clothes clothing denim dressed pants shopping trousers weekend", 7], ["\u{1F9E3}", "scarf", "bundle cold neck up", 7], ["\u{1F9E4}", "gloves", "hand", 7], ["\u{1F9E5}", "coat", "brr bundle cold jacket up", 7], ["\u{1F9E6}", "socks", "stocking", 7], ["\u{1F457}", "dress", "clothes clothing dressed fancy shopping", 7], ["\u{1F458}", "kimono", "clothing comfortable", 7], ["\u{1F97B}", "sari", "clothing dress", 7], ["\u{1FA71}", "one-piece swimsuit", "bathing one-piece suit swimsuit", 7], ["\u{1FA72}", "briefs", "bathing one-piece suit swimsuit underwear", 7], ["\u{1FA73}", "shorts", "bathing pants suit swimsuit underwear", 7], ["\u{1F459}", "bikini", "bathing beach clothing pool suit swim", 7], ["\u{1F45A}", "woman\u2019s clothes", "blouse clothes clothing collar dress dressed lady shirt shopping woman", 7], ["\u{1FAAD}", "folding hand fan", "clack clap cool cooling dance fan flirt flutter folding hand", 7], ["\u{1F45B}", "purse", "clothes clothing coin dress fancy handbag shopping", 7], ["\u{1F45C}", "handbag", "bag clothes clothing dress lady purse shopping", 7], ["\u{1F45D}", "clutch bag", "bag clothes clothing clutch dress handbag pouch purse", 7], ["\u{1F6CD}\uFE0F", "shopping bags", "bag bags hotel shopping", 7], ["\u{1F392}", "backpack", "backpacking bag bookbag education rucksack satchel school", 7], ["\u{1FA74}", "thong sandal", "beach flip flop sandal sandals shoe thong thongs z\u014Dri", 7], ["\u{1F45E}", "man\u2019s shoe", "brown clothes clothing feet foot kick man man\u2019s shoe shoes", 7], ["\u{1F45F}", "running shoe", "athletic clothes clothing fast kick running shoe shoes shopping sneaker", 7], ["\u{1F97E}", "hiking boot", "backpacking boot brown camping hiking outdoors shoe", 7], ["\u{1F97F}", "flat shoe", "ballet comfy flat flats shoe slip-on slipper", 7], ["\u{1F460}", "high-heeled shoe", "clothes clothing dress fashion heel heels high-heeled shoe shoes shopping", 7], ["\u{1F461}", "woman\u2019s sandal", "clothing sandal shoe woman woman\u2019s", 7], ["\u{1FA70}", "ballet shoes", "ballet dance shoes", 7], ["\u{1F462}", "woman\u2019s boot", "boot clothes clothing dress shoe shoes shopping woman woman\u2019s", 7], ["\u{1FAAE}", "hair pick", "Afro comb groom hair pick", 7], ["\u{1F451}", "crown", "clothing family king medieval queen royal royalty win", 7], ["\u{1F452}", "woman\u2019s hat", "clothes clothing garden hat hats party woman woman\u2019s", 7], ["\u{1F3A9}", "top hat", "clothes clothing fancy formal hat magic top tophat", 7], ["\u{1F393}", "graduation cap", "cap celebration clothing education graduation hat scholar", 7], ["\u{1F9E2}", "billed cap", "baseball bent billed cap dad hat", 7], ["\u{1FA96}", "military helmet", "army helmet military soldier war warrior", 7], ["\u26D1\uFE0F", "rescue worker\u2019s helmet", "aid cross face hat helmet rescue worker\u2019s", 7], ["\u{1F4FF}", "prayer beads", "beads clothing necklace prayer religion", 7], ["\u{1F484}", "lipstick", "cosmetics date makeup", 7], ["\u{1F48D}", "ring", "diamond engaged engagement married romance shiny sparkling wedding", 7], ["\u{1F48E}", "gem stone", "diamond engagement gem jewel money romance stone wedding", 7], ["\u{1F507}", "muted speaker", "mute muted quiet silent sound speaker", 7], ["\u{1F508}", "speaker low volume", "low soft sound speaker volume", 7], ["\u{1F509}", "speaker medium volume", "medium sound speaker volume", 7], ["\u{1F50A}", "speaker high volume", "high loud music sound speaker volume", 7], ["\u{1F4E2}", "loudspeaker", "address communication loud public sound", 7], ["\u{1F4E3}", "megaphone", "cheering sound", 7], ["\u{1F4EF}", "postal horn", "horn post postal", 7], ["\u{1F514}", "bell", "break church sound", 7], ["\u{1F515}", "bell with slash", "bell forbidden mute no not prohibited quiet silent slash sound", 7], ["\u{1F3BC}", "musical score", "music musical note score", 7], ["\u{1F3B5}", "musical note", "music musical note sound", 7], ["\u{1F3B6}", "musical notes", "music musical note notes sound", 7], ["\u{1F399}\uFE0F", "studio microphone", "mic microphone music studio", 7], ["\u{1F39A}\uFE0F", "level slider", "level music slider", 7], ["\u{1F39B}\uFE0F", "control knobs", "control knobs music", 7], ["\u{1F3A4}", "microphone", "karaoke mic music sing sound", 7], ["\u{1F3A7}", "headphone", "earbud sound", 7], ["\u{1F4FB}", "radio", "entertainment tbt video", 7], ["\u{1F3B7}", "saxophone", "instrument music sax", 7], ["\u{1F3BA}", "trumpet", "instrument music", 7], ["\u{1FA8A}", "trombone", "brass instrument jazz music sad slide", 7], ["\u{1FA97}", "accordion", "box concertina instrument music squeeze squeezebox", 7], ["\u{1F3B8}", "guitar", "instrument music strat", 7], ["\u{1F3B9}", "musical keyboard", "instrument keyboard music musical piano", 7], ["\u{1F3BB}", "violin", "instrument music", 7], ["\u{1FA95}", "banjo", "music stringed", 7], ["\u{1F941}", "drum", "drumsticks music", 7], ["\u{1FA98}", "long drum", "beat conga drum instrument long rhythm", 7], ["\u{1FA87}", "maracas", "cha dance instrument music party percussion rattle shake shaker", 7], ["\u{1FA88}", "flute", "band fife flautist instrument marching music orchestra piccolo pipe recorder", 7], ["\u{1FA89}", "harp", "cupid instrument love music orchestra", 7], ["\u{1F4F1}", "mobile phone", "cell communication mobile phone telephone", 7], ["\u{1F4F2}", "mobile phone with arrow", "arrow build call cell communication mobile phone receive telephone", 7], ["\u260E\uFE0F", "telephone", "phone", 7], ["\u{1F4DE}", "telephone receiver", "communication phone receiver telephone voip", 7], ["\u{1F4DF}", "pager", "communication", 7], ["\u{1F4E0}", "fax machine", "communication fax machine", 7], ["\u{1F50B}", "battery", "battery", 7], ["\u{1FAAB}", "low battery", "battery drained electronic energy low power", 7], ["\u{1F50C}", "electric plug", "electric electricity plug", 7], ["\u{1F4BB}", "laptop", "computer office pc personal", 7], ["\u{1F5A5}\uFE0F", "desktop computer", "computer desktop monitor", 7], ["\u{1F5A8}\uFE0F", "printer", "computer", 7], ["\u2328\uFE0F", "keyboard", "computer", 7], ["\u{1F5B1}\uFE0F", "computer mouse", "computer mouse", 7], ["\u{1F5B2}\uFE0F", "trackball", "computer", 7], ["\u{1F4BD}", "computer disk", "computer disk minidisk optical", 7], ["\u{1F4BE}", "floppy disk", "computer disk floppy", 7], ["\u{1F4BF}", "optical disk", "CD blu-ray computer disk dvd optical", 7], ["\u{1F4C0}", "dvd", "Blu-ray DVD cd computer disk optical", 7], ["\u{1F9EE}", "abacus", "calculation calculator", 7], ["\u{1F3A5}", "movie camera", "bollywood camera cinema film hollywood movie record", 7], ["\u{1F39E}\uFE0F", "film frames", "cinema film frames movie", 7], ["\u{1F4FD}\uFE0F", "film projector", "cinema film movie projector video", 7], ["\u{1F3AC}", "clapper board", "action board clapper movie", 7], ["\u{1F4FA}", "television", "tv video", 7], ["\u{1F4F7}", "camera", "photo selfie snap tbt trip video", 7], ["\u{1F4F8}", "camera with flash", "camera flash video", 7], ["\u{1F4F9}", "video camera", "camcorder camera tbt video", 7], ["\u{1F4FC}", "videocassette", "old school tape vcr vhs video", 7], ["\u{1F50D}", "magnifying glass tilted left", "glass lab left left-pointing magnifying science search tilted tool", 7], ["\u{1F50E}", "magnifying glass tilted right", "contact glass lab magnifying right right-pointing science search tilted tool", 7], ["\u{1F56F}\uFE0F", "candle", "light", 7], ["\u{1F4A1}", "light bulb", "bulb comic electric idea light", 7], ["\u{1F526}", "flashlight", "electric light tool torch", 7], ["\u{1F3EE}", "red paper lantern", "bar lantern light paper red restaurant", 7], ["\u{1FA94}", "diya lamp", "diya lamp light oil", 7], ["\u{1F4D4}", "notebook with decorative cover", "book cover decorated decorative education notebook school writing", 7], ["\u{1F4D5}", "closed book", "book closed education", 7], ["\u{1F4D6}", "open book", "book education fantasy knowledge library novels open reading", 7], ["\u{1F4D7}", "green book", "book education fantasy green library reading", 7], ["\u{1F4D8}", "blue book", "blue book education fantasy library reading", 7], ["\u{1F4D9}", "orange book", "book education fantasy library orange reading", 7], ["\u{1F4DA}", "books", "book education fantasy knowledge library novels reading school study", 7], ["\u{1F4D3}", "notebook", "notebook", 7], ["\u{1F4D2}", "ledger", "notebook", 7], ["\u{1F4C3}", "page with curl", "curl document page paper", 7], ["\u{1F4DC}", "scroll", "paper", 7], ["\u{1F4C4}", "page facing up", "document facing page paper up", 7], ["\u{1F4F0}", "newspaper", "communication news paper", 7], ["\u{1F5DE}\uFE0F", "rolled-up newspaper", "news newspaper paper rolled rolled-up", 7], ["\u{1F4D1}", "bookmark tabs", "bookmark mark marker tabs", 7], ["\u{1F516}", "bookmark", "mark", 7], ["\u{1F3F7}\uFE0F", "label", "tag", 7], ["\u{1FA99}", "coin", "dollar euro gold metal money rich silver treasure", 7], ["\u{1F4B0}", "money bag", "bag bank bet billion cash cost dollar gold million money", 7], ["\u{1FA8E}", "treasure chest", "gem gold jewels loot money prize silver valuables wealth", 7], ["\u{1F4B4}", "yen banknote", "bank banknote bill currency money note yen", 7], ["\u{1F4B5}", "dollar banknote", "bank banknote bill currency dollar money note", 7], ["\u{1F4B6}", "euro banknote", "100 bank banknote bill currency euro money note rich", 7], ["\u{1F4B7}", "pound banknote", "bank banknote bill billion cash currency money note pound pounds", 7], ["\u{1F4B8}", "money with wings", "bank banknote bill billion cash dollar fly million money note", 7], ["\u{1F4B3}", "credit card", "bank card cash charge credit money pay", 7], ["\u{1F9FE}", "receipt", "accounting bookkeeping evidence invoice proof", 7], ["\u{1F4B9}", "chart increasing with yen", "bank chart currency graph growth increasing market money rise trend", 7], ["\u2709\uFE0F", "envelope", "e-mail email letter", 7], ["\u{1F4E7}", "e-mail", "email letter mail", 7], ["\u{1F4E8}", "incoming envelope", "delivering e-mail email envelope incoming letter mail receive sent", 7], ["\u{1F4E9}", "envelope with arrow", "arrow communication down e-mail email envelope letter mail outgoing send", 7], ["\u{1F4E4}", "outbox tray", "box email letter mail outbox sent tray", 7], ["\u{1F4E5}", "inbox tray", "box email inbox letter mail receive tray zero", 7], ["\u{1F4E6}", "package", "box communication delivery parcel shipping", 7], ["\u{1F4EB}", "closed mailbox with raised flag", "closed communication flag mail mailbox postbox raised", 7], ["\u{1F4EA}", "closed mailbox with lowered flag", "closed flag lowered mail mailbox postbox", 7], ["\u{1F4EC}", "open mailbox with raised flag", "flag mail mailbox open postbox raised", 7], ["\u{1F4ED}", "open mailbox with lowered flag", "flag lowered mail mailbox open postbox", 7], ["\u{1F4EE}", "postbox", "mail mailbox", 7], ["\u{1F5F3}\uFE0F", "ballot box with ballot", "ballot box", 7], ["\u270F\uFE0F", "pencil", "pencil", 7], ["\u2712\uFE0F", "black nib", "black nib pen", 7], ["\u{1F58B}\uFE0F", "fountain pen", "fountain pen", 7], ["\u{1F58A}\uFE0F", "pen", "ballpoint", 7], ["\u{1F58C}\uFE0F", "paintbrush", "painting", 7], ["\u{1F58D}\uFE0F", "crayon", "crayon", 7], ["\u{1F4DD}", "memo", "communication media notes pencil", 7], ["\u{1FA8C}", "eraser", "correction delete drawing erase error mistake remove rub undo writing", 7], ["\u{1F4BC}", "briefcase", "office", 7], ["\u{1F4C1}", "file folder", "file folder", 7], ["\u{1F4C2}", "open file folder", "file folder open", 7], ["\u{1F5C2}\uFE0F", "card index dividers", "card dividers index", 7], ["\u{1F4C5}", "calendar", "date", 7], ["\u{1F4C6}", "tear-off calendar", "calendar tear-off", 7], ["\u{1F5D2}\uFE0F", "spiral notepad", "note notepad pad spiral", 7], ["\u{1F5D3}\uFE0F", "spiral calendar", "calendar pad spiral", 7], ["\u{1F4C7}", "card index", "card index old rolodex school", 7], ["\u{1F4C8}", "chart increasing", "chart data graph growth increasing right trend up upward", 7], ["\u{1F4C9}", "chart decreasing", "chart data decreasing down downward graph negative trend", 7], ["\u{1F4CA}", "bar chart", "bar chart data graph", 7], ["\u{1F4CB}", "clipboard", "do list notes", 7], ["\u{1F4CC}", "pushpin", "collage pin", 7], ["\u{1F4CD}", "round pushpin", "location map pin pushpin round", 7], ["\u{1F4CE}", "paperclip", "paperclip", 7], ["\u{1F587}\uFE0F", "linked paperclips", "link linked paperclip paperclips", 7], ["\u{1F4CF}", "straight ruler", "angle edge math ruler straight straightedge", 7], ["\u{1F4D0}", "triangular ruler", "angle math rule ruler set slide triangle triangular", 7], ["\u2702\uFE0F", "scissors", "cut cutting paper tool", 7], ["\u{1F5C3}\uFE0F", "card file box", "box card file", 7], ["\u{1F5C4}\uFE0F", "file cabinet", "cabinet file filing paper", 7], ["\u{1F5D1}\uFE0F", "wastebasket", "can garbage trash waste", 7], ["\u{1F512}", "locked", "closed lock private", 7], ["\u{1F513}", "unlocked", "cracked lock open unlock", 7], ["\u{1F50F}", "locked with pen", "ink lock locked nib pen privacy", 7], ["\u{1F510}", "locked with key", "bike closed key lock locked secure", 7], ["\u{1F511}", "key", "keys lock major password unlock", 7], ["\u{1F5DD}\uFE0F", "old key", "clue key lock old", 7], ["\u{1FA8D}", "net with handle", "catch collect mesh trap", 7], ["\u{1F528}", "hammer", "home improvement repairs tool", 7], ["\u{1FA93}", "axe", "ax chop hatchet split wood", 7], ["\u26CF\uFE0F", "pick", "hammer mining tool", 7], ["\u2692\uFE0F", "hammer and pick", "hammer pick tool", 7], ["\u{1F6E0}\uFE0F", "hammer and wrench", "hammer spanner tool wrench", 7], ["\u{1F5E1}\uFE0F", "dagger", "knife weapon", 7], ["\u2694\uFE0F", "crossed swords", "crossed swords weapon", 7], ["\u{1F4A3}", "bomb", "boom comic dangerous explosion hot", 7], ["\u{1FA83}", "boomerang", "rebound repercussion weapon", 7], ["\u{1F3F9}", "bow and arrow", "Sagittarius archer archery arrow bow tool weapon zodiac", 7], ["\u{1F6E1}\uFE0F", "shield", "weapon", 7], ["\u{1FA9A}", "carpentry saw", "carpenter carpentry cut lumber saw tool trim", 7], ["\u{1F527}", "wrench", "home improvement spanner tool", 7], ["\u{1FA9B}", "screwdriver", "flathead handy screw tool", 7], ["\u{1F529}", "nut and bolt", "bolt home improvement nut tool", 7], ["\u2699\uFE0F", "gear", "cog cogwheel tool", 7], ["\u{1F5DC}\uFE0F", "clamp", "compress tool vice", 7], ["\u2696\uFE0F", "balance scale", "Libra balance justice scale scales tool weight zodiac", 7], ["\u{1F9AF}", "white cane", "accessibility blind cane probing white", 7], ["\u{1F517}", "link", "links", 7], ["\u26D3\uFE0F\u200D\u{1F4A5}", "broken chain", "break breaking broken chain cuffs freedom", 7], ["\u26D3\uFE0F", "chains", "chain", 7], ["\u{1FA9D}", "hook", "catch crook curve ensnare point selling", 7], ["\u{1F9F0}", "toolbox", "box chest mechanic red tool", 7], ["\u{1F9F2}", "magnet", "attraction horseshoe magnetic negative positive shape u", 7], ["\u{1FA9C}", "ladder", "climb rung step", 7], ["\u{1FA8F}", "shovel", "bury dig garden hole plant scoop snow spade", 7], ["\u2697\uFE0F", "alembic", "chemistry tool", 7], ["\u{1F9EA}", "test tube", "chemist chemistry experiment lab science test tube", 7], ["\u{1F9EB}", "petri dish", "bacteria biologist biology culture dish lab petri", 7], ["\u{1F9EC}", "dna", "biologist evolution gene genetics life", 7], ["\u{1F52C}", "microscope", "experiment lab science tool", 7], ["\u{1F52D}", "telescope", "contact extraterrestrial science tool", 7], ["\u{1F4E1}", "satellite antenna", "aliens antenna contact dish satellite science", 7], ["\u{1F489}", "syringe", "doctor flu medicine needle shot sick tool vaccination", 7], ["\u{1FA78}", "drop of blood", "bleed blood donation drop injury medicine menstruation", 7], ["\u{1F48A}", "pill", "doctor drugs medicated medicine pills sick vitamin", 7], ["\u{1FA79}", "adhesive bandage", "adhesive bandage", 7], ["\u{1FA7C}", "crutch", "aid cane disability help hurt injured mobility stick", 7], ["\u{1FA7A}", "stethoscope", "doctor heart medicine", 7], ["\u{1FA7B}", "x-ray", "bones doctor medical skeleton skull xray", 7], ["\u{1F6AA}", "door", "back closet front", 7], ["\u{1F6D7}", "elevator", "accessibility hoist lift", 7], ["\u{1FA9E}", "mirror", "makeup reflection reflector speculum", 7], ["\u{1FA9F}", "window", "air frame fresh opening transparent view", 7], ["\u{1F6CF}\uFE0F", "bed", "hotel sleep", 7], ["\u{1F6CB}\uFE0F", "couch and lamp", "couch hotel lamp", 7], ["\u{1FA91}", "chair", "seat sit", 7], ["\u{1F6BD}", "toilet", "bathroom", 7], ["\u{1FAA0}", "plunger", "cup force plumber poop suction toilet", 7], ["\u{1F6BF}", "shower", "water", 7], ["\u{1F6C1}", "bathtub", "bath", 7], ["\u{1FAA4}", "mouse trap", "bait cheese lure mouse mousetrap snare trap", 7], ["\u{1FA92}", "razor", "sharp shave", 7], ["\u{1F9F4}", "lotion bottle", "bottle lotion moisturizer shampoo sunscreen", 7], ["\u{1F9F7}", "safety pin", "diaper pin punk rock safety", 7], ["\u{1F9F9}", "broom", "cleaning sweeping witch", 7], ["\u{1F9FA}", "basket", "farming laundry picnic", 7], ["\u{1F9FB}", "roll of paper", "paper roll toilet towels", 7], ["\u{1FAA3}", "bucket", "cask pail vat", 7], ["\u{1F9FC}", "soap", "bar bathing clean cleaning lather soapdish", 7], ["\u{1FAE7}", "bubbles", "bubble burp clean floating pearl soap underwater", 7], ["\u{1FAA5}", "toothbrush", "bathroom brush clean dental hygiene teeth toiletry", 7], ["\u{1F9FD}", "sponge", "absorbing cleaning porous soak", 7], ["\u{1F9EF}", "fire extinguisher", "extinguish extinguisher fire quench", 7], ["\u{1F6D2}", "shopping cart", "cart shopping trolley", 7], ["\u{1F6AC}", "cigarette", "smoking", 7], ["\u26B0\uFE0F", "coffin", "dead death vampire", 7], ["\u{1FAA6}", "headstone", "cemetery dead grave graveyard memorial rip tomb tombstone", 7], ["\u26B1\uFE0F", "funeral urn", "ashes death funeral urn", 7], ["\u{1F9FF}", "nazar amulet", "amulet bead blue charm evil-eye nazar talisman", 7], ["\u{1FAAC}", "hamsa", "Fatima Mary Miriam amulet fortune guide hand palm protect protection", 7], ["\u{1F5FF}", "moai", "face moyai statue stoneface travel", 7], ["\u{1FAA7}", "placard", "card demonstration notice picket plaque protest sign", 7], ["\u{1FAAA}", "identification card", "ID card credentials document identification license security", 7], ["\u{1F3E7}", "ATM sign", "ATM automated bank cash money sign teller", 8], ["\u{1F6AE}", "litter in bin sign", "bin litter litterbin sign", 8], ["\u{1F6B0}", "potable water", "drinking potable water", 8], ["\u267F", "wheelchair symbol", "access handicap symbol wheelchair", 8], ["\u{1F6B9}", "men\u2019s room", "WC bathroom lavatory man men\u2019s restroom room toilet", 8], ["\u{1F6BA}", "women\u2019s room", "WC bathroom lavatory restroom room toilet woman women\u2019s", 8], ["\u{1F6BB}", "restroom", "WC bathroom lavatory toilet", 8], ["\u{1F6BC}", "baby symbol", "baby changing symbol", 8], ["\u{1F6BE}", "water closet", "WC bathroom closet lavatory restroom toilet water", 8], ["\u{1F6C2}", "passport control", "control passport", 8], ["\u{1F6C3}", "customs", "packing", 8], ["\u{1F6C4}", "baggage claim", "arrived baggage bags case checked claim journey packing plane ready", 8], ["\u{1F6C5}", "left luggage", "baggage case left locker luggage", 8], ["\u26A0\uFE0F", "warning", "caution", 8], ["\u{1F6B8}", "children crossing", "child children crossing pedestrian traffic", 8], ["\u26D4", "no entry", "do entry fail forbidden no not pass prohibited traffic", 8], ["\u{1F6AB}", "prohibited", "entry forbidden no not smoke", 8], ["\u{1F6B3}", "no bicycles", "bicycle bicycles bike forbidden no not prohibited", 8], ["\u{1F6AD}", "no smoking", "forbidden no not prohibited smoke smoking", 8], ["\u{1F6AF}", "no littering", "forbidden litter littering no not prohibited", 8], ["\u{1F6B1}", "non-potable water", "dry non-drinking non-potable prohibited water", 8], ["\u{1F6B7}", "no pedestrians", "forbidden no not pedestrian pedestrians prohibited", 8], ["\u{1F4F5}", "no mobile phones", "cell forbidden mobile no not phone phones prohibited telephone", 8], ["\u{1F51E}", "no one under eighteen", "18 age eighteen forbidden no not one prohibited restriction underage", 8], ["\u2622\uFE0F", "radioactive", "sign", 8], ["\u2623\uFE0F", "biohazard", "sign", 8], ["\u2B06\uFE0F", "up arrow", "arrow cardinal direction north up", 8], ["\u2197\uFE0F", "up-right arrow", "arrow direction intercardinal northeast up-right", 8], ["\u27A1\uFE0F", "right arrow", "arrow cardinal direction east right", 8], ["\u2198\uFE0F", "down-right arrow", "arrow direction down-right intercardinal southeast", 8], ["\u2B07\uFE0F", "down arrow", "arrow cardinal direction down south", 8], ["\u2199\uFE0F", "down-left arrow", "arrow direction down-left intercardinal southwest", 8], ["\u2B05\uFE0F", "left arrow", "arrow cardinal direction left west", 8], ["\u2196\uFE0F", "up-left arrow", "arrow direction intercardinal northwest up-left", 8], ["\u2195\uFE0F", "up-down arrow", "arrow up-down", 8], ["\u2194\uFE0F", "left-right arrow", "arrow left-right", 8], ["\u21A9\uFE0F", "right arrow curving left", "arrow curving left right", 8], ["\u21AA\uFE0F", "left arrow curving right", "arrow curving left right", 8], ["\u2934\uFE0F", "right arrow curving up", "arrow curving right up", 8], ["\u2935\uFE0F", "right arrow curving down", "arrow curving down right", 8], ["\u{1F503}", "clockwise vertical arrows", "arrow arrows clockwise refresh reload vertical", 8], ["\u{1F504}", "counterclockwise arrows button", "again anticlockwise arrow arrows button counterclockwise deja refresh rewindershins vu", 8], ["\u{1F519}", "BACK arrow", "BACK arrow", 8], ["\u{1F51A}", "END arrow", "END arrow", 8], ["\u{1F51B}", "ON! arrow", "ON! arrow mark", 8], ["\u{1F51C}", "SOON arrow", "SOON arrow brb omw", 8], ["\u{1F51D}", "TOP arrow", "TOP arrow homie up", 8], ["\u{1F6D0}", "place of worship", "place pray religion worship", 8], ["\u269B\uFE0F", "atom symbol", "atheist atom symbol", 8], ["\u{1F549}\uFE0F", "om", "Hindu religion", 8], ["\u2721\uFE0F", "star of David", "David Jew Jewish judaism religion star", 8], ["\u2638\uFE0F", "wheel of dharma", "Buddhist dharma religion wheel", 8], ["\u262F\uFE0F", "yin yang", "difficult lives religion tao taoist total yang yin yinyang", 8], ["\u271D\uFE0F", "latin cross", "Christian christ cross latin religion", 8], ["\u2626\uFE0F", "orthodox cross", "Christian cross orthodox religion", 8], ["\u262A\uFE0F", "star and crescent", "Muslim crescent islam ramadan religion star", 8], ["\u262E\uFE0F", "peace symbol", "healing peace peaceful symbol", 8], ["\u{1F54E}", "menorah", "candelabrum candlestick hanukkah jewish judaism religion", 8], ["\u{1F52F}", "dotted six-pointed star", "dotted fortune jewish judaism six-pointed star", 8], ["\u{1FAAF}", "khanda", "Deg Fateh Khalsa Khanda Sikh Sikhism Tegh religion", 8], ["\u2648", "Aries", "horoscope ram zodiac", 8], ["\u2649", "Taurus", "bull horoscope ox zodiac", 8], ["\u264A", "Gemini", "horoscope twins zodiac", 8], ["\u264B", "Cancer", "crab horoscope zodiac", 8], ["\u264C", "Leo", "horoscope lion zodiac", 8], ["\u264D", "Virgo", "horoscope zodiac", 8], ["\u264E", "Libra", "balance horoscope justice scales zodiac", 8], ["\u264F", "Scorpio", "Scorpius horoscope scorpion zodiac", 8], ["\u2650", "Sagittarius", "archer horoscope zodiac", 8], ["\u2651", "Capricorn", "goat horoscope zodiac", 8], ["\u2652", "Aquarius", "bearer horoscope water zodiac", 8], ["\u2653", "Pisces", "fish horoscope zodiac", 8], ["\u26CE", "Ophiuchus", "bearer serpent snake zodiac", 8], ["\u{1F500}", "shuffle tracks button", "arrow button crossed shuffle tracks", 8], ["\u{1F501}", "repeat button", "arrow button clockwise repeat", 8], ["\u{1F502}", "repeat single button", "arrow button clockwise once repeat single", 8], ["\u25B6\uFE0F", "play button", "arrow button play right triangle", 8], ["\u23E9", "fast-forward button", "arrow button double fast fast-forward forward", 8], ["\u23ED\uFE0F", "next track button", "arrow button next scene track triangle", 8], ["\u23EF\uFE0F", "play or pause button", "arrow button pause play right triangle", 8], ["\u25C0\uFE0F", "reverse button", "arrow button left reverse triangle", 8], ["\u23EA", "fast reverse button", "arrow button double fast reverse rewind", 8], ["\u23EE\uFE0F", "last track button", "arrow button last previous scene track triangle", 8], ["\u{1F53C}", "upwards button", "arrow button red up upwards", 8], ["\u23EB", "fast up button", "arrow button double fast up", 8], ["\u{1F53D}", "downwards button", "arrow button down downwards red", 8], ["\u23EC", "fast down button", "arrow button double down fast", 8], ["\u23F8\uFE0F", "pause button", "bar button double pause vertical", 8], ["\u23F9\uFE0F", "stop button", "button square stop", 8], ["\u23FA\uFE0F", "record button", "button circle record", 8], ["\u23CF\uFE0F", "eject button", "button eject", 8], ["\u{1F3A6}", "cinema", "camera film movie", 8], ["\u{1F505}", "dim button", "brightness button dim low", 8], ["\u{1F506}", "bright button", "bright brightness button light", 8], ["\u{1F4F6}", "antenna bars", "antenna bar bars cell communication mobile phone signal telephone", 8], ["\u{1F6DC}", "wireless", "broadband computer connectivity hotspot internet network router smartphone wi-fi wifi", 8], ["\u{1F4F3}", "vibration mode", "cell communication mobile mode phone telephone vibration", 8], ["\u{1F4F4}", "mobile phone off", "cell mobile off phone telephone", 8], ["\u2640\uFE0F", "female sign", "female sign woman", 8], ["\u2642\uFE0F", "male sign", "male man sign", 8], ["\u26A7\uFE0F", "transgender symbol", "symbol transgender", 8], ["\u2716\uFE0F", "multiply", "cancel multiplication sign x \xD7", 8], ["\u2795", "plus", "+", 8], ["\u2796", "minus", "- heavy math sign \u2212", 8], ["\u2797", "divide", "division heavy math sign \xF7", 8], ["\u{1F7F0}", "heavy equals sign", "answer equal equality equals heavy math sign", 8], ["\u267E\uFE0F", "infinity", "forever unbounded universal", 8], ["\u203C\uFE0F", "double exclamation mark", "! !! bangbang double exclamation mark punctuation", 8], ["\u2049\uFE0F", "exclamation question mark", "! !? ? exclamation interrobang mark punctuation question", 8], ["\u2753", "red question mark", "? mark punctuation question red", 8], ["\u2754", "white question mark", "? mark outlined punctuation question white", 8], ["\u2755", "white exclamation mark", "! bang exclamation mark outlined punctuation white", 8], ["\u2757", "red exclamation mark", "! bang exclamation mark punctuation red", 8], ["\u3030\uFE0F", "wavy dash", "dash punctuation wavy", 8], ["\u{1F4B1}", "currency exchange", "bank currency exchange money", 8], ["\u{1F4B2}", "heavy dollar sign", "billion cash charge currency dollar heavy million money pay sign", 8], ["\u2695\uFE0F", "medical symbol", "aesculapius medical medicine staff symbol", 8], ["\u267B\uFE0F", "recycling symbol", "recycle recycling symbol", 8], ["\u269C\uFE0F", "fleur-de-lis", "knights", 8], ["\u{1F531}", "trident emblem", "anchor emblem poseidon ship tool trident", 8], ["\u{1F4DB}", "name badge", "badge name", 8], ["\u{1F530}", "Japanese symbol for beginner", "Japanese beginner chevron green leaf symbol tool yellow", 8], ["\u2B55", "hollow red circle", "circle heavy hollow large o red", 8], ["\u2705", "check mark button", "button check checked checkmark complete completed done fixed mark tick", 8], ["\u2611\uFE0F", "check box with check", "ballot box check checked done off tick \u2713", 8], ["\u2714\uFE0F", "check mark", "check checked checkmark done heavy mark tick \u2713", 8], ["\u274C", "cross mark", "cancel cross mark multiplication multiply x \xD7", 8], ["\u274E", "cross mark button", "button cross mark multiplication multiply square x \xD7", 8], ["\u27B0", "curly loop", "curl curly loop", 8], ["\u27BF", "double curly loop", "curl curly double loop", 8], ["\u303D\uFE0F", "part alternation mark", "alternation mark part", 8], ["\u2733\uFE0F", "eight-spoked asterisk", "* asterisk eight-spoked", 8], ["\u2734\uFE0F", "eight-pointed star", "* eight-pointed star", 8], ["\u2747\uFE0F", "sparkle", "*", 8], ["\xA9\uFE0F", "copyright", "C", 8], ["\xAE\uFE0F", "registered", "R", 8], ["\u2122\uFE0F", "trade mark", "TM mark trade trademark", 8], ["\u{1FADF}", "splatter", "drip holi ink liquid mess paint spill stain", 8], ["#\uFE0F\u20E3", "keycap: #", "keycap", 8], ["*\uFE0F\u20E3", "keycap: *", "keycap", 8], ["0\uFE0F\u20E3", "keycap: 0", "0 keycap zero", 8], ["1\uFE0F\u20E3", "keycap: 1", "1 keycap one", 8], ["2\uFE0F\u20E3", "keycap: 2", "2 keycap two", 8], ["3\uFE0F\u20E3", "keycap: 3", "3 keycap three", 8], ["4\uFE0F\u20E3", "keycap: 4", "4 four keycap", 8], ["5\uFE0F\u20E3", "keycap: 5", "5 five keycap", 8], ["6\uFE0F\u20E3", "keycap: 6", "6 keycap six", 8], ["7\uFE0F\u20E3", "keycap: 7", "7 keycap seven", 8], ["8\uFE0F\u20E3", "keycap: 8", "8 eight keycap", 8], ["9\uFE0F\u20E3", "keycap: 9", "9 keycap nine", 8], ["\u{1F51F}", "keycap: 10", "keycap", 8], ["\u{1F520}", "input latin uppercase", "ABCD input latin letters uppercase", 8], ["\u{1F521}", "input latin lowercase", "abcd input latin letters lowercase", 8], ["\u{1F522}", "input numbers", "1234 input numbers", 8], ["\u{1F523}", "input symbols", "% & input symbols \u266A \u3012", 8], ["\u{1F524}", "input latin letters", "abc alphabet input latin letters", 8], ["\u{1F170}\uFE0F", "A button (blood type)", "blood button type", 8], ["\u{1F18E}", "AB button (blood type)", "AB blood button type", 8], ["\u{1F171}\uFE0F", "B button (blood type)", "B blood button type", 8], ["\u{1F191}", "CL button", "CL button", 8], ["\u{1F192}", "COOL button", "COOL button", 8], ["\u{1F193}", "FREE button", "FREE button", 8], ["\u2139\uFE0F", "information", "I", 8], ["\u{1F194}", "ID button", "ID button identity", 8], ["\u24C2\uFE0F", "circled M", "M circle circled", 8], ["\u{1F195}", "NEW button", "NEW button", 8], ["\u{1F196}", "NG button", "NG button", 8], ["\u{1F17E}\uFE0F", "O button (blood type)", "O blood button type", 8], ["\u{1F197}", "OK button", "OK button okay", 8], ["\u{1F17F}\uFE0F", "P button", "P button parking", 8], ["\u{1F198}", "SOS button", "SOS button help", 8], ["\u{1F199}", "UP! button", "UP UP! button mark", 8], ["\u{1F19A}", "VS button", "VS button versus", 8], ["\u{1F201}", "Japanese \u201Chere\u201D button", "Japanese button here katakana", 8], ["\u{1F202}\uFE0F", "Japanese \u201Cservice charge\u201D button", "Japanese button charge katakana service", 8], ["\u{1F237}\uFE0F", "Japanese \u201Cmonthly amount\u201D button", "Japanese amount button ideograph monthly", 8], ["\u{1F236}", "Japanese \u201Cnot free of charge\u201D button", "Japanese button charge free ideograph not", 8], ["\u{1F22F}", "Japanese \u201Creserved\u201D button", "Japanese button ideograph reserved", 8], ["\u{1F250}", "Japanese \u201Cbargain\u201D button", "Japanese bargain button ideograph", 8], ["\u{1F239}", "Japanese \u201Cdiscount\u201D button", "Japanese button discount ideograph", 8], ["\u{1F21A}", "Japanese \u201Cfree of charge\u201D button", "Japanese button charge free ideograph", 8], ["\u{1F232}", "Japanese \u201Cprohibited\u201D button", "Japanese button ideograph prohibited", 8], ["\u{1F251}", "Japanese \u201Cacceptable\u201D button", "Japanese acceptable button ideograph", 8], ["\u{1F238}", "Japanese \u201Capplication\u201D button", "Japanese application button ideograph", 8], ["\u{1F234}", "Japanese \u201Cpassing grade\u201D button", "Japanese button grade ideograph passing", 8], ["\u{1F233}", "Japanese \u201Cvacancy\u201D button", "Japanese button ideograph vacancy", 8], ["\u3297\uFE0F", "Japanese \u201Ccongratulations\u201D button", "Japanese button congratulations ideograph", 8], ["\u3299\uFE0F", "Japanese \u201Csecret\u201D button", "Japanese button ideograph secret", 8], ["\u{1F23A}", "Japanese \u201Copen for business\u201D button", "Japanese business button ideograph open", 8], ["\u{1F235}", "Japanese \u201Cno vacancy\u201D button", "Japanese button ideograph no vacancy", 8], ["\u{1F534}", "red circle", "circle geometric red", 8], ["\u{1F7E0}", "orange circle", "circle orange", 8], ["\u{1F7E1}", "yellow circle", "circle yellow", 8], ["\u{1F7E2}", "green circle", "circle green", 8], ["\u{1F535}", "blue circle", "blue circle geometric", 8], ["\u{1F7E3}", "purple circle", "circle purple", 8], ["\u{1F7E4}", "brown circle", "brown circle", 8], ["\u26AB", "black circle", "black circle geometric", 8], ["\u26AA", "white circle", "circle geometric white", 8], ["\u{1F7E5}", "red square", "card penalty red square", 8], ["\u{1F7E7}", "orange square", "orange square", 8], ["\u{1F7E8}", "yellow square", "card penalty square yellow", 8], ["\u{1F7E9}", "green square", "green square", 8], ["\u{1F7E6}", "blue square", "blue square", 8], ["\u{1F7EA}", "purple square", "purple square", 8], ["\u{1F7EB}", "brown square", "brown square", 8], ["\u2B1B", "black large square", "black geometric large square", 8], ["\u2B1C", "white large square", "geometric large square white", 8], ["\u25FC\uFE0F", "black medium square", "black geometric medium square", 8], ["\u25FB\uFE0F", "white medium square", "geometric medium square white", 8], ["\u25FE", "black medium-small square", "black geometric medium-small square", 8], ["\u25FD", "white medium-small square", "geometric medium-small square white", 8], ["\u25AA\uFE0F", "black small square", "black geometric small square", 8], ["\u25AB\uFE0F", "white small square", "geometric small square white", 8], ["\u{1F536}", "large orange diamond", "diamond geometric large orange", 8], ["\u{1F537}", "large blue diamond", "blue diamond geometric large", 8], ["\u{1F538}", "small orange diamond", "diamond geometric orange small", 8], ["\u{1F539}", "small blue diamond", "blue diamond geometric small", 8], ["\u{1F53A}", "red triangle pointed up", "geometric pointed red triangle up", 8], ["\u{1F53B}", "red triangle pointed down", "down geometric pointed red triangle", 8], ["\u{1F4A0}", "diamond with a dot", "comic diamond dot geometric", 8], ["\u{1F518}", "radio button", "button geometric radio", 8], ["\u{1F533}", "white square button", "button geometric outlined square white", 8], ["\u{1F532}", "black square button", "black button geometric square", 8], ["\u{1F3C1}", "chequered flag", "checkered chequered finish flag flags game race racing sport win", 9], ["\u{1F6A9}", "triangular flag", "construction flag golf post triangular", 9], ["\u{1F38C}", "crossed flags", "Japanese celebration cross crossed flags", 9], ["\u{1F3F4}", "black flag", "black flag waving", 9], ["\u{1F3F3}\uFE0F", "white flag", "flag waving white", 9], ["\u{1F3F3}\uFE0F\u200D\u{1F308}", "rainbow flag", "bisexual flag gay genderqueer glbt glbtq lesbian lgbt lgbtq lgbtqia", 9], ["\u{1F3F3}\uFE0F\u200D\u26A7\uFE0F", "transgender flag", "blue flag light pink transgender white", 9], ["\u{1F3F4}\u200D\u2620\uFE0F", "pirate flag", "Jolly Roger flag pirate plunder treasure", 9], ["\u{1F1E6}\u{1F1E8}", "flag: Ascension Island", "AC flag", 9], ["\u{1F1E6}\u{1F1E9}", "flag: Andorra", "AD flag", 9], ["\u{1F1E6}\u{1F1EA}", "flag: United Arab Emirates", "AE flag", 9], ["\u{1F1E6}\u{1F1EB}", "flag: Afghanistan", "AF flag", 9], ["\u{1F1E6}\u{1F1EC}", "flag: Antigua & Barbuda", "AG flag", 9], ["\u{1F1E6}\u{1F1EE}", "flag: Anguilla", "AI flag", 9], ["\u{1F1E6}\u{1F1F1}", "flag: Albania", "AL flag", 9], ["\u{1F1E6}\u{1F1F2}", "flag: Armenia", "AM flag", 9], ["\u{1F1E6}\u{1F1F4}", "flag: Angola", "AO flag", 9], ["\u{1F1E6}\u{1F1F6}", "flag: Antarctica", "AQ flag", 9], ["\u{1F1E6}\u{1F1F7}", "flag: Argentina", "AR flag", 9], ["\u{1F1E6}\u{1F1F8}", "flag: American Samoa", "AS flag", 9], ["\u{1F1E6}\u{1F1F9}", "flag: Austria", "AT flag", 9], ["\u{1F1E6}\u{1F1FA}", "flag: Australia", "AU flag", 9], ["\u{1F1E6}\u{1F1FC}", "flag: Aruba", "AW flag", 9], ["\u{1F1E6}\u{1F1FD}", "flag: \xC5land Islands", "AX flag", 9], ["\u{1F1E6}\u{1F1FF}", "flag: Azerbaijan", "AZ flag", 9], ["\u{1F1E7}\u{1F1E6}", "flag: Bosnia & Herzegovina", "BA flag", 9], ["\u{1F1E7}\u{1F1E7}", "flag: Barbados", "BB flag", 9], ["\u{1F1E7}\u{1F1E9}", "flag: Bangladesh", "BD flag", 9], ["\u{1F1E7}\u{1F1EA}", "flag: Belgium", "BE flag", 9], ["\u{1F1E7}\u{1F1EB}", "flag: Burkina Faso", "BF flag", 9], ["\u{1F1E7}\u{1F1EC}", "flag: Bulgaria", "BG flag", 9], ["\u{1F1E7}\u{1F1ED}", "flag: Bahrain", "BH flag", 9], ["\u{1F1E7}\u{1F1EE}", "flag: Burundi", "BI flag", 9], ["\u{1F1E7}\u{1F1EF}", "flag: Benin", "BJ flag", 9], ["\u{1F1E7}\u{1F1F1}", "flag: St. Barth\xE9lemy", "BL flag", 9], ["\u{1F1E7}\u{1F1F2}", "flag: Bermuda", "BM flag", 9], ["\u{1F1E7}\u{1F1F3}", "flag: Brunei", "BN flag", 9], ["\u{1F1E7}\u{1F1F4}", "flag: Bolivia", "BO flag", 9], ["\u{1F1E7}\u{1F1F6}", "flag: Caribbean Netherlands", "BQ flag", 9], ["\u{1F1E7}\u{1F1F7}", "flag: Brazil", "BR flag", 9], ["\u{1F1E7}\u{1F1F8}", "flag: Bahamas", "BS flag", 9], ["\u{1F1E7}\u{1F1F9}", "flag: Bhutan", "BT flag", 9], ["\u{1F1E7}\u{1F1FB}", "flag: Bouvet Island", "BV flag", 9], ["\u{1F1E7}\u{1F1FC}", "flag: Botswana", "BW flag", 9], ["\u{1F1E7}\u{1F1FE}", "flag: Belarus", "BY flag", 9], ["\u{1F1E7}\u{1F1FF}", "flag: Belize", "BZ flag", 9], ["\u{1F1E8}\u{1F1E6}", "flag: Canada", "CA flag", 9], ["\u{1F1E8}\u{1F1E8}", "flag: Cocos (Keeling) Islands", "CC flag", 9], ["\u{1F1E8}\u{1F1E9}", "flag: Congo - Kinshasa", "CD flag", 9], ["\u{1F1E8}\u{1F1EB}", "flag: Central African Republic", "CF flag", 9], ["\u{1F1E8}\u{1F1EC}", "flag: Congo - Brazzaville", "CG flag", 9], ["\u{1F1E8}\u{1F1ED}", "flag: Switzerland", "CH flag", 9], ["\u{1F1E8}\u{1F1EE}", "flag: C\xF4te d\u2019Ivoire", "CI flag", 9], ["\u{1F1E8}\u{1F1F0}", "flag: Cook Islands", "CK flag", 9], ["\u{1F1E8}\u{1F1F1}", "flag: Chile", "CL flag", 9], ["\u{1F1E8}\u{1F1F2}", "flag: Cameroon", "CM flag", 9], ["\u{1F1E8}\u{1F1F3}", "flag: China", "CN flag", 9], ["\u{1F1E8}\u{1F1F4}", "flag: Colombia", "CO flag", 9], ["\u{1F1E8}\u{1F1F5}", "flag: Clipperton Island", "CP flag", 9], ["\u{1F1E8}\u{1F1F6}", "flag: Sark", "CQ flag", 9], ["\u{1F1E8}\u{1F1F7}", "flag: Costa Rica", "CR flag", 9], ["\u{1F1E8}\u{1F1FA}", "flag: Cuba", "CU flag", 9], ["\u{1F1E8}\u{1F1FB}", "flag: Cape Verde", "CV flag", 9], ["\u{1F1E8}\u{1F1FC}", "flag: Cura\xE7ao", "CW flag", 9], ["\u{1F1E8}\u{1F1FD}", "flag: Christmas Island", "CX flag", 9], ["\u{1F1E8}\u{1F1FE}", "flag: Cyprus", "CY flag", 9], ["\u{1F1E8}\u{1F1FF}", "flag: Czechia", "CZ flag", 9], ["\u{1F1E9}\u{1F1EA}", "flag: Germany", "DE flag", 9], ["\u{1F1E9}\u{1F1EC}", "flag: Diego Garcia", "DG flag", 9], ["\u{1F1E9}\u{1F1EF}", "flag: Djibouti", "DJ flag", 9], ["\u{1F1E9}\u{1F1F0}", "flag: Denmark", "DK flag", 9], ["\u{1F1E9}\u{1F1F2}", "flag: Dominica", "DM flag", 9], ["\u{1F1E9}\u{1F1F4}", "flag: Dominican Republic", "DO flag", 9], ["\u{1F1E9}\u{1F1FF}", "flag: Algeria", "DZ flag", 9], ["\u{1F1EA}\u{1F1E6}", "flag: Ceuta & Melilla", "EA flag", 9], ["\u{1F1EA}\u{1F1E8}", "flag: Ecuador", "EC flag", 9], ["\u{1F1EA}\u{1F1EA}", "flag: Estonia", "EE flag", 9], ["\u{1F1EA}\u{1F1EC}", "flag: Egypt", "EG flag", 9], ["\u{1F1EA}\u{1F1ED}", "flag: Western Sahara", "EH flag", 9], ["\u{1F1EA}\u{1F1F7}", "flag: Eritrea", "ER flag", 9], ["\u{1F1EA}\u{1F1F8}", "flag: Spain", "ES flag", 9], ["\u{1F1EA}\u{1F1F9}", "flag: Ethiopia", "ET flag", 9], ["\u{1F1EA}\u{1F1FA}", "flag: European Union", "EU flag", 9], ["\u{1F1EB}\u{1F1EE}", "flag: Finland", "FI flag", 9], ["\u{1F1EB}\u{1F1EF}", "flag: Fiji", "FJ flag", 9], ["\u{1F1EB}\u{1F1F0}", "flag: Falkland Islands", "FK flag", 9], ["\u{1F1EB}\u{1F1F2}", "flag: Micronesia", "FM flag", 9], ["\u{1F1EB}\u{1F1F4}", "flag: Faroe Islands", "FO flag", 9], ["\u{1F1EB}\u{1F1F7}", "flag: France", "FR flag", 9], ["\u{1F1EC}\u{1F1E6}", "flag: Gabon", "GA flag", 9], ["\u{1F1EC}\u{1F1E7}", "flag: United Kingdom", "GB flag", 9], ["\u{1F1EC}\u{1F1E9}", "flag: Grenada", "GD flag", 9], ["\u{1F1EC}\u{1F1EA}", "flag: Georgia", "GE flag", 9], ["\u{1F1EC}\u{1F1EB}", "flag: French Guiana", "GF flag", 9], ["\u{1F1EC}\u{1F1EC}", "flag: Guernsey", "GG flag", 9], ["\u{1F1EC}\u{1F1ED}", "flag: Ghana", "GH flag", 9], ["\u{1F1EC}\u{1F1EE}", "flag: Gibraltar", "GI flag", 9], ["\u{1F1EC}\u{1F1F1}", "flag: Greenland", "GL flag", 9], ["\u{1F1EC}\u{1F1F2}", "flag: Gambia", "GM flag", 9], ["\u{1F1EC}\u{1F1F3}", "flag: Guinea", "GN flag", 9], ["\u{1F1EC}\u{1F1F5}", "flag: Guadeloupe", "GP flag", 9], ["\u{1F1EC}\u{1F1F6}", "flag: Equatorial Guinea", "GQ flag", 9], ["\u{1F1EC}\u{1F1F7}", "flag: Greece", "GR flag", 9], ["\u{1F1EC}\u{1F1F8}", "flag: South Georgia & South Sandwich Islands", "GS flag", 9], ["\u{1F1EC}\u{1F1F9}", "flag: Guatemala", "GT flag", 9], ["\u{1F1EC}\u{1F1FA}", "flag: Guam", "GU flag", 9], ["\u{1F1EC}\u{1F1FC}", "flag: Guinea-Bissau", "GW flag", 9], ["\u{1F1EC}\u{1F1FE}", "flag: Guyana", "GY flag", 9], ["\u{1F1ED}\u{1F1F0}", "flag: Hong Kong SAR China", "HK flag", 9], ["\u{1F1ED}\u{1F1F2}", "flag: Heard Island & McDonald Islands", "HM flag", 9], ["\u{1F1ED}\u{1F1F3}", "flag: Honduras", "HN flag", 9], ["\u{1F1ED}\u{1F1F7}", "flag: Croatia", "HR flag", 9], ["\u{1F1ED}\u{1F1F9}", "flag: Haiti", "HT flag", 9], ["\u{1F1ED}\u{1F1FA}", "flag: Hungary", "HU flag", 9], ["\u{1F1EE}\u{1F1E8}", "flag: Canary Islands", "IC flag", 9], ["\u{1F1EE}\u{1F1E9}", "flag: Indonesia", "ID flag", 9], ["\u{1F1EE}\u{1F1EA}", "flag: Ireland", "IE flag", 9], ["\u{1F1EE}\u{1F1F1}", "flag: Israel", "IL flag", 9], ["\u{1F1EE}\u{1F1F2}", "flag: Isle of Man", "IM flag", 9], ["\u{1F1EE}\u{1F1F3}", "flag: India", "IN flag", 9], ["\u{1F1EE}\u{1F1F4}", "flag: British Indian Ocean Territory", "IO flag", 9], ["\u{1F1EE}\u{1F1F6}", "flag: Iraq", "IQ flag", 9], ["\u{1F1EE}\u{1F1F7}", "flag: Iran", "IR flag", 9], ["\u{1F1EE}\u{1F1F8}", "flag: Iceland", "IS flag", 9], ["\u{1F1EE}\u{1F1F9}", "flag: Italy", "IT flag", 9], ["\u{1F1EF}\u{1F1EA}", "flag: Jersey", "JE flag", 9], ["\u{1F1EF}\u{1F1F2}", "flag: Jamaica", "JM flag", 9], ["\u{1F1EF}\u{1F1F4}", "flag: Jordan", "JO flag", 9], ["\u{1F1EF}\u{1F1F5}", "flag: Japan", "JP flag", 9], ["\u{1F1F0}\u{1F1EA}", "flag: Kenya", "KE flag", 9], ["\u{1F1F0}\u{1F1EC}", "flag: Kyrgyzstan", "KG flag", 9], ["\u{1F1F0}\u{1F1ED}", "flag: Cambodia", "KH flag", 9], ["\u{1F1F0}\u{1F1EE}", "flag: Kiribati", "KI flag", 9], ["\u{1F1F0}\u{1F1F2}", "flag: Comoros", "KM flag", 9], ["\u{1F1F0}\u{1F1F3}", "flag: St. Kitts & Nevis", "KN flag", 9], ["\u{1F1F0}\u{1F1F5}", "flag: North Korea", "KP flag", 9], ["\u{1F1F0}\u{1F1F7}", "flag: South Korea", "KR flag", 9], ["\u{1F1F0}\u{1F1FC}", "flag: Kuwait", "KW flag", 9], ["\u{1F1F0}\u{1F1FE}", "flag: Cayman Islands", "KY flag", 9], ["\u{1F1F0}\u{1F1FF}", "flag: Kazakhstan", "KZ flag", 9], ["\u{1F1F1}\u{1F1E6}", "flag: Laos", "LA flag", 9], ["\u{1F1F1}\u{1F1E7}", "flag: Lebanon", "LB flag", 9], ["\u{1F1F1}\u{1F1E8}", "flag: St. Lucia", "LC flag", 9], ["\u{1F1F1}\u{1F1EE}", "flag: Liechtenstein", "LI flag", 9], ["\u{1F1F1}\u{1F1F0}", "flag: Sri Lanka", "LK flag", 9], ["\u{1F1F1}\u{1F1F7}", "flag: Liberia", "LR flag", 9], ["\u{1F1F1}\u{1F1F8}", "flag: Lesotho", "LS flag", 9], ["\u{1F1F1}\u{1F1F9}", "flag: Lithuania", "LT flag", 9], ["\u{1F1F1}\u{1F1FA}", "flag: Luxembourg", "LU flag", 9], ["\u{1F1F1}\u{1F1FB}", "flag: Latvia", "LV flag", 9], ["\u{1F1F1}\u{1F1FE}", "flag: Libya", "LY flag", 9], ["\u{1F1F2}\u{1F1E6}", "flag: Morocco", "MA flag", 9], ["\u{1F1F2}\u{1F1E8}", "flag: Monaco", "MC flag", 9], ["\u{1F1F2}\u{1F1E9}", "flag: Moldova", "MD flag", 9], ["\u{1F1F2}\u{1F1EA}", "flag: Montenegro", "ME flag", 9], ["\u{1F1F2}\u{1F1EB}", "flag: St. Martin", "MF flag", 9], ["\u{1F1F2}\u{1F1EC}", "flag: Madagascar", "MG flag", 9], ["\u{1F1F2}\u{1F1ED}", "flag: Marshall Islands", "MH flag", 9], ["\u{1F1F2}\u{1F1F0}", "flag: North Macedonia", "MK flag", 9], ["\u{1F1F2}\u{1F1F1}", "flag: Mali", "ML flag", 9], ["\u{1F1F2}\u{1F1F2}", "flag: Myanmar (Burma)", "MM flag", 9], ["\u{1F1F2}\u{1F1F3}", "flag: Mongolia", "MN flag", 9], ["\u{1F1F2}\u{1F1F4}", "flag: Macao SAR China", "MO flag", 9], ["\u{1F1F2}\u{1F1F5}", "flag: Northern Mariana Islands", "MP flag", 9], ["\u{1F1F2}\u{1F1F6}", "flag: Martinique", "MQ flag", 9], ["\u{1F1F2}\u{1F1F7}", "flag: Mauritania", "MR flag", 9], ["\u{1F1F2}\u{1F1F8}", "flag: Montserrat", "MS flag", 9], ["\u{1F1F2}\u{1F1F9}", "flag: Malta", "MT flag", 9], ["\u{1F1F2}\u{1F1FA}", "flag: Mauritius", "MU flag", 9], ["\u{1F1F2}\u{1F1FB}", "flag: Maldives", "MV flag", 9], ["\u{1F1F2}\u{1F1FC}", "flag: Malawi", "MW flag", 9], ["\u{1F1F2}\u{1F1FD}", "flag: Mexico", "MX flag", 9], ["\u{1F1F2}\u{1F1FE}", "flag: Malaysia", "MY flag", 9], ["\u{1F1F2}\u{1F1FF}", "flag: Mozambique", "MZ flag", 9], ["\u{1F1F3}\u{1F1E6}", "flag: Namibia", "NA flag", 9], ["\u{1F1F3}\u{1F1E8}", "flag: New Caledonia", "NC flag", 9], ["\u{1F1F3}\u{1F1EA}", "flag: Niger", "NE flag", 9], ["\u{1F1F3}\u{1F1EB}", "flag: Norfolk Island", "NF flag", 9], ["\u{1F1F3}\u{1F1EC}", "flag: Nigeria", "NG flag", 9], ["\u{1F1F3}\u{1F1EE}", "flag: Nicaragua", "NI flag", 9], ["\u{1F1F3}\u{1F1F1}", "flag: Netherlands", "NL flag", 9], ["\u{1F1F3}\u{1F1F4}", "flag: Norway", "NO flag", 9], ["\u{1F1F3}\u{1F1F5}", "flag: Nepal", "NP flag", 9], ["\u{1F1F3}\u{1F1F7}", "flag: Nauru", "NR flag", 9], ["\u{1F1F3}\u{1F1FA}", "flag: Niue", "NU flag", 9], ["\u{1F1F3}\u{1F1FF}", "flag: New Zealand", "NZ flag", 9], ["\u{1F1F4}\u{1F1F2}", "flag: Oman", "OM flag", 9], ["\u{1F1F5}\u{1F1E6}", "flag: Panama", "PA flag", 9], ["\u{1F1F5}\u{1F1EA}", "flag: Peru", "PE flag", 9], ["\u{1F1F5}\u{1F1EB}", "flag: French Polynesia", "PF flag", 9], ["\u{1F1F5}\u{1F1EC}", "flag: Papua New Guinea", "PG flag", 9], ["\u{1F1F5}\u{1F1ED}", "flag: Philippines", "PH flag", 9], ["\u{1F1F5}\u{1F1F0}", "flag: Pakistan", "PK flag", 9], ["\u{1F1F5}\u{1F1F1}", "flag: Poland", "PL flag", 9], ["\u{1F1F5}\u{1F1F2}", "flag: St. Pierre & Miquelon", "PM flag", 9], ["\u{1F1F5}\u{1F1F3}", "flag: Pitcairn Islands", "PN flag", 9], ["\u{1F1F5}\u{1F1F7}", "flag: Puerto Rico", "PR flag", 9], ["\u{1F1F5}\u{1F1F8}", "flag: Palestinian Territories", "PS flag", 9], ["\u{1F1F5}\u{1F1F9}", "flag: Portugal", "PT flag", 9], ["\u{1F1F5}\u{1F1FC}", "flag: Palau", "PW flag", 9], ["\u{1F1F5}\u{1F1FE}", "flag: Paraguay", "PY flag", 9], ["\u{1F1F6}\u{1F1E6}", "flag: Qatar", "QA flag", 9], ["\u{1F1F7}\u{1F1EA}", "flag: R\xE9union", "RE flag", 9], ["\u{1F1F7}\u{1F1F4}", "flag: Romania", "RO flag", 9], ["\u{1F1F7}\u{1F1F8}", "flag: Serbia", "RS flag", 9], ["\u{1F1F7}\u{1F1FA}", "flag: Russia", "RU flag", 9], ["\u{1F1F7}\u{1F1FC}", "flag: Rwanda", "RW flag", 9], ["\u{1F1F8}\u{1F1E6}", "flag: Saudi Arabia", "SA flag", 9], ["\u{1F1F8}\u{1F1E7}", "flag: Solomon Islands", "SB flag", 9], ["\u{1F1F8}\u{1F1E8}", "flag: Seychelles", "SC flag", 9], ["\u{1F1F8}\u{1F1E9}", "flag: Sudan", "SD flag", 9], ["\u{1F1F8}\u{1F1EA}", "flag: Sweden", "SE flag", 9], ["\u{1F1F8}\u{1F1EC}", "flag: Singapore", "SG flag", 9], ["\u{1F1F8}\u{1F1ED}", "flag: St. Helena, Ascension & Tristan da Cunha", "SH flag", 9], ["\u{1F1F8}\u{1F1EE}", "flag: Slovenia", "SI flag", 9], ["\u{1F1F8}\u{1F1EF}", "flag: Svalbard & Jan Mayen", "SJ flag", 9], ["\u{1F1F8}\u{1F1F0}", "flag: Slovakia", "SK flag", 9], ["\u{1F1F8}\u{1F1F1}", "flag: Sierra Leone", "SL flag", 9], ["\u{1F1F8}\u{1F1F2}", "flag: San Marino", "SM flag", 9], ["\u{1F1F8}\u{1F1F3}", "flag: Senegal", "SN flag", 9], ["\u{1F1F8}\u{1F1F4}", "flag: Somalia", "SO flag", 9], ["\u{1F1F8}\u{1F1F7}", "flag: Suriname", "SR flag", 9], ["\u{1F1F8}\u{1F1F8}", "flag: South Sudan", "SS flag", 9], ["\u{1F1F8}\u{1F1F9}", "flag: S\xE3o Tom\xE9 & Pr\xEDncipe", "ST flag", 9], ["\u{1F1F8}\u{1F1FB}", "flag: El Salvador", "SV flag", 9], ["\u{1F1F8}\u{1F1FD}", "flag: Sint Maarten", "SX flag", 9], ["\u{1F1F8}\u{1F1FE}", "flag: Syria", "SY flag", 9], ["\u{1F1F8}\u{1F1FF}", "flag: Eswatini", "SZ flag", 9], ["\u{1F1F9}\u{1F1E6}", "flag: Tristan da Cunha", "TA flag", 9], ["\u{1F1F9}\u{1F1E8}", "flag: Turks & Caicos Islands", "TC flag", 9], ["\u{1F1F9}\u{1F1E9}", "flag: Chad", "TD flag", 9], ["\u{1F1F9}\u{1F1EB}", "flag: French Southern and Antarctic Lands", "TF flag", 9], ["\u{1F1F9}\u{1F1EC}", "flag: Togo", "TG flag", 9], ["\u{1F1F9}\u{1F1ED}", "flag: Thailand", "TH flag", 9], ["\u{1F1F9}\u{1F1EF}", "flag: Tajikistan", "TJ flag", 9], ["\u{1F1F9}\u{1F1F0}", "flag: Tokelau", "TK flag", 9], ["\u{1F1F9}\u{1F1F1}", "flag: Timor-Leste", "TL flag", 9], ["\u{1F1F9}\u{1F1F2}", "flag: Turkmenistan", "TM flag", 9], ["\u{1F1F9}\u{1F1F3}", "flag: Tunisia", "TN flag", 9], ["\u{1F1F9}\u{1F1F4}", "flag: Tonga", "TO flag", 9], ["\u{1F1F9}\u{1F1F7}", "flag: T\xFCrkiye", "TR flag", 9], ["\u{1F1F9}\u{1F1F9}", "flag: Trinidad & Tobago", "TT flag", 9], ["\u{1F1F9}\u{1F1FB}", "flag: Tuvalu", "TV flag", 9], ["\u{1F1F9}\u{1F1FC}", "flag: Taiwan", "TW flag", 9], ["\u{1F1F9}\u{1F1FF}", "flag: Tanzania", "TZ flag", 9], ["\u{1F1FA}\u{1F1E6}", "flag: Ukraine", "UA flag", 9], ["\u{1F1FA}\u{1F1EC}", "flag: Uganda", "UG flag", 9], ["\u{1F1FA}\u{1F1F2}", "flag: U.S. Outlying Islands", "UM flag", 9], ["\u{1F1FA}\u{1F1F3}", "flag: United Nations", "UN flag", 9], ["\u{1F1FA}\u{1F1F8}", "flag: United States", "US flag", 9], ["\u{1F1FA}\u{1F1FE}", "flag: Uruguay", "UY flag", 9], ["\u{1F1FA}\u{1F1FF}", "flag: Uzbekistan", "UZ flag", 9], ["\u{1F1FB}\u{1F1E6}", "flag: Vatican City", "VA flag", 9], ["\u{1F1FB}\u{1F1E8}", "flag: St. Vincent & Grenadines", "VC flag", 9], ["\u{1F1FB}\u{1F1EA}", "flag: Venezuela", "VE flag", 9], ["\u{1F1FB}\u{1F1EC}", "flag: British Virgin Islands", "VG flag", 9], ["\u{1F1FB}\u{1F1EE}", "flag: U.S. Virgin Islands", "VI flag", 9], ["\u{1F1FB}\u{1F1F3}", "flag: Vietnam", "VN flag", 9], ["\u{1F1FB}\u{1F1FA}", "flag: Vanuatu", "VU flag", 9], ["\u{1F1FC}\u{1F1EB}", "flag: Wallis & Futuna", "WF flag", 9], ["\u{1F1FC}\u{1F1F8}", "flag: Samoa", "WS flag", 9], ["\u{1F1FD}\u{1F1F0}", "flag: Kosovo", "XK flag", 9], ["\u{1F1FE}\u{1F1EA}", "flag: Yemen", "YE flag", 9], ["\u{1F1FE}\u{1F1F9}", "flag: Mayotte", "YT flag", 9], ["\u{1F1FF}\u{1F1E6}", "flag: South Africa", "ZA flag", 9], ["\u{1F1FF}\u{1F1F2}", "flag: Zambia", "ZM flag", 9], ["\u{1F1FF}\u{1F1FC}", "flag: Zimbabwe", "ZW flag", 9], ["\u{1F3F4}\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}", "flag: England", "flag gbeng", 9], ["\u{1F3F4}\u{E0067}\u{E0062}\u{E0073}\u{E0063}\u{E0074}\u{E007F}", "flag: Scotland", "flag gbsct", 9], ["\u{1F3F4}\u{E0067}\u{E0062}\u{E0077}\u{E006C}\u{E0073}\u{E007F}", "flag: Wales", "flag gbwls", 9]];

// plugin-src/client/icons.js
var React = __toESM(require("react"), 1);
var h = React.createElement;
function make(paths, { viewBox = "0 0 24 24", fill = false } = {}) {
  return function Icon({ size = 18, className = "", ...rest }) {
    return h("svg", {
      width: size,
      height: size,
      viewBox,
      className,
      "aria-hidden": true,
      focusable: false,
      fill: fill ? "currentColor" : "none",
      stroke: fill ? "none" : "currentColor",
      strokeWidth: 1.7,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      ...rest
    }, paths.map((d, index) => typeof d === "string" ? h("path", { key: index, d }) : h(d.tag, { key: index, ...d.attrs })));
  };
}
var IconChat = make(["M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 4v-4h0A2.5 2.5 0 0 1 4 13.5v-8Z"]);
var IconStatus = make([{ tag: "circle", attrs: { cx: 12, cy: 12, r: 8 } }, { tag: "circle", attrs: { cx: 12, cy: 12, r: 3.2 } }, "M12 2v2M12 20v2M2 12h2M20 12h2"]);
var IconContacts = make([{ tag: "circle", attrs: { cx: 12, cy: 8, r: 3.5 } }, "M5 20c.8-3.4 3.5-5.5 7-5.5s6.2 2.1 7 5.5"]);
var IconMedia = make(["M3 6.5A2.5 2.5 0 0 1 5.5 4h13A2.5 2.5 0 0 1 21 6.5v11a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5v-11Z", { tag: "circle", attrs: { cx: 8.5, cy: 9.5, r: 1.6 } }, "m4 17 5-5 3.5 3.5L16 12l4 4.5"]);
var IconAccounts = make([{ tag: "circle", attrs: { cx: 12, cy: 12, r: 8.5 } }, { tag: "circle", attrs: { cx: 12, cy: 9, r: 2.8 } }, "M6.5 18.2c1.2-2.2 3.1-3.4 5.5-3.4s4.3 1.2 5.5 3.4"]);
var IconSettings = make([{ tag: "circle", attrs: { cx: 12, cy: 12, r: 3 } }, "M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.56V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.11-1.56 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.56-1.03H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.65 8.9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34H9a1.7 1.7 0 0 0 1.03-1.56V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1.03 1.56 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87V9a1.7 1.7 0 0 0 1.56 1.03H21a2 2 0 1 1 0 4h-.09A1.7 1.7 0 0 0 19.4 15Z"]);
var IconSearch = make([{ tag: "circle", attrs: { cx: 11, cy: 11, r: 6.5 } }, "m16 16 4.5 4.5"]);
var IconInfo = make([{ tag: "circle", attrs: { cx: 12, cy: 12, r: 9 } }, "M12 11v6M12 7.5v.5"]);
var IconPin = make(["M9 4h6l-1 6 3 3v2H7v-2l3-3-1-6Z", "M12 15v6"]);
var IconArchive = make(["M3 5.5A1.5 1.5 0 0 1 4.5 4h15A1.5 1.5 0 0 1 21 5.5v2A1.5 1.5 0 0 1 19.5 9h-15A1.5 1.5 0 0 1 3 7.5v-2Z", "M5 9v9.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V9", "M9.5 13h5"]);
var IconMore = make([{ tag: "circle", attrs: { cx: 5, cy: 12, r: 1.3, fill: "currentColor", stroke: "none" } }, { tag: "circle", attrs: { cx: 12, cy: 12, r: 1.3, fill: "currentColor", stroke: "none" } }, { tag: "circle", attrs: { cx: 19, cy: 12, r: 1.3, fill: "currentColor", stroke: "none" } }]);
var IconClose = make(["M6 6l12 12M18 6 6 18"]);
var IconPlus = make(["M12 5v14M5 12h14"]);
var IconRefresh = make(["M20 11a8 8 0 1 0-2.3 6.4", "M20 5v6h-6"]);
var IconEmoji = make([{ tag: "circle", attrs: { cx: 12, cy: 12, r: 9 } }, "M8.5 14.2c.9 1.4 2.1 2.1 3.5 2.1s2.6-.7 3.5-2.1", { tag: "circle", attrs: { cx: 9, cy: 9.8, r: 1, fill: "currentColor", stroke: "none" } }, { tag: "circle", attrs: { cx: 15, cy: 9.8, r: 1, fill: "currentColor", stroke: "none" } }]);
var IconAttach = make(["M21 11.5 12.5 20a5 5 0 0 1-7-7l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.7 1.7 0 0 1-2.4-2.4l7.8-7.8"]);
var IconSend = make(["M20.5 3.5 3.5 10.2l6.8 3 3 6.8 7.2-16.5Z", "m10.3 13.2 4.7-4.7"]);
var IconReply = make(["M9 14 4 9l5-5", "M4 9h9a7 7 0 0 1 7 7v3"]);
var IconTrash = make(["M4 7h16", "M9 7V4.5h6V7", "M6.5 7 7.5 20h9L17.5 7", "M10 11v5M14 11v5"]);
var IconEdit = make(["M4 20h4l10-10-4-4L4 16v4Z", "m13.5 6.5 4 4"]);
var IconDownload = make(["M12 4v11", "m7.5 10.5 4.5 4.5 4.5-4.5", "M5 20h14"]);
var IconCheck = make(["m5 12.5 4.5 4.5L19 7.5"]);
var IconChevron = make(["m9 6 6 6-6 6"]);
var IconBack = make(["m15 6-6 6 6 6"]);
var IconMicrophone = make(["M12 15a3.5 3.5 0 0 0 3.5-3.5v-5a3.5 3.5 0 0 0-7 0v5A3.5 3.5 0 0 0 12 15Z", "M5.5 11.5a6.5 6.5 0 0 0 13 0", "M12 18v3M9 21h6"]);
var IconCamera = make(["M4 8h3l1.5-2.5h7L17 8h3a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 20 19H4a1.5 1.5 0 0 1-1.5-1.5v-8A1.5 1.5 0 0 1 4 8Z", { tag: "circle", attrs: { cx: 12, cy: 13, r: 3.2 } }]);
var IconStar = make(["m12 3.5 2.6 5.4 6 .8-4.3 4.2 1 5.9-5.3-2.8-5.3 2.8 1-5.9L3.4 9.7l6-.8L12 3.5Z"], { fill: true });
var IconSparkle = make(["M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z", "M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z"], { fill: true });
var IconClock = make([{ tag: "circle", attrs: { cx: 12, cy: 12, r: 9 } }, "M12 7v5l3.5 2"]);
var IconEye = make(["M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z", { tag: "circle", attrs: { cx: 12, cy: 12, r: 3 } }]);
var IconLogout = make(["M9 4H5.5A1.5 1.5 0 0 0 4 5.5v13A1.5 1.5 0 0 0 5.5 20H9", "M14 8l4 4-4 4", "M18 12H9"]);
var IconWhatsapp = make(["M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3Z", "M8.8 8.3c.4 2.7 2.8 5.1 5.6 5.8l1.3-1.7-2.2-1-.8.8c-1-.4-1.8-1.2-2.2-2.2l.8-.8-1-2.1-1.5 1.2Z"]);
var IconQr = make(["M4 4h6v6H4V4ZM14 4h6v6h-6V4ZM4 14h6v6H4v-6Z", "M14 14h2v2h-2zM18 14h2v2h-2zM14 18h2v2h-2zM18 18h2v2h-2z"], { fill: true });

// plugin-src/client/emoji-picker.js
var h2 = React2.createElement;
var { useState, useEffect, useMemo, useRef, useCallback } = React2;
var RECENT_KEY = "dpwa.emojiRecent";
var MAX_RECENT = 24;
var QUICK_REACTIONS = ["\u{1F44D}", "\u2764\uFE0F", "\u{1F602}", "\u{1F62E}", "\u{1F622}", "\u{1F64F}"];
var INDEX = EMOJIS.map(([emoji, label, tags, group]) => ({
  emoji,
  label,
  group,
  haystack: `${label} ${tags}`.toLowerCase()
}));
var CATEGORY_ORDER = Object.keys(EMOJI_CATEGORIES).map(Number);
function readRecent() {
  try {
    const raw = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
    return Array.isArray(raw) ? raw.filter((item) => typeof item === "string").slice(0, MAX_RECENT) : [];
  } catch {
    return [];
  }
}
function rememberRecent(emoji) {
  try {
    const next = [emoji, ...readRecent().filter((item) => item !== emoji)].slice(0, MAX_RECENT);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    return next;
  } catch {
    return [];
  }
}
function EmojiPicker({ t, onPick, onClose, title, focusKey }) {
  const [query, setQuery] = useState("");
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
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onClose?.();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onClose]);
  const normalized = query.trim().toLowerCase();
  const results = useMemo(() => {
    if (!normalized) return null;
    const tokens = normalized.split(/\s+/).filter(Boolean);
    const out = [];
    for (const item of INDEX) {
      if (tokens.every((token2) => item.haystack.includes(token2))) {
        out.push(item);
        if (out.length >= 240) break;
      }
    }
    return out;
  }, [normalized]);
  const visible = useMemo(() => {
    if (results) return results;
    return INDEX.filter((item) => item.group === group);
  }, [results, group]);
  const pick = useCallback((emoji) => {
    setRecent(rememberRecent(emoji));
    onPick(emoji);
  }, [onPick]);
  const onSearchKeyDown = (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      const first = (results || visible)[0];
      if (first) pick(first.emoji);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      gridRef.current?.querySelector("button")?.focus();
    }
  };
  return h2(
    "div",
    { className: "dpwa-emoji-panel", role: "dialog", "aria-label": title || t("emoji.title") },
    h2(
      "div",
      { className: "dpwa-emoji-head" },
      h2(
        "div",
        { className: "dpwa-emoji-search" },
        h2(IconSearch, { size: 15 }),
        h2("input", {
          ref: inputRef,
          className: "dpwa-emoji-input",
          type: "text",
          value: query,
          placeholder: t("emoji.search"),
          "aria-label": t("emoji.search"),
          onChange: (event) => setQuery(event.target.value),
          onKeyDown: onSearchKeyDown
        })
      ),
      h2("button", { type: "button", className: "dpwa-icon-plain", "aria-label": t("common.close"), onClick: onClose }, h2(IconClose, { size: 15 }))
    ),
    !results && recent.length > 0 ? h2(
      "div",
      { className: "dpwa-emoji-recent" },
      h2("div", { className: "dpwa-emoji-label" }, t("emoji.recent")),
      h2(
        "div",
        { className: "dpwa-emoji-grid is-recent" },
        recent.map((emoji) => h2("button", {
          key: `recent-${emoji}`,
          type: "button",
          className: "dpwa-emoji-btn",
          title: emoji,
          onClick: () => pick(emoji)
        }, emoji))
      )
    ) : null,
    h2(
      "div",
      { className: "dpwa-emoji-cats", role: "tablist" },
      CATEGORY_ORDER.map((id2) => h2("button", {
        key: id2,
        type: "button",
        role: "tab",
        "aria-selected": !results && group === id2,
        className: `dpwa-emoji-cat${!results && group === id2 ? " is-active" : ""}`,
        onClick: () => {
          setQuery("");
          setGroup(id2);
        }
      }, EMOJI_CATEGORIES[id2]))
    ),
    h2(
      "div",
      { className: "dpwa-emoji-body" },
      results && results.length === 0 ? h2("div", { className: "dpwa-emoji-empty" }, t("emoji.empty")) : null,
      results ? h2("div", { className: "dpwa-emoji-label" }, `${results.length} ${t("emoji.results")}`) : null,
      h2(
        "div",
        { className: "dpwa-emoji-grid", ref: gridRef },
        visible.map((item) => h2("button", {
          key: `${item.emoji}-${item.group}`,
          type: "button",
          className: "dpwa-emoji-btn",
          title: item.label,
          "aria-label": item.label,
          onClick: () => pick(item.emoji)
        }, item.emoji))
      )
    )
  );
}

// plugin-src/client/ornaments.js
var React3 = __toESM(require("react"), 1);
var h3 = React3.createElement;
var CYAN_PATHS = [
  "M4 72 L4 28 Q4 4 28 4 L72 4",
  "M12 64 C22 56, 34 51, 48 53 C41 46, 35 37, 33 26",
  "M64 12 C56 22, 51 34, 53 48 C46 41, 37 35, 26 33",
  "M20 20 C40 17, 60 26, 64 44 C67 56, 56 64, 47 59 C39 54, 39 44, 47 42 C52 41, 55 45, 53 49",
  "M88 6 C102 8, 114 15, 124 27",
  "M6 88 C8 102, 15 114, 27 124",
  "M78 78 C86 82, 92 88, 96 96"
];
var GOLD_PATHS = [
  "M6 40 C14 28, 26 20, 40 16",
  "M36 8 C48 6, 60 8, 70 12",
  "M10 32 C16 38, 24 38, 28 32",
  "M56 56 C66 54, 78 56, 90 62",
  "M122 10 C130 14, 136 20, 140 28",
  "M10 122 C14 130, 20 136, 28 140"
];
var GOLD_DOTS = [
  [118, 22, 1.8],
  [22, 118, 1.8],
  [96, 54, 1.3],
  [54, 96, 1.3],
  [104, 72, 1.1],
  [72, 104, 1.1],
  [134, 46, 1.4],
  [46, 134, 1.4]
];
var CYAN_DOTS = [
  [136, 70, 1.2],
  [70, 136, 1.2],
  [12, 96, 1.1],
  [96, 12, 1.1],
  [144, 96, 1],
  [96, 144, 1]
];
function CornerSvg({ className }) {
  return h3(
    "svg",
    {
      className: `dpwa-orn ${className || ""}`.trim(),
      viewBox: "0 0 160 160",
      fill: "none",
      "aria-hidden": true,
      focusable: false
    },
    h3(
      "g",
      { className: "dpwa-orn-cyan", strokeWidth: 1.35, strokeLinecap: "round", strokeLinejoin: "round" },
      CYAN_PATHS.map((d) => h3("path", { key: d, d }))
    ),
    h3(
      "g",
      { className: "dpwa-orn-gold", strokeWidth: 1.15, strokeLinecap: "round", strokeLinejoin: "round" },
      GOLD_PATHS.map((d) => h3("path", { key: d, d }))
    ),
    h3(
      "g",
      { className: "dpwa-orn-gold" },
      GOLD_DOTS.map(([cx2, cy, r]) => h3("circle", { key: `${cx2}-${cy}`, cx: cx2, cy, r, fill: "currentColor", stroke: "none" }))
    ),
    h3(
      "g",
      { className: "dpwa-orn-cyan" },
      CYAN_DOTS.map(([cx2, cy, r]) => h3("circle", { key: `${cx2}-${cy}`, cx: cx2, cy, r, fill: "currentColor", stroke: "none" }))
    )
  );
}
function PanelOrnaments({ variant = "" }) {
  const cls = variant ? ` is-${variant}` : "";
  return h3(
    "div",
    { className: `dpwa-ornaments${cls}`, "aria-hidden": true },
    h3(CornerSvg, { className: "is-tl" }),
    h3(CornerSvg, { className: "is-tr" }),
    h3(CornerSvg, { className: "is-bl" }),
    h3(CornerSvg, { className: "is-br" })
  );
}

// plugin-src/client/whatsapp-page.js
var h4 = React4.createElement;
var { useState: useState2, useEffect: useEffect2, useCallback: useCallback2, useMemo: useMemo2, useRef: useRef2, useReducer } = React4;
var TABS = ["chats", "status", "contacts", "media", "accounts", "settings"];
var MEDIA_KINDS = ["image", "video", "audio", "document", "sticker"];
function cx(...values) {
  return values.filter(Boolean).join(" ");
}
function useT(locale) {
  const [, force] = useReducer((value) => value + 1, 0);
  useEffect2(() => {
    if (!locale?.subscribe) return void 0;
    const unsubscribe = locale.subscribe(() => force());
    return () => {
      if (typeof unsubscribe === "function") unsubscribe();
    };
  }, [locale]);
  return useMemo2(() => {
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
      parts.push(h4("span", { key: `mention-${key++}`, className: "dpwa-mention" }, `@${name2}`));
      lastIndex = match.index + match[0].length;
      continue;
    }
    const raw = match[2];
    const trimmed = raw.replace(/[.,;:!?)\]}]+$/u, "");
    const trailing = raw.slice(trimmed.length);
    const href = /^www\./i.test(trimmed) ? `https://${trimmed}` : trimmed;
    if (match.index > lastIndex) parts.push(content.slice(lastIndex, match.index));
    parts.push(h4("a", {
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
function Avatar({ name: name2, jid, group, accountId, className }) {
  const [url, setUrl] = useState2(null);
  useEffect2(() => {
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
  return h4(
    "div",
    { className: cx("dpwa-avatar", group && "is-group", className), "aria-hidden": true },
    url ? h4("img", { className: "dpwa-avatar-img", src: url, alt: "" }) : initialOf(name2, jid)
  );
}
function StatusBadge({ state, t }) {
  return h4("span", { className: cx("dpwa-badge", statusClass(state)) }, t(`status.${state}`) || state);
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
  const [url, setUrl] = useState2(null);
  const [loading, setLoading] = useState2(false);
  const [error, setError] = useState2(null);
  const [visible, setVisible] = useState2(false);
  const [nonce, setNonce] = useState2(0);
  const ref = useRef2(null);
  useEffect2(() => {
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
  useEffect2(() => {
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
  const retry = useCallback2(() => {
    setError(null);
    setNonce((value) => value + 1);
  }, []);
  return { ref, url, loading, error, retry, available };
}
function MediaOverlay({ t, media, onClose, onToast }) {
  const { path, type, name: name2, size } = media;
  const [url, setUrl] = useState2(null);
  const [loading, setLoading] = useState2(true);
  const [error, setError] = useState2(null);
  const [zoom, setZoom] = useState2(1);
  const [rotation, setRotation] = useState2(0);
  const [pan, setPan] = useState2({ x: 0, y: 0 });
  const dragRef = useRef2(null);
  const isImage = type === "image" || type === "sticker";
  const isVideo = type === "video";
  const isAudio = type === "audio";
  useEffect2(() => {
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
  const reset = useCallback2(() => {
    setZoom(1);
    setRotation(0);
    setPan({ x: 0, y: 0 });
  }, []);
  const zoomBy = useCallback2((factor) => {
    setZoom((value) => Math.min(8, Math.max(0.25, value * factor)));
  }, []);
  useEffect2(() => {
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
  const download2 = useCallback2(async () => {
    try {
      await api.download(path, name2);
    } catch (cause) {
      onToast(cause?.message || t("common.error"));
    }
  }, [path, name2, onToast, t]);
  const closeOnBackdrop = (event) => {
    if (event.target === event.currentTarget) onClose();
  };
  return h4(
    "div",
    {
      className: "dpwa-overlay",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": name2 || t(`chat.label.${type}`),
      onMouseDown: closeOnBackdrop
    },
    h4(
      "div",
      { className: "dpwa-overlay-head" },
      h4(
        "div",
        { className: "dpwa-overlay-title" },
        h4("strong", null, name2 || t(`chat.label.${type}`)),
        size ? h4("span", { className: "dpwa-small dpwa-muted" }, fmtBytes(size)) : null
      ),
      h4(
        "div",
        { className: "dpwa-overlay-actions" },
        isImage ? h4(
          React4.Fragment,
          null,
          h4("button", { type: "button", className: "dpwa-btn is-small", title: t("media.zoomOut"), onClick: () => zoomBy(0.8) }, "\u2212"),
          h4("span", { className: "dpwa-overlay-zoom" }, `${Math.round(zoom * 100)}%`),
          h4("button", { type: "button", className: "dpwa-btn is-small", title: t("media.zoomIn"), onClick: () => zoomBy(1.25) }, "\uFF0B"),
          h4("button", { type: "button", className: "dpwa-btn is-small", onClick: reset }, t("media.reset")),
          h4("button", { type: "button", className: "dpwa-btn is-small", onClick: () => setRotation((value) => (value + 90) % 360) }, t("media.rotate"))
        ) : null,
        h4("button", { type: "button", className: "dpwa-btn is-small is-primary", onClick: download2 }, t("common.download")),
        h4("button", { type: "button", className: "dpwa-btn is-small", "aria-label": t("common.close"), onClick: onClose }, "\u2715")
      )
    ),
    h4(
      "div",
      { className: "dpwa-overlay-body", onMouseDown: closeOnBackdrop },
      loading ? h4("div", { className: "dpwa-overlay-status" }, t("common.loading")) : null,
      error ? h4("div", { className: "dpwa-overlay-status" }, error) : null,
      url && isImage ? h4("img", {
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
      url && isVideo ? h4("video", { className: "dpwa-overlay-video", src: url, controls: true, autoPlay: true, playsInline: true }) : null,
      url && isAudio ? h4("div", { className: "dpwa-overlay-audio" }, h4("audio", { src: url, controls: true, autoPlay: true })) : null,
      url && !isImage && !isVideo && !isAudio ? h4(
        "div",
        { className: "dpwa-overlay-doc" },
        h4("div", { className: "dpwa-overlay-doc-icon", "aria-hidden": true }, "\u{1F4C4}"),
        h4("div", { className: "dpwa-overlay-doc-name" }, name2 || t(`chat.label.${type}`)),
        h4("div", { className: "dpwa-small dpwa-muted" }, size ? fmtBytes(size) : "")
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
  const download2 = useCallback2(async () => {
    try {
      await api.download(path, fallbackName);
    } catch (cause) {
      onToast(cause?.message || t("common.error"));
    }
  }, [path, fallbackName, onToast, t]);
  const openViewer = useCallback2(() => {
    if (unavailable) return;
    onOpenMedia({ accountId, path, type: message.type, name: fallbackName, size: media.size });
  }, [accountId, path, message.type, fallbackName, media.size, unavailable, onOpenMedia]);
  return h4(
    "div",
    { className: "dpwa-media-box", ref },
    h4(
      "div",
      { className: "dpwa-media-meta" },
      h4("span", null, label),
      media.name ? h4("span", null, `\xB7 ${media.name}`) : null,
      media.size ? h4("span", null, `\xB7 ${fmtBytes(media.size)}`) : null,
      message.type === "audio" && media.ptt ? h4("span", null, `\xB7 ${t("chat.voiceNote")}`) : null
    ),
    unavailable ? h4("div", { className: "dpwa-media-unavailable" }, t("media.unavailable")) : null,
    !unavailable && loading ? h4("div", { className: "dpwa-media-placeholder" }, t("common.loading")) : null,
    !unavailable && error ? h4(
      "div",
      { className: "dpwa-media-error" },
      h4("span", null, t("media.previewUnavailable")),
      h4("button", { type: "button", className: "dpwa-btn is-small", onClick: retry }, t("media.retry"))
    ) : null,
    url && isVisual ? h4("img", {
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
    url && message.type === "video" ? h4("video", {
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
    url && message.type === "audio" ? h4("audio", { src: url, controls: true }) : null,
    h4(
      "div",
      { className: "dpwa-media-actions" },
      !unavailable && message.type === "document" ? h4("button", {
        type: "button",
        className: "dpwa-btn is-small",
        onClick: openViewer
      }, t("common.open")) : null,
      !unavailable ? h4("button", { type: "button", className: "dpwa-btn is-small", onClick: download2 }, t("common.download")) : null
    )
  );
}
function OrnamentDivider({ label, className }) {
  return h4(
    "div",
    { className: cx("dpwa-divider", className) },
    h4("span", { className: "dpwa-divider-line" }),
    h4("span", { className: "dpwa-divider-mark", "aria-hidden": true }, "\u2726"),
    label ? h4("span", { className: "dpwa-divider-label" }, label) : null,
    label ? h4("span", { className: "dpwa-divider-mark", "aria-hidden": true }, "\u2726") : null,
    h4("span", { className: "dpwa-divider-line" })
  );
}
function IconBtn({ icon: Icon, label, className, size = 18, ...rest }) {
  return h4("button", {
    type: "button",
    className: cx("dpwa-iconbtn", className),
    title: label,
    "aria-label": label,
    ...rest
  }, h4(Icon, { size }));
}
function StatusMedia({ t, accountId, item, className }) {
  const path = `/accounts/${accountId}/statuses/${encodeURIComponent(item.id)}/media`;
  const media = item.media || {};
  const unavailable = media.error === "media-unavailable";
  const isVideo = item.type === "video";
  const { ref, url, loading, error, retry } = useMediaUrl(path, { auto: !unavailable, available: !unavailable });
  return h4(
    "div",
    { className: cx("dpwa-status-media", className), ref },
    unavailable ? h4("div", { className: "dpwa-status-media-state" }, t("media.unavailable")) : null,
    !unavailable && loading ? h4("div", { className: "dpwa-status-media-state" }, t("common.loading")) : null,
    !unavailable && error ? h4(
      "div",
      { className: "dpwa-status-media-state" },
      h4("span", null, t("media.previewUnavailable")),
      h4("button", { type: "button", className: "dpwa-btn is-small", onClick: retry }, t("media.retry"))
    ) : null,
    url && isVideo ? h4("video", { className: "dpwa-status-video", src: url, controls: true, autoPlay: true, playsInline: true }) : null,
    url && !isVideo ? h4("img", { className: "dpwa-status-img", src: url, alt: item.text || t("status.title") }) : null
  );
}
function StatusViewer({ t, accountId, groups, startIndex, onClose, onViewed, onReply, onDelete, onToast }) {
  const [gi, setGi] = useState2(startIndex || 0);
  const [ii, setIi] = useState2(0);
  const group = groups[gi] || groups[0];
  const items = group?.items || [];
  const item = items[ii] || null;
  const goNext = useCallback2(() => {
    if (!group) {
      onClose?.();
      return;
    }
    if (ii + 1 < items.length) setIi(ii + 1);
    else if (gi + 1 < groups.length) {
      setGi(gi + 1);
      setIi(0);
    } else onClose?.();
  }, [group, items.length, ii, gi, groups.length, onClose]);
  const goPrev = useCallback2(() => {
    if (ii > 0) setIi(ii - 1);
    else if (gi > 0) {
      const prev = groups[gi - 1];
      setGi(gi - 1);
      setIi(Math.max(0, (prev?.items?.length || 1) - 1));
    }
  }, [ii, gi, groups]);
  useEffect2(() => {
    if (!item) return void 0;
    if (!item.fromMe && !item.viewed) {
      api.request(`/accounts/${accountId}/statuses/${encodeURIComponent(item.id)}/view`, { method: "POST", body: {} }).then(() => onViewed?.(item.id)).catch(() => void 0);
    }
    const timer = setTimeout(goNext, item.type === "image" || item.type === "video" ? 6500 : 5e3);
    return () => clearTimeout(timer);
  }, [accountId, item?.id, item?.viewed, item?.fromMe, item?.type, goNext, onViewed]);
  useEffect2(() => {
    const onKey = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose?.();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        goNext();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        goPrev();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goNext, goPrev, onClose]);
  if (!item || !group) return null;
  const isMedia = item.type === "image" || item.type === "video";
  return h4(
    "div",
    {
      className: "dpwa-status-viewer",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": t("status.title"),
      onMouseDown: (event) => {
        if (event.target === event.currentTarget) onClose?.();
      }
    },
    h4(
      "div",
      { className: "dpwa-status-card" },
      h4("div", { className: "dpwa-status-card-bg", "aria-hidden": true }),
      h4(PanelOrnaments, { variant: "viewer" }),
      h4(
        "div",
        { className: "dpwa-status-progress" },
        items.map((entry, index) => h4("span", {
          key: entry.id,
          className: cx("dpwa-status-seg", index < ii && "is-done", index === ii && "is-current", entry.viewed && "is-viewed")
        }, index === ii ? h4("span", { className: "dpwa-status-seg-fill" }) : null))
      ),
      h4(
        "div",
        { className: "dpwa-status-top" },
        h4(Avatar, { name: group.senderName, jid: group.senderId, accountId, className: "is-sm" }),
        h4(
          "div",
          { className: "dpwa-status-who" },
          h4("strong", null, group.fromMe ? t("status.you") : group.senderName || shortJid(group.senderId)),
          h4("span", null, fmtListTime(item.timestamp))
        ),
        h4("button", { type: "button", className: "dpwa-status-close", "aria-label": t("common.close"), onClick: onClose }, h4(IconClose, { size: 18 }))
      ),
      h4(
        "div",
        { className: "dpwa-status-body" },
        isMedia ? h4(StatusMedia, { t, accountId, item, className: "is-viewer" }) : h4("div", { className: "dpwa-status-text" }, item.text || `[${item.type}]`)
      ),
      h4("button", { type: "button", className: "dpwa-status-nav is-prev", "aria-label": t("status.prev"), onClick: goPrev }, h4(IconBack, { size: 22 })),
      h4("button", { type: "button", className: "dpwa-status-nav is-next", "aria-label": t("status.next"), onClick: goNext }, h4(IconChevron, { size: 22 })),
      h4(
        "div",
        { className: "dpwa-status-actions" },
        !item.fromMe ? h4("button", {
          type: "button",
          className: "dpwa-btn is-small is-glass",
          onClick: () => onReply?.({
            jid: group.senderId,
            name: group.senderName || shortJid(group.senderId),
            statusId: item.id,
            text: item.text || "",
            type: item.type
          })
        }, h4(IconReply, { size: 14 }), ` ${t("status.reply")}`) : null,
        item.fromMe ? h4("button", {
          type: "button",
          className: "dpwa-btn is-small is-danger",
          onClick: () => {
            if (window.confirm(t("status.deleteConfirm"))) void onDelete?.(item);
          }
        }, h4(IconTrash, { size: 14 }), ` ${t("common.delete")}`) : null,
        h4("span", { className: "dpwa-status-pos" }, `${ii + 1} / ${items.length}`)
      )
    )
  );
}
function ChatInfoDrawer({ t, account, chat, onClose }) {
  const [info, setInfo] = useState2(null);
  const [loading, setLoading] = useState2(true);
  const [error, setError] = useState2(null);
  useEffect2(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(chat.jid)}/info`).then((value) => {
      if (!cancelled) setInfo(value);
    }).catch((cause) => {
      if (!cancelled) setError(cause?.message || String(cause));
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [account.botId, chat.jid]);
  const name2 = info?.name || chat.name || shortJid(chat.jid);
  return h4(
    React4.Fragment,
    null,
    h4("div", { className: "dpwa-drawer-backdrop", onClick: onClose }),
    h4(
      "aside",
      { className: "dpwa-info-drawer", role: "dialog", "aria-label": t("info.title") },
      h4(
        "div",
        { className: "dpwa-info-head" },
        h4("strong", null, t("info.title")),
        h4("button", { type: "button", className: "dpwa-icon-plain", "aria-label": t("common.close"), onClick: onClose }, h4(IconClose, { size: 16 }))
      ),
      h4(
        "div",
        { className: "dpwa-info-main" },
        h4(Avatar, { name: name2, jid: chat.jid, group: chat.kind === "group", accountId: account.botId }),
        h4("div", { className: "dpwa-info-name" }, name2),
        h4(
          "div",
          { className: "dpwa-info-sub" },
          info?.kind === "group" ? `${t("contacts.group")} \xB7 ${info?.size ?? 0} ${t("info.members")}` : info?.number ? `+${info.number}` : shortJid(chat.jid)
        ),
        info?.about ? h4("div", { className: "dpwa-info-about" }, info.about) : null
      ),
      loading ? h4("div", { className: "dpwa-info-empty" }, t("common.loading")) : null,
      error ? h4("div", { className: "dpwa-info-empty" }, error) : null,
      info && !loading ? h4(
        React4.Fragment,
        null,
        h4(
          "dl",
          { className: "dpwa-info-meta" },
          h4("dt", null, "JID"),
          h4("dd", null, chat.jid),
          info.about ? h4(React4.Fragment, null, h4("dt", null, t("info.about")), h4("dd", null, info.about)) : null,
          info.description ? h4(React4.Fragment, null, h4("dt", null, t("info.description")), h4("dd", null, info.description)) : null
        ),
        Array.isArray(info.participants) && info.participants.length > 0 ? h4(
          "div",
          { className: "dpwa-info-members" },
          h4("div", { className: "dpwa-info-section-title" }, `${t("info.members")} (${info.size ?? info.participants.length})`),
          h4(
            "div",
            { className: "dpwa-info-member-list" },
            info.participants.slice(0, 80).map((participant, index) => h4(
              "div",
              { key: `${participant.jid || index}-${index}`, className: "dpwa-info-member" },
              h4("span", { className: "dpwa-info-member-avatar", "aria-hidden": true }, initialOf(participant.name, participant.jid)),
              h4("span", { className: "dpwa-info-member-name" }, participant.name || participant.phoneNumber || shortJid(participant.jid)),
              participant.admin ? h4("span", { className: "dpwa-info-member-tag" }, participant.admin === "superadmin" ? "\u{1F451}" : "\u2605") : null
            ))
          ),
          info.participants.length > 80 || (info.size || 0) > 80 ? h4("div", { className: "dpwa-info-more" }, `+${Math.max(0, (info.size || info.participants.length) - 80)} ${t("info.moreMembers")}`) : null
        ) : null
      ) : null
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
  onReact,
  onReactMore,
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
  const reactions = Array.isArray(message.reactions) ? message.reactions : [];
  const reactionGroups = useMemo2(() => {
    const map = /* @__PURE__ */ new Map();
    for (const reaction of reactions) {
      if (!reaction?.emoji) continue;
      let entry = map.get(reaction.emoji);
      if (!entry) {
        entry = { emoji: reaction.emoji, count: 0, names: [], mine: false };
        map.set(reaction.emoji, entry);
      }
      entry.count += 1;
      entry.mine = entry.mine || reaction.fromMe === true;
      if (reaction.name) entry.names.push(reaction.name);
    }
    return [...map.values()];
  }, [reactions]);
  return h4(
    "div",
    {
      className: cx("dpwa-msg-row", message.fromMe && "is-me"),
      "data-message-id": message.id,
      onDoubleClick: (event) => {
        if (editing) return;
        if (event.target.closest("button, a, input, textarea, select, .dpwa-bubble-quote, .dpwa-media-box, .dpwa-reactions")) return;
        event.preventDefault();
        onReply(message);
      }
    },
    !message.fromMe && isGroup ? h4(
      "div",
      { className: "dpwa-msg-sender" },
      message.senderName || (message.senderId && message.senderId !== message.chatJid ? shortJid(message.senderId) : t("chat.unknownSender"))
    ) : null,
    h4(
      "div",
      { className: "dpwa-bubble-wrap" },
      !editing ? h4(
        "div",
        { className: "dpwa-react-bar", role: "toolbar", "aria-label": t("chat.react") },
        QUICK_REACTIONS.map((emoji) => h4("button", {
          key: emoji,
          type: "button",
          className: "dpwa-react-quick",
          title: emoji,
          "aria-label": emoji,
          onClick: (event) => {
            event.stopPropagation();
            onReact?.(message, emoji);
          }
        }, emoji)),
        onReactMore ? h4("button", {
          type: "button",
          className: "dpwa-react-quick dpwa-react-more",
          title: t("chat.moreReactions"),
          "aria-label": t("chat.moreReactions"),
          onClick: (event) => {
            event.stopPropagation();
            onReactMore(message);
          }
        }, h4(IconEmoji, { size: 15 })) : null
      ) : null,
      h4(
        "div",
        { className: "dpwa-bubble" },
        message.replyTo ? h4(
          "div",
          {
            className: cx("dpwa-bubble-quote", message.replyTo.id && "is-clickable"),
            onClick: () => message.replyTo.id && onJump?.(message.replyTo.id)
          },
          h4("strong", null, t("chat.replyingTo")),
          h4("span", null, renderMentions(message.replyTo.text || message.replyTo.id || "", message.mentions))
        ) : null,
        hasMedia ? h4(MessageMedia, { t, accountId, message, onToast, onOpenMedia }) : null,
        editing ? h4(
          "div",
          { className: "dpwa-edit-box" },
          h4("textarea", {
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
          h4(
            "div",
            { className: "dpwa-edit-actions" },
            h4(
              "button",
              { type: "button", className: "dpwa-btn is-small is-primary", disabled: savingEdit, onClick: onSaveEdit },
              savingEdit ? t("common.loading") : t("chat.save")
            ),
            h4("button", { type: "button", className: "dpwa-btn is-small", disabled: savingEdit, onClick: onCancelEdit }, t("common.cancel"))
          )
        ) : message.text ? h4("div", { className: "dpwa-bubble-text" }, renderMentions(message.text, message.mentions)) : null,
        !editing && !hasMedia && !message.text ? h4("div", { className: "dpwa-bubble-text dpwa-muted" }, `[${message.type}]`) : null,
        h4(
          "div",
          { className: "dpwa-bubble-meta" },
          edited ? h4(
            "span",
            { className: "dpwa-edited-mark", title: message.editedAt ? fmtListTime(message.editedAt) : "" },
            `${t("chat.edited")}${message.editedAt ? ` ${fmtListTime(message.editedAt)}` : ""}`
          ) : null,
          h4("span", null, fmtTime(message.timestamp)),
          message.fromMe ? h4("span", { className: "dpwa-tick" + (message.isRead ? " is-read" : "") }, message.isRead ? "\u2713\u2713" : "\u2713") : null
        )
      ),
      reactionGroups.length > 0 ? h4(
        "div",
        { className: "dpwa-reactions" },
        reactionGroups.map((entry) => h4("button", {
          key: entry.emoji,
          type: "button",
          className: cx("dpwa-reaction-chip", entry.mine && "is-mine"),
          title: entry.names.join(", "),
          onClick: (event) => {
            event.stopPropagation();
            onReact?.(message, entry.emoji);
          }
        }, h4("span", { className: "dpwa-reaction-emoji" }, entry.emoji), entry.count > 1 ? h4("span", { className: "dpwa-reaction-count" }, String(entry.count)) : null))
      ) : null
    ),
    !editing ? h4(
      "div",
      { className: "dpwa-bubble-actions" },
      h4("button", { type: "button", className: "dpwa-act", onClick: () => onReply(message) }, t("chat.reply")),
      h4("button", { type: "button", className: "dpwa-act is-danger", onClick: () => onDelete(message) }, t("chat.delete")),
      editable ? h4("button", { type: "button", className: "dpwa-act", onClick: () => onStartEdit(message) }, t("chat.edit")) : null,
      edited ? h4("button", { type: "button", className: "dpwa-act", onClick: () => onToggleHistory(message) }, t("chat.editHistory")) : null
    ) : null,
    historyOpen ? h4(
      "div",
      { className: "dpwa-edit-history" },
      h4("div", { className: "dpwa-edit-history-title" }, t("chat.editHistory")),
      historyLoading ? h4("div", { className: "dpwa-small dpwa-muted" }, t("common.loading")) : null,
      !historyLoading && (!history || history.length === 0) ? h4("div", { className: "dpwa-small dpwa-muted" }, t("chat.noEditHistory")) : null,
      (history || []).map((entry) => h4(
        "div",
        { key: entry.version, className: "dpwa-edit-version" },
        h4("div", { className: "dpwa-edit-version-meta" }, `${t("chat.beforeEdit")} #${entry.version} \xB7 ${fmtListTime(entry.editedAt)}`),
        h4("div", { className: "dpwa-edit-version-text" }, entry.text || `[${entry.type}]`)
      )),
      message.editedAt ? h4(
        "div",
        { className: "dpwa-edit-version-meta dpwa-edit-current" },
        `${t("chat.currentVersion")} \xB7 ${fmtListTime(message.editedAt)}`
      ) : null
    ) : null
  );
}
function ChatsTab({ t, account, openRequest, onOpenRequestHandled, onToast, onOpenMedia }) {
  const [chats, setChats] = useState2([]);
  const [chatsLoading, setChatsLoading] = useState2(false);
  const [query, setQuery] = useState2("");
  const [debounced, setDebounced] = useState2("");
  const [newChatOpen, setNewChatOpen] = useState2(false);
  const [newChatValue, setNewChatValue] = useState2("");
  const [selected, setSelected] = useState2(null);
  const [messages, setMessages] = useState2([]);
  const [messagesLoading, setMessagesLoading] = useState2(false);
  const [hasMore, setHasMore] = useState2(false);
  const [loadingOlder, setLoadingOlder] = useState2(false);
  const [draft, setDraft] = useState2("");
  const [replyTo, setReplyTo] = useState2(null);
  const [statusReply, setStatusReply] = useState2(null);
  const [pendingFile, setPendingFile] = useState2(null);
  const [sending, setSending] = useState2(false);
  const [editingId, setEditingId] = useState2(null);
  const [editDraft, setEditDraft] = useState2("");
  const [savingEdit, setSavingEdit] = useState2(false);
  const [historyOpenId, setHistoryOpenId] = useState2(null);
  const [historyMap, setHistoryMap] = useState2({});
  const [historyLoadingId, setHistoryLoadingId] = useState2(null);
  const [unreadDividerId, setUnreadDividerId] = useState2(null);
  const [unreadCountAtOpen, setUnreadCountAtOpen] = useState2(0);
  const [showScrollDown, setShowScrollDown] = useState2(false);
  const [quickOpen, setQuickOpen] = useState2(false);
  const [quickQuery, setQuickQuery] = useState2("");
  const [quickChats, setQuickChats] = useState2([]);
  const [quickIndex, setQuickIndex] = useState2(0);
  const [mentionCandidates, setMentionCandidates] = useState2([]);
  const [mentionState, setMentionState] = useState2(null);
  const [pendingMentions, setPendingMentions] = useState2([]);
  const [emojiMode, setEmojiMode] = useState2(null);
  const [searchOpen, setSearchOpen] = useState2(false);
  const [searchQuery, setSearchQuery] = useState2("");
  const [searchResults, setSearchResults] = useState2([]);
  const [searchLoading, setSearchLoading] = useState2(false);
  const [infoOpen, setInfoOpen] = useState2(false);
  const [menuJid, setMenuJid] = useState2(null);
  const [archivedOpen, setArchivedOpen] = useState2(false);
  const [reactionBusy, setReactionBusy] = useState2(null);
  const listRef = useRef2(null);
  const fileInputRef = useRef2(null);
  const composerRef = useRef2(null);
  const nearBottomRef = useRef2(true);
  const lastScrollTopRef = useRef2(0);
  const initialScrollRef = useRef2(false);
  const scrollTargetRef = useRef2(null);
  const typingTimerRef = useRef2(null);
  const lastTypingRef = useRef2(0);
  const rightCtrlRef = useRef2(false);
  const rightShiftRef = useRef2(false);
  useEffect2(() => {
    const timer = setTimeout(() => setDebounced(query.trim()), 250);
    return () => clearTimeout(timer);
  }, [query]);
  const loadChats = useCallback2(async (silent = false) => {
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
  useEffect2(() => {
    void loadChats(false);
  }, [loadChats]);
  useEffect2(() => {
    if (!account) return void 0;
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void loadChats(true);
    }, 5e3);
    return () => clearInterval(timer);
  }, [loadChats, account?.botId]);
  useEffect2(() => {
    setSelected(null);
    setMessages([]);
    setHasMore(false);
    setDraft("");
    setReplyTo(null);
    setStatusReply(null);
    setPendingFile(null);
    setEditingId(null);
    setEditDraft("");
    setHistoryOpenId(null);
    setHistoryMap({});
    setChats([]);
    setMentionState(null);
    setMentionCandidates([]);
    setPendingMentions([]);
    setEmojiMode(null);
    setSearchOpen(false);
    setSearchQuery("");
    setSearchResults([]);
    setInfoOpen(false);
    setMenuJid(null);
  }, [account?.botId]);
  const openChat = useCallback2(async (chat, { statusReply: initialStatusReply = null } = {}) => {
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
    setStatusReply(initialStatusReply || null);
    setPendingFile(null);
    setEditingId(null);
    setEditDraft("");
    setHistoryOpenId(null);
    setMentionState(null);
    setPendingMentions([]);
    setEmojiMode(null);
    setSearchOpen(false);
    setSearchQuery("");
    setSearchResults([]);
    setInfoOpen(false);
    setMenuJid(null);
  }, [account?.botId]);
  const openQuickSwitch = useCallback2(async () => {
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
  const quickFiltered = useMemo2(() => {
    const q = quickQuery.trim().toLowerCase();
    if (!q) return quickChats;
    return quickChats.filter((chat) => [chat.name, chat.jid].some((value) => String(value ?? "").toLowerCase().includes(q)));
  }, [quickChats, quickQuery]);
  const chooseQuick = useCallback2((chat) => {
    setQuickOpen(false);
    void openChat(chat);
  }, [openChat]);
  useEffect2(() => {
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
  useEffect2(() => {
    if (!quickOpen) return;
    setQuickIndex((index) => Math.min(index, Math.max(0, quickFiltered.length - 1)));
  }, [quickOpen, quickFiltered.length]);
  useEffect2(() => {
    if (!quickOpen) return;
    document.querySelector(`.dpwa-quick-item[data-index="${quickIndex}"]`)?.scrollIntoView({ block: "nearest" });
  }, [quickOpen, quickIndex]);
  useEffect2(() => {
    const onDown = (event) => {
      if (event.code === "ControlRight") rightCtrlRef.current = true;
      if (event.code === "ShiftRight") rightShiftRef.current = true;
      if (event.code === "KeyE" && rightCtrlRef.current && rightShiftRef.current) {
        event.preventDefault();
        event.stopPropagation();
        setEmojiMode({ mode: "insert", nonce: Date.now() });
      }
    };
    const onUp = (event) => {
      if (event.code === "ControlRight") rightCtrlRef.current = false;
      if (event.code === "ShiftRight") rightShiftRef.current = false;
    };
    const onBlur = () => {
      rightCtrlRef.current = false;
      rightShiftRef.current = false;
    };
    window.addEventListener("keydown", onDown, true);
    window.addEventListener("keyup", onUp, true);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onDown, true);
      window.removeEventListener("keyup", onUp, true);
      window.removeEventListener("blur", onBlur);
    };
  }, []);
  useEffect2(() => {
    if (!emojiMode) return void 0;
    const onDown = (event) => {
      if (event.target?.closest?.(".dpwa-emoji-panel, .dpwa-emoji-trigger, .dpwa-react-more")) return;
      setEmojiMode(null);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [emojiMode]);
  useEffect2(() => {
    if (!menuJid) return void 0;
    const onDown = (event) => {
      if (!event.target?.closest?.(".dpwa-chat-menu, .dpwa-chat-more")) setMenuJid(null);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [menuJid]);
  const submitNewChat = useCallback2(async () => {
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
  useEffect2(() => {
    if (!openRequest || !account) return;
    if (openRequest.botId && openRequest.botId !== account.botId) return;
    void openChat(openRequest.chat, { statusReply: openRequest.statusReply || null });
    onOpenRequestHandled?.();
  }, [openRequest?.nonce, account?.botId]);
  const selectedJid = selected?.jid ?? null;
  const selectedKind = selected?.kind ?? (selectedJid?.endsWith("@g.us") ? "group" : "direct");
  useEffect2(() => {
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
  const loadLatest = useCallback2(async (silent = true) => {
    if (!account || !selectedJid) return;
    try {
      const result = await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/messages?limit=50`);
      setMessages((previous) => mergeLatest(previous, result.messages || []));
    } catch (cause) {
      if (!silent) onToast(cause?.message || t("common.error"));
    }
  }, [account?.botId, selectedJid, onToast, t]);
  useEffect2(() => {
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
  useEffect2(() => {
    if (!account || !selectedJid) return void 0;
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void loadLatest(true);
    }, 2500);
    return () => clearInterval(timer);
  }, [loadLatest, account?.botId, selectedJid]);
  useEffect2(() => {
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
  useEffect2(() => {
    if (messagesLoading || initialScrollRef.current) return;
    const el = listRef.current;
    if (!el || !nearBottomRef.current) return;
    el.scrollTop = el.scrollHeight;
    lastScrollTopRef.current = el.scrollTop;
    setShowScrollDown(false);
  }, [messages.length, messagesLoading]);
  useEffect2(() => {
    const q = searchQuery.trim();
    if (!q || !account || !selectedJid) {
      setSearchResults([]);
      setSearchLoading(false);
      return void 0;
    }
    let cancelled = false;
    setSearchLoading(true);
    const timer = setTimeout(async () => {
      try {
        const result = await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/messages?q=${encodeURIComponent(q)}&limit=100`);
        if (!cancelled) setSearchResults(result.messages || []);
      } catch (cause) {
        if (!cancelled) onToast(cause?.message || t("common.error"));
      } finally {
        if (!cancelled) setSearchLoading(false);
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [account?.botId, selectedJid, searchQuery, onToast, t]);
  const scrollToBottom = useCallback2(() => {
    const el = listRef.current;
    if (!el) return;
    nearBottomRef.current = true;
    setShowScrollDown(false);
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    lastScrollTopRef.current = el.scrollTop;
  }, []);
  const jumpToMessage = useCallback2((id2) => {
    if (!id2) return;
    const el = listRef.current?.querySelector(`[data-message-id="${String(id2).replace(/["\\]/g, "\\$&")}"]`);
    if (el) el.scrollIntoView({ block: "center", behavior: "smooth" });
    else onToast(t("chat.quotedNotFound"));
  }, [onToast, t]);
  useEffect2(() => () => {
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
  }, []);
  const mentionQueryList = useMemo2(() => {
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
  const detectMention = useCallback2((value, cursor) => {
    const before = value.slice(0, cursor);
    const match = /(?:^|\s)@([^\s@]{0,40})$/.exec(before);
    if (!match) {
      setMentionState(null);
      return;
    }
    const start = cursor - match[1].length - 1;
    setMentionState({ start, end: cursor, query: match[1], activeIndex: 0 });
  }, []);
  const insertMention = useCallback2((candidate) => {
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
  const notifyTyping = useCallback2((composing) => {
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
  const loadOlder = useCallback2(async () => {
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
  const readFile = useCallback2((file) => {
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
  const handleFile = useCallback2((event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    readFile(file);
  }, [readFile]);
  const handlePaste = useCallback2((event) => {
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
  const send = useCallback2(async () => {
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
      } else if (statusReply) {
        const result = await api.request(`/accounts/${account.botId}/statuses/${encodeURIComponent(statusReply.id)}/reply`, {
          method: "POST",
          body: { text }
        });
        if (result?.chatJid) {
          setSelected((previous) => previous ? { ...previous, jid: result.chatJid } : previous);
        }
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
      setStatusReply(null);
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
  }, [account?.botId, selectedJid, sending, draft, pendingFile, replyTo, statusReply, pendingMentions, loadLatest, loadChats, onToast, t]);
  const deleteMessage = useCallback2(async (message) => {
    if (!account || !selectedJid) return;
    if (!window.confirm(t("chat.deleteConfirm"))) return;
    try {
      await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/messages/${encodeURIComponent(message.id)}`, { method: "DELETE" });
      if (replyTo?.id === message.id) setReplyTo(null);
      const result = await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/messages?limit=50`);
      setMessages(result.messages || []);
      setSearchResults((previous) => previous.filter((entry) => entry.id !== message.id));
      setHasMore(result.hasMore === true);
      void loadChats(true);
    } catch (cause) {
      onToast(cause?.message || t("common.error"));
    }
  }, [account?.botId, selectedJid, replyTo?.id, loadChats, onToast, t]);
  const startEdit = useCallback2((message) => {
    setEditingId(message.id);
    setEditDraft(message.text || "");
    setHistoryOpenId(null);
  }, []);
  const cancelEdit = useCallback2(() => {
    setEditingId(null);
    setEditDraft("");
  }, []);
  const saveEdit = useCallback2(async (message) => {
    if (!account || !selectedJid || savingEdit) return;
    const text = editDraft.trim();
    if (!text) {
      onToast(t("chat.editEmpty"));
      return;
    }
    setSavingEdit(true);
    try {
      const result = await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/messages/${encodeURIComponent(message.id)}/edit`, {
        method: "POST",
        body: { text }
      });
      setMessages((previous) => previous.map((entry) => entry.id === message.id ? result.message : entry));
      setSearchResults((previous) => previous.map((entry) => entry.id === message.id ? result.message : entry));
      setEditingId(null);
      setEditDraft("");
      onToast(t("chat.editSaved"));
    } catch (cause) {
      onToast(cause?.message || t("common.error"));
    } finally {
      setSavingEdit(false);
    }
  }, [account?.botId, selectedJid, savingEdit, editDraft, onToast, t]);
  const toggleHistory = useCallback2(async (message) => {
    if (!account || !selectedJid) return;
    if (historyOpenId === message.id) {
      setHistoryOpenId(null);
      return;
    }
    setHistoryOpenId(message.id);
    if (historyMap[message.id]) return;
    setHistoryLoadingId(message.id);
    try {
      const result = await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/messages/${encodeURIComponent(message.id)}/edits`);
      setHistoryMap((previous) => ({ ...previous, [message.id]: result.edits || [] }));
    } catch (cause) {
      onToast(cause?.message || t("common.error"));
    } finally {
      setHistoryLoadingId(null);
    }
  }, [account?.botId, selectedJid, historyOpenId, historyMap, onToast, t]);
  const reactMessage = useCallback2(async (message, emoji) => {
    if (!account || !selectedJid || reactionBusy) return;
    const existing = Array.isArray(message.reactions) ? message.reactions : [];
    const own = existing.find((reaction) => reaction.fromMe);
    const next = own && own.emoji === emoji ? "" : emoji;
    const apply2 = (list) => list.map((entry) => {
      if (entry.id !== message.id) return entry;
      const filtered = (entry.reactions || []).filter((reaction) => !reaction.fromMe);
      return {
        ...entry,
        reactions: next ? [...filtered, { senderId: account.accountJid || account.botId, name: t("common.you"), emoji: next, fromMe: true }] : filtered
      };
    });
    setMessages(apply2);
    setSearchResults(apply2);
    setReactionBusy(message.id);
    try {
      const result = await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/messages/${encodeURIComponent(message.id)}/react`, {
        method: "POST",
        body: { emoji: next }
      });
      if (result?.message) {
        const replace = (list) => list.map((entry) => entry.id === result.message.id ? result.message : entry);
        setMessages(replace);
        setSearchResults(replace);
      }
    } catch (cause) {
      onToast(cause?.message || t("common.error"));
      await loadLatest(true);
    } finally {
      setReactionBusy(null);
    }
  }, [account?.accountJid, account?.botId, selectedJid, reactionBusy, loadLatest, onToast, t]);
  const handleEmojiPick = useCallback2((emoji) => {
    if (emojiMode?.mode === "reaction" && emojiMode.message) {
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
      try {
        el.setSelectionRange(pos, pos);
      } catch {
      }
    });
  }, [emojiMode, reactMessage, draft, notifyTyping]);
  const togglePin = useCallback2(async (chat) => {
    setMenuJid(null);
    try {
      await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(chat.jid)}/pin`, {
        method: "POST",
        body: { pinned: !chat.pinned }
      });
      await loadChats(true);
    } catch (cause) {
      onToast(cause?.message || t("common.error"));
    }
  }, [account?.botId, loadChats, onToast, t]);
  const toggleArchive = useCallback2(async (chat) => {
    setMenuJid(null);
    try {
      await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(chat.jid)}/archive`, {
        method: "POST",
        body: { archived: !chat.archived }
      });
      await loadChats(true);
    } catch (cause) {
      onToast(cause?.message || t("common.error"));
    }
  }, [account?.botId, loadChats, onToast, t]);
  const markReadNow = useCallback2(async () => {
    if (!account || !selectedJid) return;
    try {
      await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/read`, { method: "POST", body: {} });
      void loadChats(true);
      await loadLatest(false);
    } catch (cause) {
      onToast(cause?.message || t("common.error"));
    }
  }, [account?.botId, selectedJid, loadChats, loadLatest, onToast, t]);
  const exportChat = useCallback2(async () => {
    if (!account || !selectedJid) return;
    try {
      const safe = String(selected.name || selectedJid).replace(/[^A-Za-z0-9._-]+/g, "_").slice(0, 40) || "chat";
      await api.download(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/export?format=json`, `whatsapp-${safe}.json`);
    } catch (cause) {
      onToast(cause?.message || t("common.error"));
    }
  }, [account?.botId, selectedJid, selected?.name, onToast, t]);
  const connected = account?.connected === true;
  useEffect2(() => {
    if (!connected || sending || quickOpen || emojiMode || mentionState) return void 0;
    const timer = setTimeout(() => {
      const el = composerRef.current;
      const active = document.activeElement;
      if (!el || active === el) return;
      if (active && active !== document.body && (active.tagName === "INPUT" || active.tagName === "TEXTAREA" || active.tagName === "SELECT" || active.isContentEditable)) return;
      el.focus();
    }, 60);
    return () => clearTimeout(timer);
  }, [selected?.nonce, sending, connected, quickOpen, emojiMode, mentionState]);
  if (!account) {
    return h4("div", { className: "dpwa-empty" }, t("accounts.empty"));
  }
  const isGroup = selected?.kind === "group";
  const searchActive = searchOpen && searchQuery.trim().length > 0;
  const pinnedChats = chats.filter((chat) => chat.pinned && !chat.archived);
  const normalChats = chats.filter((chat) => !chat.pinned && !chat.archived);
  const archivedChats = chats.filter((chat) => chat.archived);
  const visibleMessages = searchActive ? searchResults : messages;
  const renderMessages = () => {
    const nodes = [];
    let lastDay = "";
    let dividerShown = false;
    for (const [index, message] of visibleMessages.entries()) {
      const day = fmtDay(message.timestamp);
      if (day !== lastDay) {
        nodes.push(h4(OrnamentDivider, { key: `day-${day}-${message.id}`, label: day, className: "is-date" }));
        lastDay = day;
      }
      const showDivider = !searchActive && !dividerShown && (unreadDividerId && message.id === unreadDividerId || !unreadDividerId && index === 0 && unreadCountAtOpen > 0);
      if (showDivider) {
        dividerShown = true;
        nodes.push(h4(
          "div",
          { key: "unread-divider", className: "dpwa-unread-divider" },
          h4("span", null, t("chat.unreadDivider", { count: String(unreadCountAtOpen || 1) }))
        ));
      }
      nodes.push(h4(MessageItem, {
        key: message.id,
        t,
        accountId: account.botId,
        message,
        isGroup,
        onReply: setReplyTo,
        onDelete: deleteMessage,
        onToast,
        onOpenMedia,
        onReact: (target, emoji) => void reactMessage(target, emoji),
        onReactMore: (target) => setEmojiMode({ mode: "reaction", message: target }),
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
  const renderChatItem = (chat) => h4(
    "div",
    {
      key: chat.jid,
      role: "button",
      tabIndex: 0,
      className: cx("dpwa-chatitem", selected?.jid === chat.jid && "is-active", chat.unreadCount > 0 && "has-unread"),
      onClick: () => {
        setMenuJid(null);
        void openChat(chat);
      },
      onKeyDown: (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          void openChat(chat);
        }
      }
    },
    h4(
      "span",
      { className: "dpwa-avatar-ring" },
      h4(Avatar, { name: chat.name, jid: chat.jid, group: chat.kind === "group", accountId: account.botId })
    ),
    h4(
      "span",
      { className: "dpwa-chatitem-main" },
      h4(
        "span",
        { className: "dpwa-chatitem-top" },
        h4("span", { className: "dpwa-chatitem-name" }, chat.name || chat.jid),
        h4(
          "span",
          { className: "dpwa-chatitem-top-right" },
          chat.pinned ? h4(IconPin, { size: 12, className: "dpwa-chat-pinmark" }) : null,
          h4("span", { className: "dpwa-chatitem-time" }, fmtListTime(chat.lastMessageAt))
        )
      ),
      h4(
        "span",
        { className: "dpwa-chatitem-bottom" },
        h4("span", { className: "dpwa-chatitem-preview" }, chat.lastMessagePreview || (chat.kind === "group" ? t("contacts.group") : shortJid(chat.jid))),
        chat.unreadCount > 0 ? h4("span", { className: "dpwa-unread" }, chat.unreadCount > 99 ? "99+" : String(chat.unreadCount)) : null
      )
    ),
    h4("button", {
      type: "button",
      className: "dpwa-chat-more",
      title: t("chat.moreActions"),
      "aria-label": t("chat.moreActions"),
      onClick: (event) => {
        event.stopPropagation();
        setMenuJid((previous) => previous === chat.jid ? null : chat.jid);
      },
      onKeyDown: (event) => event.stopPropagation()
    }, h4(IconMore, { size: 16 })),
    menuJid === chat.jid ? h4(
      "div",
      { className: "dpwa-chat-menu", role: "menu", onClick: (event) => event.stopPropagation() },
      h4("button", {
        type: "button",
        role: "menuitem",
        className: "dpwa-chat-menu-item",
        onClick: () => void togglePin(chat)
      }, h4(IconPin, { size: 14 }), chat.pinned ? t("chat.unpin") : t("chat.pin")),
      h4("button", {
        type: "button",
        role: "menuitem",
        className: "dpwa-chat-menu-item",
        onClick: () => void toggleArchive(chat)
      }, h4(IconArchive, { size: 14 }), chat.archived ? t("chat.unarchive") : t("chat.archive"))
    ) : null
  );
  const quickOverlay = quickOpen ? h4(
    "div",
    {
      className: "dpwa-quick-backdrop",
      onMouseDown: (event) => {
        if (event.target === event.currentTarget) setQuickOpen(false);
      }
    },
    h4(
      "div",
      { className: "dpwa-quick", role: "dialog", "aria-modal": "true", "aria-label": t("chat.quickSwitch") },
      h4(PanelOrnaments, { variant: "quick" }),
      h4(
        "div",
        { className: "dpwa-quick-head" },
        h4(IconSearch, { size: 16 }),
        h4("input", {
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
        })
      ),
      h4(
        "div",
        { className: "dpwa-quick-list" },
        quickFiltered.length === 0 ? h4("div", { className: "dpwa-quick-empty" }, t("chat.quickSwitchEmpty")) : quickFiltered.map((chat, index) => h4(
          "button",
          {
            key: chat.jid,
            type: "button",
            className: cx("dpwa-quick-item", index === quickIndex && "is-active"),
            "data-index": index,
            onMouseEnter: () => setQuickIndex(index),
            onClick: () => chooseQuick(chat)
          },
          h4("span", { className: "dpwa-quick-name" }, chat.name || chat.jid),
          h4("span", { className: "dpwa-quick-sub" }, `${chat.kind === "group" ? `${t("contacts.group")} \xB7 ` : ""}${chat.jid}`)
        ))
      ),
      h4("div", { className: "dpwa-quick-hint" }, t("chat.quickSwitchHint"))
    )
  ) : null;
  const mentionPopup = mentionState && mentionQueryList.length > 0 ? h4(
    "div",
    { className: "dpwa-mention-popup", role: "listbox", "aria-label": t("chat.mentions") },
    mentionQueryList.map((candidate, index) => h4(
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
      h4("span", { className: "dpwa-mention-name" }, candidate.name),
      h4("span", { className: "dpwa-mention-digits" }, `@${candidate.digits}`)
    ))
  ) : null;
  return h4(
    "div",
    { className: "dpwa-chats" },
    h4(
      "aside",
      { className: cx("dpwa-chatlist", selected && "has-selection") },
      h4(PanelOrnaments, { variant: "chatlist" }),
      h4(
        "div",
        { className: "dpwa-chatlist-head" },
        h4(
          "div",
          { className: "dpwa-chatlist-title-row" },
          h4("h2", { className: "dpwa-chatlist-title" }, t("tab.chats")),
          h4("button", {
            type: "button",
            className: "dpwa-newchat-btn",
            title: t("chat.newChat"),
            "aria-label": t("chat.newChat"),
            "aria-expanded": newChatOpen,
            onClick: () => setNewChatOpen((open) => !open)
          }, h4(IconPlus, { size: 16 }), h4("span", null, t("chat.newChat")))
        ),
        h4(
          "div",
          { className: "dpwa-search-wrap" },
          h4(IconSearch, { size: 15 }),
          h4("input", {
            className: "dpwa-input dpwa-chat-search",
            type: "search",
            value: query,
            placeholder: t("chat.search"),
            "aria-label": t("chat.search"),
            onChange: (event) => setQuery(event.target.value)
          })
        ),
        newChatOpen ? h4(
          "form",
          {
            className: "dpwa-newchat-form",
            onSubmit: (event) => {
              event.preventDefault();
              void submitNewChat();
            }
          },
          h4("input", {
            className: "dpwa-input",
            autoFocus: true,
            value: newChatValue,
            placeholder: t("chat.numberPlaceholder"),
            "aria-label": t("chat.numberPlaceholder"),
            onChange: (event) => setNewChatValue(event.target.value)
          }),
          h4("button", {
            type: "submit",
            className: "dpwa-btn is-small is-primary",
            disabled: !newChatValue.trim()
          }, t("chat.openChat")),
          h4("button", {
            type: "button",
            className: "dpwa-btn is-small",
            onClick: () => {
              setNewChatOpen(false);
              setNewChatValue("");
            }
          }, t("common.cancel"))
        ) : null
      ),
      h4(
        "div",
        { className: "dpwa-chatlist-items" },
        chatsLoading && chats.length === 0 ? h4("div", { className: "dpwa-empty" }, t("common.loading")) : null,
        !chatsLoading && chats.length === 0 ? h4("div", { className: "dpwa-empty" }, t("chat.noChats")) : null,
        pinnedChats.length > 0 ? h4(
          React4.Fragment,
          null,
          h4("div", { className: "dpwa-list-label" }, h4(IconPin, { size: 11 }), t("chat.pinnedSection")),
          pinnedChats.map(renderChatItem)
        ) : null,
        normalChats.map(renderChatItem),
        archivedChats.length > 0 ? h4(
          React4.Fragment,
          null,
          h4("button", {
            type: "button",
            className: "dpwa-archive-toggle",
            onClick: () => setArchivedOpen((open) => !open)
          }, h4(IconArchive, { size: 14 }), `${t("chat.archivedSection")} (${archivedChats.length})`, h4(IconChevron, { size: 14, className: archivedOpen ? "is-open" : "" })),
          archivedOpen ? archivedChats.map(renderChatItem) : null
        ) : null
      )
    ),
    h4(
      "section",
      { className: cx("dpwa-thread", !selected && "is-empty") },
      !selected ? h4(
        "div",
        { className: "dpwa-thread-empty" },
        h4("div", { className: "dpwa-thread-empty-ornament", "aria-hidden": true }, "\u2726"),
        h4("div", { className: "dpwa-thread-empty-mark" }, h4(IconWhatsapp, { size: 42 })),
        h4("div", { className: "dpwa-thread-empty-title" }, t("title")),
        h4("div", { className: "dpwa-thread-empty-sub" }, t("chat.empty")),
        h4("div", { className: "dpwa-thread-empty-hint" }, t("chat.emptyHint"))
      ) : h4(
        React4.Fragment,
        null,
        h4(PanelOrnaments, { variant: "thread" }),
        h4(
          "header",
          { className: "dpwa-thread-head" },
          h4(Avatar, { name: selected.name, jid: selected.jid, group: isGroup, accountId: account.botId }),
          h4(
            "div",
            { className: "dpwa-thread-title" },
            h4("div", { className: "dpwa-thread-name" }, selected.name || t("chat.unnamed")),
            h4("div", { className: "dpwa-thread-sub" }, `${isGroup ? t("contacts.group") : t("chat.direct")}${isGroup ? " \xB7 " : " \xB7 "}${selected.jid}`),
            h4("span", { className: cx("dpwa-presence", connected ? "is-online" : "is-offline") }, connected ? t("status.connected") : t(`status.${account.state}`))
          ),
          h4(
            "div",
            { className: "dpwa-thread-actions" },
            h4(IconBtn, { icon: IconSearch, label: t("chat.searchInChat"), onClick: () => {
              setSearchOpen((open) => !open);
              setSearchQuery("");
              setSearchResults([]);
            } }),
            h4(IconBtn, { icon: IconInfo, label: t("info.title"), onClick: () => setInfoOpen((open) => !open) }),
            h4(IconBtn, { icon: IconCheck, label: t("chat.markRead"), onClick: () => void markReadNow() }),
            h4(IconBtn, { icon: IconDownload, label: t("chat.export"), onClick: () => void exportChat() })
          )
        ),
        searchOpen ? h4(
          "div",
          { className: "dpwa-thread-search" },
          h4(IconSearch, { size: 15 }),
          h4("input", {
            className: "dpwa-thread-search-input",
            autoFocus: true,
            value: searchQuery,
            placeholder: t("chat.searchInChat"),
            "aria-label": t("chat.searchInChat"),
            onChange: (event) => setSearchQuery(event.target.value),
            onKeyDown: (event) => {
              if (event.key === "Escape") {
                setSearchQuery("");
                setSearchOpen(false);
              }
            }
          }),
          searchQuery.trim() ? h4(
            "span",
            { className: "dpwa-search-count" },
            searchLoading ? t("common.loading") : `${searchResults.length} ${t("chat.searchResults")}`
          ) : null,
          h4("button", {
            type: "button",
            className: "dpwa-icon-plain",
            "aria-label": t("common.close"),
            onClick: () => {
              setSearchQuery("");
              setSearchOpen(false);
            }
          }, h4(IconClose, { size: 15 }))
        ) : null,
        h4(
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
          !searchActive && hasMore ? h4(
            "div",
            { style: { alignSelf: "center" } },
            h4(
              "button",
              { type: "button", className: "dpwa-btn is-small is-glass", disabled: loadingOlder, onClick: loadOlder },
              loadingOlder ? t("common.loading") : t("chat.loadOlder")
            )
          ) : null,
          searchActive && searchLoading && searchResults.length === 0 ? h4("div", { className: "dpwa-empty" }, t("common.loading")) : null,
          searchActive && !searchLoading && searchResults.length === 0 ? h4("div", { className: "dpwa-empty" }, t("chat.noSearchResults")) : null,
          !searchActive && messagesLoading && messages.length === 0 ? h4("div", { className: "dpwa-empty" }, t("common.loading")) : null,
          !searchActive && !messagesLoading && messages.length === 0 ? h4("div", { className: "dpwa-empty" }, t("chat.noMessages")) : null,
          renderMessages()
        ),
        showScrollDown ? h4("button", {
          type: "button",
          className: "dpwa-scroll-bottom",
          "aria-label": t("chat.scrollBottom"),
          title: t("chat.scrollBottom"),
          onClick: scrollToBottom
        }, h4("span", { "aria-hidden": true }, "\u2193")) : null,
        infoOpen ? h4(ChatInfoDrawer, { t, account, chat: selected, onClose: () => setInfoOpen(false) }) : null,
        h4(
          "footer",
          { className: "dpwa-composer" },
          statusReply ? h4(
            "div",
            { className: "dpwa-reply-banner is-status-reply" },
            h4("span", null, `${t("status.replyingStatus")}: ${statusReply.text || statusReply.type || statusReply.id}`),
            h4("button", { type: "button", className: "dpwa-btn is-ghost is-small", onClick: () => setStatusReply(null) }, t("chat.cancelReply"))
          ) : null,
          replyTo ? h4(
            "div",
            { className: "dpwa-reply-banner" },
            h4("span", null, `${t("chat.replyingTo")}: ${replyTo.text || replyTo.id}`),
            h4("button", { type: "button", className: "dpwa-btn is-ghost is-small", onClick: () => setReplyTo(null) }, t("chat.cancelReply"))
          ) : null,
          pendingFile ? h4(
            "div",
            { className: "dpwa-file-banner" },
            h4("span", null, `${t("chat.file")}: ${pendingFile.name} (${fmtBytes(pendingFile.size)})`),
            h4(
              "label",
              { className: "dpwa-small" },
              `${t("chat.kind")} `,
              h4("select", {
                className: "dpwa-select",
                value: pendingFile.kind,
                onChange: (event) => setPendingFile((previous) => ({ ...previous, kind: event.target.value }))
              }, MEDIA_KINDS.map((kind) => h4("option", { key: kind, value: kind }, t(`chat.label.${kind}`))))
            ),
            pendingFile.kind === "audio" ? h4(
              "label",
              { className: "dpwa-small" },
              h4("input", {
                type: "checkbox",
                checked: pendingFile.ptt === true,
                onChange: (event) => setPendingFile((previous) => ({ ...previous, ptt: event.target.checked }))
              }),
              ` ${t("chat.voiceNote")}`
            ) : null,
            h4("button", { type: "button", className: "dpwa-btn is-ghost is-small", onClick: () => setPendingFile(null) }, t("common.cancel"))
          ) : null,
          emojiMode ? h4(
            "div",
            { className: "dpwa-emoji-popover" },
            h4(EmojiPicker, {
              t,
              title: emojiMode.mode === "reaction" ? t("chat.reactTitle") : t("emoji.title"),
              focusKey: emojiMode.nonce,
              onPick: handleEmojiPick,
              onClose: () => setEmojiMode(null)
            })
          ) : null,
          mentionPopup,
          h4(
            "div",
            { className: "dpwa-composer-row" },
            h4("input", { type: "file", ref: fileInputRef, style: { display: "none" }, onChange: handleFile }),
            h4("button", {
              type: "button",
              className: "dpwa-iconbtn dpwa-attach-btn",
              title: t("chat.attach"),
              "aria-label": t("chat.attach"),
              disabled: !connected || sending,
              onClick: () => fileInputRef.current?.click()
            }, h4(IconAttach, { size: 18 })),
            h4(
              "div",
              { className: "dpwa-input-pill" },
              h4("textarea", {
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
              h4("button", {
                type: "button",
                className: "dpwa-emoji-trigger",
                title: t("emoji.title"),
                "aria-label": t("emoji.title"),
                onClick: () => setEmojiMode((previous) => previous && previous.mode === "insert" ? null : { mode: "insert", nonce: Date.now() })
              }, h4(IconEmoji, { size: 19 }))
            ),
            h4("button", {
              type: "button",
              className: "dpwa-send",
              title: t("chat.send"),
              "aria-label": t("chat.send"),
              disabled: !connected || sending || !draft.trim() && !pendingFile,
              onClick: () => void send()
            }, sending ? h4("span", { className: "dpwa-send-spinner", "aria-hidden": true }) : h4(IconSend, { size: 19 }))
          )
        )
      )
    ),
    quickOverlay
  );
}
function StatusTab({ t, account, onToast, onOpenChat }) {
  const [groups, setGroups] = useState2([]);
  const [loading, setLoading] = useState2(true);
  const [statusText, setStatusText] = useState2("");
  const [pendingFile, setPendingFile] = useState2(null);
  const [posting, setPosting] = useState2(false);
  const [viewer, setViewer] = useState2(null);
  const fileInputRef = useRef2(null);
  const load = useCallback2(async (silent = false) => {
    if (!account) {
      setGroups([]);
      return;
    }
    if (!silent) setLoading(true);
    try {
      const result = await api.request(`/accounts/${account.botId}/statuses`);
      setGroups(result.groups || []);
    } catch (cause) {
      if (!silent) onToast(cause?.message || t("common.error"));
    } finally {
      if (!silent) setLoading(false);
    }
  }, [account?.botId, onToast, t]);
  useEffect2(() => {
    void load(false);
  }, [load]);
  useEffect2(() => {
    if (!account) return void 0;
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void load(true);
    }, 1e4);
    return () => clearInterval(timer);
  }, [load, account?.botId]);
  useEffect2(() => {
    setGroups([]);
    setViewer(null);
    setStatusText("");
    setPendingFile(null);
  }, [account?.botId]);
  const pickFile = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > 32 * 1024 * 1024) {
      onToast(t("errors.dashboard", { message: "> 32 MB" }));
      return;
    }
    const mime = String(file.type || "application/octet-stream");
    const kind = mime.startsWith("video/") ? "video" : mime.startsWith("image/") ? "image" : mime.startsWith("audio/") ? "audio" : "document";
    const reader = new FileReader();
    reader.onload = () => setPendingFile({
      name: file.name,
      mime,
      size: file.size,
      kind,
      dataUrl: String(reader.result || "")
    });
    reader.onerror = () => onToast(t("common.error"));
    reader.readAsDataURL(file);
  };
  const publish = async () => {
    if (!account || posting) return;
    if (!pendingFile && !statusText.trim()) return;
    setPosting(true);
    try {
      await api.request(`/accounts/${account.botId}/statuses`, {
        method: "POST",
        body: pendingFile ? { kind: pendingFile.kind, data: pendingFile.dataUrl, mimetype: pendingFile.mime, caption: statusText } : { text: statusText }
      });
      setStatusText("");
      setPendingFile(null);
      onToast(t("status.posted"));
      await load(true);
    } catch (cause) {
      onToast(cause?.message || t("common.error"));
    } finally {
      setPosting(false);
    }
  };
  const markViewed = useCallback2((id2) => {
    setGroups((previous) => previous.map((group) => ({
      ...group,
      items: group.items.map((item) => item.id === id2 ? { ...item, viewed: true } : item)
    })));
  }, []);
  const deleteStatus = useCallback2(async (item) => {
    if (!account) return;
    try {
      await api.request(`/accounts/${account.botId}/statuses/${encodeURIComponent(item.id)}`, { method: "DELETE" });
      setViewer(null);
      await load(true);
      onToast(t("status.deleted"));
    } catch (cause) {
      onToast(cause?.message || t("common.error"));
    }
  }, [account?.botId, load, onToast, t]);
  if (!account) return h4("div", { className: "dpwa-empty" }, t("accounts.empty"));
  const ownGroup = groups.find((group) => group.fromMe);
  return h4(
    "div",
    { className: "dpwa-panel dpwa-status-panel" },
    h4(
      "div",
      { className: "dpwa-panel-head" },
      h4("h2", { className: "dpwa-panel-title" }, t("status.title")),
      h4("button", { type: "button", className: "dpwa-btn is-small is-glass", onClick: () => void load(false) }, t("common.refresh"))
    ),
    h4(
      "section",
      { className: "dpwa-status-composer" },
      h4(PanelOrnaments, { variant: "composer" }),
      h4(
        "div",
        { className: "dpwa-status-composer-head" },
        h4(IconStatus, { size: 18 }),
        h4("strong", null, t("status.updateTitle")),
        h4("span", { className: "dpwa-small dpwa-muted" }, t("status.updateHint"))
      ),
      h4(
        "div",
        { className: "dpwa-status-composer-row" },
        h4("textarea", {
          className: "dpwa-status-input",
          rows: 2,
          value: statusText,
          placeholder: t("status.textPlaceholder"),
          "aria-label": t("status.textPlaceholder"),
          onChange: (event) => setStatusText(event.target.value)
        }),
        h4(
          "div",
          { className: "dpwa-status-composer-actions" },
          h4("input", { type: "file", ref: fileInputRef, style: { display: "none" }, accept: "image/*,video/*,audio/*,.pdf,.doc,.docx,.txt,.zip", onChange: pickFile }),
          h4("button", { type: "button", className: "dpwa-btn is-small is-glass", onClick: () => fileInputRef.current?.click() }, h4(IconCamera, { size: 14 }), ` ${pendingFile ? pendingFile.name : t("status.addMedia")}`),
          pendingFile ? h4("button", { type: "button", className: "dpwa-btn is-small is-ghost", onClick: () => setPendingFile(null) }, t("common.cancel")) : null,
          h4("button", {
            type: "button",
            className: "dpwa-btn is-small is-primary",
            disabled: posting || !statusText.trim() && !pendingFile,
            onClick: () => void publish()
          }, posting ? t("common.loading") : t("status.publish"))
        )
      ),
      pendingFile ? h4(
        "div",
        { className: "dpwa-status-preview" },
        h4("span", { className: "dpwa-small dpwa-muted" }, `${t(`chat.label.${pendingFile.kind === "document" ? "document" : pendingFile.kind}`)} \xB7 ${pendingFile.name} \xB7 ${fmtBytes(pendingFile.size)}`)
      ) : null,
      ownGroup && ownGroup.items.length > 0 ? h4(
        "div",
        { className: "dpwa-status-own-list" },
        ownGroup.items.map((item) => h4(
          "div",
          { key: item.id, className: "dpwa-status-own-item" },
          h4("span", { className: "dpwa-status-own-text" }, item.text || `[${item.type}]`),
          h4("span", { className: "dpwa-small dpwa-muted" }, fmtListTime(item.timestamp))
        ))
      ) : null
    ),
    loading && groups.length === 0 ? h4("div", { className: "dpwa-empty" }, t("common.loading")) : null,
    !loading && groups.length === 0 ? h4("div", { className: "dpwa-empty" }, t("status.empty")) : null,
    h4(
      "div",
      { className: "dpwa-status-groups" },
      groups.map((group, index) => h4(
        "button",
        {
          key: group.senderId || `own-${index}`,
          type: "button",
          className: cx("dpwa-status-card-item", group.fromMe && "is-own"),
          onClick: () => setViewer({ groups, index })
        },
        h4(
          "span",
          { className: "dpwa-avatar-ring is-status" },
          h4(Avatar, { name: group.senderName, jid: group.senderId, accountId: account.botId })
        ),
        h4(
          "span",
          { className: "dpwa-status-card-main" },
          h4("span", { className: "dpwa-status-card-name" }, group.fromMe ? t("status.you") : group.senderName || shortJid(group.senderId)),
          h4("span", { className: "dpwa-status-card-sub" }, `${group.items.length} ${t("status.items")} \xB7 ${fmtListTime(group.latestAt)}`)
        ),
        h4(IconChevron, { size: 16 })
      ))
    ),
    viewer ? h4(StatusViewer, {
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
          kind: "direct",
          statusReply: { id: target.statusId, text: target.text, type: target.type, senderName: target.name }
        });
      },
      onDelete: deleteStatus,
      onToast
    }) : null
  );
}
function ContactsTab({ t, account, onOpenChat, onToast }) {
  const [items, setItems] = useState2([]);
  const [query, setQuery] = useState2("");
  const [debounced, setDebounced] = useState2("");
  const [loading, setLoading] = useState2(false);
  useEffect2(() => {
    const timer = setTimeout(() => setDebounced(query.trim()), 250);
    return () => clearTimeout(timer);
  }, [query]);
  const load = useCallback2(async (silent = false) => {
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
  const syncContacts = useCallback2(async () => {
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
  useEffect2(() => {
    void load(false);
  }, [load]);
  useEffect2(() => {
    setItems([]);
  }, [account?.botId]);
  if (!account) return h4("div", { className: "dpwa-empty" }, t("accounts.empty"));
  return h4(
    "div",
    { className: "dpwa-panel" },
    h4(PanelOrnaments, { variant: "panel" }),
    h4(
      "div",
      { className: "dpwa-panel-head" },
      h4("h2", { className: "dpwa-panel-title" }, t("tab.contacts")),
      h4("input", {
        className: "dpwa-input",
        type: "search",
        value: query,
        placeholder: t("contacts.search"),
        "aria-label": t("contacts.search"),
        onChange: (event) => setQuery(event.target.value)
      }),
      h4("button", { type: "button", className: "dpwa-btn is-small", disabled: loading, onClick: () => void syncContacts() }, t("contacts.sync")),
      h4("button", { type: "button", className: "dpwa-btn is-small", onClick: () => void load(false) }, t("common.refresh"))
    ),
    loading && items.length === 0 ? h4("div", { className: "dpwa-empty" }, t("common.loading")) : null,
    !loading && items.length === 0 ? h4("div", { className: "dpwa-empty" }, t("contacts.empty")) : null,
    h4(
      "div",
      { className: "dpwa-contact-grid" },
      items.map((item) => h4(
        "div",
        { key: `${item.kind}-${item.jid}`, className: "dpwa-contact-card" },
        h4(Avatar, { name: item.name, jid: item.jid, group: item.kind === "group", accountId: account.botId }),
        h4(
          "div",
          { className: "dpwa-contact-main" },
          h4("div", { className: "dpwa-contact-name" }, item.name || item.jid),
          h4(
            "div",
            { className: "dpwa-contact-sub" },
            item.kind === "group" ? `${t("contacts.group")}${item.participants ? ` \xB7 ${t("contacts.members", { count: item.participants })}` : ""}` : shortJid(item.jid)
          )
        ),
        h4("button", {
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
  const openViewer = useCallback2(() => {
    if (!clickable) return;
    onOpenMedia({ accountId, path, type: item.type, name: fallbackName, size: media.size });
  }, [accountId, path, item.type, fallbackName, media.size, clickable, onOpenMedia]);
  const download2 = useCallback2(async () => {
    try {
      await api.download(path, fallbackName);
    } catch (cause) {
      onToast(cause?.message || t("common.error"));
    }
  }, [path, fallbackName, onToast, t]);
  return h4(
    "article",
    { className: "dpwa-media-card", ref },
    h4(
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
      unavailable ? h4("span", null, t("media.unavailable")) : loading ? h4("span", null, t("common.loading")) : error ? h4(
        "span",
        { className: "dpwa-media-thumb-error" },
        t("media.previewUnavailable"),
        h4("button", {
          type: "button",
          className: "dpwa-btn is-small",
          onClick: (event) => {
            event.stopPropagation();
            retry();
          }
        }, t("media.retry"))
      ) : url && isVisual ? h4("img", { src: url, alt: media.name || label }) : url && item.type === "video" ? h4(
        React4.Fragment,
        null,
        h4("video", { src: url, muted: true, playsInline: true, preload: "metadata" }),
        h4("span", { className: "dpwa-media-play", "aria-hidden": true }, "\u25B6")
      ) : url && item.type === "audio" ? h4("audio", {
        src: url,
        controls: true,
        onClick: (event) => event.stopPropagation()
      }) : h4("span", null, label)
    ),
    h4(
      "div",
      { className: "dpwa-media-card-body" },
      h4("div", { className: "dpwa-media-card-title" }, item.text || media.name || label),
      h4(
        "div",
        { className: "dpwa-media-card-sub" },
        `${t("media.from", { chat: item.chatName || shortJid(item.chatJid) })} \xB7 ${fmtListTime(item.timestamp)}${media.size ? ` \xB7 ${fmtBytes(media.size)}` : ""}`
      ),
      h4(
        "div",
        { className: "dpwa-media-card-actions" },
        !unavailable && item.type === "document" ? h4("button", { type: "button", className: "dpwa-btn is-small", onClick: openViewer }, t("common.open")) : null,
        !unavailable ? h4("button", { type: "button", className: "dpwa-btn is-small", onClick: download2 }, t("common.download")) : null,
        h4("button", {
          type: "button",
          className: "dpwa-btn is-small",
          onClick: () => onOpenChat({ jid: item.chatJid, name: item.chatName || shortJid(item.chatJid), kind: item.chatJid.endsWith("@g.us") ? "group" : "direct" })
        }, t("common.chat"))
      )
    )
  );
}
function MediaTab({ t, account, onOpenChat, onToast, onOpenMedia }) {
  const [kind, setKind] = useState2("all");
  const [result, setResult] = useState2({ messages: [], hasMore: false });
  const [loading, setLoading] = useState2(false);
  const load = useCallback2(async (silent = false) => {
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
  useEffect2(() => {
    void load(false);
  }, [load]);
  useEffect2(() => {
    setResult({ messages: [], hasMore: false });
  }, [account?.botId]);
  if (!account) return h4("div", { className: "dpwa-empty" }, t("accounts.empty"));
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
  return h4(
    "div",
    { className: "dpwa-panel" },
    h4(PanelOrnaments, { variant: "panel" }),
    h4(
      "div",
      { className: "dpwa-panel-head" },
      h4("h2", { className: "dpwa-panel-title" }, t("media.title")),
      h4("button", { type: "button", className: "dpwa-btn is-small", onClick: () => void load(false) }, t("common.refresh"))
    ),
    h4(
      "div",
      { className: "dpwa-filter-row", role: "tablist", "aria-label": t("media.title") },
      ["all", ...MEDIA_KINDS].map((value) => h4("button", {
        key: value,
        type: "button",
        className: cx("dpwa-chip", kind === value && "is-active"),
        onClick: () => setKind(value)
      }, value === "all" ? t("media.all") : t(`chat.label.${value}`)))
    ),
    loading && result.messages.length === 0 ? h4("div", { className: "dpwa-empty" }, t("common.loading")) : null,
    !loading && result.messages.length === 0 ? h4("div", { className: "dpwa-empty" }, t("media.empty")) : null,
    h4(
      "div",
      { className: "dpwa-media-grid" },
      result.messages.map((item) => h4(MediaCard, {
        key: `${item.chatJid}-${item.id}`,
        t,
        accountId: account.botId,
        item,
        onOpenChat,
        onToast,
        onOpenMedia
      }))
    ),
    result.hasMore ? h4(
      "div",
      { style: { marginTop: 14, textAlign: "center" } },
      h4(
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
  const [busyId, setBusyId] = useState2(null);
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
  return h4(
    "div",
    { className: "dpwa-panel" },
    h4(PanelOrnaments, { variant: "panel" }),
    h4(
      "div",
      { className: "dpwa-panel-head" },
      h4("h2", { className: "dpwa-panel-title" }, t("accounts.title")),
      h4("button", {
        type: "button",
        className: "dpwa-btn is-primary",
        disabled: activeProvision,
        onClick: () => void onStartProvision()
      }, t("accounts.add"))
    ),
    accounts.length === 0 && !provisioning ? h4("div", { className: "dpwa-empty" }, t("accounts.empty")) : null,
    h4(
      "div",
      { className: "dpwa-accounts" },
      provisioning ? h4(
        "div",
        { className: "dpwa-account-card", "aria-live": "polite" },
        h4(
          "div",
          { className: "dpwa-account-head" },
          h4("div", { className: "dpwa-account-name" }, t("accounts.add")),
          h4(
            "span",
            { className: cx("dpwa-badge", activeProvision ? "is-warn" : provisioning.status === "connected" ? "is-ok" : "is-err") },
            activeProvision ? t("status.connecting") : provisioning.status === "failed" ? t("status.error") : provisioning.status
          )
        ),
        provisioning.qrCodeDataUrl ? h4(
          "div",
          { className: "dpwa-qr-box" },
          h4("img", { src: provisioning.qrCodeDataUrl, alt: "WhatsApp QR", width: 220, height: 220 }),
          h4("span", null, t("accounts.scanHint"))
        ) : h4("div", { className: "dpwa-qr-box" }, h4("span", null, activeProvision ? t("status.connecting") : t("common.loading"))),
        provisioning.error?.message ? h4("div", { className: "dpwa-small", style: { color: "var(--dsw-alias-state-danger-primary, #c53030)" } }, provisioning.error.message) : null,
        h4(
          "div",
          { className: "dpwa-account-actions" },
          activeProvision && provisioning.attemptId ? h4("button", { type: "button", className: "dpwa-btn is-small", onClick: () => void onCancelProvision() }, t("accounts.cancel")) : null,
          !activeProvision ? h4("button", { type: "button", className: "dpwa-btn is-small is-primary", onClick: () => void onStartProvision() }, t("accounts.retryQr")) : null
        )
      ) : null,
      accounts.map((account) => h4(
        "article",
        { key: account.botId, className: "dpwa-account-card" },
        h4(
          "div",
          { className: "dpwa-account-head" },
          h4(Avatar, { name: account.name, jid: account.accountJid, accountId: account.botId }),
          h4("div", { className: "dpwa-account-name" }, account.name || t("chat.unnamed")),
          h4(StatusBadge, { state: account.state, t })
        ),
        h4(
          "dl",
          { className: "dpwa-account-meta" },
          h4("dt", null, t("accounts.name")),
          h4("dd", null, account.name || "\u2014"),
          h4("dt", null, t("accounts.jid")),
          h4("dd", null, account.accountJid || "\u2014"),
          h4("dt", null, "Bot ID"),
          h4("dd", null, h4("code", null, account.botId)),
          h4("dt", null, t("accounts.stats")),
          h4("dd", null, `${account.stats?.messagesReceived ?? 0} \u2193 / ${account.stats?.messagesSent ?? 0} \u2191`)
        ),
        account.error?.message ? h4("div", { className: "dpwa-small", style: { color: "var(--dsw-alias-state-danger-primary, #c53030)" } }, account.error.message) : null,
        account.qrCodeDataUrl ? h4(
          "div",
          { className: "dpwa-qr-box" },
          h4("img", { src: account.qrCodeDataUrl, alt: "QR", width: 220, height: 220 }),
          h4("span", null, t("accounts.scanHint"))
        ) : null,
        h4(
          "div",
          { className: "dpwa-account-actions" },
          h4("button", {
            type: "button",
            className: "dpwa-btn is-small",
            disabled: busyId === account.botId,
            onClick: () => void handleReconnect(account.botId)
          }, t("accounts.reconnect")),
          h4("button", {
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
  const [token2, setToken] = useState2("");
  const [showToken, setShowToken] = useState2(false);
  const [info, setInfo] = useState2(null);
  const [rotating, setRotating] = useState2(false);
  useEffect2(() => {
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
  return h4(
    "div",
    { className: "dpwa-panel" },
    h4(PanelOrnaments, { variant: "panel" }),
    h4(
      "div",
      { className: "dpwa-settings" },
      h4("h2", { className: "dpwa-panel-title" }, t("settings.title")),
      h4(
        "div",
        { className: "dpwa-field" },
        h4("div", { className: "dpwa-field-label" }, t("settings.endpoint")),
        h4(
          "div",
          { className: "dpwa-field-row" },
          h4("input", { className: "dpwa-input", readOnly: true, value: endpoint }),
          h4("button", {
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
      h4(
        "div",
        { className: "dpwa-field" },
        h4("div", { className: "dpwa-field-label" }, t("settings.token")),
        h4(
          "div",
          { className: "dpwa-field-row" },
          h4("input", { className: "dpwa-input", readOnly: true, type: showToken ? "text" : "password", value: token2 }),
          h4(
            "button",
            { type: "button", className: "dpwa-btn is-small", onClick: () => setShowToken((value) => !value) },
            showToken ? t("common.hide") : t("common.show")
          ),
          h4("button", { type: "button", className: "dpwa-btn is-small", onClick: copyToken }, t("common.copy")),
          h4(
            "button",
            { type: "button", className: "dpwa-btn is-small is-danger", disabled: rotating, onClick: rotate },
            rotating ? t("common.loading") : t("settings.rotate")
          )
        )
      ),
      h4("p", { className: "dpwa-hint" }, t("settings.hint")),
      h4(
        "div",
        { className: "dpwa-field" },
        h4("div", { className: "dpwa-field-label" }, t("settings.dataDir")),
        h4("input", { className: "dpwa-input", readOnly: true, value: info?.dataDir || "\u2014" })
      ),
      h4(
        "div",
        { className: "dpwa-field" },
        h4("div", { className: "dpwa-field-label" }, t("settings.autoStart")),
        h4("div", { className: "dpwa-hint" }, info?.autoStart ? t("settings.on") : t("settings.off"))
      )
    )
  );
}
var RAIL_ICONS = {
  chats: IconChat,
  status: IconStatus,
  contacts: IconContacts,
  media: IconMedia,
  accounts: IconAccounts,
  settings: IconSettings
};
var DpwaErrorBoundary = class extends React4.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error) {
    console.error("[dpwa] render crash", error);
  }
  render() {
    if (this.state.error) {
      const error = this.state.error;
      return h4(
        "div",
        { className: "dpwa-page", style: { padding: 20, color: "#ffd0d8", overflow: "auto", display: "block" } },
        h4("h2", null, "WhatsApp UI error"),
        h4("pre", { style: { whiteSpace: "pre-wrap", fontSize: 12 } }, String(error?.stack || error?.message || error))
      );
    }
    return this.props.children;
  }
};
function WhatsappPageInner({ locale }) {
  const t = useT(locale);
  const [accountsData, setAccountsData] = useState2({ accounts: [], totals: { configured: 0, connected: 0 }, provisioning: null });
  const [loaded, setLoaded] = useState2(false);
  const [error, setError] = useState2(null);
  const [botId, setBotId] = useState2(() => {
    try {
      return localStorage.getItem("dpwa.activeBot") || "";
    } catch {
      return "";
    }
  });
  const [tab, setTab] = useState2("chats");
  const [provisioning, setProvisioning] = useState2(null);
  const [openRequest, setOpenRequest] = useState2(null);
  const [viewer, setViewer] = useState2(null);
  const [toast, setToast] = useState2(null);
  const seqRef = useRef2(0);
  const showToast = useCallback2((message) => {
    if (!message) return;
    seqRef.current += 1;
    setToast({ id: seqRef.current, message: String(message) });
  }, []);
  useEffect2(() => {
    if (!toast) return void 0;
    const timer = setTimeout(() => {
      setToast((previous) => previous && previous.id === toast.id ? null : previous);
    }, 2800);
    return () => clearTimeout(timer);
  }, [toast]);
  const reloadAccounts = useCallback2(async (silent = false) => {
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
  useEffect2(() => {
    void reloadAccounts(false);
  }, [reloadAccounts]);
  useEffect2(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void reloadAccounts(true);
    }, 8e3);
    return () => clearInterval(timer);
  }, [reloadAccounts]);
  const accounts = accountsData.accounts || [];
  const activeAccount = useMemo2(() => accounts.find((account) => account.botId === botId) || null, [accounts, botId]);
  useEffect2(() => {
    if (accounts.length === 0) return;
    if (!accounts.some((account) => account.botId === botId)) {
      const next = accounts.find((account) => account.connected) || accounts[0];
      setBotId(next.botId);
    }
  }, [accounts, botId]);
  useEffect2(() => {
    if (!botId) return;
    try {
      localStorage.setItem("dpwa.activeBot", botId);
    } catch {
    }
  }, [botId]);
  useEffect2(() => {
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
  const startProvision = useCallback2(async () => {
    try {
      const value = await api.request("/accounts/provision", { method: "POST", body: {} });
      setProvisioning(value);
    } catch (cause) {
      showToast(cause?.message || t("common.error"));
    }
  }, [showToast]);
  const cancelProvision = useCallback2(async () => {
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
  const reconnectAccount = useCallback2(async (id2) => {
    try {
      const account = await api.request(`/accounts/${id2}/reconnect`, { method: "POST", body: {} });
      showToast(`${account.name} \xB7 ${t(`status.${account.state}`)}`);
      await reloadAccounts(true);
    } catch (cause) {
      showToast(cause?.message || t("common.error"));
    }
  }, [reloadAccounts, showToast]);
  const removeAccount = useCallback2(async (id2) => {
    try {
      await api.request(`/accounts/${id2}`, { method: "DELETE" });
      await reloadAccounts(true);
      if (botId === id2) setBotId("");
    } catch (cause) {
      showToast(cause?.message || t("common.error"));
    }
  }, [reloadAccounts, showToast, botId]);
  const openChat = useCallback2((chat) => {
    if (!activeAccount) return;
    const { statusReply = null, ...target } = chat || {};
    setOpenRequest({ botId: activeAccount.botId, chat: target, statusReply, nonce: Date.now() });
    setTab("chats");
  }, [activeAccount]);
  const handleOpenRequestHandled = useCallback2(() => setOpenRequest(null), []);
  const openMedia = useCallback2((media) => setViewer(media), []);
  let content;
  if (!loaded) {
    content = h4("div", { className: "dpwa-empty" }, t("common.loading"));
  } else if (tab === "chats") {
    content = h4(ChatsTab, {
      t,
      account: activeAccount,
      openRequest,
      onOpenRequestHandled: handleOpenRequestHandled,
      onToast: showToast,
      onOpenMedia: openMedia
    });
  } else if (tab === "status") {
    content = h4(StatusTab, { t, account: activeAccount, onToast: showToast, onOpenChat: openChat });
  } else if (tab === "contacts") {
    content = h4(ContactsTab, { t, account: activeAccount, onOpenChat: openChat, onToast: showToast });
  } else if (tab === "media") {
    content = h4(MediaTab, { t, account: activeAccount, onOpenChat: openChat, onToast: showToast, onOpenMedia: openMedia });
  } else if (tab === "accounts") {
    content = h4(AccountsTab, {
      t,
      accounts,
      provisioning,
      onStartProvision: startProvision,
      onCancelProvision: cancelProvision,
      onReconnect: reconnectAccount,
      onRemove: removeAccount
    });
  } else {
    content = h4(SettingsTab, { t, onToast: showToast });
  }
  const connectedCount = accounts.filter((account) => account.connected).length;
  return h4(
    "div",
    {
      className: "dpwa-page",
      style: { "--dpwa-bg-app": `url(${bg_app_default})`, "--dpwa-bg-thread": `url(${bg_thread_default})` }
    },
    h4("div", { className: "dpwa-page-glow", "aria-hidden": true }),
    h4(
      "aside",
      { className: "dpwa-rail", "aria-label": t("title") },
      h4(
        "div",
        { className: "dpwa-rail-logo", "aria-hidden": true },
        h4(IconWhatsapp, { size: 26 }),
        h4(IconSparkle, { size: 10, className: "dpwa-rail-sparkle" })
      ),
      h4(
        "nav",
        { className: "dpwa-rail-nav" },
        TABS.map((key) => {
          const Icon = RAIL_ICONS[key] || IconChat;
          return h4("button", {
            key,
            type: "button",
            className: cx("dpwa-rail-btn", tab === key && "is-active"),
            title: t(`tab.${key}`),
            "aria-label": t(`tab.${key}`),
            "aria-current": tab === key ? "page" : void 0,
            onClick: () => setTab(key)
          }, h4(Icon, { size: 20 }), h4("span", { className: "dpwa-rail-tip" }, t(`tab.${key}`)));
        })
      ),
      h4(
        "div",
        { className: "dpwa-rail-foot" },
        h4("div", {
          className: cx("dpwa-rail-status", connectedCount > 0 ? "is-online" : "is-offline"),
          title: connectedCount > 0 ? `${connectedCount} ${t("status.connected")}` : t("status.offline"),
          "aria-hidden": true
        })
      )
    ),
    h4(
      "div",
      { className: "dpwa-main" },
      h4(
        "header",
        { className: "dpwa-topbar" },
        h4(PanelOrnaments, { variant: "topbar" }),
        h4(
          "div",
          { className: "dpwa-brand" },
          h4("span", { className: "dpwa-brand-mark", "aria-hidden": true }, h4(IconWhatsapp, { size: 20 })),
          h4(
            "div",
            { className: "dpwa-brand-text" },
            h4("div", { className: "dpwa-brand-title" }, t("title")),
            h4("div", { className: "dpwa-brand-sub" }, activeAccount ? `${activeAccount.name || t("chat.unnamed")} \xB7 ${t(`status.${activeAccount.state}`)}` : t("accounts.empty"))
          )
        ),
        h4(
          "div",
          { className: "dpwa-topbar-right" },
          accounts.length > 0 ? h4(
            "div",
            { className: "dpwa-account-pill" },
            h4("span", { className: cx("dpwa-status-dot", activeAccount?.connected ? "is-online" : "is-offline") }),
            h4(
              "select",
              {
                className: "dpwa-select dpwa-account-select",
                "aria-label": t("account.selectLabel"),
                value: activeAccount?.botId || "",
                onChange: (event) => setBotId(event.target.value)
              },
              !activeAccount ? h4("option", { value: "", disabled: true }, t("common.loading")) : null,
              accounts.map((account) => h4(
                "option",
                { key: account.botId, value: account.botId },
                `${account.name} \xB7 ${t(`status.${account.state}`)}`
              ))
            )
          ) : null,
          h4("button", {
            type: "button",
            className: "dpwa-refresh-btn",
            title: t("common.refresh"),
            "aria-label": t("common.refresh"),
            onClick: () => void reloadAccounts(false)
          }, h4(IconRefresh, { size: 16 }))
        )
      ),
      error ? h4(
        "div",
        { className: "dpwa-error-banner", role: "alert" },
        h4("span", null, t("errors.dashboard", { message: error?.message || String(error) })),
        h4("button", { type: "button", className: "dpwa-btn is-small", onClick: () => void reloadAccounts(false) }, t("common.retry"))
      ) : null,
      h4("div", { className: "dpwa-content" }, content)
    ),
    viewer ? h4(MediaOverlay, {
      t,
      media: viewer,
      onClose: () => setViewer(null),
      onToast: showToast
    }) : null,
    toast ? h4("div", { className: "dpwa-toast", role: "status" }, h4(IconSparkle, { size: 13 }), h4("span", null, toast.message)) : null
  );
}
function WhatsappPage(props) {
  return h4(DpwaErrorBoundary, null, h4(WhatsappPageInner, props));
}

// plugin-src/client/index.js
var name = "personal-whatsapp-client";
var inject = ["slots", "locale"];
function SidebarIcon({ size = 16 }) {
  return React5.createElement(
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
    React5.createElement("path", { d: "M8 1.5a6.5 6.5 0 0 0-5.6 9.8L1.5 14.5l3.3-.9A6.5 6.5 0 1 0 8 1.5Z" }),
    React5.createElement("path", { d: "M5.8 5.3c.3 2 2.1 3.8 4.3 4.4l1-1.3-1.7-.8-.6.6c-.7-.3-1.2-.8-1.5-1.5l.6-.6-.8-1.6-1.3.8Z" })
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
