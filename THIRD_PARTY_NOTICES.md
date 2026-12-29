# Third-party notices

`dsh-personal-whatsapp` is MIT-licensed. It reuses or bundles the following
open-source work:

- **@xmanrui/dsh-im** (MIT, https://github.com/xmanrui/dsh-im) — the WhatsApp
  Web session wrapper (`src/channels/whatsapp/whatsapp-web-session.mjs`,
  `whatsapp-web-version.mjs`), WhatsApp Markdown projection
  (`whatsapp-markdown.mjs`), and WhatsApp config schema normalization
  (`config-store.mjs`) are adapted from its WhatsApp channel implementation.
  Copyright (c) xmanrui.
- **@whiskeysockets/baileys** (MIT,
  https://github.com/WhiskeySockets/Baileys) — WhatsApp Web multi-device
  library, bundled into `lib/index.js`.
- **qrcode** (MIT, https://github.com/soldair/node-qrcode) — QR code data URL
  generation for account pairing.

All other code in this repository was written for `dsh-personal-whatsapp`.
