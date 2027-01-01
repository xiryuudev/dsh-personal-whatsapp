import { chmod, mkdir, readdir } from 'node:fs/promises';

import makeWASocket, {
  Browsers,
  DisconnectReason,
  jidNormalizedUser,
  useMultiFileAuthState,
} from '@whiskeysockets/baileys';

import { resolveWhatsappWebVersion } from './whatsapp-web-version.mjs';

const SILENT_LOGGER = Object.freeze({
  level: 'silent',
  trace() {},
  debug() {},
  info() {},
  warn() {},
  error() {},
  fatal() {},
  child() { return this; },
});
const APPEND_RECENT_GRACE_MS = 60_000;

function abortError() {
  return Object.assign(new Error('WhatsApp connection was cancelled'), { name: 'AbortError' });
}

function disconnectStatus(error) {
  return error?.output?.statusCode ?? error?.data?.statusCode ?? error?.statusCode ?? null;
}

function messageTimestampMs(value) {
  let seconds = value;
  if (typeof seconds === 'string') {
    if (!/^\d+$/.test(seconds)) return null;
    seconds = Number(seconds);
  } else if (typeof seconds === 'bigint') {
    seconds = Number(seconds);
  } else if (seconds && typeof seconds === 'object') {
    seconds = Number(seconds.valueOf());
  }
  return Number.isFinite(seconds) && seconds >= 0 ? seconds * 1_000 : null;
}

async function hardenAuthDirectory(path) {
  await mkdir(path, { recursive: true, mode: 0o700 });
  await chmod(path, 0o700);
  const entries = await readdir(path, { withFileTypes: true }).catch(() => []);
  await Promise.all(entries.filter((entry) => entry.isFile())
    .map((entry) => chmod(`${path}/${entry.name}`, 0o600).catch(() => undefined)));
}

function normalizeIdentity(socket, authState) {
  const source = socket.user ?? authState.creds.me;
  const accountJid = jidNormalizedUser(source?.id);
  if (!/^\d{5,32}@(s\.whatsapp\.net|lid)$/.test(accountJid ?? '')) {
    throw new Error('WhatsApp did not return a valid linked account');
  }
  const candidateName = [source?.name, authState.creds.me?.name]
    .find(value => typeof value === 'string' && value.trim() && value.trim() !== 'WhatsApp');
  const fallbackName = /^\d+@s\.whatsapp\.net$/.test(accountJid)
    ? `+${accountJid.split('@')[0]}` : 'WhatsApp';
  return {
    accountJid,
    name: candidateName ? candidateName.trim().slice(0, 100) : fallbackName,
  };
}

