import { readdirSync, statSync } from 'node:fs';
import { join, posix } from 'node:path';
import { Client } from 'basic-ftp';

const MAX_FAILURES = 10;
const TIMEOUT = 30_000;

/** API zuerst, Startseite zuletzt: Wer während des Uploads kommt, sieht noch die alte App. */
function order(file) {
  if (file === 'index.html') return 3;
  if (file === 'sw.js') return 2;
  return file.startsWith('api/') ? 0 : 1;
}

export function listFiles(directory) {
  return readdirSync(directory, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => posix.join(entry.parentPath.slice(directory.length).replaceAll('\\', '/').replace(/^\//, ''), entry.name))
    .sort((a, b) => order(a) - order(b) || (a < b ? -1 : 1));
}

/** Arbeitet eine Liste ab und macht nach einem Verbindungsabbruch am selben Eintrag weiter. */
export async function resumable(items, connect, work, { pause = 3000, onRetry = () => {} } = {}) {
  let index = 0;
  let failures = 0;
  while (index < items.length) {
    let client;
    try {
      client = await connect();
      for (; index < items.length; index += 1) {
        await work(client, items[index]);
        failures = 0;
      }
    } catch (error) {
      failures += 1;
      if (failures >= MAX_FAILURES) throw error;
      onRetry(index, items.length, error);
      await new Promise((resolve) => setTimeout(resolve, pause));
    } finally {
      client?.close();
    }
  }
}

export async function uploadDirectory(directory, remoteBase, access, log = console.log) {
  const connect = async () => {
    const client = new Client(TIMEOUT);
    try { await client.access(access); } catch (error) { client.close(); throw error; }
    return client;
  };
  const onRetry = (done, total, error) => log(`Verbindung unterbrochen bei ${done}/${total} (${error.code ?? error.message}), es geht weiter …`);
  const files = listFiles(directory);
  const folders = new WeakMap();
  await resumable(files, connect, async (client, file) => {
    const folder = posix.join(remoteBase, posix.dirname(file));
    if (folders.get(client) !== folder) { await client.ensureDir(folder); folders.set(client, folder); }
    await client.uploadFrom(join(directory, file), posix.basename(file));
  }, { onRetry });

  const wrong = [];
  await resumable([...new Set(files.map((file) => posix.dirname(file)))], connect, async (client, folder) => {
    const sizes = new Map((await client.list(`-a ${posix.join(remoteBase, folder)}`)).map((entry) => [entry.name, entry.size]));
    wrong.push(...files.filter((file) => posix.dirname(file) === folder && sizes.get(posix.basename(file)) !== statSync(join(directory, file)).size));
  }, { onRetry });
  if (wrong.length > 0) throw new Error(`Unvollständig auf dem Server: ${wrong.join(', ')}`);
  return files.length;
}
