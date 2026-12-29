import { chmodSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { join } from 'node:path';

function newToken() {
  return randomBytes(32).toString('base64url');
}

export class SettingsStore {
  #path;
  #value;

  constructor(dataDir) {
    mkdirSync(dataDir, { recursive: true, mode: 0o700 });
    this.#path = join(dataDir, 'settings.json');
    this.#value = this.#load();
  }

  #load() {
    let parsed = null;
    if (existsSync(this.#path)) {
      try {
        parsed = JSON.parse(readFileSync(this.#path, 'utf8'));
      } catch {
        parsed = null;
      }
    }
    const base = {
      version: 1,
      apiToken: newToken(),
      autoStart: true,
      createdAt: new Date().toISOString(),
    };
    const merged = {
      ...base,
      ...(parsed && typeof parsed === 'object' ? parsed : {}),
    };
    if (typeof merged.apiToken !== 'string' || merged.apiToken.length < 16) {
      merged.apiToken = newToken();
    }
    merged.autoStart = merged.autoStart !== false;
    if (!parsed || JSON.stringify(parsed) !== JSON.stringify(merged)) this.#write(merged);
    return merged;
  }

  #write(value) {
    const temporary = `${this.#path}.tmp`;
    writeFileSync(temporary, `${JSON.stringify(value, null, 2)}\n`, { encoding: 'utf8', mode: 0o600 });
    chmodSync(temporary, 0o600);
    renameSync(temporary, this.#path);
    chmodSync(this.#path, 0o600);
  }

  get() {
    return structuredClone(this.#value);
  }

  update(patch = {}) {
    const next = { ...this.#value };
    if (typeof patch.autoStart === 'boolean') next.autoStart = patch.autoStart;
    this.#value = next;
    this.#write(next);
    return this.get();
  }

  rotateToken() {
    this.#value = { ...this.#value, apiToken: newToken() };
    this.#write(this.#value);
    return this.#value.apiToken;
  }

  validateToken(candidate) {
    if (typeof candidate !== 'string' || candidate.length === 0) return false;
    const a = Buffer.from(candidate);
    const b = Buffer.from(this.#value.apiToken);
    if (a.length !== b.length) return false;
    try {
      return timingSafeEqual(a, b);
    } catch {
      return false;
    }
  }
}
