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
var React4 = __toESM(require("react"), 1);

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
var React3 = __toESM(require("react"), 1);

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

// plugin-src/client/whatsapp-page.js
var h3 = React3.createElement;
var { useState: useState2, useEffect: useEffect2, useCallback: useCallback2, useMemo: useMemo2, useRef: useRef2, useReducer } = React3;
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
      parts.push(h3("span", { key: `mention-${key++}`, className: "dpwa-mention" }, `@${name2}`));
      lastIndex = match.index + match[0].length;
      continue;
    }
    const raw = match[2];
    const trimmed = raw.replace(/[.,;:!?)\]}]+$/u, "");
    const trailing = raw.slice(trimmed.length);
    const href = /^www\./i.test(trimmed) ? `https://${trimmed}` : trimmed;
    if (match.index > lastIndex) parts.push(content.slice(lastIndex, match.index));
    parts.push(h3("a", {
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
  return h3(
    "div",
    { className: cx("dpwa-avatar", group && "is-group", className), "aria-hidden": true },
    url ? h3("img", { className: "dpwa-avatar-img", src: url, alt: "" }) : initialOf(name2, jid)
  );
}
function StatusBadge({ state, t }) {
  return h3("span", { className: cx("dpwa-badge", statusClass(state)) }, t(`status.${state}`) || state);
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
  return h3(
    "div",
    {
      className: "dpwa-overlay",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": name2 || t(`chat.label.${type}`),
      onMouseDown: closeOnBackdrop
    },
    h3(
      "div",
      { className: "dpwa-overlay-head" },
      h3(
        "div",
        { className: "dpwa-overlay-title" },
        h3("strong", null, name2 || t(`chat.label.${type}`)),
        size ? h3("span", { className: "dpwa-small dpwa-muted" }, fmtBytes(size)) : null
      ),
      h3(
        "div",
        { className: "dpwa-overlay-actions" },
        isImage ? h3(
          React3.Fragment,
          null,
          h3("button", { type: "button", className: "dpwa-btn is-small", title: t("media.zoomOut"), onClick: () => zoomBy(0.8) }, "\u2212"),
          h3("span", { className: "dpwa-overlay-zoom" }, `${Math.round(zoom * 100)}%`),
          h3("button", { type: "button", className: "dpwa-btn is-small", title: t("media.zoomIn"), onClick: () => zoomBy(1.25) }, "\uFF0B"),
          h3("button", { type: "button", className: "dpwa-btn is-small", onClick: reset }, t("media.reset")),
          h3("button", { type: "button", className: "dpwa-btn is-small", onClick: () => setRotation((value) => (value + 90) % 360) }, t("media.rotate"))
        ) : null,
        h3("button", { type: "button", className: "dpwa-btn is-small is-primary", onClick: download2 }, t("common.download")),
        h3("button", { type: "button", className: "dpwa-btn is-small", "aria-label": t("common.close"), onClick: onClose }, "\u2715")
      )
    ),
    h3(
      "div",
      { className: "dpwa-overlay-body", onMouseDown: closeOnBackdrop },
      loading ? h3("div", { className: "dpwa-overlay-status" }, t("common.loading")) : null,
      error ? h3("div", { className: "dpwa-overlay-status" }, error) : null,
      url && isImage ? h3("img", {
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
      url && isVideo ? h3("video", { className: "dpwa-overlay-video", src: url, controls: true, autoPlay: true, playsInline: true }) : null,
      url && isAudio ? h3("div", { className: "dpwa-overlay-audio" }, h3("audio", { src: url, controls: true, autoPlay: true })) : null,
      url && !isImage && !isVideo && !isAudio ? h3(
        "div",
        { className: "dpwa-overlay-doc" },
        h3("div", { className: "dpwa-overlay-doc-icon", "aria-hidden": true }, "\u{1F4C4}"),
        h3("div", { className: "dpwa-overlay-doc-name" }, name2 || t(`chat.label.${type}`)),
        h3("div", { className: "dpwa-small dpwa-muted" }, size ? fmtBytes(size) : "")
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
  return h3(
    "div",
    { className: "dpwa-media-box", ref },
    h3(
      "div",
      { className: "dpwa-media-meta" },
      h3("span", null, label),
      media.name ? h3("span", null, `\xB7 ${media.name}`) : null,
      media.size ? h3("span", null, `\xB7 ${fmtBytes(media.size)}`) : null,
      message.type === "audio" && media.ptt ? h3("span", null, `\xB7 ${t("chat.voiceNote")}`) : null
    ),
    unavailable ? h3("div", { className: "dpwa-media-unavailable" }, t("media.unavailable")) : null,
    !unavailable && loading ? h3("div", { className: "dpwa-media-placeholder" }, t("common.loading")) : null,
    !unavailable && error ? h3(
      "div",
      { className: "dpwa-media-error" },
      h3("span", null, t("media.previewUnavailable")),
      h3("button", { type: "button", className: "dpwa-btn is-small", onClick: retry }, t("media.retry"))
    ) : null,
    url && isVisual ? h3("img", {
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
    url && message.type === "video" ? h3("video", {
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
    url && message.type === "audio" ? h3("audio", { src: url, controls: true }) : null,
    h3(
      "div",
      { className: "dpwa-media-actions" },
      !unavailable && message.type === "document" ? h3("button", {
        type: "button",
        className: "dpwa-btn is-small",
        onClick: openViewer
      }, t("common.open")) : null,
      !unavailable ? h3("button", { type: "button", className: "dpwa-btn is-small", onClick: download2 }, t("common.download")) : null
    )
  );
}
function CornerFlourish({ className }) {
  return h3(
    "svg",
    {
      className: cx("dpwa-flourish", className),
      viewBox: "0 0 140 140",
      fill: "none",
      "aria-hidden": true,
      focusable: false
    },
    h3("path", { d: "M3 3 C 34 5, 62 15, 84 33 C 98 45, 106 60, 108 80" }),
    h3("path", { d: "M8 30 C 26 31, 44 38, 58 50 C 70 61, 78 74, 80 92" }),
    h3("path", { d: "M30 8 C 31 26, 38 44, 50 58 C 61 70, 74 78, 92 80" }),
    h3("path", { d: "M18 18 C 36 20, 54 28, 66 40" }),
    h3("path", { d: "M96 96 C 88 100, 78 102, 68 98 C 60 95, 56 88, 58 82 C 60 76, 68 74, 72 78 C 76 82, 74 88, 68 89" }),
    h3("path", { d: "M40 68 C 46 72, 52 80, 54 90 C 55 98, 50 104, 44 102 C 38 100, 38 92, 44 90" }),
    h3("circle", { cx: 112, cy: 86, r: 2.2, fill: "currentColor", stroke: "none" }),
    h3("circle", { cx: 86, cy: 112, r: 1.6, fill: "currentColor", stroke: "none" }),
    h3("circle", { cx: 126, cy: 100, r: 1.2, fill: "currentColor", stroke: "none" })
  );
}
function OrnamentDivider({ label, className }) {
  return h3(
    "div",
    { className: cx("dpwa-divider", className) },
    h3("span", { className: "dpwa-divider-line" }),
    h3("span", { className: "dpwa-divider-mark", "aria-hidden": true }, "\u2726"),
    label ? h3("span", { className: "dpwa-divider-label" }, label) : null,
    label ? h3("span", { className: "dpwa-divider-mark", "aria-hidden": true }, "\u2726") : null,
    h3("span", { className: "dpwa-divider-line" })
  );
}
function IconBtn({ icon: Icon, label, className, size = 18, ...rest }) {
  return h3("button", {
    type: "button",
    className: cx("dpwa-iconbtn", className),
    title: label,
    "aria-label": label,
    ...rest
  }, h3(Icon, { size }));
}
function StatusMedia({ t, accountId, item, className }) {
  const path = `/accounts/${accountId}/statuses/${encodeURIComponent(item.id)}/media`;
  const media = item.media || {};
  const unavailable = media.error === "media-unavailable";
  const isVideo = item.type === "video";
  const { ref, url, loading, error, retry } = useMediaUrl(path, { auto: !unavailable, available: !unavailable });
  return h3(
    "div",
    { className: cx("dpwa-status-media", className), ref },
    unavailable ? h3("div", { className: "dpwa-status-media-state" }, t("media.unavailable")) : null,
    !unavailable && loading ? h3("div", { className: "dpwa-status-media-state" }, t("common.loading")) : null,
    !unavailable && error ? h3(
      "div",
      { className: "dpwa-status-media-state" },
      h3("span", null, t("media.previewUnavailable")),
      h3("button", { type: "button", className: "dpwa-btn is-small", onClick: retry }, t("media.retry"))
    ) : null,
    url && isVideo ? h3("video", { className: "dpwa-status-video", src: url, controls: true, autoPlay: true, playsInline: true }) : null,
    url && !isVideo ? h3("img", { className: "dpwa-status-img", src: url, alt: item.text || t("status.title") }) : null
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
  return h3(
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
    h3(
      "div",
      { className: "dpwa-status-card" },
      h3("div", { className: "dpwa-status-card-bg", "aria-hidden": true }),
      h3(
        "div",
        { className: "dpwa-status-progress" },
        items.map((entry, index) => h3("span", {
          key: entry.id,
          className: cx("dpwa-status-seg", index < ii && "is-done", index === ii && "is-current", entry.viewed && "is-viewed")
        }, index === ii ? h3("span", { className: "dpwa-status-seg-fill" }) : null))
      ),
      h3(
        "div",
        { className: "dpwa-status-top" },
        h3(Avatar, { name: group.senderName, jid: group.senderId, accountId, className: "is-sm" }),
        h3(
          "div",
          { className: "dpwa-status-who" },
          h3("strong", null, group.fromMe ? t("status.you") : group.senderName || shortJid(group.senderId)),
          h3("span", null, fmtListTime(item.timestamp))
        ),
        h3("button", { type: "button", className: "dpwa-status-close", "aria-label": t("common.close"), onClick: onClose }, h3(IconClose, { size: 18 }))
      ),
      h3(
        "div",
        { className: "dpwa-status-body" },
        isMedia ? h3(StatusMedia, { t, accountId, item, className: "is-viewer" }) : h3("div", { className: "dpwa-status-text" }, item.text || `[${item.type}]`)
      ),
      h3("button", { type: "button", className: "dpwa-status-nav is-prev", "aria-label": t("status.prev"), onClick: goPrev }, h3(IconBack, { size: 22 })),
      h3("button", { type: "button", className: "dpwa-status-nav is-next", "aria-label": t("status.next"), onClick: goNext }, h3(IconChevron, { size: 22 })),
      h3(
        "div",
        { className: "dpwa-status-actions" },
        !item.fromMe ? h3("button", {
          type: "button",
          className: "dpwa-btn is-small is-glass",
          onClick: () => onReply?.({ jid: group.senderId, name: group.senderName || shortJid(group.senderId) })
        }, h3(IconReply, { size: 14 }), ` ${t("status.reply")}`) : null,
        item.fromMe ? h3("button", {
          type: "button",
          className: "dpwa-btn is-small is-danger",
          onClick: () => {
            if (window.confirm(t("status.deleteConfirm"))) void onDelete?.(item);
          }
        }, h3(IconTrash, { size: 14 }), ` ${t("common.delete")}`) : null,
        h3("span", { className: "dpwa-status-pos" }, `${ii + 1} / ${items.length}`)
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
  return h3(
    React3.Fragment,
    null,
    h3("div", { className: "dpwa-drawer-backdrop", onClick: onClose }),
    h3(
      "aside",
      { className: "dpwa-info-drawer", role: "dialog", "aria-label": t("info.title") },
      h3(
        "div",
        { className: "dpwa-info-head" },
        h3("strong", null, t("info.title")),
        h3("button", { type: "button", className: "dpwa-icon-plain", "aria-label": t("common.close"), onClick: onClose }, h3(IconClose, { size: 16 }))
      ),
      h3(
        "div",
        { className: "dpwa-info-main" },
        h3(Avatar, { name: name2, jid: chat.jid, group: chat.kind === "group", accountId: account.botId }),
        h3("div", { className: "dpwa-info-name" }, name2),
        h3(
          "div",
          { className: "dpwa-info-sub" },
          info?.kind === "group" ? `${t("contacts.group")} \xB7 ${info?.size ?? 0} ${t("info.members")}` : info?.number ? `+${info.number}` : shortJid(chat.jid)
        ),
        info?.about ? h3("div", { className: "dpwa-info-about" }, info.about) : null
      ),
      loading ? h3("div", { className: "dpwa-info-empty" }, t("common.loading")) : null,
      error ? h3("div", { className: "dpwa-info-empty" }, error) : null,
      info && !loading ? h3(
        React3.Fragment,
        null,
        h3(
          "dl",
          { className: "dpwa-info-meta" },
          h3("dt", null, "JID"),
          h3("dd", null, chat.jid),
          info.about ? h3(React3.Fragment, null, h3("dt", null, t("info.about")), h3("dd", null, info.about)) : null,
          info.description ? h3(React3.Fragment, null, h3("dt", null, t("info.description")), h3("dd", null, info.description)) : null
        ),
        Array.isArray(info.participants) && info.participants.length > 0 ? h3(
          "div",
          { className: "dpwa-info-members" },
          h3("div", { className: "dpwa-info-section-title" }, `${t("info.members")} (${info.size ?? info.participants.length})`),
          h3(
            "div",
            { className: "dpwa-info-member-list" },
            info.participants.slice(0, 80).map((participant, index) => h3(
              "div",
              { key: `${participant.jid || index}-${index}`, className: "dpwa-info-member" },
              h3("span", { className: "dpwa-info-member-avatar", "aria-hidden": true }, initialOf(participant.name, participant.jid)),
              h3("span", { className: "dpwa-info-member-name" }, participant.name || participant.phoneNumber || shortJid(participant.jid)),
              participant.admin ? h3("span", { className: "dpwa-info-member-tag" }, participant.admin === "superadmin" ? "\u{1F451}" : "\u2605") : null
            ))
          ),
          info.participants.length > 80 || (info.size || 0) > 80 ? h3("div", { className: "dpwa-info-more" }, `+${Math.max(0, (info.size || info.participants.length) - 80)} ${t("info.moreMembers")}`) : null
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
  return h3(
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
    !message.fromMe && isGroup ? h3(
      "div",
      { className: "dpwa-msg-sender" },
      message.senderName || (message.senderId && message.senderId !== message.chatJid ? shortJid(message.senderId) : t("chat.unknownSender"))
    ) : null,
    h3(
      "div",
      { className: "dpwa-bubble-wrap" },
      !editing ? h3(
        "div",
        { className: "dpwa-react-bar", role: "toolbar", "aria-label": t("chat.react") },
        QUICK_REACTIONS.map((emoji) => h3("button", {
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
        onReactMore ? h3("button", {
          type: "button",
          className: "dpwa-react-quick dpwa-react-more",
          title: t("chat.moreReactions"),
          "aria-label": t("chat.moreReactions"),
          onClick: (event) => {
            event.stopPropagation();
            onReactMore(message);
          }
        }, h3(IconEmoji, { size: 15 })) : null
      ) : null,
      h3(
        "div",
        { className: "dpwa-bubble" },
        message.replyTo ? h3(
          "div",
          {
            className: cx("dpwa-bubble-quote", message.replyTo.id && "is-clickable"),
            onClick: () => message.replyTo.id && onJump?.(message.replyTo.id)
          },
          h3("strong", null, t("chat.replyingTo")),
          h3("span", null, renderMentions(message.replyTo.text || message.replyTo.id || "", message.mentions))
        ) : null,
        hasMedia ? h3(MessageMedia, { t, accountId, message, onToast, onOpenMedia }) : null,
        editing ? h3(
          "div",
          { className: "dpwa-edit-box" },
          h3("textarea", {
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
          h3(
            "div",
            { className: "dpwa-edit-actions" },
            h3(
              "button",
              { type: "button", className: "dpwa-btn is-small is-primary", disabled: savingEdit, onClick: onSaveEdit },
              savingEdit ? t("common.loading") : t("chat.save")
            ),
            h3("button", { type: "button", className: "dpwa-btn is-small", disabled: savingEdit, onClick: onCancelEdit }, t("common.cancel"))
          )
        ) : message.text ? h3("div", { className: "dpwa-bubble-text" }, renderMentions(message.text, message.mentions)) : null,
        !editing && !hasMedia && !message.text ? h3("div", { className: "dpwa-bubble-text dpwa-muted" }, `[${message.type}]`) : null,
        h3(
          "div",
          { className: "dpwa-bubble-meta" },
          edited ? h3(
            "span",
            { className: "dpwa-edited-mark", title: message.editedAt ? fmtListTime(message.editedAt) : "" },
            `${t("chat.edited")}${message.editedAt ? ` ${fmtListTime(message.editedAt)}` : ""}`
          ) : null,
          h3("span", null, fmtTime(message.timestamp)),
          message.fromMe ? h3("span", { className: "dpwa-tick" + (message.isRead ? " is-read" : "") }, message.isRead ? "\u2713\u2713" : "\u2713") : null
        )
      ),
      reactionGroups.length > 0 ? h3(
        "div",
        { className: "dpwa-reactions" },
        reactionGroups.map((entry) => h3("button", {
          key: entry.emoji,
          type: "button",
          className: cx("dpwa-reaction-chip", entry.mine && "is-mine"),
          title: entry.names.join(", "),
          onClick: (event) => {
            event.stopPropagation();
            onReact?.(message, entry.emoji);
          }
        }, h3("span", { className: "dpwa-reaction-emoji" }, entry.emoji), entry.count > 1 ? h3("span", { className: "dpwa-reaction-count" }, String(entry.count)) : null))
      ) : null
    ),
    !editing ? h3(
      "div",
      { className: "dpwa-bubble-actions" },
      h3("button", { type: "button", className: "dpwa-act", onClick: () => onReply(message) }, t("chat.reply")),
      h3("button", { type: "button", className: "dpwa-act is-danger", onClick: () => onDelete(message) }, t("chat.delete")),
      editable ? h3("button", { type: "button", className: "dpwa-act", onClick: () => onStartEdit(message) }, t("chat.edit")) : null,
      edited ? h3("button", { type: "button", className: "dpwa-act", onClick: () => onToggleHistory(message) }, t("chat.editHistory")) : null
    ) : null,
    historyOpen ? h3(
      "div",
      { className: "dpwa-edit-history" },
      h3("div", { className: "dpwa-edit-history-title" }, t("chat.editHistory")),
      historyLoading ? h3("div", { className: "dpwa-small dpwa-muted" }, t("common.loading")) : null,
      !historyLoading && (!history || history.length === 0) ? h3("div", { className: "dpwa-small dpwa-muted" }, t("chat.noEditHistory")) : null,
      (history || []).map((entry) => h3(
        "div",
        { key: entry.version, className: "dpwa-edit-version" },
        h3("div", { className: "dpwa-edit-version-meta" }, `${t("chat.beforeEdit")} #${entry.version} \xB7 ${fmtListTime(entry.editedAt)}`),
        h3("div", { className: "dpwa-edit-version-text" }, entry.text || `[${entry.type}]`)
      )),
      message.editedAt ? h3(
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
  const openChat = useCallback2(async (chat) => {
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
    void openChat(openRequest.chat);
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
    return h3("div", { className: "dpwa-empty" }, t("accounts.empty"));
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
        nodes.push(h3(OrnamentDivider, { key: `day-${day}-${message.id}`, label: day, className: "is-date" }));
        lastDay = day;
      }
      const showDivider = !searchActive && !dividerShown && (unreadDividerId && message.id === unreadDividerId || !unreadDividerId && index === 0 && unreadCountAtOpen > 0);
      if (showDivider) {
        dividerShown = true;
        nodes.push(h3(
          "div",
          { key: "unread-divider", className: "dpwa-unread-divider" },
          h3("span", null, t("chat.unreadDivider", { count: String(unreadCountAtOpen || 1) }))
        ));
      }
      nodes.push(h3(MessageItem, {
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
  const renderChatItem = (chat) => h3(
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
    h3(
      "span",
      { className: "dpwa-avatar-ring" },
      h3(Avatar, { name: chat.name, jid: chat.jid, group: chat.kind === "group", accountId: account.botId })
    ),
    h3(
      "span",
      { className: "dpwa-chatitem-main" },
      h3(
        "span",
        { className: "dpwa-chatitem-top" },
        h3("span", { className: "dpwa-chatitem-name" }, chat.name || chat.jid),
        h3(
          "span",
          { className: "dpwa-chatitem-top-right" },
          chat.pinned ? h3(IconPin, { size: 12, className: "dpwa-chat-pinmark" }) : null,
          h3("span", { className: "dpwa-chatitem-time" }, fmtListTime(chat.lastMessageAt))
        )
      ),
      h3(
        "span",
        { className: "dpwa-chatitem-bottom" },
        h3("span", { className: "dpwa-chatitem-preview" }, chat.lastMessagePreview || (chat.kind === "group" ? t("contacts.group") : shortJid(chat.jid))),
        chat.unreadCount > 0 ? h3("span", { className: "dpwa-unread" }, chat.unreadCount > 99 ? "99+" : String(chat.unreadCount)) : null
      )
    ),
    h3("button", {
      type: "button",
      className: "dpwa-chat-more",
      title: t("chat.moreActions"),
      "aria-label": t("chat.moreActions"),
      onClick: (event) => {
        event.stopPropagation();
        setMenuJid((previous) => previous === chat.jid ? null : chat.jid);
      },
      onKeyDown: (event) => event.stopPropagation()
    }, h3(IconMore, { size: 16 })),
    menuJid === chat.jid ? h3(
      "div",
      { className: "dpwa-chat-menu", role: "menu", onClick: (event) => event.stopPropagation() },
      h3("button", {
        type: "button",
        role: "menuitem",
        className: "dpwa-chat-menu-item",
        onClick: () => void togglePin(chat)
      }, h3(IconPin, { size: 14 }), chat.pinned ? t("chat.unpin") : t("chat.pin")),
      h3("button", {
        type: "button",
        role: "menuitem",
        className: "dpwa-chat-menu-item",
        onClick: () => void toggleArchive(chat)
      }, h3(IconArchive, { size: 14 }), chat.archived ? t("chat.unarchive") : t("chat.archive"))
    ) : null
  );
  const quickOverlay = quickOpen ? h3(
    "div",
    {
      className: "dpwa-quick-backdrop",
      onMouseDown: (event) => {
        if (event.target === event.currentTarget) setQuickOpen(false);
      }
    },
    h3(
      "div",
      { className: "dpwa-quick", role: "dialog", "aria-modal": "true", "aria-label": t("chat.quickSwitch") },
      h3(
        "div",
        { className: "dpwa-quick-head" },
        h3(IconSearch, { size: 16 }),
        h3("input", {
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
      h3(
        "div",
        { className: "dpwa-quick-list" },
        quickFiltered.length === 0 ? h3("div", { className: "dpwa-quick-empty" }, t("chat.quickSwitchEmpty")) : quickFiltered.map((chat, index) => h3(
          "button",
          {
            key: chat.jid,
            type: "button",
            className: cx("dpwa-quick-item", index === quickIndex && "is-active"),
            "data-index": index,
            onMouseEnter: () => setQuickIndex(index),
            onClick: () => chooseQuick(chat)
          },
          h3("span", { className: "dpwa-quick-name" }, chat.name || chat.jid),
          h3("span", { className: "dpwa-quick-sub" }, `${chat.kind === "group" ? `${t("contacts.group")} \xB7 ` : ""}${chat.jid}`)
        ))
      ),
      h3("div", { className: "dpwa-quick-hint" }, t("chat.quickSwitchHint"))
    )
  ) : null;
  const mentionPopup = mentionState && mentionQueryList.length > 0 ? h3(
    "div",
    { className: "dpwa-mention-popup", role: "listbox", "aria-label": t("chat.mentions") },
    mentionQueryList.map((candidate, index) => h3(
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
      h3("span", { className: "dpwa-mention-name" }, candidate.name),
      h3("span", { className: "dpwa-mention-digits" }, `@${candidate.digits}`)
    ))
  ) : null;
  return h3(
    "div",
    { className: "dpwa-chats" },
    h3(
      "aside",
      { className: cx("dpwa-chatlist", selected && "has-selection") },
      h3(
        "div",
        { className: "dpwa-chatlist-head" },
        h3(
          "div",
          { className: "dpwa-chatlist-title-row" },
          h3("h2", { className: "dpwa-chatlist-title" }, t("tab.chats")),
          h3("button", {
            type: "button",
            className: "dpwa-newchat-btn",
            title: t("chat.newChat"),
            "aria-label": t("chat.newChat"),
            "aria-expanded": newChatOpen,
            onClick: () => setNewChatOpen((open) => !open)
          }, h3(IconPlus, { size: 16 }), h3("span", null, t("chat.newChat")))
        ),
        h3(
          "div",
          { className: "dpwa-search-wrap" },
          h3(IconSearch, { size: 15 }),
          h3("input", {
            className: "dpwa-input dpwa-chat-search",
            type: "search",
            value: query,
            placeholder: t("chat.search"),
            "aria-label": t("chat.search"),
            onChange: (event) => setQuery(event.target.value)
          })
        ),
        newChatOpen ? h3(
          "form",
          {
            className: "dpwa-newchat-form",
            onSubmit: (event) => {
              event.preventDefault();
              void submitNewChat();
            }
          },
          h3("input", {
            className: "dpwa-input",
            autoFocus: true,
            value: newChatValue,
            placeholder: t("chat.numberPlaceholder"),
            "aria-label": t("chat.numberPlaceholder"),
            onChange: (event) => setNewChatValue(event.target.value)
          }),
          h3("button", {
            type: "submit",
            className: "dpwa-btn is-small is-primary",
            disabled: !newChatValue.trim()
          }, t("chat.openChat")),
          h3("button", {
            type: "button",
            className: "dpwa-btn is-small",
            onClick: () => {
              setNewChatOpen(false);
              setNewChatValue("");
            }
          }, t("common.cancel"))
        ) : null
      ),
      h3(
        "div",
        { className: "dpwa-chatlist-items" },
        chatsLoading && chats.length === 0 ? h3("div", { className: "dpwa-empty" }, t("common.loading")) : null,
        !chatsLoading && chats.length === 0 ? h3("div", { className: "dpwa-empty" }, t("chat.noChats")) : null,
        pinnedChats.length > 0 ? h3(
          React3.Fragment,
          null,
          h3("div", { className: "dpwa-list-label" }, h3(IconPin, { size: 11 }), t("chat.pinnedSection")),
          pinnedChats.map(renderChatItem)
        ) : null,
        normalChats.map(renderChatItem),
        archivedChats.length > 0 ? h3(
          React3.Fragment,
          null,
          h3("button", {
            type: "button",
            className: "dpwa-archive-toggle",
            onClick: () => setArchivedOpen((open) => !open)
          }, h3(IconArchive, { size: 14 }), `${t("chat.archivedSection")} (${archivedChats.length})`, h3(IconChevron, { size: 14, className: archivedOpen ? "is-open" : "" })),
          archivedOpen ? archivedChats.map(renderChatItem) : null
        ) : null
      )
    ),
    h3(
      "section",
      { className: cx("dpwa-thread", !selected && "is-empty") },
      !selected ? h3(
        "div",
        { className: "dpwa-thread-empty" },
        h3("div", { className: "dpwa-thread-empty-ornament", "aria-hidden": true }, "\u2726"),
        h3("div", { className: "dpwa-thread-empty-mark" }, h3(IconWhatsapp, { size: 42 })),
        h3("div", { className: "dpwa-thread-empty-title" }, t("title")),
        h3("div", { className: "dpwa-thread-empty-sub" }, t("chat.empty")),
        h3("div", { className: "dpwa-thread-empty-hint" }, t("chat.emptyHint"))
      ) : h3(
        React3.Fragment,
        null,
        h3(CornerFlourish, { className: "is-tl" }),
        h3(CornerFlourish, { className: "is-tr" }),
        h3(CornerFlourish, { className: "is-bl" }),
        h3(CornerFlourish, { className: "is-br" }),
        h3(
          "header",
          { className: "dpwa-thread-head" },
          h3(Avatar, { name: selected.name, jid: selected.jid, group: isGroup, accountId: account.botId }),
          h3(
            "div",
            { className: "dpwa-thread-title" },
            h3("div", { className: "dpwa-thread-name" }, selected.name || t("chat.unnamed")),
            h3("div", { className: "dpwa-thread-sub" }, `${isGroup ? t("contacts.group") : t("chat.direct")}${isGroup ? " \xB7 " : " \xB7 "}${selected.jid}`),
            h3("span", { className: cx("dpwa-presence", connected ? "is-online" : "is-offline") }, connected ? t("status.connected") : t(`status.${account.state}`))
          ),
          h3(
            "div",
            { className: "dpwa-thread-actions" },
            h3(IconBtn, { icon: IconSearch, label: t("chat.searchInChat"), onClick: () => {
              setSearchOpen((open) => !open);
              setSearchQuery("");
              setSearchResults([]);
            } }),
            h3(IconBtn, { icon: IconInfo, label: t("info.title"), onClick: () => setInfoOpen((open) => !open) }),
            h3(IconBtn, { icon: IconCheck, label: t("chat.markRead"), onClick: () => void markReadNow() }),
            h3(IconBtn, { icon: IconDownload, label: t("chat.export"), onClick: () => void exportChat() })
          )
        ),
        searchOpen ? h3(
          "div",
          { className: "dpwa-thread-search" },
          h3(IconSearch, { size: 15 }),
          h3("input", {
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
          searchQuery.trim() ? h3(
            "span",
            { className: "dpwa-search-count" },
            searchLoading ? t("common.loading") : `${searchResults.length} ${t("chat.searchResults")}`
          ) : null,
          h3("button", {
            type: "button",
            className: "dpwa-icon-plain",
            "aria-label": t("common.close"),
            onClick: () => {
              setSearchQuery("");
              setSearchOpen(false);
            }
          }, h3(IconClose, { size: 15 }))
        ) : null,
        h3(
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
          !searchActive && hasMore ? h3(
            "div",
            { style: { alignSelf: "center" } },
            h3(
              "button",
              { type: "button", className: "dpwa-btn is-small is-glass", disabled: loadingOlder, onClick: loadOlder },
              loadingOlder ? t("common.loading") : t("chat.loadOlder")
            )
          ) : null,
          searchActive && searchLoading && searchResults.length === 0 ? h3("div", { className: "dpwa-empty" }, t("common.loading")) : null,
          searchActive && !searchLoading && searchResults.length === 0 ? h3("div", { className: "dpwa-empty" }, t("chat.noSearchResults")) : null,
          !searchActive && messagesLoading && messages.length === 0 ? h3("div", { className: "dpwa-empty" }, t("common.loading")) : null,
          !searchActive && !messagesLoading && messages.length === 0 ? h3("div", { className: "dpwa-empty" }, t("chat.noMessages")) : null,
          renderMessages()
        ),
        showScrollDown ? h3("button", {
          type: "button",
          className: "dpwa-scroll-bottom",
          "aria-label": t("chat.scrollBottom"),
          title: t("chat.scrollBottom"),
          onClick: scrollToBottom
        }, h3("span", { "aria-hidden": true }, "\u2193")) : null,
        infoOpen ? h3(ChatInfoDrawer, { t, account, chat: selected, onClose: () => setInfoOpen(false) }) : null,
        h3(
          "footer",
          { className: "dpwa-composer" },
          replyTo ? h3(
            "div",
            { className: "dpwa-reply-banner" },
            h3("span", null, `${t("chat.replyingTo")}: ${replyTo.text || replyTo.id}`),
            h3("button", { type: "button", className: "dpwa-btn is-ghost is-small", onClick: () => setReplyTo(null) }, t("chat.cancelReply"))
          ) : null,
          pendingFile ? h3(
            "div",
            { className: "dpwa-file-banner" },
            h3("span", null, `${t("chat.file")}: ${pendingFile.name} (${fmtBytes(pendingFile.size)})`),
            h3(
              "label",
              { className: "dpwa-small" },
              `${t("chat.kind")} `,
              h3("select", {
                className: "dpwa-select",
                value: pendingFile.kind,
                onChange: (event) => setPendingFile((previous) => ({ ...previous, kind: event.target.value }))
              }, MEDIA_KINDS.map((kind) => h3("option", { key: kind, value: kind }, t(`chat.label.${kind}`))))
            ),
            pendingFile.kind === "audio" ? h3(
              "label",
              { className: "dpwa-small" },
              h3("input", {
                type: "checkbox",
                checked: pendingFile.ptt === true,
                onChange: (event) => setPendingFile((previous) => ({ ...previous, ptt: event.target.checked }))
              }),
              ` ${t("chat.voiceNote")}`
            ) : null,
            h3("button", { type: "button", className: "dpwa-btn is-ghost is-small", onClick: () => setPendingFile(null) }, t("common.cancel"))
          ) : null,
          emojiMode ? h3(
            "div",
            { className: "dpwa-emoji-popover" },
            h3(EmojiPicker, {
              t,
              title: emojiMode.mode === "reaction" ? t("chat.reactTitle") : t("emoji.title"),
              focusKey: emojiMode.nonce,
              onPick: handleEmojiPick,
              onClose: () => setEmojiMode(null)
            })
          ) : null,
          mentionPopup,
          h3(
            "div",
            { className: "dpwa-composer-row" },
            h3("input", { type: "file", ref: fileInputRef, style: { display: "none" }, onChange: handleFile }),
            h3("button", {
              type: "button",
              className: "dpwa-iconbtn dpwa-attach-btn",
              title: t("chat.attach"),
              "aria-label": t("chat.attach"),
              disabled: !connected || sending,
              onClick: () => fileInputRef.current?.click()
            }, h3(IconAttach, { size: 18 })),
            h3(
              "div",
              { className: "dpwa-input-pill" },
              h3("textarea", {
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
              h3("button", {
                type: "button",
                className: "dpwa-emoji-trigger",
                title: t("emoji.title"),
                "aria-label": t("emoji.title"),
                onClick: () => setEmojiMode((previous) => previous && previous.mode === "insert" ? null : { mode: "insert", nonce: Date.now() })
              }, h3(IconEmoji, { size: 19 }))
            ),
            h3("button", {
              type: "button",
              className: "dpwa-send",
              title: t("chat.send"),
              "aria-label": t("chat.send"),
              disabled: !connected || sending || !draft.trim() && !pendingFile,
              onClick: () => void send()
            }, sending ? h3("span", { className: "dpwa-send-spinner", "aria-hidden": true }) : h3(IconSend, { size: 19 }))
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
  if (!account) return h3("div", { className: "dpwa-empty" }, t("accounts.empty"));
  const ownGroup = groups.find((group) => group.fromMe);
  return h3(
    "div",
    { className: "dpwa-panel dpwa-status-panel" },
    h3(
      "div",
      { className: "dpwa-panel-head" },
      h3("h2", { className: "dpwa-panel-title" }, t("status.title")),
      h3("button", { type: "button", className: "dpwa-btn is-small is-glass", onClick: () => void load(false) }, t("common.refresh"))
    ),
    h3(
      "section",
      { className: "dpwa-status-composer" },
      h3(
        "div",
        { className: "dpwa-status-composer-head" },
        h3(IconStatus, { size: 18 }),
        h3("strong", null, t("status.updateTitle")),
        h3("span", { className: "dpwa-small dpwa-muted" }, t("status.updateHint"))
      ),
      h3(
        "div",
        { className: "dpwa-status-composer-row" },
        h3("textarea", {
          className: "dpwa-status-input",
          rows: 2,
          value: statusText,
          placeholder: t("status.textPlaceholder"),
          "aria-label": t("status.textPlaceholder"),
          onChange: (event) => setStatusText(event.target.value)
        }),
        h3(
          "div",
          { className: "dpwa-status-composer-actions" },
          h3("input", { type: "file", ref: fileInputRef, style: { display: "none" }, accept: "image/*,video/*,audio/*,.pdf,.doc,.docx,.txt,.zip", onChange: pickFile }),
          h3("button", { type: "button", className: "dpwa-btn is-small is-glass", onClick: () => fileInputRef.current?.click() }, h3(IconCamera, { size: 14 }), ` ${pendingFile ? pendingFile.name : t("status.addMedia")}`),
          pendingFile ? h3("button", { type: "button", className: "dpwa-btn is-small is-ghost", onClick: () => setPendingFile(null) }, t("common.cancel")) : null,
          h3("button", {
            type: "button",
            className: "dpwa-btn is-small is-primary",
            disabled: posting || !statusText.trim() && !pendingFile,
            onClick: () => void publish()
          }, posting ? t("common.loading") : t("status.publish"))
        )
      ),
      pendingFile ? h3(
        "div",
        { className: "dpwa-status-preview" },
        h3("span", { className: "dpwa-small dpwa-muted" }, `${t(`chat.label.${pendingFile.kind === "document" ? "document" : pendingFile.kind}`)} \xB7 ${pendingFile.name} \xB7 ${fmtBytes(pendingFile.size)}`)
      ) : null,
      ownGroup && ownGroup.items.length > 0 ? h3(
        "div",
        { className: "dpwa-status-own-list" },
        ownGroup.items.map((item) => h3(
          "div",
          { key: item.id, className: "dpwa-status-own-item" },
          h3("span", { className: "dpwa-status-own-text" }, item.text || `[${item.type}]`),
          h3("span", { className: "dpwa-small dpwa-muted" }, fmtListTime(item.timestamp))
        ))
      ) : null
    ),
    loading && groups.length === 0 ? h3("div", { className: "dpwa-empty" }, t("common.loading")) : null,
    !loading && groups.length === 0 ? h3("div", { className: "dpwa-empty" }, t("status.empty")) : null,
    h3(
      "div",
      { className: "dpwa-status-groups" },
      groups.map((group, index) => h3(
        "button",
        {
          key: group.senderId || `own-${index}`,
          type: "button",
          className: cx("dpwa-status-card-item", group.fromMe && "is-own"),
          onClick: () => setViewer({ groups, index })
        },
        h3(
          "span",
          { className: "dpwa-avatar-ring is-status" },
          h3(Avatar, { name: group.senderName, jid: group.senderId, accountId: account.botId })
        ),
        h3(
          "span",
          { className: "dpwa-status-card-main" },
          h3("span", { className: "dpwa-status-card-name" }, group.fromMe ? t("status.you") : group.senderName || shortJid(group.senderId)),
          h3("span", { className: "dpwa-status-card-sub" }, `${group.items.length} ${t("status.items")} \xB7 ${fmtListTime(group.latestAt)}`)
        ),
        h3(IconChevron, { size: 16 })
      ))
    ),
    viewer ? h3(StatusViewer, {
      t,
      accountId: account.botId,
      groups: viewer.groups,
      startIndex: viewer.index,
      onClose: () => setViewer(null),
      onViewed: markViewed,
      onReply: (target) => {
        setViewer(null);
        onOpenChat?.(target);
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
  if (!account) return h3("div", { className: "dpwa-empty" }, t("accounts.empty"));
  return h3(
    "div",
    { className: "dpwa-panel" },
    h3(
      "div",
      { className: "dpwa-panel-head" },
      h3("h2", { className: "dpwa-panel-title" }, t("tab.contacts")),
      h3("input", {
        className: "dpwa-input",
        type: "search",
        value: query,
        placeholder: t("contacts.search"),
        "aria-label": t("contacts.search"),
        onChange: (event) => setQuery(event.target.value)
      }),
      h3("button", { type: "button", className: "dpwa-btn is-small", disabled: loading, onClick: () => void syncContacts() }, t("contacts.sync")),
      h3("button", { type: "button", className: "dpwa-btn is-small", onClick: () => void load(false) }, t("common.refresh"))
    ),
    loading && items.length === 0 ? h3("div", { className: "dpwa-empty" }, t("common.loading")) : null,
    !loading && items.length === 0 ? h3("div", { className: "dpwa-empty" }, t("contacts.empty")) : null,
    h3(
      "div",
      { className: "dpwa-contact-grid" },
      items.map((item) => h3(
        "div",
        { key: `${item.kind}-${item.jid}`, className: "dpwa-contact-card" },
        h3(Avatar, { name: item.name, jid: item.jid, group: item.kind === "group", accountId: account.botId }),
        h3(
          "div",
          { className: "dpwa-contact-main" },
          h3("div", { className: "dpwa-contact-name" }, item.name || item.jid),
          h3(
            "div",
            { className: "dpwa-contact-sub" },
            item.kind === "group" ? `${t("contacts.group")}${item.participants ? ` \xB7 ${t("contacts.members", { count: item.participants })}` : ""}` : shortJid(item.jid)
          )
        ),
        h3("button", {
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
  return h3(
    "article",
    { className: "dpwa-media-card", ref },
    h3(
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
      unavailable ? h3("span", null, t("media.unavailable")) : loading ? h3("span", null, t("common.loading")) : error ? h3(
        "span",
        { className: "dpwa-media-thumb-error" },
        t("media.previewUnavailable"),
        h3("button", {
          type: "button",
          className: "dpwa-btn is-small",
          onClick: (event) => {
            event.stopPropagation();
            retry();
          }
        }, t("media.retry"))
      ) : url && isVisual ? h3("img", { src: url, alt: media.name || label }) : url && item.type === "video" ? h3(
        React3.Fragment,
        null,
        h3("video", { src: url, muted: true, playsInline: true, preload: "metadata" }),
        h3("span", { className: "dpwa-media-play", "aria-hidden": true }, "\u25B6")
      ) : url && item.type === "audio" ? h3("audio", {
        src: url,
        controls: true,
        onClick: (event) => event.stopPropagation()
      }) : h3("span", null, label)
    ),
    h3(
      "div",
      { className: "dpwa-media-card-body" },
      h3("div", { className: "dpwa-media-card-title" }, item.text || media.name || label),
      h3(
        "div",
        { className: "dpwa-media-card-sub" },
        `${t("media.from", { chat: item.chatName || shortJid(item.chatJid) })} \xB7 ${fmtListTime(item.timestamp)}${media.size ? ` \xB7 ${fmtBytes(media.size)}` : ""}`
      ),
      h3(
        "div",
        { className: "dpwa-media-card-actions" },
        !unavailable && item.type === "document" ? h3("button", { type: "button", className: "dpwa-btn is-small", onClick: openViewer }, t("common.open")) : null,
        !unavailable ? h3("button", { type: "button", className: "dpwa-btn is-small", onClick: download2 }, t("common.download")) : null,
        h3("button", {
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
  if (!account) return h3("div", { className: "dpwa-empty" }, t("accounts.empty"));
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
  return h3(
    "div",
    { className: "dpwa-panel" },
    h3(
      "div",
      { className: "dpwa-panel-head" },
      h3("h2", { className: "dpwa-panel-title" }, t("media.title")),
      h3("button", { type: "button", className: "dpwa-btn is-small", onClick: () => void load(false) }, t("common.refresh"))
    ),
    h3(
      "div",
      { className: "dpwa-filter-row", role: "tablist", "aria-label": t("media.title") },
      ["all", ...MEDIA_KINDS].map((value) => h3("button", {
        key: value,
        type: "button",
        className: cx("dpwa-chip", kind === value && "is-active"),
        onClick: () => setKind(value)
      }, value === "all" ? t("media.all") : t(`chat.label.${value}`)))
    ),
    loading && result.messages.length === 0 ? h3("div", { className: "dpwa-empty" }, t("common.loading")) : null,
    !loading && result.messages.length === 0 ? h3("div", { className: "dpwa-empty" }, t("media.empty")) : null,
    h3(
      "div",
      { className: "dpwa-media-grid" },
      result.messages.map((item) => h3(MediaCard, {
        key: `${item.chatJid}-${item.id}`,
        t,
        accountId: account.botId,
        item,
        onOpenChat,
        onToast,
        onOpenMedia
      }))
    ),
    result.hasMore ? h3(
      "div",
      { style: { marginTop: 14, textAlign: "center" } },
      h3(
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
  return h3(
    "div",
    { className: "dpwa-panel" },
    h3(
      "div",
      { className: "dpwa-panel-head" },
      h3("h2", { className: "dpwa-panel-title" }, t("accounts.title")),
      h3("button", {
        type: "button",
        className: "dpwa-btn is-primary",
        disabled: activeProvision,
        onClick: () => void onStartProvision()
      }, t("accounts.add"))
    ),
    accounts.length === 0 && !provisioning ? h3("div", { className: "dpwa-empty" }, t("accounts.empty")) : null,
    h3(
      "div",
      { className: "dpwa-accounts" },
      provisioning ? h3(
        "div",
        { className: "dpwa-account-card", "aria-live": "polite" },
        h3(
          "div",
          { className: "dpwa-account-head" },
          h3("div", { className: "dpwa-account-name" }, t("accounts.add")),
          h3(
            "span",
            { className: cx("dpwa-badge", activeProvision ? "is-warn" : provisioning.status === "connected" ? "is-ok" : "is-err") },
            activeProvision ? t("status.connecting") : provisioning.status === "failed" ? t("status.error") : provisioning.status
          )
        ),
        provisioning.qrCodeDataUrl ? h3(
          "div",
          { className: "dpwa-qr-box" },
          h3("img", { src: provisioning.qrCodeDataUrl, alt: "WhatsApp QR", width: 220, height: 220 }),
          h3("span", null, t("accounts.scanHint"))
        ) : h3("div", { className: "dpwa-qr-box" }, h3("span", null, activeProvision ? t("status.connecting") : t("common.loading"))),
        provisioning.error?.message ? h3("div", { className: "dpwa-small", style: { color: "var(--dsw-alias-state-danger-primary, #c53030)" } }, provisioning.error.message) : null,
        h3(
          "div",
          { className: "dpwa-account-actions" },
          activeProvision && provisioning.attemptId ? h3("button", { type: "button", className: "dpwa-btn is-small", onClick: () => void onCancelProvision() }, t("accounts.cancel")) : null,
          !activeProvision ? h3("button", { type: "button", className: "dpwa-btn is-small is-primary", onClick: () => void onStartProvision() }, t("accounts.retryQr")) : null
        )
      ) : null,
      accounts.map((account) => h3(
        "article",
        { key: account.botId, className: "dpwa-account-card" },
        h3(
          "div",
          { className: "dpwa-account-head" },
          h3(Avatar, { name: account.name, jid: account.accountJid, accountId: account.botId }),
          h3("div", { className: "dpwa-account-name" }, account.name || t("chat.unnamed")),
          h3(StatusBadge, { state: account.state, t })
        ),
        h3(
          "dl",
          { className: "dpwa-account-meta" },
          h3("dt", null, t("accounts.name")),
          h3("dd", null, account.name || "\u2014"),
          h3("dt", null, t("accounts.jid")),
          h3("dd", null, account.accountJid || "\u2014"),
          h3("dt", null, "Bot ID"),
          h3("dd", null, h3("code", null, account.botId)),
          h3("dt", null, t("accounts.stats")),
          h3("dd", null, `${account.stats?.messagesReceived ?? 0} \u2193 / ${account.stats?.messagesSent ?? 0} \u2191`)
        ),
        account.error?.message ? h3("div", { className: "dpwa-small", style: { color: "var(--dsw-alias-state-danger-primary, #c53030)" } }, account.error.message) : null,
        account.qrCodeDataUrl ? h3(
          "div",
          { className: "dpwa-qr-box" },
          h3("img", { src: account.qrCodeDataUrl, alt: "QR", width: 220, height: 220 }),
          h3("span", null, t("accounts.scanHint"))
        ) : null,
        h3(
          "div",
          { className: "dpwa-account-actions" },
          h3("button", {
            type: "button",
            className: "dpwa-btn is-small",
            disabled: busyId === account.botId,
            onClick: () => void handleReconnect(account.botId)
          }, t("accounts.reconnect")),
          h3("button", {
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
  return h3(
    "div",
    { className: "dpwa-panel" },
    h3(
      "div",
      { className: "dpwa-settings" },
      h3("h2", { className: "dpwa-panel-title" }, t("settings.title")),
      h3(
        "div",
        { className: "dpwa-field" },
        h3("div", { className: "dpwa-field-label" }, t("settings.endpoint")),
        h3(
          "div",
          { className: "dpwa-field-row" },
          h3("input", { className: "dpwa-input", readOnly: true, value: endpoint }),
          h3("button", {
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
      h3(
        "div",
        { className: "dpwa-field" },
        h3("div", { className: "dpwa-field-label" }, t("settings.token")),
        h3(
          "div",
          { className: "dpwa-field-row" },
          h3("input", { className: "dpwa-input", readOnly: true, type: showToken ? "text" : "password", value: token2 }),
          h3(
            "button",
            { type: "button", className: "dpwa-btn is-small", onClick: () => setShowToken((value) => !value) },
            showToken ? t("common.hide") : t("common.show")
          ),
          h3("button", { type: "button", className: "dpwa-btn is-small", onClick: copyToken }, t("common.copy")),
          h3(
            "button",
            { type: "button", className: "dpwa-btn is-small is-danger", disabled: rotating, onClick: rotate },
            rotating ? t("common.loading") : t("settings.rotate")
          )
        )
      ),
      h3("p", { className: "dpwa-hint" }, t("settings.hint")),
      h3(
        "div",
        { className: "dpwa-field" },
        h3("div", { className: "dpwa-field-label" }, t("settings.dataDir")),
        h3("input", { className: "dpwa-input", readOnly: true, value: info?.dataDir || "\u2014" })
      ),
      h3(
        "div",
        { className: "dpwa-field" },
        h3("div", { className: "dpwa-field-label" }, t("settings.autoStart")),
        h3("div", { className: "dpwa-hint" }, info?.autoStart ? t("settings.on") : t("settings.off"))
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
var DpwaErrorBoundary = class extends React3.Component {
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
      return h3(
        "div",
        { className: "dpwa-page", style: { padding: 20, color: "#ffd0d8", overflow: "auto", display: "block" } },
        h3("h2", null, "WhatsApp UI error"),
        h3("pre", { style: { whiteSpace: "pre-wrap", fontSize: 12 } }, String(error?.stack || error?.message || error))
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
    setOpenRequest({ botId: activeAccount.botId, chat, nonce: Date.now() });
    setTab("chats");
  }, [activeAccount]);
  const handleOpenRequestHandled = useCallback2(() => setOpenRequest(null), []);
  const openMedia = useCallback2((media) => setViewer(media), []);
  let content;
  if (!loaded) {
    content = h3("div", { className: "dpwa-empty" }, t("common.loading"));
  } else if (tab === "chats") {
    content = h3(ChatsTab, {
      t,
      account: activeAccount,
      openRequest,
      onOpenRequestHandled: handleOpenRequestHandled,
      onToast: showToast,
      onOpenMedia: openMedia
    });
  } else if (tab === "status") {
    content = h3(StatusTab, { t, account: activeAccount, onToast: showToast, onOpenChat: openChat });
  } else if (tab === "contacts") {
    content = h3(ContactsTab, { t, account: activeAccount, onOpenChat: openChat, onToast: showToast });
  } else if (tab === "media") {
    content = h3(MediaTab, { t, account: activeAccount, onOpenChat: openChat, onToast: showToast, onOpenMedia: openMedia });
  } else if (tab === "accounts") {
    content = h3(AccountsTab, {
      t,
      accounts,
      provisioning,
      onStartProvision: startProvision,
      onCancelProvision: cancelProvision,
      onReconnect: reconnectAccount,
      onRemove: removeAccount
    });
  } else {
    content = h3(SettingsTab, { t, onToast: showToast });
  }
  const connectedCount = accounts.filter((account) => account.connected).length;
  return h3(
    "div",
    {
      className: "dpwa-page",
      style: { "--dpwa-bg-app": `url(${bg_app_default})`, "--dpwa-bg-thread": `url(${bg_thread_default})` }
    },
    h3("div", { className: "dpwa-page-glow", "aria-hidden": true }),
    h3(
      "aside",
      { className: "dpwa-rail", "aria-label": t("title") },
      h3(
        "div",
        { className: "dpwa-rail-logo", "aria-hidden": true },
        h3(IconWhatsapp, { size: 26 }),
        h3(IconSparkle, { size: 10, className: "dpwa-rail-sparkle" })
      ),
      h3(
        "nav",
        { className: "dpwa-rail-nav" },
        TABS.map((key) => {
          const Icon = RAIL_ICONS[key] || IconChat;
          return h3("button", {
            key,
            type: "button",
            className: cx("dpwa-rail-btn", tab === key && "is-active"),
            title: t(`tab.${key}`),
            "aria-label": t(`tab.${key}`),
            "aria-current": tab === key ? "page" : void 0,
            onClick: () => setTab(key)
          }, h3(Icon, { size: 20 }), h3("span", { className: "dpwa-rail-tip" }, t(`tab.${key}`)));
        })
      ),
      h3(
        "div",
        { className: "dpwa-rail-foot" },
        h3("div", {
          className: cx("dpwa-rail-status", connectedCount > 0 ? "is-online" : "is-offline"),
          title: connectedCount > 0 ? `${connectedCount} ${t("status.connected")}` : t("status.offline"),
          "aria-hidden": true
        })
      )
    ),
    h3(
      "div",
      { className: "dpwa-main" },
      h3(
        "header",
        { className: "dpwa-topbar" },
        h3(
          "div",
          { className: "dpwa-brand" },
          h3("span", { className: "dpwa-brand-mark", "aria-hidden": true }, h3(IconWhatsapp, { size: 20 })),
          h3(
            "div",
            { className: "dpwa-brand-text" },
            h3("div", { className: "dpwa-brand-title" }, t("title")),
            h3("div", { className: "dpwa-brand-sub" }, activeAccount ? `${activeAccount.name || t("chat.unnamed")} \xB7 ${t(`status.${activeAccount.state}`)}` : t("accounts.empty"))
          )
        ),
        h3(
          "div",
          { className: "dpwa-topbar-right" },
          accounts.length > 0 ? h3(
            "div",
            { className: "dpwa-account-pill" },
            h3("span", { className: cx("dpwa-status-dot", activeAccount?.connected ? "is-online" : "is-offline") }),
            h3(
              "select",
              {
                className: "dpwa-select dpwa-account-select",
                "aria-label": t("account.selectLabel"),
                value: activeAccount?.botId || "",
                onChange: (event) => setBotId(event.target.value)
              },
              !activeAccount ? h3("option", { value: "", disabled: true }, t("common.loading")) : null,
              accounts.map((account) => h3(
                "option",
                { key: account.botId, value: account.botId },
                `${account.name} \xB7 ${t(`status.${account.state}`)}`
              ))
            )
          ) : null,
          h3("button", {
            type: "button",
            className: "dpwa-refresh-btn",
            title: t("common.refresh"),
            "aria-label": t("common.refresh"),
            onClick: () => void reloadAccounts(false)
          }, h3(IconRefresh, { size: 16 }))
        )
      ),
      error ? h3(
        "div",
        { className: "dpwa-error-banner", role: "alert" },
        h3("span", null, t("errors.dashboard", { message: error?.message || String(error) })),
        h3("button", { type: "button", className: "dpwa-btn is-small", onClick: () => void reloadAccounts(false) }, t("common.retry"))
      ) : null,
      h3("div", { className: "dpwa-content" }, content)
    ),
    viewer ? h3(MediaOverlay, {
      t,
      media: viewer,
      onClose: () => setViewer(null),
      onToast: showToast
    }) : null,
    toast ? h3("div", { className: "dpwa-toast", role: "status" }, h3(IconSparkle, { size: 13 }), h3("span", null, toast.message)) : null
  );
}
function WhatsappPage(props) {
  return h3(DpwaErrorBoundary, null, h3(WhatsappPageInner, props));
}

// plugin-src/client/index.js
var name = "personal-whatsapp-client";
var inject = ["slots", "locale"];
function SidebarIcon({ size = 16 }) {
  return React4.createElement(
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
    React4.createElement("path", { d: "M8 1.5a6.5 6.5 0 0 0-5.6 9.8L1.5 14.5l3.3-.9A6.5 6.5 0 1 0 8 1.5Z" }),
    React4.createElement("path", { d: "M5.8 5.3c.3 2 2.1 3.8 4.3 4.4l1-1.3-1.7-.8-.6.6c-.7-.3-1.2-.8-1.5-1.5l.6-.6-.8-1.6-1.3.8Z" })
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
