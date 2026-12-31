import test from 'node:test';
import assert from 'node:assert/strict';

import {
  extensionForMime, normalizeMessage, normalizeStatus, quotedForRow, rawMediaDownloadable, splitMessageText,
} from '../plugin-src/host/normalize.mjs';
import { markdownToWhatsapp } from '../src/channels/whatsapp/whatsapp-markdown.mjs';

const nowSec = Math.floor(Date.now() / 1000);

test('normalizeMessage handles text, group sender and fromMe', () => {
  const direct = normalizeMessage({
    key: { remoteJid: '628111@s.whatsapp.net', fromMe: false, id: 'ABC1' },
    message: { conversation: 'halo' },
    messageTimestamp: nowSec,
    pushName: 'Bob',
  }, { botId: 'b', accountJid: '628000@s.whatsapp.net' });
  assert.equal(direct.type, 'text');
  assert.equal(direct.text, 'halo');
  assert.equal(direct.fromMe, false);
  assert.equal(direct.isRead, false);
  assert.equal(direct.chatKind, 'direct');
  assert.equal(direct.senderId, '628111@s.whatsapp.net');

  const group = normalizeMessage({
    key: { remoteJid: '120@g.us', fromMe: false, id: 'ABC2', participant: '628222@lid' },
    message: { extendedTextMessage: { text: 'grup' } },
    messageTimestamp: nowSec,
  }, { botId: 'b', accountJid: '628000@s.whatsapp.net' });
  assert.equal(group.chatKind, 'group');
  assert.equal(group.senderId, '628222@lid');

  // history-sync group messages keep the author at top-level WebMessageInfo.participant
  const historyGroup = normalizeMessage({
    key: { remoteJid: '120@g.us', fromMe: false, id: 'ABC2H' },
    participant: '999888777@lid',
    message: { conversation: 'dari history' },
    messageTimestamp: nowSec,
  }, { botId: 'b', accountJid: '628000@s.whatsapp.net' });
  assert.equal(historyGroup.senderId, '999888777@lid');
  assert.equal(JSON.parse(historyGroup.raw).participant, '999888777@lid');

  const mine = normalizeMessage({
    key: { remoteJid: '628111@s.whatsapp.net', fromMe: true, id: 'ABC3' },
    message: { conversation: 'dari hp' },
    messageTimestamp: nowSec,
  }, { botId: 'b', accountJid: '628000@s.whatsapp.net' });
  assert.equal(mine.fromMe, true);
  assert.equal(mine.isRead, true);
  assert.equal(mine.senderId, '628000@s.whatsapp.net');
});

test('normalizeMessage extracts media metadata, reply context and ignores noise', () => {
  const image = normalizeMessage({
    key: { remoteJid: '628111@s.whatsapp.net', fromMe: false, id: 'IMG1' },
    message: {
      imageMessage: {
        mimetype: 'image/jpeg',
        caption: 'foto',
        fileLength: '1234',
        contextInfo: {
          stanzaId: 'ORIG1',
          participant: '628111@s.whatsapp.net',
          quotedMessage: { conversation: 'sebelumnya' },
        },
      },
    },
    messageTimestamp: nowSec,
  }, { botId: 'b', accountJid: '628000@s.whatsapp.net' });
  assert.equal(image.type, 'image');
  assert.equal(image.text, 'foto');
  assert.equal(image.mediaMimetype, 'image/jpeg');
  assert.equal(image.mediaSize, 1234);
  assert.equal(image.replyToId, 'ORIG1');
  assert.equal(image.replyToText, 'sebelumnya');

  const echo = normalizeMessage({
    key: { remoteJid: '120@g.us', fromMe: true, id: 'SENT1' },
    message: {
      senderKeyDistributionMessage: { groupId: '120@g.us' },
      extendedTextMessage: { text: 'kirim' },
    },
    messageTimestamp: nowSec,
  }, { botId: 'b', accountJid: '628000@s.whatsapp.net' });
  assert.equal(echo.type, 'text');
  assert.equal(echo.text, 'kirim');

  const reaction = normalizeMessage({
    key: { remoteJid: '628111@s.whatsapp.net', fromMe: false, id: 'R1' },
    message: { reactionMessage: { text: '👍', key: { id: 'X' } } },
    messageTimestamp: nowSec,
  }, { botId: 'b', accountJid: '628000@s.whatsapp.net' });
  assert.equal(reaction, null);

  const status = normalizeMessage({
    key: { remoteJid: 'status@broadcast', fromMe: false, id: 'S1' },
    message: { conversation: 'status' },
    messageTimestamp: nowSec,
  }, { botId: 'b', accountJid: '628000@s.whatsapp.net' });
  assert.equal(status, null);

  const viewOnceNoUrl = normalizeMessage({
    key: { remoteJid: '628111@s.whatsapp.net', fromMe: false, id: 'VO1' },
    message: { imageMessage: { mimetype: 'image/jpeg', viewOnce: true, fileLength: '10' } },
    messageTimestamp: nowSec,
  }, { botId: 'b', accountJid: '628000@s.whatsapp.net' });
  assert.equal(viewOnceNoUrl.type, 'image');
  assert.equal(viewOnceNoUrl.mediaError, 'media-unavailable');
  const downloadable = normalizeMessage({
    key: { remoteJid: '628111@s.whatsapp.net', fromMe: false, id: 'IM2' },
    message: { imageMessage: { mimetype: 'image/jpeg', url: 'https://mmg.whatsapp.net/x' } },
    messageTimestamp: nowSec,
  }, { botId: 'b', accountJid: '628000@s.whatsapp.net' });
  assert.equal(downloadable.mediaError, null);
});

