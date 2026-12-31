# Personal WhatsApp — RPC API

Base URL: `http://127.0.0.1:<DSH port>/api/personal-whatsapp/v1`
(lihat **Settings → RPC & data** di dashboard untuk URL dan token persis).

Autentikasi: header `Authorization: Bearer <apiToken>`.
Token tersimpan di `~/.dsh/integrations/dsh-personal-whatsapp/settings.json`
dan bisa dirotasi dari dashboard (tombol **Rotate token**).

Semua respons error berbentuk:

```json
{ "error": { "code": "unknown-account", "message": "Akun WhatsApp tidak ditemukan" } }
```

Status umum: `400` input salah, `401` token salah, `404` tidak ditemukan,
`413` payload terlalu besar, `503` akun belum terhubung, `410` media sudah
kedaluwarsa/tidak tersedia.

## Aturan read

- Pesan masuk live **tidak pernah** otomatis ditandai dibaca.
- Riwayat dari WhatsApp history sync disimpan sesuai `unreadCount` chat dari
  WhatsApp (hanya pesan terakhir yang belum dibaca yang ditandai unread).
- `GET /chats/:jid/messages`, `GET /media`, `GET /search` tidak mengubah status
  read.
- Read hanya berubah lewat `POST /chats/:jid/read` dan saat chat dibuka di
  dashboard (dashboard memanggil endpoint yang sama).
- `POST /chats/:jid/messages` menerima JID apa pun (termasuk nomor yang belum
  pernah ada di history) untuk memulai chat baru.

## Accounts

| Method | Path | Keterangan |
|---|---|---|
| GET | `/accounts` | Daftar akun + status + `totals` + `provisioning` aktif |
| POST | `/accounts/provision` | Mulai pairing QR; return `attemptId`, poll pakai endpoint berikut |
| GET | `/accounts/provision/:attemptId` | Status pairing (`starting/pending/connecting/connected/failed`) + `qrCodeDataUrl` |
| POST | `/accounts/provision/:attemptId/cancel` | Batalkan pairing |
| GET | `/accounts/:botId` | Status satu akun |
| POST | `/accounts/:botId/reconnect` | Putus lalu sambung ulang socket |
| DELETE | `/accounts/:botId` | Logout perangkat + hapus akun/auth/media/data lokal |

Contoh:

```bash
TOKEN='...'
BOT='whatsapp_07b7b123ae1089b990862df1'
curl -s -H "Authorization: Bearer $TOKEN" \
  http://127.0.0.1:46275/api/personal-whatsapp/v1/accounts | jq
```

## Chats & pesan

| Method | Path | Body / Query |
|---|---|---|
| GET | `/accounts/:botId/chats?q=&limit=200` | Cari nama/JID/isi pesan; chat pinned diurutkan lebih dulu |
| GET | `/accounts/:botId/chats/:jid/messages?limit=50&before=<ms>&q=` | Riwayat (tanpa mark-read); `q` = cari teks/nama pengirim di chat (`{ messages, hasMore:false, query }`) |
| POST | `/accounts/:botId/chats/:jid/messages` | `{ "text": "...", "replyTo": "<messageId>", "format": "plain\|markdown" }` |
| POST | `/accounts/:botId/chats/:jid/messages/:messageId/edit` | `{ "text": "..." }` — edit pesan teks milik sendiri; menyimpan versi lama + waktu edit |
| GET | `/accounts/:botId/chats/:jid/messages/:messageId/edits` | Riwayat versi sebelum edit (`edits[]`) + metadata `editedAt`/`editCount` di `message` |
| POST | `/accounts/:botId/chats/:jid/messages/:messageId/react` | `{ "emoji": "👍" }`; `emoji: ""` menghapus reaksi sendiri |
| POST | `/accounts/:botId/chats/:jid/messages/:messageId/forward` | `{ "target": "<chat jid>" }` atau `{ "targets": ["<chat jid>", ...] }` (maks 5); teruskan pesan |
| GET | `/accounts/:botId/chats/:jid/info` | Info chat: `about` (direct), `description`/`participants` (grup), `pinned`, `archived` |
| POST | `/accounts/:botId/chats/:jid/pin` | `{ "pinned": true\|false }` — flag lokal (tidak sync ke WhatsApp) |
| POST | `/accounts/:botId/chats/:jid/archive` | `{ "archived": true\|false }` — flag lokal (tidak sync ke WhatsApp) |
| POST | `/accounts/:botId/chats/:jid/read` | `{ "messageIds": ["..."] }` atau `{}` = semua pesan belum dibaca di chat |
| POST | `/accounts/:botId/chats/:jid/typing` | `{ "state": "composing" }` / `paused` |
| DELETE | `/accounts/:botId/chats/:chatJid/messages/:messageId` | Hapus **untuk saya** (lokal, tidak revoke di WA); tambah `?forEveryone=1` untuk hapus untuk semua (pesan sendiri, atau pesan orang lain di grup bila akun admin/superadmin) |
| GET | `/accounts/:botId/chats/:jid/export?format=json` | `format=json` atau `txt` |
| GET | `/accounts/:botId/search?q=&limit=50` | Cari pesan + kontak |

