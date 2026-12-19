import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { listFiles, resumable } from './deploy-upload.mjs';

test('lädt die API zuerst und die Startseite zuletzt', () => {
  const root = mkdtempSync(join(tmpdir(), 'familyhub-deploy-'));
  try {
    for (const folder of ['api/core', 'assets']) mkdirSync(join(root, folder), { recursive: true });
    for (const file of ['index.html', 'sw.js', 'assets/app.js', 'api/core/A.php', 'api/.htaccess']) writeFileSync(join(root, file), 'x');
    assert.deepEqual(listFiles(root), ['api/.htaccess', 'api/core/A.php', 'assets/app.js', 'sw.js', 'index.html']);
  } finally { rmSync(root, { recursive: true }); }
});

test('macht nach einem Abbruch am selben Eintrag weiter', async () => {
  const done = [];
  let connections = 0;
  let broken = true;
  await resumable([1, 2, 3], async () => { connections += 1; return { close() {} }; }, async (_, item) => {
    if (item === 2 && broken) { broken = false; throw new Error('ECONNRESET'); }
    done.push(item);
  }, { pause: 0 });
  assert.deepEqual(done, [1, 2, 3]);
  assert.equal(connections, 2);
});

test('gibt nach zehn Fehlversuchen ohne Fortschritt auf', async () => {
  let attempts = 0;
  await assert.rejects(resumable([1], async () => { attempts += 1; throw new Error('weg'); }, async () => {}, { pause: 0 }), /weg/);
  assert.equal(attempts, 10);
});
