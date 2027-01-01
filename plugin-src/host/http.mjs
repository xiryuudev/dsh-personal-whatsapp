import { createReadStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';

import { AppError, badRequest, publicError } from './errors.mjs';

export const TOKEN_PATH = '/api/personal-whatsapp/token';
export const V1_PREFIX = '/api/personal-whatsapp/v1';
const MAX_JSON_BYTES = 1024 * 1024;
const MAX_MEDIA_BODY_BYTES = 96 * 1024 * 1024;
const MAX_ALBUM_BODY_BYTES = 192 * 1024 * 1024;

function jsonResponse(res, status, value, headers = {}) {
  if (res.writableEnded || res.destroyed) return;
  const body = JSON.stringify(value);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': String(Buffer.byteLength(body)),
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    ...headers,
  });
  res.end(body);
}

function errorResponse(res, error) {
  const { status, body } = publicError(error);
  if (status === 401) {
    jsonResponse(res, status, body, { 'www-authenticate': 'Bearer realm="personal-whatsapp"' });
  } else {
    jsonResponse(res, status, body);
  }
}

function isJsonContentType(value) {
  return typeof value === 'string'
    && value.split(';', 1)[0].trim().toLowerCase() === 'application/json';
}

async function readBody(req, limit) {
  const declared = Number(req.headers['content-length']);
  if (Number.isFinite(declared) && declared > limit) {
    throw new AppError(413, 'payload-too-large', 'Payload terlalu besar');
  }
  const chunks = [];
  let length = 0;
  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    length += buffer.length;
    if (length > limit) throw new AppError(413, 'payload-too-large', 'Payload terlalu besar');
    chunks.push(buffer);
  }
  return Buffer.concat(chunks, length).toString('utf8');
}

async function readJson(req, limit = MAX_JSON_BYTES) {
  const contentType = req.headers['content-type'];
  if (contentType && !isJsonContentType(contentType)) {
    throw new AppError(415, 'unsupported-media-type', 'Content-Type harus application/json');
  }
  const raw = await readBody(req, limit);
  if (!raw.trim()) return {};
  let value;
  try {
    value = JSON.parse(raw);
  } catch {
    throw badRequest('Body bukan JSON yang valid', 'invalid-json');
  }
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw badRequest('Body JSON harus berupa objek');
  }
  return value;
}

function bearerToken(req) {
  const header = req.headers.authorization;
  if (typeof header !== 'string') return null;
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  return match ? match[1].trim() : null;
}