Contoh kirim teks:

```bash
curl -s -X POST -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  http://127.0.0.1:46275/api/personal-whatsapp/v1/accounts/$BOT/chats/6289650943134@s.whatsapp.net/messages \
  -d '{"text":"Halo dari RPC Personal WhatsApp"}'
```

`format: "markdown"` mengonversi `**tebal**`, `*miring*`, `~~coret~~`, heading
ke dialek WhatsApp sebelum dikirim. Pesan panjang dipecah otomatis di ~4000
karakter. `replyTo` adalah `id` pesan di chat tersebut.

## Media

| Method | Path | Keterangan |
|---|---|---|
| POST | `/accounts/:botId/chats/:jid/media` | Kirim media (JSON base64) |
| POST | `/accounts/:botId/chats/:jid/album` | Kirim album foto/video `{ "items": [{ "kind": "image", "data": "data:...", "mimetype": "image/png", "fileName": "foto.png" }], "caption": "...", "replyTo": null }` (2–10 item) |
| GET | `/accounts/:botId/messages/:chatJid/:messageId/media` | Unduh media on-demand (stream binary, header `Content-Type` & `Content-Disposition`) |
| GET | `/accounts/:botId/media?kind=&limit=60&before=<ms>&q=<nama>` | Daftar pesan bermedia; `q` memfilter berdasarkan nama file (`media_name`) |

Body kirim media:

```json
{
  "kind": "image",
  "data": "data:image/png;base64,iVBORw0KGgo...",
  "mimetype": "image/png",
  "fileName": "foto.png",
  "caption": "opsional",
  "replyTo": "opsional-message-id",
  "ptt": false
}
```

- `kind`: `image`, `video`, `audio`, `document`, `sticker`.
- `data`: base64 mentah atau data URL; maksimal 64 MB binary.
- `audio` + `"ptt": true` = voice note.
- `sticker` mengirim buffer apa adanya (gunakan WebP).
- Media yang pernah diunduh/dikirim disimpan di
  `~/.dsh/integrations/dsh-personal-whatsapp/media/`; unduhan berikutnya tidak
  memanggil WhatsApp lagi. Media masuk baru diunduh saat endpoint media
  dipanggil pertama kali (on-demand). Jika server WhatsApp sudah menghapus
  media lama, endpoint mengembalikan `410 media-unavailable`.

Contoh unduh:

```bash
curl -s -H "Authorization: Bearer $TOKEN" \
  -o foto.jpg \
  http://127.0.0.1:46275/api/personal-whatsapp/v1/accounts/$BOT/messages/6289650943134%40s.whatsapp.net/MSGID/media
```

## Kontak & grup

| Method | Path | Keterangan |
|---|---|---|
| GET | `/accounts/:botId/contacts?q=&limit=300` | Kontak + grup (gabungan, terurut nama, dedupe LID↔PN) |
| POST | `/accounts/:botId/contacts/refresh` | Paksa app-state resync kontak dari WhatsApp lalu perbarui nama chat |
| GET | `/accounts/:botId/groups?q=` | Hanya grup |
| GET | `/accounts/:botId/groups/:jid` | Metadata grup (live dari WA bila terhubung, fallback cache) + `selfRole`, `selfJid` |
| POST | `/accounts/:botId/groups/:jid/participants` | `{ "participant": "<jid>", "action": "promote"\|"demote"\|"remove" }` — aksi member; hanya admin/superadmin, bukan diri sendiri/superadmin lain |
| GET | `/accounts/:botId/avatars/:jid` | Foto profil chat/kontak/grup (on-demand, cache 1 jam di `media/<botId>/avatars/`; URL berubah → otomatis ambil ulang; `404 no-avatar` kalau tidak ada) |

