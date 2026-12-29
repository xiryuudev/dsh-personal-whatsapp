import { join } from 'node:path';

import { WhatsappConfigStore } from '../../src/channels/whatsapp/config-store.mjs';
import { SettingsStore } from './auth.mjs';
import { installHttpRoutes } from './http.mjs';
import { WhatsappManager } from './manager.mjs';
import { migrateLegacyData } from './migration.mjs';
import { resolveDataDir, resolveLegacyDirs } from './paths.mjs';
import { createService } from './service.mjs';
import { Store } from './store.mjs';

export const name = 'personal-whatsapp-host';

export function createPersonalWhatsappApp(config = {}, {
  logger = console,
  createSession,
} = {}) {
  if (typeof config.autoStart !== 'boolean') {
    // autoStart comes from settings.json unless the host config pins it.
  }
  const dataDir = resolveDataDir(config);
  const legacy = resolveLegacyDirs(config);
  const settings = new SettingsStore(dataDir);
  const store = new Store(join(dataDir, 'store.sqlite'));
  const configStore = new WhatsappConfigStore(join(dataDir, 'config.json'));
  const state = {
    dataDir,
    settings,
    store,
    configStore,
    manager: null,
    service: null,
    closed: false,
    disposeHttp: null,
  };

  async function start() {
    const migration = migrateLegacyData({
      dataDir,
      legacyWaDir: legacy.wa,
      legacyImDir: legacy.im,
      store,
      logger,
    });
    await configStore.load();
    for (const bot of configStore.list()) {
      if (!store.listAccounts().some(account => account.botId === bot.botId)) {
        store.upsertAccount({
          botId: bot.botId,
          name: bot.name,
          accountJid: bot.accountJid,
          authDirectory: bot.authDirectory,
          createdAt: bot.createdAt,
          connectedAt: bot.connectedAt,
        });
      }
    }
    const settingsValue = settings.get();
    const autoStart = typeof config.autoStart === 'boolean'
      ? settingsValue.autoStart && config.autoStart
      : settingsValue.autoStart;
    state.manager = new WhatsappManager({
      dataDir,
      store,
      configStore,
      logger,
      autoStart,
      ...(createSession ? { createSession } : {}),
    });
    state.service = createService({
      manager: state.manager,
      store,
      settings,
      dataDir,
      version: config.version ?? '0.1.0',
      logger,
    });
    await state.manager.start();
    state.migration = migration;
    return state;
  }

  async function close() {
    if (state.closed) return;
    state.closed = true;
    try { state.disposeHttp?.(); } catch { /* ignore */ }
    try { await state.manager?.close(); } catch { /* ignore */ }
    try { store.close(); } catch { /* ignore */ }
  }

  state.start = start;
  state.close = close;
  return state;
}

export const inject = [];

export async function apply(ctx, config = {}) {
  const logger = typeof ctx?.logger === 'function' ? ctx.logger(name) : (ctx?.logger ?? console);
  const app = createPersonalWhatsappApp(config, { logger });
  await app.start();
  if (typeof ctx?.inject === 'function') {
    ctx.inject(['webServer'], (httpCtx) => {
      app.disposeHttp = installHttpRoutes(httpCtx, {
        service: app.service,
        settings: app.settings,
        logger,
      });
    });
  } else if (ctx?.webServer?.register) {
    app.disposeHttp = installHttpRoutes(ctx, {
      service: app.service,
      settings: app.settings,
      logger,
    });
  }
  if (typeof ctx?.effect === 'function') {
    ctx.effect(() => () => { void app.close(); }, 'personal-whatsapp: lifecycle');
  }
  return app;
}