function contentDisposition(name, inline) {
  const fallback = String(name).replace(/[^\x20-\x7e]/g, '_').replace(/["\\]/g, '_');
  return `${inline ? 'inline' : 'attachment'}; filename="${fallback}"; filename*=UTF-8''${encodeURIComponent(name)}`;
}

function decodeSegments(remainder) {
  return remainder.split('/').filter(Boolean).map((segment) => {
    try {
      return decodeURIComponent(segment);
    } catch {
      throw badRequest('Path tidak valid');
    }
  });
}

function methodNotAllowed(res, allow) {
  jsonResponse(res, 405, { error: { code: 'method-not-allowed', message: 'Method not allowed' } }, { allow });
}

/**
 * Build the Bearer-protected v1 handler. Exposed for unit tests.
 */
export function createV1Handler({ service, settings, logger = console }) {
  return async function handleV1(req, res) {
    try {
      const token = bearerToken(req);
      if (!token || !settings.validateToken(token)) {
        throw new AppError(401, 'unauthorized', 'Bearer token tidak valid atau tidak ada');
      }
      let url;
      try {
        url = new URL(req.url ?? '/', 'http://127.0.0.1');
      } catch {
        throw badRequest('URL tidak valid');
      }
      if (!url.pathname.startsWith(V1_PREFIX)) {
        throw new AppError(404, 'not-found', 'Endpoint tidak ditemukan');
      }
      const remainder = url.pathname.slice(V1_PREFIX.length);
      const seg = decodeSegments(remainder);
      const method = req.method ?? 'GET';
      const q = url.searchParams;

      if (seg.length === 0 && method === 'GET') {
        jsonResponse(res, 200, service.apiIndex());
        return;
      }
      if (seg.length === 1 && seg[0] === 'health' && method === 'GET') {
        jsonResponse(res, 200, {
          ok: true,
          name: 'Personal WhatsApp',
          version: service.version,
          time: new Date().toISOString(),
        });
        return;
      }
      if (seg.length === 1 && seg[0] === 'settings' && method === 'GET') {
        jsonResponse(res, 200, service.settingsInfo());
        return;
      }

      if (seg[0] !== 'accounts') throw new AppError(404, 'not-found', 'Endpoint tidak ditemukan');

      // /accounts
      if (seg.length === 1) {
        if (method !== 'GET') return methodNotAllowed(res, 'GET');
        jsonResponse(res, 200, await service.accounts());
        return;
      }

      // /accounts/provision...
      if (seg[1] === 'provision') {
        if (seg.length === 2) {
          if (method !== 'POST') return methodNotAllowed(res, 'POST');
          await readBody(req, MAX_JSON_BYTES);
          jsonResponse(res, 200, await service.beginProvision());
          return;
        }
        if (seg.length === 3) {
          if (method !== 'GET') return methodNotAllowed(res, 'GET');
          jsonResponse(res, 200, await service.pollProvision(seg[2]));
          return;
        }
        if (seg.length === 4 && seg[3] === 'cancel') {
          if (method !== 'POST') return methodNotAllowed(res, 'POST');
          await readBody(req, MAX_JSON_BYTES);
          jsonResponse(res, 200, await service.cancelProvision(seg[2]));
          return;
        }
        throw new AppError(404, 'not-found', 'Endpoint tidak ditemukan');
      }

      const botId = seg[1];

      // /accounts/:botId
      if (seg.length === 2) {
        if (method === 'GET') {
          jsonResponse(res, 200, await service.accountStatus(botId));
          return;
        }
        if (method === 'DELETE') {
          jsonResponse(res, 200, await service.deleteAccount(botId));
          return;
        }
        return methodNotAllowed(res, 'GET, DELETE');
      }

      if (seg[2] === 'reconnect' && seg.length === 3) {
        if (method !== 'POST') return methodNotAllowed(res, 'POST');
        await readBody(req, MAX_JSON_BYTES);
        jsonResponse(res, 200, await service.reconnectAccount(botId));
        return;
      }

      if (seg[2] === 'events' && seg.length === 3) {
        if (method !== 'GET') return methodNotAllowed(res, 'GET');
        jsonResponse(res, 200, await service.waitForChanges(botId, q.get('since'), q.get('timeout')));
        return;
      }

      if (seg[2] === 'chats') {
        if (seg.length === 3) {
          if (method !== 'GET') return methodNotAllowed(res, 'GET');
          jsonResponse(res, 200, await service.chats(botId, {
            q: q.get('q') ?? '',
            limit: q.get('limit'),
          }));
          return;
        }
        const chatJid = seg[3];
        if (seg.length === 4) {
          return methodNotAllowed(res, 'GET, POST, DELETE');
        }
        if (seg[4] === 'messages' && seg.length === 5) {
          if (method === 'GET') {
            jsonResponse(res, 200, await service.messages(botId, chatJid, {
              limit: q.get('limit'),
              before: q.get('before'),
              q: q.get('q') ?? '',
            }));
            return;
          }
          if (method === 'POST') {
            const payload = await readJson(req);
            jsonResponse(res, 200, await service.sendText(botId, chatJid, payload));
            return;
          }
          return methodNotAllowed(res, 'GET, POST');
        }
        if (seg[4] === 'messages' && seg.length === 6 && method === 'DELETE') {
          const forEveryone = q.get('forEveryone') === '1' || q.get('scope') === 'everyone';
          jsonResponse(res, 200, forEveryone
            ? await service.deleteMessageForEveryone(botId, chatJid, seg[5])
            : await service.deleteMessage(botId, chatJid, seg[5]));
          return;
        }
        if (seg[4] === 'messages' && seg.length === 7 && seg[6] === 'edit') {
          if (method !== 'POST') return methodNotAllowed(res, 'POST');
          const payload = await readJson(req);
          jsonResponse(res, 200, await service.editMessage(botId, chatJid, seg[5], payload));
          return;
        }
        if (seg[4] === 'messages' && seg.length === 7 && seg[6] === 'edits') {
          if (method !== 'GET') return methodNotAllowed(res, 'GET');
          jsonResponse(res, 200, await service.messageEdits(botId, chatJid, seg[5]));
          return;
        }
        if (seg[4] === 'messages' && seg.length === 7 && seg[6] === 'forward') {
          if (method !== 'POST') return methodNotAllowed(res, 'POST');
          const payload = await readJson(req);
          jsonResponse(res, 200, await service.forwardMessage(botId, chatJid, seg[5], payload));
          return;
        }
        if (seg[4] === 'messages' && seg.length === 7 && seg[6] === 'react') {
          if (method !== 'POST') return methodNotAllowed(res, 'POST');
          const payload = await readJson(req);
          jsonResponse(res, 200, await service.react(botId, chatJid, seg[5], payload));
          return;
        }
        if (seg[4] === 'info' && seg.length === 5) {
          if (method !== 'GET') return methodNotAllowed(res, 'GET');
          jsonResponse(res, 200, await service.chatInfo(botId, chatJid));
          return;
        }
        if (seg[4] === 'pin' && seg.length === 5) {
          if (method !== 'POST') return methodNotAllowed(res, 'POST');
          const payload = await readJson(req);
          jsonResponse(res, 200, await service.setPinned(botId, chatJid, payload));
          return;
        }
        if (seg[4] === 'archive' && seg.length === 5) {
          if (method !== 'POST') return methodNotAllowed(res, 'POST');
          const payload = await readJson(req);
          jsonResponse(res, 200, await service.setArchived(botId, chatJid, payload));
          return;
        }
        if (seg[4] === 'media' && seg.length === 5) {
          if (method !== 'POST') return methodNotAllowed(res, 'POST');
          const payload = await readJson(req, MAX_MEDIA_BODY_BYTES);
          jsonResponse(res, 200, await service.sendMedia(botId, chatJid, payload));
          return;
        }
        if (seg[4] === 'album' && seg.length === 5) {
          if (method !== 'POST') return methodNotAllowed(res, 'POST');
          const payload = await readJson(req, MAX_ALBUM_BODY_BYTES);
          jsonResponse(res, 200, await service.sendAlbum(botId, chatJid, payload));
          return;
        }
        if (seg[4] === 'read' && seg.length === 5) {
          if (method !== 'POST') return methodNotAllowed(res, 'POST');
          const payload = await readJson(req);
          jsonResponse(res, 200, await service.markRead(botId, chatJid, payload));
          return;
        }
        if (seg[4] === 'typing' && seg.length === 5) {
          if (method !== 'POST') return methodNotAllowed(res, 'POST');
          const payload = await readJson(req);
          jsonResponse(res, 200, await service.typing(botId, chatJid, payload));
          return;
        }
        if (seg[4] === 'export' && seg.length === 5) {
          if (method !== 'GET') return methodNotAllowed(res, 'GET');
          const format = q.get('format') === 'txt' ? 'txt' : 'json';
          const exported = await service.exportChat(botId, chatJid, format);
          const body = exported.content;
          res.writeHead(200, {
            'content-type': exported.mimetype,
            'content-length': String(Buffer.byteLength(body)),
            'content-disposition': contentDisposition(exported.filename, false),
            'cache-control': 'no-store',
          });
          res.end(body);
          return;
        }
        throw new AppError(404, 'not-found', 'Endpoint tidak ditemukan');
      }

      if (seg[2] === 'statuses') {
        if (seg.length === 3) {
          if (method === 'GET') {
            jsonResponse(res, 200, await service.statuses(botId));
            return;
          }
          if (method === 'POST') {
            const payload = await readJson(req, MAX_MEDIA_BODY_BYTES);
            jsonResponse(res, 200, await service.sendStatus(botId, payload));
            return;
          }
          return methodNotAllowed(res, 'GET, POST');
        }
        if (seg.length === 4) {
          if (method !== 'DELETE') return methodNotAllowed(res, 'DELETE');
          jsonResponse(res, 200, await service.deleteStatus(botId, seg[3]));
          return;
        }
        if (seg.length === 5 && seg[4] === 'view') {
          if (method !== 'POST') return methodNotAllowed(res, 'POST');
          await readBody(req, MAX_JSON_BYTES);
          jsonResponse(res, 200, await service.viewStatus(botId, seg[3]));
          return;
        }
        if (seg.length === 5 && seg[4] === 'reply') {
          if (method !== 'POST') return methodNotAllowed(res, 'POST');
          const payload = await readJson(req);
          jsonResponse(res, 200, await service.replyStatus(botId, seg[3], payload));
          return;
        }
        if (seg.length === 5 && seg[4] === 'media') {
          if (method !== 'GET' && method !== 'HEAD') return methodNotAllowed(res, 'GET, HEAD');
          const file = await service.statusMediaFile(botId, seg[3]);
          res.writeHead(200, {
            'content-type': file.mimetype,
            'content-length': String(file.size),
            'content-disposition': contentDisposition(file.name, file.inline === true),
            'cache-control': 'private, no-store',
            'x-content-type-options': 'nosniff',
          });
          if (method === 'HEAD') {
            res.end();
            return;
          }
          try {
            await pipeline(createReadStream(file.path), res);
          } catch (cause) {
            if (!res.destroyed) res.destroy(cause);
          }
          return;
        }
        throw new AppError(404, 'not-found', 'Endpoint tidak ditemukan');
      }

      if (seg[2] === 'messages' && seg.length === 6 && seg[5] === 'media') {
        if (method !== 'GET' && method !== 'HEAD') return methodNotAllowed(res, 'GET, HEAD');
        const file = await service.mediaFile(botId, seg[3], seg[4]);
        res.writeHead(200, {
          'content-type': file.mimetype,
          'content-length': String(file.size),
          'content-disposition': contentDisposition(file.name, file.inline),
          'cache-control': 'private, max-age=3600, immutable',
          'x-content-type-options': 'nosniff',
        });
        if (method === 'HEAD') {
          res.end();
          return;
        }
        try {
          await pipeline(createReadStream(file.path), res);
        } catch (cause) {
          if (!res.destroyed) res.destroy(cause);
        }
        return;
      }

      if (seg[2] === 'avatars' && seg.length === 4) {
        if (method !== 'GET' && method !== 'HEAD') return methodNotAllowed(res, 'GET, HEAD');
        const file = await service.avatarFile(botId, seg[3]);
        res.writeHead(200, {
          'content-type': file.mimetype,
          'content-length': String(file.size),
          'content-disposition': 'inline',
          'cache-control': 'private, max-age=300',
          'x-content-type-options': 'nosniff',
        });
        if (method === 'HEAD') {
          res.end();
          return;
        }
        try {
          await pipeline(createReadStream(file.path), res);
        } catch (cause) {
          if (!res.destroyed) res.destroy(cause);
        }
        return;
      }

      if (seg[2] === 'media' && seg.length === 3) {
        if (method !== 'GET') return methodNotAllowed(res, 'GET');
        jsonResponse(res, 200, await service.media(botId, {
          kind: q.get('kind') ?? '',
          limit: q.get('limit'),
          before: q.get('before'),
          q: q.get('q') ?? '',
        }));
        return;
      }

      if (seg[2] === 'contacts') {
        if (seg.length === 3) {
          if (method !== 'GET') return methodNotAllowed(res, 'GET');
          jsonResponse(res, 200, await service.contacts(botId, {
            q: q.get('q') ?? '',
            limit: q.get('limit'),
          }));
          return;
        }
        if (seg.length === 4 && seg[3] === 'refresh') {
          if (method !== 'POST') return methodNotAllowed(res, 'POST');
          await readBody(req, MAX_JSON_BYTES);
          jsonResponse(res, 200, await service.refreshContacts(botId));
          return;
        }
      }

      if (seg[2] === 'groups') {
        if (seg.length === 3) {
          if (method !== 'GET') return methodNotAllowed(res, 'GET');
          jsonResponse(res, 200, await service.groups(botId, { q: q.get('q') ?? '' }));
          return;
        }
        if (seg.length === 4) {
          if (method !== 'GET') return methodNotAllowed(res, 'GET');
          jsonResponse(res, 200, await service.groupInfo(botId, seg[3]));
          return;
        }
        if (seg.length === 5 && seg[4] === 'participants') {
          if (method !== 'POST') return methodNotAllowed(res, 'POST');
          const payload = await readJson(req);
          jsonResponse(res, 200, await service.updateGroupParticipant(botId, seg[3], payload));
          return;
        }
      }

      if (seg[2] === 'search' && seg.length === 3) {
        if (method !== 'GET') return methodNotAllowed(res, 'GET');
        jsonResponse(res, 200, await service.search(botId, { q: q.get('q') ?? '', limit: q.get('limit') }));
        return;
      }

      throw new AppError(404, 'not-found', 'Endpoint tidak ditemukan');
    } catch (error) {
      if (!(error instanceof AppError)) {
        logger.error?.(`[personal-whatsapp] HTTP handler error: ${error?.stack ?? error}`);
      }
      errorResponse(res, error);
    }
  };
}

/**
 * Protected browser route: the DSH session auth guards it, then the SPA reads
 * (or rotates) the local API token without exposing it to the network.
 */
export function createTokenHandler({ settings }) {
  return async function handleToken(req, res) {
    try {
      if (req.method === 'GET') {
        jsonResponse(res, 200, {
          apiToken: settings.get().apiToken,
          apiBase: V1_PREFIX,
        });
        return;
      }
      if (req.method === 'POST') {
        await readBody(req, MAX_JSON_BYTES);
        jsonResponse(res, 200, { apiToken: settings.rotateToken(), apiBase: V1_PREFIX });
        return;
      }
      methodNotAllowed(res, 'GET, POST');
    } catch (error) {
      if (!(error instanceof AppError)) {
        logger?.error?.(`[personal-whatsapp] token handler error: ${error?.stack ?? error}`);
      }
      errorResponse(res, error);
    }
  };
}

export function installHttpRoutes(httpCtx, { service, settings, logger = console }) {
  if (typeof httpCtx?.webServer?.register !== 'function' || typeof httpCtx?.effect !== 'function') {
    throw new TypeError('DSH Host WebServer is required');
  }
  const tokenHandler = createTokenHandler({ settings });
  const v1Handler = createV1Handler({ service, settings, logger });
  return httpCtx.effect(() => {
    const disposeToken = httpCtx.webServer.register({
      kind: 'exact',
      path: TOKEN_PATH,
      handler: tokenHandler,
      auth: 'required',
    });
    const disposeV1 = httpCtx.webServer.register({
      kind: 'prefix',
      path: V1_PREFIX,
      handler: v1Handler,
      auth: 'anonymous',
    });
    return () => {
      try { disposeToken(); } catch { /* ignore */ }
      try { disposeV1(); } catch { /* ignore */ }
    };
  }, 'personal-whatsapp: http routes');
}
