# Personal WhatsApp (DSH plugin)

Plugin DeepSeek Harness untuk mengelola WhatsApp pribadi dari dashboard DSH:
multi-account, baca/kirim chat, media, kontak/grup, plus HTTP RPC untuk script
eksternal maupun agent AI.

- **Standalone** — runtime WhatsApp (Baileys) dibundel di plugin ini, tidak
  bergantung pada `@xmanrui/dsh-im`.
- **Dashboard** — entri sidebar *Personal WhatsApp* dengan tab horizontal:
  Chats, Contacts, Media, Accounts, Settings. Di tab Chats: daftar chat di
  kiri, percakapan di kanan.
- **Multi-account** — tambah nomor lewat QR di tab Accounts; tiap akun punya
  koneksi, auth, dan riwayat sendiri.
- **Read rules** — tidak ada auto-read. Pesan masuk tetap unread; read hanya
  berubah saat chat dibuka di dashboard atau `POST .../read` dipanggil
  eksplisit lewat RPC.
- **History sync** — `syncFullHistory` + `shouldSyncHistoryMessage` aktif:
  saat pairing atau reconnect, Baileys memproses `messaging-history.set`
  (daftar chat, kontak/push name, pesan, dan unread count dari WhatsApp) serta
  event `chats.*` / `contacts.*` sehingga riwayat dan nama langsung muncul.
  Catatan: akun yang ditautkan sebelum fitur ini ada perlu dihapus lalu
  ditambahkan ulang lewat QR sekali, karena WhatsApp hanya mengirim bootstrap
  riwayat saat perangkat baru ditautkan.
- **Chat baru** — tombol **＋ New chat** di tab Chats membuka chat ke nomor
  telepon atau JID yang belum ada di history.
- **Media preview & viewer** — gambar, stiker, video, dan audio dimuat otomatis
  (lazy, hanya yang terlihat di layar); klik media membuka overlay dengan
  zoom/rotate (gambar), kontrol video/audio, dan tombol Download.
- **Paste media** — tempel (Ctrl+V) gambar/berkas langsung di composer chat.
- **Edit pesan** — pesan teks milik sendiri bisa diedit inline (tombol Edit);
  edit dari HP/perangkat lain (secretEncryptedMessage `MESSAGE_EDIT`) didekripsi
  dan tampil realtime; setiap versi lama disimpan, tombol **Riwayat edit**
  menampilkan versi sebelumnya beserta waktu editnya.
- **Nama kontak LID** — pemetaan LID↔PN dari auth, history sync, dan pesan
  dipakai untuk mengambil nama kontak; nama samaran nomor (`+62•••`) tidak
  menimpa nama asli. Perubahan kontak di HP (tambah/edit nama) masuk lewat
  event `contacts.upsert` / `lid-mapping.update` dan langsung memperbarui
  nama chat; tombol **Sync names** di tab Contacts memaksa resync app-state.
- **Satu kontak = satu chat** — chat `@lid` dan `@s.whatsapp.net` untuk orang
  yang sama digabung ke chat kanonik `@s.whatsapp.net` begitu pemetaan
  LID↔PN diketahui (saat connect, history sync, atau pesan masuk).
- **Unread akurat & lompat ke unread pertama** — `unreadCount` diambil dari
  WhatsApp (tidak ditimpa jumlah pesan tersinkron); membuka chat mem-scroll ke
  pesan belum dibaca paling awal dengan pemisah "N pesan belum dibaca".
- **Mention & tombol scroll** — mention `@nomor` ditampilkan sebagai nama
  kontak/nickname; quote bisa diklik untuk lompat ke pesan asli; tombol bulat
  panah bawah melayang di atas composer untuk langsung ke pesan terbaru.
- **Avatar** — foto profil diambil on-demand lewat
  `/accounts/:botId/avatars/:jid`, di-cache 1 jam, dan otomatis divalidasi
  ulang bila URL foto berubah.
- **Media** — kirim gambar/video/audio/voice note/dokumen/sticker; media masuk
  diunduh on-demand dan di-cache ke disk.
- **Penyimpanan lokal** — SQLite (`node:sqlite`) + file media di
  `~/.dsh/integrations/dsh-personal-whatsapp/`.
- **RPC HTTP** — `/api/personal-whatsapp/v1/*` dengan Bearer token. Semua fitur
  dashboard tersedia lewat RPC. Lihat [docs/RPC.md](docs/RPC.md).

## Instalasi

Plugin dibagikan sebagai bundle DSH. Pasang ke profil (contoh desktop):

```bash
dsh plugin --profile desktop add github:xiryuudev/dsh-personal-whatsapp
```

Atau lewat **Plugins → Install** di GUI dengan spec
`github:xiryuudev/dsh-personal-whatsapp`. Setelah aktif, buka sidebar
**Personal WhatsApp**.

## Migrasi dari dsh-im

Saat pertama kali start, jika `~/.dsh/integrations/dsh-personal-whatsapp/config.json`
belum ada, plugin menyalin:

- `~/.dsh/integrations/dsh-whatsapp/config.json` dan direktori `auth/` (tanpa
  scan QR ulang; `botId` dan nomor dipertahankan),
- riwayat grup WhatsApp dari `~/.dsh/integrations/dsh-im/group-history.sqlite`
  beserta file lampiran di folder `group-files/` (disalin ke media plugin).

Data lama tidak dihapus oleh proses migrasi.

## Konfigurasi

`~/.dsh/integrations/dsh-personal-whatsapp/settings.json` (mode 0600):

- `apiToken` — Bearer token RPC (bisa dirotasi dari Settings).
- `autoStart` — default `true`; jika `false`, akun tidak otomatis tersambung
  saat host start (bisa di-reconnect manual dari RPC/dashboard).

Plugin config (`cordis`) bisa menimpa `dataDir` atau `autoStart`.

## Pengembangan

```bash
npm install
npm run build   # lib/index.js (host) + lib/client.js (client)
npm test        # node:test
```

Struktur:

- `src/channels/whatsapp/` — modul WhatsApp yang diadaptasi dari dsh-im (MIT).
- `plugin-src/host/` — store SQLite, manager Baileys multi-account, migrasi,
  service RPC, route HTTP.
- `plugin-src/client/` — UI React dashboard (slot `main` + `sidebar.panellist`).

Lisensi MIT — lihat [LICENSE](LICENSE) dan [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
