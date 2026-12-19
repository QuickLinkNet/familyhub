import { Client } from 'basic-ftp';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import {
  normalizeRemoteBaseDir,
  parseFtpPort,
  parseFtpSecure,
  parsePublicAppUrl,
  requireDeploymentValues,
} from './deploy-config.mjs';

const root = process.cwd();
const envPath = join(root, '.env.deploy');

function fail(message) {
  console.error(`Deployment abgebrochen: ${message}`);
  process.exit(1);
}

if (!existsSync(envPath)) {
  fail('.env.deploy fehlt. Bitte .env.deploy.example kopieren und die FTP-Zugangsdaten eintragen.');
}

process.loadEnvFile(envPath);
const ftpHost = process.env.FTP_HOST ?? '';
const ftpUser = process.env.FTP_USER ?? '';
const ftpPassword = process.env.FTP_PASSWORD ?? '';
const deployDir = join(root, 'deploy');

let ftpPort;
let ftpSecure;
let remoteBaseDir;
let publicAppUrl;
try {
  requireDeploymentValues(process.env);
  ftpPort = parseFtpPort(process.env.FTP_PORT);
  ftpSecure = parseFtpSecure(process.env.FTP_SECURE);
  remoteBaseDir = normalizeRemoteBaseDir(process.env.REMOTE_BASE_DIR);
  publicAppUrl = parsePublicAppUrl(process.env.PUBLIC_APP_URL);
} catch (error) {
  fail(error instanceof Error ? error.message : String(error));
}
if (!existsSync(join(deployDir, 'index.html')) || !existsSync(join(deployDir, 'api', 'index.php'))) fail('deploy/ ist unvollständig. Führe zuerst npm run build aus.');

console.log(`Ziel: ${ftpHost}:${ftpPort}${remoteBaseDir} (FTPS: ${ftpSecure ? 'ja' : 'nein'})`);

const connectionOptions = {
  host: ftpHost,
  user: ftpUser,
  password: ftpPassword,
  port: ftpPort,
  secure: ftpSecure,
};

const remoteJoin = (...parts) => parts
  .filter(part => part !== '')
  .join('/')
  .replace(/\/+/g, '/');

async function withClient(upload) {
  const client = new Client();
  client.ftp.verbose = false;
  try {
    await client.access(connectionOptions);
    await upload(client);
  } finally {
    client.close();
  }
}

try {
  console.log('Lade Frontend und API hoch …');

  // The hoster may reset a long-lived FTPS control socket after many files.
  // Upload each top-level directory on a fresh session and publish root files last,
  // so index.html never points at assets that are still being uploaded.
  const entries = readdirSync(deployDir, { withFileTypes: true });
  for (const entry of entries.filter((candidate) => candidate.isDirectory())) {
    await withClient((client) => client.uploadFromDir(
      join(deployDir, entry.name),
      remoteJoin(remoteBaseDir, entry.name),
    ));
  }

  const rootFiles = entries.filter((entry) => entry.isFile());
  if (rootFiles.length > 0) {
    await withClient(async (client) => {
      await client.ensureDir(remoteBaseDir);
      for (const entry of rootFiles) {
        await client.uploadFrom(join(deployDir, entry.name), entry.name);
      }
    });
  }

  console.log('Deployment abgeschlossen. Bestehende Laufzeitdaten unter storage/ wurden nicht gelöscht.');
  if (publicAppUrl !== '') console.log(`Öffentliche URL: ${publicAppUrl}`);
} catch (error) {
  console.error('Deployment fehlgeschlagen:', error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