test('normalizeMessage extracts mentioned JIDs', () => {
  const msg = normalizeMessage({
    key: { remoteJid: '120@g.us', fromMe: false, id: 'MEN1', participant: '999@lid' },
    message: {
      extendedTextMessage: {
        text: 'hai @41936127787251',
        contextInfo: { mentionedJid: ['41936127787251@lid', '628111222333@s.whatsapp.net'] },
      },
    },
    messageTimestamp: nowSec,
  }, { botId: 'b', accountJid: '628000@s.whatsapp.net' });
  assert.deepEqual(msg.mentions, ['41936127787251@lid', '628111222333@s.whatsapp.net']);
});

test('quotedForRow supports synthetic quotes without raw data', () => {
  const quoted = quotedForRow({
    chat_jid: '628111@s.whatsapp.net', from_me: 0, id: 'm1', sender_id: '628111@s.whatsapp.net',
    text: 'hai', type: 'text', raw: null,
  });
  assert.equal(quoted.key.id, 'm1');
  assert.equal(quoted.message.conversation, 'hai');
  const json = quotedForRow({
    chat_jid: '120@g.us', from_me: 0, id: 'm2', sender_id: '628222@lid', text: '', type: 'image',
    raw: JSON.stringify({ key: { remoteJid: '120@g.us', id: 'm2' }, message: { imageMessage: { caption: 'x' } } }),
  });
  assert.equal(json.key.remoteJid, '120@g.us');
  assert.deepEqual(json.message.imageMessage, { caption: 'x' });
});

test('splitMessageText keeps every chunk within the limit', () => {
  const text = `${'a'.repeat(30)}\n${'b'.repeat(80)}\n${'c'.repeat(30)}`;
  const chunks = splitMessageText(text, 40);
  assert.ok(chunks.length > 1);
  for (const chunk of chunks) assert.ok(chunk.length <= 40, `chunk too long: ${chunk.length}`);
  assert.equal(chunks.join('').replace(/\n/g, ''), text.replace(/\n/g, ''));
  assert.deepEqual(splitMessageText('pendek', 40), ['pendek']);
});

test('markdownToWhatsapp converts common markdown', () => {
  assert.equal(markdownToWhatsapp('**tebal** dan *miring*'), '*tebal* dan _miring_');
  assert.equal(extensionForMime('image/jpeg', ''), '.jpg');
  assert.equal(extensionForMime('application/octet-stream', 'laporan.pdf'), '.pdf');
});

test('normalizeStatus maps status broadcast fields and ignores normal messages', () => {
  const status = normalizeStatus({
    key: { remoteJid: 'status@broadcast', fromMe: false, id: 'ST1', participant: '628222@lid' },
    message: { imageMessage: { mimetype: 'image/jpeg', caption: 'foto status', fileLength: '99', url: 'https://mmg.whatsapp.net/st' } },
    messageTimestamp: nowSec,
    pushName: 'Budi',
  }, { botId: 'b', accountJid: '628000@s.whatsapp.net' });
  assert.equal(status.id, 'ST1');
  assert.equal(status.senderId, '628222@lid');
  assert.equal(status.senderName, 'Budi');
  assert.equal(status.fromMe, false);
  assert.equal(status.type, 'image');
  assert.equal(status.text, 'foto status');
  assert.equal(status.mediaMimetype, 'image/jpeg');
  assert.equal(status.mediaSize, 99);
  assert.equal(status.mediaError, null);
  assert.equal(status.viewed, 0);
  assert.equal(JSON.parse(status.raw).key.id, 'ST1');

  const own = normalizeStatus({
    key: { remoteJid: 'status@broadcast', fromMe: true, id: 'ST2' },
    message: { conversation: 'status saya' },
    messageTimestamp: nowSec,
  }, { botId: 'b', accountJid: '628000@s.whatsapp.net' });
  assert.equal(own.fromMe, true);
  assert.equal(own.senderId, '628000@s.whatsapp.net');
  assert.equal(own.type, 'text');

  const unavailable = normalizeStatus({
    key: { remoteJid: 'status@broadcast', fromMe: false, id: 'ST3', participant: '628222@s.whatsapp.net' },
    message: { imageMessage: { mimetype: 'image/jpeg', fileLength: 5, viewOnce: true } },
    messageTimestamp: nowSec,
  }, { botId: 'b', accountJid: '628000@s.whatsapp.net' });
  assert.equal(unavailable.mediaError, 'media-unavailable');

  assert.equal(normalizeStatus({
    key: { remoteJid: '628111@s.whatsapp.net', fromMe: false, id: 'N1' },
    message: { conversation: 'biasa' },
    messageTimestamp: nowSec,
  }, { botId: 'b', accountJid: '628000@s.whatsapp.net' }), null);
});