## Settings

| Method | Path | Keterangan |
|---|---|---|
| GET | `/settings` | Info versi, `dataDir`, `autoStart` (tanpa token) |
| GET | `/health` | Cek hidup + versi |
| GET | `/` | Daftar endpoint |

Rotasi token hanya lewat route browser yang dilindungi sesi DSH:
`GET/POST /api/personal-whatsapp/token` (dipanggil dashboard). Route ini tidak
memakai Bearer token.

## Status (WhatsApp Status)

| Method | Path | Keterangan |
|---|---|---|
| GET | `/accounts/:botId/statuses` | `{ groups: [{ senderId, senderName, fromMe, latestAt, items }] }`; 24 jam terakhir, grup sendiri lebih dulu |
| POST | `/accounts/:botId/statuses` | Kirim status: `{ "text": "..." }` atau `{ "kind": "image\|video\|audio\|document", "data": "<base64/dataURL>", "mimetype": "...", "caption": "...", "recipients": ["628...@s.whatsapp.net"] }` |
| DELETE | `/accounts/:botId/statuses/:id` | Hapus status milik sendiri |
| POST | `/accounts/:botId/statuses/:id/view` | Tandai status dilihat (read receipt best-effort) |
| POST | `/accounts/:botId/statuses/:id/reply` | Balas status sebagai pesan langsung ke pengirim dengan quote status: `{ "text": "..." }` |
| GET | `/accounts/:botId/statuses/:id/media` | Unduh media status on-demand (binary inline, `cache-control: no-store`) |

Status masuk dari `status@broadcast` disimpan di tabel `statuses` dan tidak
membuat chat/pesan. `recipients` opsional (maks 300 JID); jika tidak diisi,
status dikirim ke seluruh chat direct + kontak + akun sendiri. Status keluar
dibatasi 32 MB untuk media.

## Bentuk data

Pesan (`message`):

```json
{
  "id": "3EB0...",
  "botId": "whatsapp_...",
  "chatJid": "628...@s.whatsapp.net",
  "fromMe": false,
  "senderId": "628...@lid",
  "senderName": "Alice",
  "timestamp": 1798523458258,
  "type": "text | image | video | audio | document | sticker | location | contact | other",
  "text": "isi atau caption",
  "media": {
    "mimetype": "image/jpeg", "size": 1234, "name": null,
    "duration": null, "ptt": false, "downloaded": false, "error": null
  },
  "replyTo": { "id": "...", "senderId": "...", "senderName": null, "text": "..." },
  "imported": false,
  "isRead": true,
  "deleted": false,
  "editedAt": 1798539307000,
  "editCount": 1,
  "reactions": [{ "senderId": "628...@s.whatsapp.net", "name": "Alice", "emoji": "👍", "fromMe": false }],
  "mentions": [{ "jid": "41936127787251@lid", "name": "Budi", "users": ["41936127787251", "628111222333"] }]
}
```

Status (`item` di dalam `groups[].items`): `{ id, botId, senderId, senderName,
fromMe, timestamp, receivedAt, type, text, media, viewed }`; `media` mengikuti
bentuk media pesan (`mimetype`, `size`, `name`, `duration`, `downloaded`, `error`).

`edits[]` berisi `{ version, text, type, editedAt }` untuk setiap versi lama;
`editedAt` pada versi lama adalah waktu versi itu diganti. Edit masuk dari
perangkat lain (secretEncryptedMessage `MESSAGE_EDIT` maupun protocol edit)
didekripsi dan diterapkan otomatis; edit push tidak disimpan sebagai pesan
`[other]`.

Chat (`chat`): `{ botId, jid, kind, name, unreadCount, lastMessageId,
lastMessagePreview, lastMessageAt, pinned, archived, updatedAt, hasMessages }`.
`unreadCount` mengikuti angka dari WhatsApp (bisa lebih besar dari jumlah pesan
yang tersinkron); live message menambah 1, dan `POST .../read` mengosongkannya.

Akun (`account`): `{ botId, name, accountJid, accountMasked, state, connected,
connectedAt, createdAt, qrCodeDataUrl?, error, stats, accessPolicy }`.
`state`: `connected | connecting | reconnecting | qr | error | offline | logged-out`.
