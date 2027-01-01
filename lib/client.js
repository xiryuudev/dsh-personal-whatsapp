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
async function waitChanges(botId, since = null, { timeoutMs = 2e4, signal } = {}) {
  if (!token) await loadToken();
  const query = new URLSearchParams();
  if (since !== null && since !== void 0) query.set("since", String(since));
  query.set("timeout", String(timeoutMs));
  const send = () => fetch(`${apiBase}/accounts/${encodeURIComponent(botId)}/events?${query.toString()}`, {
    credentials: "same-origin",
    cache: "no-store",
    headers: { Authorization: `Bearer ${token}` },
    signal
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
  return response.json();
}
function currentToken() {
  return token;
}
var api = {
  request,
  blob,
  download,
  waitChanges,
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
  "chat.attachments": "attachments",
  "chat.attachLimit": "You can attach up to 10 files at once",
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
  "chat.forwarded": "Forwarded",
  "chat.forwardedTitle": "Forwarded message",
  "chat.forward": "Forward",
  "chat.forwardTitle": "Forward message",
  "chat.forwardPreview": "Choose a chat to forward this message to",
  "chat.forwardSearch": "Search chat\u2026",
  "chat.forwardEmpty": "No matching chats",
  "chat.forwardHint": "Click a chat to forward \xB7 Esc close",
  "chat.forwardSent": "Message forwarded",
  "chat.forwardFailed": "Failed to forward message",
  "day.today": "Today",
  "day.yesterday": "Yesterday",
  "day.0": "Sunday",
  "day.1": "Monday",
  "day.2": "Tuesday",
  "day.3": "Wednesday",
  "day.4": "Thursday",
  "day.5": "Friday",
  "day.6": "Saturday",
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
  "media.pdfUnavailable": "PDF preview is not available in this browser. Use Download instead.",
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
  "status.replyTextOnly": "Status replies are text only. Remove the attachment first.",
  "status.deleteConfirm": "Delete this status?",
  "status.deleted": "Status deleted",
  "status.prev": "Previous",
  "status.next": "Next",
  "chat.copy": "Copy",
  "chat.copyMedia": "Copy media",
  "chat.copyMediaDisabled": "Only images up to 10 MB can be copied",
  "chat.copyCaption": "Copy caption",
  "chat.copyText": "Copy text",
  "chat.copyFileName": "Copy file name",
  "chat.copied": "Copied",
  "chat.copyFailed": "Failed to copy",
  "chat.copyTooLarge": "Image is larger than 10 MB",
  "chat.copyMediaFailed": "Failed to copy media",
  "chat.selectMessage": "Select message",
  "chat.selectLimit": "Up to 4 messages can be selected",
  "chat.selectedCount": "{count}/4 selected",
  "chat.exitChat": "Back to chats (Esc)",
  "chat.mentionedYou": "You were mentioned",
  "chat.mentionedAll": "Mentioned everyone (@all)",
  "chat.mentionedTitle": "This message mentions you",
  "chat.mentionedCount": "{count} unread mentions",
  "chat.forwardMulti": "{count} messages selected",
  "chat.deleteEveryone": "Delete for everyone",
  "chat.deleteEveryoneConfirm": "Delete this message for everyone?",
  "info.message": "Message",
  "info.promote": "Make admin",
  "info.demote": "Remove admin",
  "info.kick": "Remove from group",
  "info.kickConfirm": "Remove {name} from this group?",
  "info.member_promote": "Member promoted to admin",
  "info.member_demote": "Admin rights removed",
  "info.member_remove": "Member removed from group",
  "media.searchPlaceholder": "Search file name\u2026"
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
  "chat.attachments": "lampiran",
  "chat.attachLimit": "Maksimal 10 lampiran sekaligus",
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
  "chat.forwarded": "Diteruskan",
  "chat.forwardedTitle": "Pesan yang diteruskan",
  "chat.forward": "Teruskan",
  "chat.forwardTitle": "Teruskan pesan",
  "chat.forwardPreview": "Pilih chat tujuan untuk meneruskan pesan ini",
  "chat.forwardSearch": "Cari chat\u2026",
  "chat.forwardEmpty": "Tidak ada chat yang cocok",
  "chat.forwardHint": "Klik chat untuk meneruskan \xB7 Esc tutup",
  "chat.forwardSent": "Pesan diteruskan",
  "chat.forwardFailed": "Gagal meneruskan pesan",
  "day.today": "Hari ini",
  "day.yesterday": "Kemarin",
  "day.0": "Minggu",
  "day.1": "Senin",
  "day.2": "Selasa",
  "day.3": "Rabu",
  "day.4": "Kamis",
  "day.5": "Jumat",
  "day.6": "Sabtu",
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
  "media.pdfUnavailable": "Preview PDF tidak tersedia di browser ini. Gunakan Download.",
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
  "status.replyTextOnly": "Balasan status hanya teks. Hapus lampiran dulu.",
  "status.deleteConfirm": "Hapus status ini?",
  "status.deleted": "Status dihapus",
  "status.prev": "Sebelumnya",
  "status.next": "Berikutnya",
  "chat.copy": "Salin",
  "chat.copyMedia": "Salin media",
  "chat.copyMediaDisabled": "Hanya gambar \u226410 MB yang dapat disalin",
  "chat.copyCaption": "Salin caption",
  "chat.copyText": "Salin teks",
  "chat.copyFileName": "Salin nama file",
  "chat.copied": "Disalin",
  "chat.copyFailed": "Gagal menyalin",
  "chat.copyTooLarge": "Gambar melebihi 10 MB",
  "chat.copyMediaFailed": "Gagal menyalin media",
  "chat.selectMessage": "Pilih pesan",
  "chat.selectLimit": "Maksimal 4 pesan dapat dipilih",
  "chat.selectedCount": "{count}/4 dipilih",
  "chat.exitChat": "Kembali ke daftar chat (Esc)",
  "chat.mentionedYou": "Anda disebut",
  "chat.mentionedAll": "Menyebut semua (@all)",
  "chat.mentionedTitle": "Pesan ini menyebut Anda",
  "chat.mentionedCount": "{count} sebutan belum dibaca",
  "chat.forwardMulti": "{count} pesan dipilih",
  "chat.deleteEveryone": "Hapus untuk semua",
  "chat.deleteEveryoneConfirm": "Hapus pesan ini untuk semua?",
  "info.message": "Pesan",
  "info.promote": "Jadikan admin",
  "info.demote": "Cabut admin",
  "info.kick": "Keluarkan dari grup",
  "info.kickConfirm": "Keluarkan {name} dari grup ini?",
  "info.member_promote": "Member dijadikan admin",
  "info.member_demote": "Hak admin dicabut",
  "info.member_remove": "Member dikeluarkan dari grup",
  "media.searchPlaceholder": "Cari nama file\u2026"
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
var IconForward = make(["M13 5l7 6-7 6v-4H8a4 4 0 0 0-4 4v-3a6 6 0 0 1 6-6h3V5Z"]);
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

// plugin-src/client/whatsapp-format.js
var MAX_DEPTH = 8;
var URL_PATTERN = /^(?:https?:\/\/[^\s<>"']+|www\.[^\s<>"']+)/i;
var MENTION_PATTERN = /^@(\d{5,20})/;
var TRAILING_PUNCTUATION = /[.,;:!?)\]}]+$/u;
function pushText(nodes, value) {
  if (!value) return;
  const last = nodes[nodes.length - 1];
  if (last && last.type === "text") last.value += value;
  else nodes.push({ type: "text", value });
}
function findInlineClose(text, marker, start) {
  for (let i = start; i < text.length; i += 1) {
    if (text[i] !== marker) continue;
    if (/\s/.test(text[i - 1])) continue;
    if (text[i + 1] === marker) continue;
    return i;
  }
  return -1;
}
function parseInline(text, depth = 0) {
  const input = String(text ?? "");
  const nodes = [];
  let i = 0;
  while (i < input.length) {
    const ch = input[i];
    if (ch === "`") {
      if (input.startsWith("```", i)) {
        const end2 = input.indexOf("```", i + 3);
        if (end2 > i + 3) {
          nodes.push({ type: "mono", value: input.slice(i + 3, end2) });
          i = end2 + 3;
          continue;
        }
      }
      const end = input.indexOf("`", i + 1);
      if (end > i + 1) {
        nodes.push({ type: "code", value: input.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
      pushText(nodes, "`");
      i += 1;
      continue;
    }
    if (ch === "h" || ch === "H" || ch === "w" || ch === "W") {
      const match = URL_PATTERN.exec(input.slice(i));
      if (match) {
        const raw = match[0];
        const value = raw.replace(TRAILING_PUNCTUATION, "");
        if (value) {
          nodes.push({
            type: "url",
            value,
            href: /^www\./i.test(value) ? `https://${value}` : value
          });
          pushText(nodes, raw.slice(value.length));
          i += raw.length;
          continue;
        }
      }
    }
    if (ch === "@") {
      const match = MENTION_PATTERN.exec(input.slice(i));
      if (match) {
        nodes.push({ type: "mention", digits: match[1] });
        i += match[0].length;
        continue;
      }
    }
    if ((ch === "*" || ch === "_" || ch === "~") && depth < MAX_DEPTH) {
      const next = input[i + 1];
      if (next !== void 0 && !/\s/.test(next) && next !== ch && (i === 0 || input[i - 1] !== ch)) {
        const end = findInlineClose(input, ch, i + 2);
        if (end !== -1) {
          const type = ch === "*" ? "strong" : ch === "_" ? "em" : "strike";
          nodes.push({ type, children: parseInline(input.slice(i + 1, end), depth + 1) });
          i = end + 1;
          continue;
        }
      }
    }
    pushText(nodes, ch);
    i += 1;
  }
  return nodes;
}
function parseWhatsappLine(text) {
  return parseInline(text);
}
function parseWhatsappMessage(text) {
  const lines = String(text ?? "").replace(/\r\n?/g, "\n").split("\n");
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    const bullet = /^[ \t]*[-*][ \t]+(.*)$/.exec(lines[i]);
    if (bullet) {
      const items = [];
      while (i < lines.length) {
        const match = /^[ \t]*[-*][ \t]+(.*)$/.exec(lines[i]);
        if (!match) break;
        items.push(parseInline(match[1]));
        i += 1;
      }
      blocks.push({ type: "bullets", items });
      continue;
    }
    const numbered = /^[ \t]*(\d{1,4})\.[ \t]+(.*)$/.exec(lines[i]);
    if (numbered) {
      const items = [];
      while (i < lines.length) {
        const match = /^[ \t]*(\d{1,4})\.[ \t]+(.*)$/.exec(lines[i]);
        if (!match) break;
        items.push({ number: match[1], content: parseInline(match[2]) });
        i += 1;
      }
      blocks.push({ type: "numbers", items });
      continue;
    }
    const quote = /^[ \t]*>[ \t]+(.*)$/.exec(lines[i]);
    if (quote) {
      const items = [];
      while (i < lines.length) {
        const match = /^[ \t]*>[ \t]+(.*)$/.exec(lines[i]);
        if (!match) break;
        items.push(parseInline(match[1]));
        i += 1;
      }
      blocks.push({ type: "quotes", items });
      continue;
    }
    blocks.push({ type: "line", content: parseInline(lines[i]) });
    i += 1;
  }
  return blocks;
}

// plugin-src/client/media-groups.js
function planPendingMedia(files) {
  const list = (Array.isArray(files) ? files : []).filter(Boolean);
  const albumFiles = list.filter((file) => file.kind === "image" || file.kind === "video");
  const albumSet = new Set(albumFiles);
  const ops = [];
  let albumPlaced = false;
  for (const file of list) {
    if (albumSet.has(file)) {
      if (albumPlaced) continue;
      albumPlaced = true;
      if (albumFiles.length >= 2) ops.push({ type: "album", files: albumFiles });
      else ops.push({ type: "media", files: [file] });
      continue;
    }
    ops.push({ type: "media", files: [file] });
  }
  return ops;
}
function groupMessagesForDisplay(messages, { searchActive = false } = {}) {
  const list = Array.isArray(messages) ? messages : [];
  if (searchActive) {
    return list.map((message) => ({ key: message.id, message, albumItems: null, albumParent: null, timestamp: message.timestamp, ids: [message.id] }));
  }
  const albums = /* @__PURE__ */ new Map();
  const parents = /* @__PURE__ */ new Map();
  for (const message of list) {
    if (!message) continue;
    if (message.albumParent) parents.set(message.id, message);
    if (!message.albumParentId) continue;
    let entry = albums.get(message.albumParentId);
    if (!entry) {
      entry = { items: [] };
      albums.set(message.albumParentId, entry);
    }
    entry.items.push(message);
  }
  for (const entry of albums.values()) {
    entry.items.sort((a, b) => a.timestamp - b.timestamp || a.receivedAt - b.receivedAt);
  }
  const entries = [];
  const seen = /* @__PURE__ */ new Set();
  for (const message of list) {
    if (!message) continue;
    if (message.albumParent) continue;
    if (message.albumParentId) {
      if (seen.has(message.albumParentId)) continue;
      seen.add(message.albumParentId);
      const entry = albums.get(message.albumParentId);
      const items = entry?.items?.length ? entry.items : [message];
      const last = items[items.length - 1] || message;
      const parent = parents.get(message.albumParentId) || null;
      entries.push({
        key: `album-${message.albumParentId}`,
        message: last,
        albumItems: items,
        albumParent: parent,
        timestamp: last.timestamp ?? message.timestamp,
        ids: [...items.map((item) => item.id), ...parent ? [parent.id] : []]
      });
    } else {
      entries.push({
        key: message.id,
        message,
        albumItems: null,
        albumParent: null,
        timestamp: message.timestamp,
        ids: [message.id]
      });
    }
  }
  return entries;
}

// plugin-src/client/whatsapp-page.js
var h4 = React4.createElement;
var { useState: useState2, useEffect: useEffect2, useCallback: useCallback2, useMemo: useMemo2, useRef: useRef2, useReducer } = React4;
var memo2 = React4.memo;
var TABS = ["chats", "status", "contacts", "media", "accounts", "settings"];
var MEDIA_KINDS = ["image", "video", "audio", "document", "sticker"];
function isTabActive() {
  if (typeof document === "undefined") return false;
  if (document.visibilityState !== "visible") return false;
  return typeof document.hasFocus !== "function" || document.hasFocus();
}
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
function dayNumber(ms) {
  const d = new Date(ms);
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
}
function daysAgo(ms) {
  return dayNumber(Date.now()) - dayNumber(ms);
}
function weekdayName(ms, t) {
  return t(`day.${new Date(ms).getDay()}`);
}
function fmtListTime(ms, t) {
  if (!ms) return "";
  const diff = daysAgo(ms);
  if (diff === 0) return fmtTime(ms);
  if (diff === 1) return t ? t("day.yesterday") : "Yesterday";
  if (diff > 1 && diff <= 7) return t ? weekdayName(ms, t) : new Date(ms).toLocaleDateString("en-US", { weekday: "long" });
  const d = new Date(ms);
  return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}`;
}
function fmtDay(ms, t) {
  const diff = daysAgo(ms);
  if (diff === 0) return t ? t("day.today") : "Today";
  if (diff === 1) return t ? t("day.yesterday") : "Yesterday";
  if (diff > 1 && diff <= 7) return t ? weekdayName(ms, t) : new Date(ms).toLocaleDateString("en-US", { weekday: "long" });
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
function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error || new Error("read-failed"));
    reader.readAsDataURL(file);
  });
}
function mentionNameMap(mentions) {
  const names = /* @__PURE__ */ new Map();
  for (const mention of Array.isArray(mentions) ? mentions : []) {
    if (!mention || typeof mention !== "object") continue;
    const name2 = mention.name || "";
    if (!name2) continue;
    const users = Array.isArray(mention.users) && mention.users.length > 0 ? mention.users : [String(mention.jid || "").split("@")[0]];
    for (const user of users) if (user) names.set(String(user), name2);
  }
  return names;
}
function renderInlineNodes(nodes, names, prefix) {
  return nodes.map((node, index) => {
    const key = `${prefix}-${index}`;
    if (node.type === "url") {
      return h4("a", {
        key,
        className: "dpwa-link",
        href: node.href,
        target: "_blank",
        rel: "noopener noreferrer"
      }, node.value);
    }
    if (node.type === "mention") {
      const name2 = names.get(node.digits);
      return name2 ? h4("span", { key, className: "dpwa-mention" }, `@${name2}`) : `@${node.digits}`;
    }
    if (node.type === "strong" || node.type === "em" || node.type === "strike") {
      const className = node.type === "strong" ? "dpwa-md-bold" : node.type === "em" ? "dpwa-md-italic" : "dpwa-md-strike";
      return h4("span", { key, className }, renderInlineNodes(node.children, names, key));
    }
    if (node.type === "code") return h4("code", { key, className: "dpwa-md-code" }, node.value);
    if (node.type === "mono") return h4("code", { key, className: "dpwa-md-mono" }, node.value);
    return node.value;
  });
}
function renderWhatsappInline(text, mentions) {
  const names = mentionNameMap(mentions);
  const lines = String(text ?? "").replace(/\r\n?/g, "\n").split("\n");
  const out = [];
  lines.forEach((line, index) => {
    if (index > 0) out.push("\n");
    out.push(...renderInlineNodes(parseWhatsappLine(line), names, `inline-${index}`));
  });
  return out;
}
function renderWhatsappBlocks(text, mentions) {
  const names = mentionNameMap(mentions);
  return parseWhatsappMessage(text).map((block, blockIndex) => {
    const key = `block-${blockIndex}`;
    if (block.type === "bullets" || block.type === "numbers") {
      return h4(
        "div",
        { key, className: cx("dpwa-md-list", block.type === "numbers" && "is-numbered") },
        block.items.map((item, itemIndex) => {
          const content = block.type === "bullets" ? item : item.content;
          const marker = block.type === "bullets" ? "\u2022" : `${item.number}.`;
          return h4(
            "div",
            { key: `${key}-${itemIndex}`, className: "dpwa-md-list-item" },
            h4("span", { className: "dpwa-md-list-marker", "aria-hidden": "true" }, marker),
            h4(
              "span",
              { className: "dpwa-md-list-content" },
              renderInlineNodes(content, names, `${key}-${itemIndex}`)
            )
          );
        })
      );
    }
    if (block.type === "quotes") {
      return h4(
        "div",
        { key, className: "dpwa-md-quotes" },
        block.items.map((content, itemIndex) => h4(
          "div",
          { key: `${key}-${itemIndex}`, className: "dpwa-md-quote-line" },
          renderInlineNodes(content, names, `${key}-${itemIndex}`)
        ))
      );
    }
    return h4(
      "div",
      { key, className: "dpwa-md-line" },
      block.content.length > 0 ? renderInlineNodes(block.content, names, key) : "\xA0"
    );
  });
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
  const next = [...map.values()].sort((a, b) => a.timestamp - b.timestamp || a.receivedAt - b.receivedAt);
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
var chatListCache = /* @__PURE__ */ new Map();
var chatMessagesCache = /* @__PURE__ */ new Map();
var CHAT_MESSAGES_LIMIT = 16;
var CHAT_PREFETCH_COUNT = 6;
var CHATLIST_ITEM_HEIGHT = 66;
var CHATLIST_LABEL_HEIGHT = 30;
var CHATLIST_ARCHIVE_HEIGHT = 42;
var CHATLIST_OVERSCAN_PX = 400;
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
  const oldByJid = new Map((previous || []).map((chat) => [chat.jid, chat]));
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
var avatarCache = /* @__PURE__ */ new Map();
var avatarInflight = /* @__PURE__ */ new Map();
var AVATAR_CLIENT_TTL_MS = 5 * 60 * 1e3;
function loadAvatarUrl(accountId, jid) {
  const key = `${accountId}:${jid}`;
  const cached = avatarCache.get(key);
  if (cached && Date.now() - cached.fetchedAt < AVATAR_CLIENT_TTL_MS) {
    return Promise.resolve(cached.url || null);
  }
  if (avatarInflight.has(key)) return avatarInflight.get(key);
  const task = (async () => {
    try {
      const blob2 = await enqueueAvatar(() => api.blob(`/accounts/${accountId}/avatars/${encodeURIComponent(jid)}`));
      const url = URL.createObjectURL(blob2);
      const previous = avatarCache.get(key);
      avatarCache.set(key, { url, fetchedAt: Date.now() });
      if (previous?.url && previous.url !== url) {
        setTimeout(() => {
          try {
            URL.revokeObjectURL(previous.url);
          } catch {
          }
        }, 4e3);
      }
      return url;
    } catch (error) {
      const previous = avatarCache.get(key);
      const gone = error?.status === 404 || error?.code === "no-avatar";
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
function Avatar({ name: name2, jid, group, accountId, className }) {
  const cacheKey = accountId && jid ? `${accountId}:${jid}` : "";
  const [url, setUrl] = useState2(() => cacheKey ? avatarCache.get(cacheKey)?.url || null : null);
  const [visible, setVisible] = useState2(() => Boolean(cacheKey && avatarCache.get(cacheKey)?.url));
  const ref = useRef2(null);
  useEffect2(() => {
    if (!cacheKey) {
      setUrl(null);
      return void 0;
    }
    setUrl(avatarCache.get(cacheKey)?.url || null);
    setVisible(Boolean(avatarCache.get(cacheKey)?.url));
    const el = ref.current;
    let observer = null;
    if (el && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      }, { rootMargin: "200px" });
      observer.observe(el);
    } else {
      setVisible(true);
    }
    return () => {
      observer?.disconnect();
    };
  }, [cacheKey]);
  useEffect2(() => {
    if (!cacheKey || !visible) return void 0;
    let cancelled = false;
    loadAvatarUrl(accountId, jid).then((next) => {
      if (!cancelled) setUrl(next || null);
    }).catch(() => void 0);
    return () => {
      cancelled = true;
    };
  }, [cacheKey, visible]);
  return h4(
    "div",
    { ref, className: cx("dpwa-avatar", group && "is-group", className), "aria-hidden": true },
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
var enqueueMedia = createTaskQueue(6);
var enqueueAvatar = createTaskQueue(4);
var mediaAssetCache = /* @__PURE__ */ new Map();
var mediaAssetInflight = /* @__PURE__ */ new Map();
var MEDIA_ASSET_LIMIT = 180;
var MEDIA_ASSET_TTL_MS = 20 * 60 * 1e3;
function getCachedMediaAsset(path) {
  const entry = mediaAssetCache.get(path);
  if (!entry) return null;
  if (Date.now() - entry.at > MEDIA_ASSET_TTL_MS) {
    mediaAssetCache.delete(path);
    if (entry.url) setTimeout(() => {
      try {
        URL.revokeObjectURL(entry.url);
      } catch {
      }
    }, 3e3);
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
  const task = enqueueMedia(() => api.blob(path)).then((blob2) => {
    const url = URL.createObjectURL(blob2);
    const entry = { url, type: blob2.type || "", size: blob2.size || 0, at: Date.now() };
    const previous = mediaAssetCache.get(path);
    mediaAssetCache.delete(path);
    mediaAssetCache.set(path, entry);
    if (previous?.url && previous.url !== url) {
      setTimeout(() => {
        try {
          URL.revokeObjectURL(previous.url);
        } catch {
        }
      }, 4e3);
    }
    while (mediaAssetCache.size > MEDIA_ASSET_LIMIT) {
      const [oldKey, oldEntry] = mediaAssetCache.entries().next().value;
      mediaAssetCache.delete(oldKey);
      if (oldEntry?.url && oldEntry.url !== url) {
        setTimeout(() => {
          try {
            URL.revokeObjectURL(oldEntry.url);
          } catch {
          }
        }, 5e3);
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
  const [url, setUrl] = useState2(() => initialAsset?.url || null);
  const [loading, setLoading] = useState2(false);
  const [error, setError] = useState2(null);
  const [visible, setVisible] = useState2(() => Boolean(initialAsset));
  const [nonce, setNonce] = useState2(0);
  const ref = useRef2(null);
  useEffect2(() => {
    if (!auto || !available) return void 0;
    const cached = getCachedMediaAsset(path);
    if (cached) {
      setUrl(cached.url);
      setVisible(true);
      setLoading(false);
      setError(null);
      return void 0;
    }
    setUrl(null);
    setVisible(false);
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
    }, { rootMargin: "500px" });
    observer.observe(el);
    return () => observer.disconnect();
  }, [path, auto, available]);
  useEffect2(() => {
    if (!auto || !available || !visible) return void 0;
    const cached = getCachedMediaAsset(path);
    if (cached && nonce === 0) {
      setUrl(cached.url);
      setLoading(false);
      setError(null);
      return void 0;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    loadMediaAsset(path, { force: nonce > 0 }).then((asset) => {
      if (!cancelled) setUrl(asset.url);
    }).catch((cause) => {
      if (!cancelled) setError(cause?.message || "error");
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [path, auto, available, visible, nonce]);
  const retry = useCallback2(() => {
    setError(null);
    setNonce((value) => value + 1);
  }, []);
  return { ref, url, loading, error, retry, available };
}
function MediaOverlay({ t, media, onClose, onToast }) {
  const { path, type, name: name2, size, mimetype = "" } = media;
  const initialAsset = getCachedMediaAsset(path);
  const [url, setUrl] = useState2(() => initialAsset?.url || null);
  const [loading, setLoading] = useState2(() => !initialAsset);
  const [error, setError] = useState2(null);
  const [zoom, setZoom] = useState2(1);
  const [rotation, setRotation] = useState2(0);
  const [pan, setPan] = useState2({ x: 0, y: 0 });
  const [blobType, setBlobType] = useState2(() => initialAsset?.type || "");
  const dragRef = useRef2(null);
  const isImage = type === "image" || type === "sticker";
  const isVideo = type === "video";
  const isAudio = type === "audio";
  const isPdf = type === "document" && (/pdf/i.test(String(mimetype)) || /\.pdf(?:$|[?#])/i.test(String(name2 || "")) || /pdf/i.test(String(blobType)));
  useEffect2(() => {
    let cancelled = false;
    setZoom(1);
    setRotation(0);
    setPan({ x: 0, y: 0 });
    const cached = getCachedMediaAsset(path);
    if (cached) {
      setUrl(cached.url);
      setBlobType(String(cached.type || ""));
      setError(null);
      setLoading(false);
      return void 0;
    }
    setLoading(true);
    setError(null);
    setUrl(null);
    setBlobType("");
    loadMediaAsset(path).then((asset) => {
      if (cancelled) return;
      setBlobType(String(asset.type || ""));
      setUrl(asset.url);
    }).catch((cause) => {
      if (!cancelled) setError(cause?.message || t("msg.mediaMissing"));
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => {
      cancelled = true;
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
      { className: cx("dpwa-overlay-body", isPdf && "is-pdf"), onMouseDown: closeOnBackdrop },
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
      url && isPdf ? h4(
        "object",
        {
          className: "dpwa-overlay-pdf",
          data: `${url}#view=FitH&toolbar=1&navpanes=0`,
          type: "application/pdf",
          "aria-label": name2 || t("chat.label.document")
        },
        h4(
          "div",
          { className: "dpwa-overlay-doc" },
          h4("div", { className: "dpwa-overlay-doc-icon", "aria-hidden": true }, "\u{1F4C4}"),
          h4("div", { className: "dpwa-overlay-doc-name" }, name2 || t("chat.label.document")),
          h4("div", { className: "dpwa-small dpwa-muted" }, t("media.pdfUnavailable"))
        )
      ) : null,
      url && !isImage && !isVideo && !isAudio && !isPdf ? h4(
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
    onOpenMedia({ accountId, path, type: message.type, name: fallbackName, size: media.size, mimetype: media.mimetype || "" });
  }, [accountId, path, message.type, fallbackName, media.size, media.mimetype, unavailable, onOpenMedia]);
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
function AlbumTile({ t, accountId, message, onOpenMedia }) {
  const media = message.media || {};
  const path = `/accounts/${accountId}/messages/${encodeURIComponent(message.chatJid)}/${encodeURIComponent(message.id)}/media`;
  const unavailable = media.error === "media-unavailable";
  const isVideo = message.type === "video";
  const { ref, url, loading, error, retry } = useMediaUrl(path, { auto: true, available: !unavailable });
  const open = () => {
    if (unavailable || !url) return;
    onOpenMedia?.({
      accountId,
      path,
      type: message.type,
      name: media.name || `${message.type}-${message.id.slice(0, 6)}`,
      size: media.size,
      mimetype: media.mimetype || ""
    });
  };
  return h4(
    "div",
    {
      className: cx("dpwa-album-tile", unavailable && "is-unavailable"),
      ref,
      role: "button",
      tabIndex: 0,
      title: isVideo ? t("chat.label.video") : t("chat.label.image"),
      onClick: open,
      onKeyDown: (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          open();
        }
      }
    },
    unavailable ? h4("div", { className: "dpwa-album-tile-state" }, t("media.unavailable")) : null,
    !unavailable && loading ? h4("div", { className: "dpwa-album-tile-state" }, t("common.loading")) : null,
    !unavailable && error ? h4(
      "div",
      { className: "dpwa-album-tile-state" },
      h4("span", null, t("media.previewUnavailable")),
      h4("button", {
        type: "button",
        className: "dpwa-btn is-small",
        onClick: (event) => {
          event.stopPropagation();
          retry();
        }
      }, t("media.retry"))
    ) : null,
    url && isVideo ? h4("video", { className: "dpwa-album-tile-media", src: url, muted: true, playsInline: true, preload: "metadata" }) : null,
    url && !isVideo ? h4("img", { className: "dpwa-album-tile-media", src: url, alt: media.name || t("chat.label.image") }) : null,
    url && isVideo ? h4("span", { className: "dpwa-album-play", "aria-hidden": true }, "\u25B6") : null
  );
}
var AlbumItem = memo2(function AlbumItem2({ t, accountId, message, items, parent, isGroup, onOpenMedia }) {
  const caption = items.find((item) => item.text && item.text.trim())?.text || parent?.text || "";
  const mentions = [
    ...Array.isArray(parent?.mentions) ? parent.mentions : [],
    ...items.flatMap((item) => Array.isArray(item.mentions) ? item.mentions : [])
  ];
  const forwarded = parent?.forwarded === true || items.some((item) => item.forwarded === true);
  const fromMe = message.fromMe === true || parent?.fromMe === true;
  const mentionsMe = !fromMe && (parent?.mentionsMe === true || items.some((item) => item.mentionsMe === true));
  const mentionsAll = parent?.mentionsAll === true || items.some((item) => item.mentionsAll === true);
  const read = items.every((item) => item.isRead !== false);
  const first = items[0] || message;
  const senderName = parent?.senderName || first?.senderName || "";
  const senderId = parent?.senderId || first?.senderId || "";
  return h4(
    "div",
    {
      className: cx("dpwa-msg-row", "is-album", fromMe && "is-me", mentionsMe && "is-mentioned-me"),
      "data-album-id": first?.albumParentId || parent?.id || ""
    },
    !fromMe && isGroup ? h4(
      "div",
      { className: "dpwa-msg-sender" },
      senderName || (senderId ? shortJid(senderId) : t("chat.unknownSender"))
    ) : null,
    h4(
      "div",
      { className: "dpwa-bubble-wrap" },
      h4(
        "div",
        { className: "dpwa-bubble dpwa-album-bubble" },
        forwarded ? h4(
          "div",
          { className: "dpwa-forwarded" },
          h4(IconForward, { size: 11 }),
          h4("span", null, t("chat.forwarded"))
        ) : null,
        mentionsMe ? h4(
          "div",
          { className: "dpwa-mentioned-badge", title: t("chat.mentionedTitle") },
          h4("span", { className: "dpwa-mentioned-mark", "aria-hidden": true }, "@"),
          h4("span", null, mentionsAll ? t("chat.mentionedAll") : t("chat.mentionedYou"))
        ) : null,
        h4(
          "div",
          { className: cx("dpwa-album-grid", `is-count-${Math.min(items.length, 10)}`) },
          items.map((item) => h4(AlbumTile, { key: item.id, t, accountId, message: item, onOpenMedia }))
        ),
        caption ? h4("div", { className: "dpwa-bubble-text dpwa-album-caption" }, renderWhatsappBlocks(caption, mentions)) : null,
        h4(
          "div",
          { className: "dpwa-bubble-meta" },
          h4("span", null, fmtTime(message.timestamp)),
          fromMe ? h4("span", { className: "dpwa-tick" + (read ? " is-read" : "") }, read ? "\u2713\u2713" : "\u2713") : null
        )
      )
    )
  );
}, (prev, next) => prev.t === next.t && prev.accountId === next.accountId && prev.message === next.message && prev.items === next.items && prev.parent === next.parent && prev.isGroup === next.isGroup && prev.onOpenMedia === next.onOpenMedia);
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
          h4("span", null, fmtListTime(item.timestamp, t))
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
        !item.fromMe && group.senderId ? h4("button", {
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
function MemberContextMenu({ t, menu, info, onClose, onMessage, onAction, busy }) {
  const ref = useRef2(null);
  useEffect2(() => {
    const onDown = (event) => {
      if (ref.current && !ref.current.contains(event.target)) onClose();
    };
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onClose);
    return () => {
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onClose);
    };
  }, [onClose]);
  const participant = menu.participant;
  const selfJid = info?.selfJid;
  const selfPhone = info?.selfPhoneNumber;
  const isSelf = participant.jid === selfJid || selfPhone && participant.phoneNumber === selfPhone;
  const isAdmin = ["admin", "superadmin"].includes(info?.selfRole);
  const canAdmin = isAdmin && !isSelf && participant.admin !== "superadmin";
  const items = [];
  if (!isSelf) {
    items.push(h4("button", {
      key: "message",
      type: "button",
      role: "menuitem",
      className: "dpwa-ctx-item",
      onClick: () => {
        onClose();
        onMessage(participant);
      }
    }, h4("span", null, t("info.message")), h4("span", { className: "dpwa-ctx-arrow" }, "\u2197")));
  }
  if (canAdmin && !participant.admin) {
    items.push(h4("button", {
      key: "promote",
      type: "button",
      role: "menuitem",
      className: "dpwa-ctx-item",
      disabled: busy,
      onClick: () => void onAction(participant, "promote")
    }, h4("span", null, t("info.promote"))));
  }
  if (canAdmin && participant.admin === "admin") {
    items.push(h4("button", {
      key: "demote",
      type: "button",
      role: "menuitem",
      className: "dpwa-ctx-item",
      disabled: busy,
      onClick: () => void onAction(participant, "demote")
    }, h4("span", null, t("info.demote"))));
  }
  if (canAdmin) {
    items.push(h4("button", {
      key: "remove",
      type: "button",
      role: "menuitem",
      className: "dpwa-ctx-item is-danger",
      disabled: busy,
      onClick: () => void onAction(participant, "remove")
    }, h4("span", null, t("info.kick"))));
  }
  if (items.length === 0) return null;
  const left = Math.max(8, Math.min(menu.x, window.innerWidth - 210));
  const top = Math.max(8, Math.min(menu.y, window.innerHeight - (items.length * 34 + 20)));
  return h4("div", {
    ref,
    className: "dpwa-context-menu",
    role: "menu",
    style: { left, top },
    onContextMenu: (event) => event.preventDefault()
  }, items);
}
function ChatInfoDrawer({ t, account, chat, onClose, onToast, onOpenChat }) {
  const [info, setInfo] = useState2(null);
  const [loading, setLoading] = useState2(true);
  const [error, setError] = useState2(null);
  const [reloadKey, setReloadKey] = useState2(0);
  const [memberMenu, setMemberMenu] = useState2(null);
  const [actionBusy, setActionBusy] = useState2(null);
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
  }, [account.botId, chat.jid, reloadKey]);
  const messageMember = useCallback2((participant) => {
    const jid = participant.phoneNumber || participant.jid;
    if (!jid) return;
    onClose();
    onOpenChat?.({
      jid,
      name: participant.name || participant.phoneNumber || shortJid(jid),
      kind: "direct"
    });
  }, [onClose, onOpenChat]);
  const memberAction = useCallback2(async (participant, action) => {
    if (!participant || actionBusy) return;
    setMemberMenu(null);
    const displayName = participant.name || participant.phoneNumber || shortJid(participant.jid);
    if (action === "remove" && !window.confirm(t("info.kickConfirm", { name: displayName }))) return;
    setActionBusy(participant.jid);
    try {
      await api.request(`/accounts/${account.botId}/groups/${encodeURIComponent(chat.jid)}/participants`, {
        method: "POST",
        body: { participant: participant.jid, action }
      });
      onToast(t(`info.member_${action}`));
      setReloadKey((value) => value + 1);
    } catch (cause) {
      onToast(cause?.message || t("common.error"));
    } finally {
      setActionBusy(null);
    }
  }, [account.botId, chat.jid, actionBusy, onToast, t]);
  const name2 = info?.name || chat.name || shortJid(chat.jid);
  return h4(
    React4.Fragment,
    null,
    h4("div", { className: "dpwa-drawer-backdrop", onClick: onClose }),
    h4(
      "aside",
      { className: "dpwa-info-drawer", role: "dialog", "aria-modal": "true", "aria-label": t("info.title") },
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
              {
                key: `${participant.jid || index}-${index}`,
                className: cx("dpwa-info-member", actionBusy === participant.jid && "is-busy"),
                onContextMenu: (event) => {
                  event.preventDefault();
                  setMemberMenu({ x: event.clientX, y: event.clientY, participant });
                }
              },
              h4("span", { className: "dpwa-info-member-avatar", "aria-hidden": true }, initialOf(participant.name, participant.jid)),
              h4("span", { className: "dpwa-info-member-name" }, participant.name || participant.phoneNumber || shortJid(participant.jid)),
              participant.admin ? h4("span", { className: "dpwa-info-member-tag" }, participant.admin === "superadmin" ? "\u{1F451}" : "\u2605") : null
            ))
          ),
          info.participants.length > 80 || (info.size || 0) > 80 ? h4("div", { className: "dpwa-info-more" }, `+${Math.max(0, (info.size || info.participants.length) - 80)} ${t("info.moreMembers")}`) : null
        ) : null
      ) : null
    ),
    memberMenu ? h4(MemberContextMenu, {
      t,
      menu: memberMenu,
      info,
      busy: Boolean(actionBusy),
      onClose: () => setMemberMenu(null),
      onMessage: messageMember,
      onAction: memberAction
    }) : null
  );
}
async function blobToPng(blob2) {
  if (!blob2 || !String(blob2.type || "").startsWith("image/")) throw new Error("not-image");
  if (blob2.type === "image/png") return blob2;
  const bitmap = await createImageBitmap(blob2);
  try {
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    canvas.getContext("2d").drawImage(bitmap, 0, 0);
    return await new Promise((resolve, reject) => {
      canvas.toBlob((result) => result ? resolve(result) : reject(new Error("convert-failed")), "image/png");
    });
  } finally {
    bitmap.close?.();
  }
}
async function copyImageToClipboard(blob2) {
  if (!navigator.clipboard?.write || typeof ClipboardItem === "undefined") throw new Error("clipboard-unsupported");
  const png = await blobToPng(blob2);
  await navigator.clipboard.write([new ClipboardItem({ "image/png": png })]);
}
function MessageContextMenu({
  t,
  menu,
  canDeleteEveryone,
  onClose,
  onCopyMedia,
  onCopyCaption,
  onCopyFileName,
  onSelect,
  onEdit,
  onForward,
  onDeleteForMe,
  onDeleteForEveryone
}) {
  const ref = useRef2(null);
  const [submenu, setSubmenu] = useState2(null);
  const [subSide, setSubSide] = useState2("right");
  const message = menu.message;
  useEffect2(() => {
    const onDown = (event) => {
      if (ref.current && !ref.current.contains(event.target)) onClose();
    };
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onClose);
    return () => {
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onClose);
    };
  }, [onClose]);
  const openSubmenu = (name2) => {
    const rect = ref.current?.getBoundingClientRect();
    setSubSide(rect && rect.right + 210 > window.innerWidth ? "left" : "right");
    setSubmenu((previous) => previous === name2 ? previous : name2);
  };
  const toggleSubmenu = (name2) => {
    if (submenu === name2) {
      setSubmenu(null);
      return;
    }
    openSubmenu(name2);
  };
  const run = (handler) => (event) => {
    event.preventDefault();
    event.stopPropagation();
    onClose();
    handler?.();
  };
  const isImage = message.type === "image" || message.type === "sticker";
  const mediaSize = Number(message.media?.size) || 0;
  const canCopyMedia = isImage && message.media?.error !== "media-unavailable" && (!mediaSize || mediaSize <= 10 * 1024 * 1024);
  const captionText = String(message.text || "");
  const fileName = message.media?.name || "";
  const editable = message.fromMe === true && message.type === "text" && !message.deleted;
  const left = Math.max(8, Math.min(menu.x, window.innerWidth - 220));
  const top = Math.max(8, Math.min(menu.y, window.innerHeight - 280));
  const renderSubmenu = (name2, children, keyPrefix) => submenu === name2 ? h4("div", {
    key: keyPrefix,
    className: cx("dpwa-ctx-submenu", `is-${subSide}`),
    role: "menu"
  }, children) : null;
  return h4(
    "div",
    {
      ref,
      className: "dpwa-context-menu",
      role: "menu",
      style: { left, top },
      onContextMenu: (event) => event.preventDefault()
    },
    h4(
      "div",
      { className: "dpwa-ctx-group" },
      h4("button", {
        type: "button",
        role: "menuitem",
        className: "dpwa-ctx-item",
        "aria-haspopup": "menu",
        "aria-expanded": submenu === "copy",
        onMouseEnter: () => openSubmenu("copy"),
        onClick: () => toggleSubmenu("copy")
      }, h4("span", null, t("chat.copy")), h4("span", { className: "dpwa-ctx-arrow" }, subSide === "left" && submenu === "copy" ? "\u25C2" : "\u25B8")),
      renderSubmenu("copy", [
        h4("button", {
          key: "media",
          type: "button",
          role: "menuitem",
          className: "dpwa-ctx-item",
          disabled: !canCopyMedia,
          title: canCopyMedia ? "" : t("chat.copyMediaDisabled"),
          onClick: run(() => onCopyMedia?.(message))
        }, h4("span", null, t("chat.copyMedia"))),
        h4("button", {
          key: "caption",
          type: "button",
          role: "menuitem",
          className: "dpwa-ctx-item",
          disabled: !captionText,
          onClick: run(() => onCopyCaption?.(message))
        }, h4("span", null, message.type === "text" ? t("chat.copyText") : t("chat.copyCaption"))),
        h4("button", {
          key: "name",
          type: "button",
          role: "menuitem",
          className: "dpwa-ctx-item",
          disabled: !fileName,
          onClick: run(() => onCopyFileName?.(message))
        }, h4("span", null, t("chat.copyFileName")))
      ], "copy-sub")
    ),
    h4("button", {
      type: "button",
      role: "menuitem",
      className: "dpwa-ctx-item",
      onClick: run(() => onSelect?.(message))
    }, h4("span", null, t("chat.selectMessage")), h4("span", { className: "dpwa-ctx-arrow" }, "\u2611")),
    h4("button", {
      type: "button",
      role: "menuitem",
      className: "dpwa-ctx-item",
      disabled: !editable,
      onClick: run(() => onEdit?.(message))
    }, h4("span", null, t("chat.edit"))),
    h4("button", {
      type: "button",
      role: "menuitem",
      className: "dpwa-ctx-item",
      onClick: run(() => onForward?.(message))
    }, h4("span", null, t("chat.forward"))),
    h4(
      "div",
      { className: "dpwa-ctx-group" },
      h4("button", {
        type: "button",
        role: "menuitem",
        className: "dpwa-ctx-item is-danger",
        "aria-haspopup": "menu",
        "aria-expanded": submenu === "delete",
        onMouseEnter: () => openSubmenu("delete"),
        onClick: () => toggleSubmenu("delete")
      }, h4("span", null, t("common.delete")), h4("span", { className: "dpwa-ctx-arrow" }, subSide === "left" && submenu === "delete" ? "\u25C2" : "\u25B8")),
      renderSubmenu("delete", [
        h4("button", {
          key: "me",
          type: "button",
          role: "menuitem",
          className: "dpwa-ctx-item",
          onClick: run(() => onDeleteForMe?.(message))
        }, h4("span", null, t("chat.delete"))),
        canDeleteEveryone ? h4("button", {
          key: "everyone",
          type: "button",
          role: "menuitem",
          className: "dpwa-ctx-item is-danger",
          onClick: run(() => onDeleteForEveryone?.(message))
        }, h4("span", null, t("chat.deleteEveryone"))) : null
      ], "delete-sub")
    )
  );
}
var MessageItem = memo2(function MessageItem2({
  t,
  accountId,
  message,
  isGroup,
  onReply,
  onDelete,
  onForward,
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
  onJump,
  selecting,
  selected,
  onToggleSelect,
  onMenu
}) {
  const hasMedia = Boolean(message.media);
  const editable = message.fromMe && message.type === "text" && !message.deleted;
  const edited = Boolean(message.editedAt) || (message.editCount || 0) > 0;
  const mentionsMe = message.mentionsMe === true && message.fromMe !== true;
  const reactHideTimerRef = useRef2(null);
  const [reactPinned, setReactPinned] = useState2(false);
  const pinReact = () => {
    if (reactHideTimerRef.current) {
      clearTimeout(reactHideTimerRef.current);
      reactHideTimerRef.current = null;
    }
    setReactPinned(true);
  };
  const unpinReact = () => {
    if (reactHideTimerRef.current) clearTimeout(reactHideTimerRef.current);
    reactHideTimerRef.current = setTimeout(() => {
      reactHideTimerRef.current = null;
      setReactPinned(false);
    }, 450);
  };
  const reactRowHandlers = {
    onMouseOver: pinReact,
    onMouseOut: unpinReact,
    onFocus: pinReact,
    onBlur: unpinReact
  };
  useEffect2(() => () => {
    if (reactHideTimerRef.current) clearTimeout(reactHideTimerRef.current);
  }, []);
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
      className: cx(
        "dpwa-msg-row",
        message.fromMe && "is-me",
        reactPinned && "is-react-hover",
        selecting && "is-selecting",
        selected && "is-selected",
        mentionsMe && "is-mentioned-me"
      ),
      "data-message-id": message.id,
      ...reactRowHandlers,
      onClick: (event) => {
        if (!selecting) return;
        event.preventDefault();
        onToggleSelect?.(message);
      },
      onContextMenu: (event) => {
        if (selecting || event.target.closest("input, textarea")) return;
        event.preventDefault();
        event.stopPropagation();
        onMenu?.(message, event);
      },
      onDoubleClick: (event) => {
        if (editing || selecting) return;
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
        {
          className: "dpwa-react-bar",
          role: "toolbar",
          "aria-label": t("chat.react"),
          onMouseOver: pinReact,
          onMouseOut: unpinReact
        },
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
        message.forwarded ? h4(
          "div",
          { className: "dpwa-forwarded", title: t("chat.forwardedTitle") },
          h4(IconForward, { size: 11 }),
          h4("span", null, t("chat.forwarded"))
        ) : null,
        mentionsMe ? h4(
          "div",
          { className: "dpwa-mentioned-badge", title: t("chat.mentionedTitle") },
          h4("span", { className: "dpwa-mentioned-mark", "aria-hidden": true }, "@"),
          h4("span", null, message.mentionsAll ? t("chat.mentionedAll") : t("chat.mentionedYou"))
        ) : null,
        message.replyTo ? h4(
          "div",
          {
            className: cx("dpwa-bubble-quote", message.replyTo.id && !message.replyTo.isStatus && "is-clickable"),
            onClick: () => message.replyTo.id && !message.replyTo.isStatus && onJump?.(message.replyTo.id)
          },
          h4("strong", null, message.replyTo.isStatus ? t("status.title") : t("chat.replyingTo")),
          h4("span", null, renderWhatsappInline(message.replyTo.text || message.replyTo.id || "", message.mentions))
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
        ) : message.text ? h4("div", { className: "dpwa-bubble-text" }, renderWhatsappBlocks(message.text, message.mentions)) : null,
        !editing && !hasMedia && !message.text ? h4("div", { className: "dpwa-bubble-text dpwa-muted" }, `[${message.type}]`) : null,
        h4(
          "div",
          { className: "dpwa-bubble-meta" },
          edited ? h4(
            "span",
            { className: "dpwa-edited-mark", title: message.editedAt ? fmtListTime(message.editedAt, t) : "" },
            `${t("chat.edited")}${message.editedAt ? ` ${fmtListTime(message.editedAt, t)}` : ""}`
          ) : null,
          h4("span", null, fmtTime(message.timestamp)),
          message.fromMe ? h4("span", { className: "dpwa-tick" + (message.isRead ? " is-read" : "") }, message.isRead ? "\u2713\u2713" : "\u2713") : null
        )
      ),
      selecting ? h4("button", {
        type: "button",
        className: cx("dpwa-select-check", selected && "is-checked"),
        title: t("chat.selectMessage"),
        "aria-label": t("chat.selectMessage"),
        "aria-pressed": selected === true,
        onClick: (event) => {
          event.stopPropagation();
          onToggleSelect?.(message);
        }
      }, selected ? "\u2713" : "") : !editing ? h4("button", {
        type: "button",
        className: "dpwa-forward-btn",
        title: t("chat.forward"),
        "aria-label": t("chat.forward"),
        onClick: (event) => {
          event.stopPropagation();
          onForward?.(message);
        }
      }, h4(IconForward, { size: 16 })) : null,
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
        h4("div", { className: "dpwa-edit-version-meta" }, `${t("chat.beforeEdit")} #${entry.version} \xB7 ${fmtListTime(entry.editedAt, t)}`),
        h4("div", { className: "dpwa-edit-version-text" }, entry.text || `[${entry.type}]`)
      )),
      message.editedAt ? h4(
        "div",
        { className: "dpwa-edit-version-meta dpwa-edit-current" },
        `${t("chat.currentVersion")} \xB7 ${fmtListTime(message.editedAt, t)}`
      ) : null
    ) : null
  );
}, (prev, next) => prev.t === next.t && prev.accountId === next.accountId && prev.message === next.message && prev.isGroup === next.isGroup && prev.selecting === next.selecting && prev.selected === next.selected && prev.editing === next.editing && (!prev.editing && !next.editing || prev.editDraft === next.editDraft && prev.savingEdit === next.savingEdit) && prev.historyOpen === next.historyOpen && prev.history === next.history && prev.historyLoading === next.historyLoading);
var ChatItem = memo2(function ChatItem2({
  t,
  accountId,
  chat,
  active,
  menuOpen,
  onOpen,
  onMenuToggle,
  onTogglePin,
  onToggleArchive
}) {
  return h4(
    "div",
    {
      role: "button",
      tabIndex: 0,
      className: cx(
        "dpwa-chatitem",
        active && "is-active",
        chat.unreadCount > 0 && "has-unread",
        (chat.unreadMentionCount || 0) > 0 && "has-mention"
      ),
      onClick: () => onOpen(chat),
      onKeyDown: (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen(chat);
        }
      }
    },
    h4(
      "span",
      { className: "dpwa-avatar-ring" },
      h4(Avatar, { name: chat.name, jid: chat.jid, group: chat.kind === "group", accountId })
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
        (chat.unreadMentionCount || 0) > 0 ? h4("span", {
          className: "dpwa-mention-badge",
          title: t("chat.mentionedCount", { count: String(chat.unreadMentionCount) }),
          "aria-label": t("chat.mentionedCount", { count: String(chat.unreadMentionCount) })
        }, "@") : null,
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
        onMenuToggle(chat.jid);
      },
      onKeyDown: (event) => event.stopPropagation()
    }, h4(IconMore, { size: 16 })),
    menuOpen ? h4(
      "div",
      { className: "dpwa-chat-menu", role: "menu", onClick: (event) => event.stopPropagation() },
      h4("button", {
        type: "button",
        role: "menuitem",
        className: "dpwa-chat-menu-item",
        onClick: () => void onTogglePin(chat)
      }, h4(IconPin, { size: 14 }), chat.pinned ? t("chat.unpin") : t("chat.pin")),
      h4("button", {
        type: "button",
        role: "menuitem",
        className: "dpwa-chat-menu-item",
        onClick: () => void onToggleArchive(chat)
      }, h4(IconArchive, { size: 14 }), chat.archived ? t("chat.unarchive") : t("chat.archive"))
    ) : null
  );
}, (prev, next) => prev.t === next.t && prev.accountId === next.accountId && prev.chat === next.chat && prev.active === next.active && prev.menuOpen === next.menuOpen && prev.onOpen === next.onOpen && prev.onMenuToggle === next.onMenuToggle && prev.onTogglePin === next.onTogglePin && prev.onToggleArchive === next.onToggleArchive);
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
  const [pendingFiles, setPendingFiles] = useState2([]);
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
  const [forwardSource, setForwardSource] = useState2(null);
  const [forwardQuery, setForwardQuery] = useState2("");
  const [forwardChats, setForwardChats] = useState2([]);
  const [forwardSending, setForwardSending] = useState2(false);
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
  const [selecting, setSelecting] = useState2(false);
  const [selectedIds, setSelectedIds] = useState2([]);
  const [msgMenu, setMsgMenu] = useState2(null);
  const [groupInfo, setGroupInfo] = useState2(null);
  const listRef = useRef2(null);
  const chatlistRef = useRef2(null);
  const chatlistPrefetchRef = useRef2(/* @__PURE__ */ new Set());
  const [chatlistView, setChatlistView] = useState2({ top: 0, height: 720 });
  const fileInputRef = useRef2(null);
  const pendingSeqRef = useRef2(0);
  const composerRef = useRef2(null);
  const nearBottomRef = useRef2(true);
  const lastScrollTopRef = useRef2(0);
  const initialScrollRef = useRef2(false);
  const scrollTargetRef = useRef2(null);
  const typingTimerRef = useRef2(null);
  const lastTypingRef = useRef2(0);
  const rightCtrlRef = useRef2(false);
  const rightShiftRef = useRef2(false);
  const messagesRef = useRef2([]);
  const readInFlightRef = useRef2(false);
  const selectedJidRef = useRef2(null);
  const loadChatsRef = useRef2(null);
  const loadLatestRef = useRef2(null);
  messagesRef.current = messages;
  useEffect2(() => {
    const timer = setTimeout(() => setDebounced(query.trim()), 250);
    return () => clearTimeout(timer);
  }, [query]);
  const loadChats = useCallback2(async (silent = false) => {
    if (!account) {
      setChats([]);
      return;
    }
    const cacheKey = `${account.botId}:${debounced}`;
    if (!silent) {
      const cached = chatListCache.get(cacheKey);
      if (cached) {
        setChats((previous) => reconcileChatList(previous, cached));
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
      setChats((previous) => reconcileChatList(previous, next));
    } catch (cause) {
      if (!silent) onToast(cause?.message || t("common.error"));
    } finally {
      if (!silent) setChatsLoading(false);
    }
  }, [account?.botId, debounced, onToast, t]);
  loadChatsRef.current = loadChats;
  useEffect2(() => {
    void loadChats(false);
  }, [loadChats]);
  useEffect2(() => {
    const el = chatlistRef.current;
    if (!el) return void 0;
    let frame = 0;
    const sync = () => {
      frame = 0;
      const height = el.clientHeight || 720;
      const top = el.scrollTop;
      setChatlistView((previous) => previous.top === top && previous.height === height ? previous : { top, height });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(sync);
    };
    el.addEventListener("scroll", schedule, { passive: true });
    schedule();
    let observer = null;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(schedule);
      observer.observe(el);
    }
    return () => {
      el.removeEventListener("scroll", schedule);
      observer?.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [account?.botId]);
  useEffect2(() => {
    if (!account?.botId || chats.length === 0) return void 0;
    let cancelled = false;
    const targets = chats.filter((chat) => chat?.jid && !chat.archived).slice(0, CHAT_PREFETCH_COUNT);
    const queue = targets.filter((chat) => {
      const key = `${account.botId}:${chat.jid}`;
      if (chatlistPrefetchRef.current.has(key)) return false;
      chatlistPrefetchRef.current.add(key);
      return !getCachedChatMessages(account.botId, chat.jid);
    });
    if (queue.length === 0) return void 0;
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
        } catch {
        }
      }
    };
    void worker();
    void worker();
    return () => {
      cancelled = true;
    };
  }, [account?.botId, chats]);
  useEffect2(() => {
    if (!account) return void 0;
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void loadChats(true);
    }, 15e3);
    return () => clearInterval(timer);
  }, [loadChats, account?.botId]);
  useEffect2(() => {
    setSelected(null);
    setMessages([]);
    setHasMore(false);
    setDraft("");
    setReplyTo(null);
    setStatusReply(null);
    setPendingFiles([]);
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
    setSelecting(false);
    setSelectedIds([]);
    setMsgMenu(null);
    setGroupInfo(null);
  }, [account?.botId]);
  const openChat = useCallback2(async (chat, { statusReply: initialStatusReply = null } = {}) => {
    if (!account || !chat?.jid) return;
    const unread = Number(chat.unreadCount) || 0;
    nearBottomRef.current = unread === 0;
    initialScrollRef.current = true;
    const cached = getCachedChatMessages(account.botId, chat.jid);
    const cachedFirstUnread = cached ? cached.messages.find((item) => !item.fromMe && !item.isRead && !item.albumParent) : null;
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
      kind: chat.kind || (chat.jid.endsWith("@g.us") ? "group" : "direct"),
      unreadCount: unread,
      nonce: Date.now()
    });
    setDraft("");
    setReplyTo(null);
    setStatusReply(initialStatusReply || null);
    setPendingFiles([]);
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
    setSelecting(false);
    setSelectedIds([]);
    setMsgMenu(null);
    setGroupInfo(null);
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
  selectedJidRef.current = selectedJid;
  const autoMarkRead = useCallback2(async (fresh = null) => {
    if (!account || !selectedJid || readInFlightRef.current) return;
    if (!isTabActive() || !nearBottomRef.current) return;
    const source = Array.isArray(fresh) ? fresh : messagesRef.current;
    if (!source.some((item) => !item.fromMe && !item.isRead)) return;
    readInFlightRef.current = true;
    try {
      await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/read`, {
        method: "POST",
        body: {}
      });
      const markLocally = (list) => list.map((item) => !item.fromMe && !item.isRead ? { ...item, isRead: true } : item);
      setMessages(markLocally);
      setSearchResults(markLocally);
      void loadChats(true);
    } catch {
    } finally {
      readInFlightRef.current = false;
    }
  }, [account?.botId, selectedJid, loadChats]);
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
          setGroupInfo(info);
        } else {
          setGroupInfo(null);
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
      const latest = result.messages || [];
      setMessages((previous) => {
        const merged = mergeLatest(previous, latest);
        if (merged !== previous) updateCachedChatMessages(account.botId, selectedJid, merged);
        return merged;
      });
      void autoMarkRead(latest);
    } catch (cause) {
      if (!silent) onToast(cause?.message || t("common.error"));
    }
  }, [account?.botId, selectedJid, autoMarkRead, onToast, t]);
  loadLatestRef.current = loadLatest;
  const openForward = useCallback2(async (target) => {
    if (!account) return;
    const items = (Array.isArray(target) ? target : [target]).filter((item) => item?.id);
    if (items.length === 0) return;
    setMsgMenu(null);
    setForwardSource(items);
    setForwardQuery("");
    setForwardChats([]);
    setForwardSending(false);
    try {
      const result = await api.request(`/accounts/${account.botId}/chats?q=&limit=200`);
      setForwardChats(result.chats || []);
    } catch (cause) {
      onToast(cause?.message || t("common.error"));
    }
  }, [account?.botId, onToast, t]);
  const forwardFiltered = useMemo2(() => {
    const q = forwardQuery.trim().toLowerCase();
    if (!q) return forwardChats;
    return forwardChats.filter((chat) => [chat.name, chat.jid].some((value) => String(value ?? "").toLowerCase().includes(q)));
  }, [forwardChats, forwardQuery]);
  const submitForward = useCallback2(async (chat) => {
    const sources = Array.isArray(forwardSource) ? forwardSource : forwardSource ? [forwardSource] : [];
    if (!account || sources.length === 0 || forwardSending || !chat?.jid) return;
    setForwardSending(true);
    try {
      for (const source of sources) {
        const sourceChatJid = source.chatJid || selectedJid;
        if (!sourceChatJid) throw new Error("missing-source-chat");
        await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(sourceChatJid)}/messages/${encodeURIComponent(source.id)}/forward`, {
          method: "POST",
          body: { target: chat.jid }
        });
      }
      setForwardSource(null);
      setSelecting(false);
      setSelectedIds([]);
      onToast(t("chat.forwardSent"));
      void loadChats(true);
      if (chat.jid === selectedJid) void loadLatest(false);
    } catch (cause) {
      onToast(cause?.message || t("chat.forwardFailed"));
    } finally {
      setForwardSending(false);
    }
  }, [account?.botId, forwardSource, forwardSending, selectedJid, loadChats, loadLatest, onToast, t]);
  useEffect2(() => {
    if (!forwardSource) return void 0;
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      if (!forwardSending) setForwardSource(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [forwardSource, forwardSending]);
  useEffect2(() => {
    if (!account || !selected) return void 0;
    let cancelled = false;
    const cached = getCachedChatMessages(account.botId, selected.jid);
    if (cached) {
      const firstUnread = cached.messages.find((item) => !item.fromMe && !item.isRead && !item.albumParent);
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
        const firstUnread = list.find((item) => !item.fromMe && !item.isRead && !item.albumParent);
        if (!cached) {
          scrollTargetRef.current = firstUnread?.id || null;
          setUnreadDividerId(firstUnread?.id || null);
        }
        setMessages((previous) => mergeLatest(previous, list));
        setHasMore(nextHasMore);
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
    }, 15e3);
    return () => clearInterval(timer);
  }, [loadLatest, account?.botId, selectedJid]);
  useEffect2(() => {
    if (!account?.botId) return void 0;
    let cancelled = false;
    let controller = null;
    let cursor = null;
    let failures = 0;
    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    const loop = async () => {
      while (!cancelled) {
        controller = new AbortController();
        try {
          const result = await api.waitChanges(account.botId, cursor, {
            timeoutMs: 2e4,
            signal: controller.signal
          });
          if (cancelled) return;
          failures = 0;
          const nextCursor = result?.cursor ?? result?.seq;
          if (nextCursor !== void 0 && nextCursor !== null) cursor = nextCursor;
          const changes = Array.isArray(result?.changes) ? result.changes : [];
          if (changes.length > 0) {
            void loadChatsRef.current?.(true);
            const activeJid = selectedJidRef.current;
            if (activeJid && changes.some((change) => change?.chatJid === activeJid || change?.kind === "message" && !change.chatJid)) {
              void loadLatestRef.current?.(true);
            }
          }
        } catch (error) {
          if (cancelled || error?.name === "AbortError") return;
          failures += 1;
          cursor = null;
          void loadChatsRef.current?.(true);
          if (selectedJidRef.current) void loadLatestRef.current?.(true);
          await sleep(Math.min(5e3, 1e3 * failures));
        }
      }
    };
    void loop();
    return () => {
      cancelled = true;
      controller?.abort();
    };
  }, [account?.botId]);
  useEffect2(() => {
    if (!account || !selectedJid) return void 0;
    const onActive = () => {
      if (!isTabActive()) return;
      void loadLatest(true);
      void autoMarkRead();
    };
    window.addEventListener("focus", onActive);
    document.addEventListener("visibilitychange", onActive);
    return () => {
      window.removeEventListener("focus", onActive);
      document.removeEventListener("visibilitychange", onActive);
    };
  }, [loadLatest, autoMarkRead, account?.botId, selectedJid]);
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
    void autoMarkRead();
  }, [autoMarkRead]);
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
      const previous = messagesRef.current;
      const map = new Map(previous.map((message) => [message.id, message]));
      for (const message of incoming) map.set(message.id, message);
      const next = [...map.values()].sort((a, b) => a.timestamp - b.timestamp || a.receivedAt - b.receivedAt);
      setMessages(next);
      setCachedChatMessages(account.botId, selectedJid, next, result.hasMore === true);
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
  const readFiles = useCallback2(async (fileList) => {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;
    if (statusReply) {
      onToast(t("status.replyTextOnly"));
      return;
    }
    const accepted = [];
    for (const file of files) {
      if (!file) continue;
      if (file.size > 64 * 1024 * 1024) {
        onToast(t("errors.dashboard", { message: "> 64 MB" }));
        continue;
      }
      accepted.push(file);
    }
    if (accepted.length === 0) return;
    const room = Math.max(0, 10 - pendingFiles.length);
    if (room === 0) {
      onToast(t("chat.attachLimit"));
      return;
    }
    if (accepted.length > room) onToast(t("chat.attachLimit"));
    const selected2 = accepted.slice(0, room);
    try {
      const prepared = await Promise.all(selected2.map(async (file, index) => {
        const type = String(file.type || "application/octet-stream");
        const fallbackName = type.startsWith("image/") ? `pasted-image-${index + 1}.png` : type.startsWith("video/") ? `pasted-video-${index + 1}.mp4` : type.startsWith("audio/") ? `pasted-audio-${index + 1}.mp3` : `pasted-file-${index + 1}`;
        const dataUrl = await readFileAsDataUrl(file);
        pendingSeqRef.current += 1;
        return {
          id: `pending-${pendingSeqRef.current}`,
          name: file.name || fallbackName,
          mime: type,
          size: file.size,
          kind: defaultKindForFile(file),
          ptt: false,
          dataUrl
        };
      }));
      setPendingFiles((previous) => [...previous, ...prepared].slice(0, 10));
    } catch {
      onToast(t("common.error"));
    }
  }, [onToast, pendingFiles.length, statusReply, t]);
  const handleFile = useCallback2((event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    void readFiles(files);
  }, [readFiles]);
  const handlePaste = useCallback2((event) => {
    const clipboard = event.clipboardData;
    if (!clipboard) return;
    const files = [];
    if (clipboard.files?.length) files.push(...Array.from(clipboard.files));
    else if (clipboard.items) {
      for (const item of clipboard.items) {
        if (item.kind === "file") {
          const file = item.getAsFile();
          if (file) files.push(file);
        }
      }
    }
    if (files.length === 0) return;
    event.preventDefault();
    void readFiles(files);
  }, [readFiles]);
  const send = useCallback2(async () => {
    if (!account || !selectedJid || sending) return;
    const text = draft;
    const files = pendingFiles;
    if (files.length === 0 && !text.trim()) return;
    if (files.length > 0 && statusReply) {
      onToast(t("status.replyTextOnly"));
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
          const caption = first ? text : "";
          const replyId = first ? replyTo?.id ?? null : null;
          if (op.type === "album") {
            await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/album`, {
              method: "POST",
              body: {
                items: op.files.map((file) => ({
                  kind: file.kind,
                  data: file.dataUrl,
                  mimetype: file.mime,
                  fileName: file.name
                })),
                caption,
                replyTo: replyId
              }
            });
          } else {
            const file = op.files[0];
            await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/media`, {
              method: "POST",
              body: {
                kind: file.kind,
                data: file.dataUrl,
                mimetype: file.mime,
                fileName: file.name,
                caption,
                replyTo: replyId,
                ptt: file.kind === "audio" ? file.ptt === true : false
              }
            });
          }
          sentFiles += op.files.length;
          if (first) {
            setDraft("");
            setReplyTo(null);
            setStatusReply(null);
            setMentionState(null);
            setPendingMentions([]);
          }
        }
        setPendingFiles([]);
      } else if (statusReply) {
        const result = await api.request(`/accounts/${account.botId}/statuses/${encodeURIComponent(statusReply.id)}/reply`, {
          method: "POST",
          body: { text }
        });
        if (result?.chatJid) {
          setSelected((previous) => previous ? { ...previous, jid: result.chatJid } : previous);
        }
        setDraft("");
        setReplyTo(null);
        setStatusReply(null);
        setMentionState(null);
        setPendingMentions([]);
      } else {
        const activeMentions = pendingMentions.filter((jid) => text.includes(`@${String(jid).split("@")[0]}`));
        await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/messages`, {
          method: "POST",
          body: { text, replyTo: replyTo?.id ?? null, mentions: activeMentions.length > 0 ? activeMentions : null }
        });
        setDraft("");
        setReplyTo(null);
        setStatusReply(null);
        setMentionState(null);
        setPendingMentions([]);
      }
      nearBottomRef.current = true;
      await loadLatest(false);
      void loadChats(true);
      void api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/typing`, {
        method: "POST",
        body: { state: "paused" }
      }).catch(() => void 0);
    } catch (cause) {
      if (sentFiles > 0) {
        setPendingFiles((previous) => previous.slice(sentFiles));
        void loadLatest(true);
        void loadChats(true);
      }
      onToast(cause?.message || t("common.error"));
    } finally {
      setSending(false);
    }
  }, [account?.botId, selectedJid, sending, draft, pendingFiles, replyTo, statusReply, pendingMentions, loadLatest, loadChats, onToast, t]);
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
  const deleteMessageEveryone = useCallback2(async (message) => {
    if (!account || !selectedJid || !message?.id) return;
    if (!window.confirm(t("chat.deleteEveryoneConfirm"))) return;
    try {
      await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/messages/${encodeURIComponent(message.id)}?forEveryone=1`, { method: "DELETE" });
      if (replyTo?.id === message.id) setReplyTo(null);
      if (editingId === message.id) {
        setEditingId(null);
        setEditDraft("");
      }
      const result = await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/messages?limit=50`);
      setMessages(result.messages || []);
      setSearchResults((previous) => previous.filter((entry) => entry.id !== message.id));
      setHasMore(result.hasMore === true);
      void loadChats(true);
    } catch (cause) {
      onToast(cause?.message || t("common.error"));
    }
  }, [account?.botId, selectedJid, replyTo?.id, editingId, loadChats, onToast, t]);
  const selectedMessages = useMemo2(
    () => messages.filter((message) => selectedIds.includes(message.id)),
    [messages, selectedIds]
  );
  const isGroupChat = selected?.kind === "group" || selectedJid?.endsWith("@g.us") === true;
  const isGroupAdmin = ["admin", "superadmin"].includes(groupInfo?.selfRole);
  const canDeleteEveryoneFor = useCallback2((message) => message?.fromMe === true || isGroupChat && isGroupAdmin, [isGroupChat, isGroupAdmin]);
  const toggleSelected = useCallback2((message) => {
    if (!message?.id) return;
    if (selectedIds.includes(message.id)) {
      setSelectedIds(selectedIds.filter((id2) => id2 !== message.id));
      return;
    }
    if (selectedIds.length >= 4) {
      onToast(t("chat.selectLimit"));
      return;
    }
    setSelectedIds([...selectedIds, message.id]);
  }, [selectedIds, onToast, t]);
  const startSelecting = useCallback2((message) => {
    setMsgMenu(null);
    setSelecting(true);
    setSelectedIds(message?.id ? [message.id] : []);
  }, []);
  const exitSelecting = useCallback2(() => {
    setSelecting(false);
    setSelectedIds([]);
    setMsgMenu(null);
  }, []);
  const deleteSelected = useCallback2(async (forEveryone) => {
    if (!account || !selectedJid || selectedMessages.length === 0) return;
    if (forEveryone) {
      if (!selectedMessages.every(canDeleteEveryoneFor)) return;
      if (!window.confirm(t("chat.deleteEveryoneConfirm"))) return;
    } else if (!window.confirm(t("chat.deleteConfirm"))) return;
    const targets = selectedMessages;
    try {
      for (const message of targets) {
        const suffix = forEveryone ? "?forEveryone=1" : "";
        await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/messages/${encodeURIComponent(message.id)}${suffix}`, { method: "DELETE" });
      }
      if (targets.some((message) => message.id === replyTo?.id)) setReplyTo(null);
      if (targets.some((message) => message.id === editingId)) {
        setEditingId(null);
        setEditDraft("");
      }
      exitSelecting();
      const result = await api.request(`/accounts/${account.botId}/chats/${encodeURIComponent(selectedJid)}/messages?limit=50`);
      setMessages(result.messages || []);
      const removed = new Set(targets.map((message) => message.id));
      setSearchResults((previous) => previous.filter((entry) => !removed.has(entry.id)));
      setHasMore(result.hasMore === true);
      void loadChats(true);
    } catch (cause) {
      onToast(cause?.message || t("common.error"));
      void loadLatest(true);
    }
  }, [account?.botId, selectedJid, selectedMessages, canDeleteEveryoneFor, replyTo?.id, editingId, exitSelecting, loadChats, loadLatest, onToast, t]);
  const handleMessageMenu = useCallback2((message, event) => {
    setMsgMenu({ x: event.clientX, y: event.clientY, message });
  }, []);
  const copyText = useCallback2(async (text) => {
    try {
      await navigator.clipboard.writeText(String(text ?? ""));
      onToast(t("chat.copied"));
    } catch {
      onToast(t("chat.copyFailed"));
    }
  }, [onToast, t]);
  const copyMessageMedia = useCallback2(async (message) => {
    if (!account) return;
    const sourceChat = message.chatJid || selectedJid;
    const path = `/accounts/${account.botId}/messages/${encodeURIComponent(sourceChat)}/${encodeURIComponent(message.id)}/media`;
    try {
      const blob2 = await api.blob(path);
      if (blob2.size > 10 * 1024 * 1024) {
        onToast(t("chat.copyTooLarge"));
        return;
      }
      await copyImageToClipboard(blob2);
      onToast(t("chat.copied"));
    } catch {
      onToast(t("chat.copyMediaFailed"));
    }
  }, [account?.botId, selectedJid, onToast, t]);
  const copyMessageCaption = useCallback2((message) => {
    void copyText(message.text || "");
  }, [copyText]);
  const copyMessageFileName = useCallback2((message) => {
    void copyText(message.media?.name || "");
  }, [copyText]);
  useEffect2(() => {
    if (!selecting && !msgMenu) return void 0;
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      if (msgMenu) {
        setMsgMenu(null);
        return;
      }
      if (selecting && !forwardSource) exitSelecting();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selecting, msgMenu, forwardSource, exitSelecting]);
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
  const selectChat = useCallback2((chat) => {
    setMenuJid(null);
    void openChat(chat);
  }, [openChat]);
  const toggleChatMenu = useCallback2((jid) => {
    setMenuJid((previous) => previous === jid ? null : jid);
  }, []);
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
  const focusComposerToEnd = useCallback2(() => {
    const el = composerRef.current;
    if (!el) return;
    requestAnimationFrame(() => {
      try {
        el.focus();
        const pos = el.value.length;
        el.setSelectionRange(pos, pos);
      } catch {
      }
    });
  }, []);
  const exitChat = useCallback2(() => {
    setSelected(null);
    setMessages([]);
    setHasMore(false);
    setSearchOpen(false);
    setSearchQuery("");
    setSearchResults([]);
    setInfoOpen(false);
    setMenuJid(null);
    setSelecting(false);
    setSelectedIds([]);
    setMsgMenu(null);
    setEmojiMode(null);
    setMentionState(null);
    setEditingId(null);
    setEditDraft("");
    setHistoryOpenId(null);
    setPendingFiles([]);
    setDraft("");
    setReplyTo(null);
    setStatusReply(null);
    setMsgMenu(null);
  }, []);
  useEffect2(() => {
    if (!selectedJid) return void 0;
    const onKey = (event) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (msgMenu || forwardSource || selecting) return;
      if (quickOpen) {
        setQuickOpen(false);
        return;
      }
      if (infoOpen) {
        setInfoOpen(false);
        return;
      }
      if (emojiMode) {
        setEmojiMode(null);
        return;
      }
      if (searchOpen || editingId) return;
      const target = event.target;
      const inComposer = target?.closest?.(".dpwa-composer");
      if (target?.closest?.('input, textarea, select, [contenteditable="true"]') && !inComposer) return;
      event.preventDefault();
      exitChat();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedJid, msgMenu, forwardSource, selecting, quickOpen, infoOpen, emojiMode, searchOpen, editingId, exitChat]);
  const startReply = useCallback2((target) => {
    setStatusReply(null);
    setReplyTo(target);
    focusComposerToEnd();
  }, [focusComposerToEnd]);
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
  const displayEntries = useMemo2(
    () => groupMessagesForDisplay(visibleMessages, { searchActive }),
    [visibleMessages, searchActive]
  );
  const renderMessages = () => {
    const nodes = [];
    let lastDay = "";
    let dividerShown = false;
    for (const [index, entry] of displayEntries.entries()) {
      const { message } = entry;
      const stamp = entry.timestamp ?? message.timestamp;
      const day = fmtDay(stamp, t);
      if (day !== lastDay) {
        nodes.push(h4(OrnamentDivider, { key: `day-${day}-${entry.key}`, label: day, className: "is-date" }));
        lastDay = day;
      }
      const showDivider = !searchActive && !dividerShown && (unreadDividerId && entry.ids.includes(unreadDividerId) || !unreadDividerId && index === 0 && unreadCountAtOpen > 0);
      if (showDivider) {
        dividerShown = true;
        nodes.push(h4(
          "div",
          { key: "unread-divider", className: "dpwa-unread-divider" },
          h4("span", null, t("chat.unreadDivider", { count: String(unreadCountAtOpen || 1) }))
        ));
      }
      if (entry.albumItems) {
        nodes.push(h4(AlbumItem, {
          key: entry.key,
          t,
          accountId: account.botId,
          message,
          items: entry.albumItems,
          parent: entry.albumParent,
          isGroup,
          onOpenMedia
        }));
        continue;
      }
      nodes.push(h4(MessageItem, {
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
  const renderChatItem = (chat) => h4(ChatItem, {
    key: chat.jid,
    t,
    accountId: account.botId,
    chat,
    active: selected?.jid === chat.jid,
    menuOpen: menuJid === chat.jid,
    onOpen: selectChat,
    onMenuToggle: toggleChatMenu,
    onTogglePin: togglePin,
    onToggleArchive: toggleArchive
  });
  const renderChatList = () => {
    const rows = [];
    if (pinnedChats.length > 0) {
      rows.push({ type: "label", height: CHATLIST_LABEL_HEIGHT });
      for (const chat of pinnedChats) rows.push({ type: "item", chat, height: CHATLIST_ITEM_HEIGHT });
    }
    for (const chat of normalChats) rows.push({ type: "item", chat, height: CHATLIST_ITEM_HEIGHT });
    if (archivedChats.length > 0) {
      rows.push({ type: "archive", height: CHATLIST_ARCHIVE_HEIGHT });
      if (archivedOpen) for (const chat of archivedChats) rows.push({ type: "item", chat, height: CHATLIST_ITEM_HEIGHT });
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
    if (start >= end) {
      start = 0;
      end = Math.min(rows.length, 10);
    }
    const padTop = Math.round(rows.slice(0, start).reduce((sum, row) => sum + row.height, 0));
    const padBottom = Math.round(rows.slice(end).reduce((sum, row) => sum + row.height, 0));
    const nodes = [];
    if (padTop > 0) {
      nodes.push(h4("div", { key: "chatlist-pad-top", "aria-hidden": true, style: { flex: "0 0 auto", height: `${padTop}px` } }));
    }
    for (let index = start; index < end; index += 1) {
      const row = rows[index];
      if (row.type === "item") {
        nodes.push(renderChatItem(row.chat));
      } else if (row.type === "label") {
        nodes.push(h4(
          "div",
          { key: "chatlist-label-pinned", className: "dpwa-list-label" },
          h4(IconPin, { size: 11 }),
          t("chat.pinnedSection")
        ));
      } else {
        nodes.push(h4(
          "button",
          {
            key: "chatlist-archive-toggle",
            type: "button",
            className: "dpwa-archive-toggle",
            onClick: () => setArchivedOpen((open) => !open)
          },
          h4(IconArchive, { size: 14 }),
          `${t("chat.archivedSection")} (${archivedChats.length})`,
          h4(IconChevron, { size: 14, className: archivedOpen ? "is-open" : "" })
        ));
      }
    }
    if (padBottom > 0) {
      nodes.push(h4("div", { key: "chatlist-pad-bottom", "aria-hidden": true, style: { flex: "0 0 auto", height: `${padBottom}px` } }));
    }
    return nodes;
  };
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
  const forwardItems = Array.isArray(forwardSource) ? forwardSource : forwardSource ? [forwardSource] : [];
  const forwardOverlay = forwardItems.length > 0 ? h4(
    "div",
    {
      className: "dpwa-quick-backdrop",
      onMouseDown: (event) => {
        if (event.target === event.currentTarget && !forwardSending) setForwardSource(null);
      }
    },
    h4(
      "div",
      { className: "dpwa-quick dpwa-forward-dialog", role: "dialog", "aria-modal": "true", "aria-label": t("chat.forwardTitle") },
      h4(PanelOrnaments, { variant: "quick" }),
      h4(
        "div",
        { className: "dpwa-forward-head" },
        h4("span", { className: "dpwa-forward-head-icon", "aria-hidden": "true" }, h4(IconForward, { size: 16 })),
        h4("strong", null, t("chat.forwardTitle")),
        h4("button", {
          type: "button",
          className: "dpwa-icon-plain",
          title: t("common.close"),
          "aria-label": t("common.close"),
          disabled: forwardSending,
          onClick: () => setForwardSource(null)
        }, h4(IconClose, { size: 15 }))
      ),
      h4(
        "div",
        { className: "dpwa-forward-preview" },
        h4("span", { className: "dpwa-forward-preview-label" }, t("chat.forwardPreview")),
        h4(
          "span",
          { className: "dpwa-forward-preview-text" },
          forwardItems.length === 1 ? forwardItems[0].text || `[${forwardItems[0].type}]` : t("chat.forwardMulti", { count: String(forwardItems.length) })
        )
      ),
      h4(
        "div",
        { className: "dpwa-quick-head" },
        h4(IconSearch, { size: 16 }),
        h4("input", {
          className: "dpwa-quick-input",
          autoFocus: true,
          value: forwardQuery,
          placeholder: t("chat.forwardSearch"),
          "aria-label": t("chat.forwardSearch"),
          onChange: (event) => setForwardQuery(event.target.value),
          onKeyDown: (event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              const chat = forwardFiltered[0];
              if (chat && !forwardSending) void submitForward(chat);
            } else if (event.key === "Escape") {
              event.preventDefault();
              if (!forwardSending) setForwardSource(null);
            }
          }
        })
      ),
      h4(
        "div",
        { className: "dpwa-quick-list dpwa-forward-list" },
        forwardFiltered.length === 0 ? h4("div", { className: "dpwa-quick-empty" }, t("chat.forwardEmpty")) : forwardFiltered.map((chat) => h4(
          "button",
          {
            key: chat.jid,
            type: "button",
            className: "dpwa-quick-item dpwa-forward-item",
            disabled: forwardSending,
            onClick: () => void submitForward(chat)
          },
          h4(Avatar, { name: chat.name, jid: chat.jid, group: chat.kind === "group", accountId: account.botId }),
          h4(
            "span",
            { className: "dpwa-forward-item-text" },
            h4("span", { className: "dpwa-quick-name" }, chat.name || chat.jid),
            h4("span", { className: "dpwa-quick-sub" }, `${chat.kind === "group" ? `${t("contacts.group")} \xB7 ` : ""}${chat.jid}`)
          )
        ))
      ),
      h4("div", { className: "dpwa-quick-hint" }, t("chat.forwardHint"))
    )
  ) : null;
  const messageMenu = msgMenu ? h4(MessageContextMenu, {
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
    onDeleteForEveryone: (message) => void deleteMessageEveryone(message)
  }) : null;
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
        { className: "dpwa-chatlist-items", ref: chatlistRef },
        chatsLoading && chats.length === 0 ? h4("div", { className: "dpwa-empty" }, t("common.loading")) : null,
        !chatsLoading && chats.length === 0 ? h4("div", { className: "dpwa-empty" }, t("chat.noChats")) : null,
        renderChatList()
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
          h4("button", {
            type: "button",
            className: "dpwa-thread-esc",
            title: t("chat.exitChat"),
            "aria-label": t("chat.exitChat"),
            onClick: exitChat
          }, h4(IconBack, { size: 15 }), h4("span", { className: "dpwa-thread-esc-label" }, "Esc")),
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
                void autoMarkRead();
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
        infoOpen ? h4(ChatInfoDrawer, {
          t,
          account,
          chat: selected,
          onClose: () => setInfoOpen(false),
          onToast,
          onOpenChat: (chat) => {
            setInfoOpen(false);
            void openChat(chat);
          }
        }) : null,
        selecting ? h4(
          "div",
          { className: "dpwa-select-bar" },
          h4("span", { className: "dpwa-select-count" }, t("chat.selectedCount", { count: String(selectedIds.length) })),
          h4("button", {
            type: "button",
            className: "dpwa-btn is-small is-primary",
            disabled: selectedIds.length === 0,
            onClick: () => void openForward(selectedMessages)
          }, t("chat.forward")),
          h4("button", {
            type: "button",
            className: "dpwa-btn is-small",
            disabled: selectedIds.length === 0,
            onClick: () => void deleteSelected(false)
          }, t("chat.delete")),
          h4("button", {
            type: "button",
            className: "dpwa-btn is-small is-danger",
            disabled: selectedIds.length === 0 || !selectedMessages.every(canDeleteEveryoneFor),
            onClick: () => void deleteSelected(true)
          }, t("chat.deleteEveryone")),
          h4("button", {
            type: "button",
            className: "dpwa-btn is-small is-ghost",
            onClick: exitSelecting
          }, t("common.cancel"))
        ) : null,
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
          pendingFiles.length > 0 ? h4(
            "div",
            { className: "dpwa-file-banner dpwa-file-banner-multi" },
            h4(
              "div",
              { className: "dpwa-file-items" },
              pendingFiles.map((file) => h4(
                "div",
                { key: file.id, className: "dpwa-file-item" },
                (file.kind === "image" || file.kind === "video") && file.dataUrl ? h4("img", { className: "dpwa-file-thumb", src: file.dataUrl, alt: "" }) : h4(
                  "span",
                  { className: "dpwa-file-thumb dpwa-file-icon", "aria-hidden": true },
                  file.kind === "audio" ? "\u{1F3B5}" : file.kind === "sticker" ? "\u{1FA75}" : "\u{1F4CE}"
                ),
                h4("span", { className: "dpwa-file-item-name", title: file.name }, `${file.name} (${fmtBytes(file.size)})`),
                h4("select", {
                  className: "dpwa-select dpwa-file-kind",
                  value: file.kind,
                  disabled: sending,
                  "aria-label": t("chat.kind"),
                  onChange: (event) => setPendingFiles((previous) => previous.map((entry) => entry.id === file.id ? { ...entry, kind: event.target.value } : entry))
                }, MEDIA_KINDS.map((kind) => h4("option", { key: kind, value: kind }, t(`chat.label.${kind}`)))),
                file.kind === "audio" ? h4(
                  "label",
                  { className: "dpwa-small dpwa-file-ptt" },
                  h4("input", {
                    type: "checkbox",
                    checked: file.ptt === true,
                    disabled: sending,
                    onChange: (event) => setPendingFiles((previous) => previous.map((entry) => entry.id === file.id ? { ...entry, ptt: event.target.checked } : entry))
                  }),
                  ` ${t("chat.voiceNote")}`
                ) : null,
                h4("button", {
                  type: "button",
                  className: "dpwa-file-remove",
                  title: t("common.delete"),
                  "aria-label": t("common.delete"),
                  disabled: sending,
                  onClick: () => setPendingFiles((previous) => previous.filter((entry) => entry.id !== file.id))
                }, h4(IconClose, { size: 13 }))
              )),
              h4(
                "div",
                { className: "dpwa-file-banner-foot" },
                h4("span", { className: "dpwa-small" }, `${pendingFiles.length} ${t("chat.attachments")}`),
                h4("button", {
                  type: "button",
                  className: "dpwa-btn is-ghost is-small",
                  disabled: sending,
                  onClick: () => setPendingFiles([])
                }, t("common.cancel"))
              )
            )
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
            h4("input", { type: "file", ref: fileInputRef, style: { display: "none" }, multiple: true, onChange: handleFile }),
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
              disabled: !connected || sending || !draft.trim() && pendingFiles.length === 0,
              onClick: () => void send()
            }, sending ? h4("span", { className: "dpwa-send-spinner", "aria-hidden": true }) : h4(IconSend, { size: 19 }))
          )
        )
      )
    ),
    quickOverlay,
    forwardOverlay,
    messageMenu
  );
}
function PanelBox({ className, children }) {
  return h4(
    "div",
    { className: cx("dpwa-panel", className) },
    h4(PanelOrnaments, { variant: "panel" }),
    h4("div", { className: "dpwa-panel-scroll" }, children)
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
    PanelBox,
    { className: "dpwa-status-panel" },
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
          h4("span", { className: "dpwa-small dpwa-muted" }, fmtListTime(item.timestamp, t))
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
          h4("span", { className: "dpwa-status-card-sub" }, `${group.items.length} ${t("status.items")} \xB7 ${fmtListTime(group.latestAt, t)}`)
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
    PanelBox,
    null,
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
  const canOpen = !unavailable && (previewable || item.type === "document");
  const { ref, url, loading, error, retry } = useMediaUrl(path, {
    auto: clickable,
    available: !unavailable
  });
  const openViewer = useCallback2(() => {
    if (!canOpen) return;
    onOpenMedia({ accountId, path, type: item.type, name: fallbackName, size: media.size, mimetype: media.mimetype || "" });
  }, [accountId, path, item.type, fallbackName, media.size, media.mimetype, canOpen, onOpenMedia]);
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
        `${t("media.from", { chat: item.chatName || shortJid(item.chatJid) })} \xB7 ${fmtListTime(item.timestamp, t)}${media.size ? ` \xB7 ${fmtBytes(media.size)}` : ""}`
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
  const [query, setQuery] = useState2("");
  const [debounced, setDebounced] = useState2("");
  const [result, setResult] = useState2({ messages: [], hasMore: false });
  const [loading, setLoading] = useState2(false);
  useEffect2(() => {
    const timer = setTimeout(() => setDebounced(query.trim()), 250);
    return () => clearTimeout(timer);
  }, [query]);
  const load = useCallback2(async (silent = false) => {
    if (!account) {
      setResult({ messages: [], hasMore: false });
      return;
    }
    if (!silent) setLoading(true);
    try {
      const kindQuery = kind === "all" ? "" : `&kind=${encodeURIComponent(kind)}`;
      const nameQuery = debounced ? `&q=${encodeURIComponent(debounced)}` : "";
      const value = await api.request(`/accounts/${account.botId}/media?limit=60${kindQuery}${nameQuery}`);
      setResult({ messages: value.messages || [], hasMore: value.hasMore === true });
    } catch (cause) {
      if (!silent) onToast(cause?.message || t("common.error"));
    } finally {
      if (!silent) setLoading(false);
    }
  }, [account?.botId, kind, debounced, onToast, t]);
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
      const kindQuery = kind === "all" ? "" : `&kind=${encodeURIComponent(kind)}`;
      const nameQuery = debounced ? `&q=${encodeURIComponent(debounced)}` : "";
      const value = await api.request(`/accounts/${account.botId}/media?limit=60${kindQuery}${nameQuery}&before=${encodeURIComponent(before)}`);
      setResult((previous) => ({ messages: [...previous.messages, ...value.messages || []], hasMore: value.hasMore === true }));
    } catch (cause) {
      onToast(cause?.message || t("common.error"));
    } finally {
      setLoading(false);
    }
  };
  return h4(
    PanelBox,
    null,
    h4(
      "div",
      { className: "dpwa-panel-head" },
      h4("h2", { className: "dpwa-panel-title" }, t("media.title")),
      h4("button", { type: "button", className: "dpwa-btn is-small", onClick: () => void load(false) }, t("common.refresh"))
    ),
    h4(
      "div",
      { className: "dpwa-media-search" },
      h4(IconSearch, { size: 15 }),
      h4("input", {
        className: "dpwa-thread-search-input",
        value: query,
        placeholder: t("media.searchPlaceholder"),
        "aria-label": t("media.searchPlaceholder"),
        onChange: (event) => setQuery(event.target.value),
        onKeyDown: (event) => {
          if (event.key === "Escape") setQuery("");
        }
      })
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
    PanelBox,
    null,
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
    PanelBox,
    null,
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
