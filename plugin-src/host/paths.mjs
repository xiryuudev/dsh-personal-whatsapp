import { homedir } from 'node:os';
import { join, resolve } from 'node:path';

export function resolveDshHome(config = {}) {
  return resolve(config.dshHome ?? process.env.DSH_HOME ?? join(homedir(), '.dsh'));
}

export function resolveDataDir(config = {}) {
  if (config.dataDir) return resolve(config.dataDir);
  return join(resolveDshHome(config), 'integrations', 'dsh-personal-whatsapp');
}

export function resolveLegacyDirs(config = {}) {
  const dshHome = resolveDshHome(config);
  return {
    dshHome,
    wa: join(dshHome, 'integrations', 'dsh-whatsapp'),
    im: join(dshHome, 'integrations', 'dsh-im'),
  };
}
