/**
 * Bringt die Android-App über das Kabel auf ein Gerät:
 *   npm run android:install                      nur ansehen, was angeschlossen ist
 *   npm run android:install -- --go              im Elternprofil installieren
 *   npm run android:install -- --go --children   auch in den Kinderprofilen
 *   npm run android:install -- --go --updates    darf sich danach ohne Nachfrage selbst aktualisieren
 *   npm run android:install -- --remove          wieder entfernen, in allen Profilen
 */
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { parseDevices, parseUsers, parseWebView, pickDevice } from './android-devices.mjs';

const { values: wish } = parseArgs({ options: {
  go: { type: 'boolean' }, children: { type: 'boolean' }, updates: { type: 'boolean' }, remove: { type: 'boolean' },
  device: { type: 'string' }, apk: { type: 'string' }, app: { type: 'string', default: 'io.github.quicklinknet.familyhub.probe' },
} });
const sdk = process.env.ANDROID_HOME ?? join(process.env.LOCALAPPDATA ?? '', 'Android', 'Sdk');
const own = join(sdk, 'platform-tools', process.platform === 'win32' ? 'adb.exe' : 'adb');
const adb = (...args) => execFileSync(existsSync(own) ? own : 'adb', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();

function run() {
  const id = pickDevice(parseDevices(adb('devices')), wish.device ?? null);
  const shell = (...args) => adb('-s', id, 'shell', ...args);
  const users = parseUsers(shell('pm', 'list', 'users'));
  const children = users.filter(user => user !== 0);
  console.log(`Gerät:          ${shell('getprop', 'ro.product.manufacturer')} ${shell('getprop', 'ro.product.model')}`);
  console.log(`Android:        ${shell('getprop', 'ro.build.version.release')}`);
  console.log(`Browserfenster: ${parseWebView(shell('dumpsys', 'webviewupdate')) ?? 'unbekannt'} (nötig: Chromium 111)`);
  console.log(`Profile:        Eltern (0)${children.map(user => `, weiteres (${user})`).join('')}`);

  if (wish.remove) {
    console.log(`Entfernt:       ${adb('-s', id, 'uninstall', wish.app)}`);
    return;
  }
  if (!wish.go) { console.log('\nNichts verändert. Zum Installieren --go anhängen.'); return; }

  const apk = wish.apk ?? join('android', 'app', 'build', 'outputs', 'apk', 'debug', 'app-debug.apk');
  if (!existsSync(apk)) throw new Error(`${apk} fehlt. Erst bauen, siehe android/README.md.`);
  // Ohne --user 0 landet eine App je nach Gerät sofort in allen Profilen.
  console.log(`Eltern:         ${adb('-s', id, 'install', '--user', '0', '-r', apk).split(/\r?\n/).at(-1)}`);
  if (wish.children) {
    if (children.length === 0) console.log('Kinder:         Kein weiteres Profil auf dem Gerät.');
    for (const user of children) console.log(`Profil ${user}:      ${shell('cmd', 'package', 'install-existing', '--user', String(user), wish.app)}`);
  }
  if (wish.updates) {
    for (const user of wish.children ? users : [0]) shell('cmd', 'appops', 'set', '--user', String(user), wish.app, 'REQUEST_INSTALL_PACKAGES', 'allow');
    console.log('Updates:        Die App darf sich selbst aktualisieren.');
  }
}

try { run(); } catch (error) {
  console.error(error.stderr?.toString().trim() || error.message);
  process.exitCode = 1;
}