test('normalizeStatus ignores protocol revoke echoes and reads real statuses', () => {
  const baseKey = { remoteJid: 'status@broadcast', fromMe: true, id: 'S1' };
  const revoke = normalizeStatus({
    key: baseKey,
    message: { protocolMessage: { key: { remoteJid: 'status@broadcast', fromMe: true, id: 'S0' }, type: 'REVOKE' }, messageContextInfo: {} },
    messageTimestamp: 1000,
  }, { botId: 'b', accountJid: 'a@s.whatsapp.net' });
  assert.equal(revoke, null);
  const real = normalizeStatus({
    key: { remoteJid: 'status@broadcast', fromMe: false, id: 'S2', participant: '1@lid' },
    message: { extendedTextMessage: { text: 'halo' } },
    messageTimestamp: 2000,
    pushName: 'Bob',
  }, { botId: 'b', accountJid: 'a@s.whatsapp.net' });
  assert.equal(real.type, 'text');
  assert.equal(real.text, 'halo');
  assert.equal(real.senderId, '1@lid');
  assert.equal(real.senderName, 'Bob');
});


test('normalizeMessage unwraps audioStickerMessage stickers with preview media', () => {
  const raw = {
    key: { remoteJid: '120363000000000001@g.us', fromMe: false, id: 'AS1', participant: '1@lid' },
    message: {
      audioStickerMessage: {
        message: {
          stickerMessage: {
            url: 'https://mmg.whatsapp.net/sticker.enc',
            directPath: '/v/sticker',
            mimetype: 'image/webp',
            fileLength: '744874',
            isAnimated: true,
            audioMessage: { url: 'https://mmg.whatsapp.net/audio.enc', mimetype: 'audio/ogg; codecs=opus', fileLength: '50636' },
          },
        },
      },
    },
    messageTimestamp: nowSec,
  };
  const msg = normalizeMessage(raw, { botId: 'b', accountJid: '628000@s.whatsapp.net' });
  assert.equal(msg.type, 'sticker');
  assert.equal(msg.mediaMimetype, 'image/webp');
  assert.equal(msg.mediaSize, 744874);
  assert.equal(msg.mediaError, null);
  assert.equal(rawMediaDownloadable(raw), true);
});


test('normalizeMessage marks forwarded messages from contextInfo', () => {
  const forwarded = normalizeMessage({
    key: { remoteJid: '628111@s.whatsapp.net', fromMe: false, id: 'F1' },
    message: { extendedTextMessage: { text: 'teruskan', contextInfo: { isForwarded: true, forwardingScore: 1 } } },
    messageTimestamp: nowSec,
  }, { botId: 'b', accountJid: '628000@s.whatsapp.net' });
  assert.equal(forwarded.forwarded, true);
  const wrapped = normalizeMessage({
    key: { remoteJid: '628111@s.whatsapp.net', fromMe: false, id: 'F2' },
    message: { ephemeralMessage: { message: { extendedTextMessage: { text: 'wrapped', contextInfo: { forwardingScore: 2 } } } } },
    messageTimestamp: nowSec,
  }, { botId: 'b', accountJid: '628000@s.whatsapp.net' });
  assert.equal(wrapped.forwarded, true);
  const plain = normalizeMessage({
    key: { remoteJid: '628111@s.whatsapp.net', fromMe: false, id: 'F3' },
    message: { conversation: 'biasa' },
    messageTimestamp: nowSec,
  }, { botId: 'b', accountJid: '628000@s.whatsapp.net' });
  assert.equal(plain.forwarded, false);
});