export async function createWhatsappWebSession({
  authDir,
  authState: authStateHandle,
  onQr,
  onMessage,
  onDisconnect,
  signal,
  logger = console,
  makeSocket = makeWASocket,
  loadAuthState = useMultiFileAuthState,
  resolveVersion = resolveWhatsappWebVersion,
} = {}) {
  if ((!authDir && !authStateHandle) || typeof onQr !== 'function') {
    throw new TypeError('WhatsApp Web session requires an auth directory and QR callback');
  }
  const usesFileAuth = !authStateHandle;
  if (usesFileAuth) await hardenAuthDirectory(authDir);
  const sessionStartedAt = Date.now();
  const resolvedAuth = authStateHandle || await loadAuthState(authDir);
  const { state, saveCreds } = resolvedAuth;
  if (usesFileAuth) {
    const originalKeySet = state.keys.set.bind(state.keys);
    state.keys.set = async (data) => {
      await originalKeySet(data);
      await hardenAuthDirectory(authDir);
    };
  }

  const versionController = new AbortController();
  const versionSignal = signal
    ? AbortSignal.any([signal, versionController.signal]) : versionController.signal;
  let version = await resolveVersion({ signal: versionSignal, logger });
  versionSignal.throwIfAborted();
  let versionRetried = false;

  let closed = false;
  let readySettled = false;
  let resolveReady;
  let rejectReady;
  let saveQueue = Promise.resolve();
  let socket = null;
  let socketGeneration = 0;
  let restartTask = null;
  const ready = new Promise((resolve, reject) => {
    resolveReady = resolve;
    rejectReady = reject;
  });

  const settleFailure = (error) => {
    if (readySettled) return;
    readySettled = true;
    rejectReady(error);
  };
  let authClosed = false;
  const closeAuthState = async () => {
    if (authClosed || typeof resolvedAuth.close !== 'function') return;
    authClosed = true;
    try {
      await resolvedAuth.close();
    } catch (error) {
      logger.warn?.(`[personal-whatsapp] failed to close auth state: ${error?.message ?? error}`);
    }
  };
  const close = async () => {
    if (closed) return;
    closed = true;
    versionController.abort();
    socketGeneration += 1;
    settleFailure(abortError());
    await restartTask?.catch(() => undefined);
    await saveQueue.catch(() => undefined);
    await socket?.end(undefined).catch(() => undefined);
    await closeAuthState();
  };
  const logout = async () => {
    if (closed) return;
    closed = true;
    versionController.abort();
    socketGeneration += 1;
    settleFailure(abortError());
    await restartTask?.catch(() => undefined);
    await saveQueue.catch(() => undefined);
    await socket?.logout('Removed from DeepSeek Harness').catch(() => undefined);
    await closeAuthState();
  };

  const startSocket = () => {
    const generation = ++socketGeneration;
    let connectionOpen = false;
    const nextSocket = makeSocket({
      auth: state,
      version,
      browser: Browsers.macOS('DeepSeek Harness'),
      logger: SILENT_LOGGER,
      markOnlineOnConnect: false,
      // Personal dashboard: pull recent/full history and push names so chats,
      // unread counts and contacts appear right after pairing (and on reconnect).
      syncFullHistory: true,
      shouldSyncHistoryMessage: () => true,
      getMessage: async () => undefined,
      generateHighQualityLinkPreview: false,
    });
    socket = nextSocket;

    const resolveWhenLinked = () => {
      if (!connectionOpen || !state.creds.me || readySettled) return;
      void saveQueue.then(() => {
        if (closed || readySettled || generation !== socketGeneration
          || !connectionOpen || !state.creds.me) return;
        readySettled = true;
        resolveReady(normalizeIdentity(nextSocket, state));
      }).catch((error) => settleFailure(error));
    };

    nextSocket.ev.on('creds.update', () => {
      if (closed || generation !== socketGeneration) return;
      saveQueue = saveQueue.then(async () => {
        await saveCreds();
        if (usesFileAuth) await hardenAuthDirectory(authDir);
      });
      saveQueue.catch(() => logger.error?.('[personal-whatsapp] failed to persist linked-device state'));
      resolveWhenLinked();
    });
    nextSocket.ev.on('connection.update', (update) => {
      if (closed || generation !== socketGeneration) return;
      if (typeof update.qr === 'string' && update.qr) onQr(update.qr);
      if (update.connection === 'open') {
        connectionOpen = true;
        resolveWhenLinked();
      }
      if (update.connection === 'close') {
        connectionOpen = false;
        const status = disconnectStatus(update.lastDisconnect?.error);
        // Once ready, the runtime's message client holds this socket. Let the
        // runtime handle disconnects rather than silently swapping it underneath.
        const retryVersion = status === 405 && !versionRetried && !readySettled;
        if (!readySettled && (status === DisconnectReason.restartRequired || retryVersion)) {
          if (retryVersion) versionRetried = true;
          const restartGeneration = ++socketGeneration;
          restartTask ??= saveQueue.then(async () => {
            if (closed || restartGeneration !== socketGeneration) return;
            await nextSocket.end(undefined).catch(() => undefined);
            if (retryVersion) {
              logger.warn?.('[personal-whatsapp] Connection rejected (405); refreshing Web version once');
              version = await resolveVersion({
                live: true, signal: versionSignal, fallbackVersion: version, logger,
              });
            }
            if (closed || restartGeneration !== socketGeneration) return;
            startSocket();
          }).catch((error) => settleFailure(error)).finally(() => {
            restartTask = null;
          });
          return;
        }
        const loggedOut = status === DisconnectReason.loggedOut;
        const error = Object.assign(new Error(loggedOut
          ? 'WhatsApp linked device was removed from the phone'
          : status === 405
            ? 'WhatsApp rejected the Web client version (405); reconnect to refresh the version'
            : 'WhatsApp Web connection closed'), {
          code: loggedOut ? 'logged-out' : status === 405 ? 'version-rejected' : 'connection-closed',
          statusCode: status,
          cause: update.lastDisconnect?.error,
        });
        if (!readySettled) settleFailure(error);
        else onDisconnect?.({ error, loggedOut });
      }
    });
    nextSocket.ev.on('messages.upsert', ({ messages, type }) => {
      if (closed || generation !== socketGeneration
        || (type !== 'notify' && type !== 'append') || typeof onMessage !== 'function') return;
      for (const message of Array.isArray(messages) ? messages : []) {
        // Store dedupes by message id, so append replays are safe and offline
        // messages arriving after reconnect must not be dropped.
        Promise.resolve(onMessage(message, { socket: nextSocket })).catch(() => {
          logger.error?.('[personal-whatsapp] failed to process an inbound WhatsApp message');
        });
      }
    });
  };

  startSocket();

  if (signal) {
    if (signal.aborted) await close();
    else signal.addEventListener('abort', () => void close(), { once: true });
  }
  return Object.freeze({
    get socket() { return socket; },
    ready,
    close,
    logout,
  });
}
