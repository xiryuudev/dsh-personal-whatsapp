let token = null;
let apiBase = '/api/personal-whatsapp/v1';
const TOKEN_URL = '/api/personal-whatsapp/token';

async function loadToken() {
  const response = await fetch(TOKEN_URL, { cache: 'no-store', credentials: 'same-origin' });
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

async function request(path, { method = 'GET', body, raw = false } = {}) {
  if (!token) await loadToken();
  const send = async () => fetch(`${apiBase}${path}`, {
    method,
    credentials: 'same-origin',
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  let response = await send();
  if (response.status === 401) {
    token = null;
    await loadToken();
    response = await send();
  }
  if (!response.ok) {
    let payload = null;
    try { payload = await response.json(); } catch { payload = null; }
    const error = new Error(payload?.error?.message || `HTTP ${response.status}`);
    error.status = response.status;
    error.code = payload?.error?.code;
    throw error;
  }
  if (raw) return response;
  const type = response.headers.get('content-type') || '';
  return type.includes('application/json') ? response.json() : response.text();
}

async function blob(path) {
  const response = await request(path, { raw: true });
  return response.blob();
}

async function download(path, filename) {
  const value = await blob(path);
  const url = URL.createObjectURL(value);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename || 'download';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

async function rotateToken() {
  const response = await fetch(TOKEN_URL, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: '{}',
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const value = await response.json();
  token = value.apiToken;
  apiBase = value.apiBase || apiBase;
  return token;
}

async function waitChanges(botId, since = null, { timeoutMs = 20000, signal } = {}) {
  if (!token) await loadToken();
  const query = new URLSearchParams();
  if (since !== null && since !== undefined) query.set('since', String(since));
  query.set('timeout', String(timeoutMs));
  const send = () => fetch(`${apiBase}/accounts/${encodeURIComponent(botId)}/events?${query.toString()}`, {
    credentials: 'same-origin',
    cache: 'no-store',
    headers: { Authorization: `Bearer ${token}` },
    signal,
  });
  let response = await send();
  if (response.status === 401) {
    token = null;
    await loadToken();
    response = await send();
  }
  if (!response.ok) {
    let payload = null;
    try { payload = await response.json(); } catch { payload = null; }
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

export const api = {
  request,
  blob,
  download,
  waitChanges,
  rotateToken,
  loadToken,
  currentToken,
  reset() { token = null; },
};
