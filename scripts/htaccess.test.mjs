import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const files = { 'scripts/frontend.htaccess': '301', 'api/.htaccess': '308' };

/** Liest die Host-Ausnahme aus der .htaccess, damit der Test genau die ausgelieferte Regel prüft. */
function hostException(source) {
  const match = source.match(/RewriteCond %\{HTTP_HOST\} !(\S+) \[NC\]/);
  assert.ok(match, 'Host-Ausnahme fehlt');
  return new RegExp(match[1], 'i');
}

for (const [file, status] of Object.entries(files)) {
  const source = readFileSync(file, 'utf8');

  test(`${file} leitet auf HTTPS um und setzt HSTS`, () => {
    assert.match(source, /RewriteCond %\{HTTPS\} !=on/);
    assert.match(source, /RewriteCond %\{HTTP:X-Forwarded-Proto\} !=https/);
    assert.ok(source.includes(`RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [R=${status},L]`));
    assert.match(source, /Strict-Transport-Security "max-age=31536000" "expr=%\{HTTPS\} == 'on'"/);
    assert.ok(source.indexOf('R=' + status) < source.lastIndexOf('RewriteRule ^ '), 'Umleitung steht vor dem Routing');
  });

  test(`${file} lässt lokale Adressen ohne Zertifikat zu`, () => {
    const local = hostException(source);
    for (const host of ['localhost', 'localhost:5173', '127.0.0.1', '192.168.178.20', '10.0.0.5:8080', '172.20.1.1', '[::1]:8080', 'raspberrypi', 'familyhub.local', 'nas.lan:8080', 'familyhub.test']) {
      assert.ok(local.test(host), `${host} sollte ohne HTTPS erreichbar bleiben`);
    }
    for (const host of ['familyhub.example.org', 'example.org:8080', 'localhost.example.org', '10example.org', '172.32.0.1']) {
      assert.ok(!local.test(host), `${host} muss auf HTTPS umgeleitet werden`);
    }
  });
}

test('Spielrouten gehen an React, Spielgrafiken bleiben direkt erreichbar', () => {
  const source = readFileSync('scripts/frontend.htaccess', 'utf8');
  const match = source.match(/RewriteRule (\^games\S+) index\.html \[L\]/);
  assert.ok(match, 'Explizite Spiele-Routingregel fehlt');
  assert.ok(source.indexOf(match[0]) < source.indexOf('RewriteCond %{REQUEST_FILENAME} !-d'));
  const route = new RegExp(match[1]);
  for (const path of ['games', 'games/', 'games/safari', 'games/safari/', 'games/sternhafen', 'games/sternhafen/']) assert.ok(route.test(path), path);
  for (const path of ['games/safari/map.webp', 'games/safari/voice/intro.mp3', 'games/sternhafen/moon-workshop.webp', 'api/v1/games/safari']) assert.ok(!route.test(path), path);
});

test('Manifest und Strichcode-Leser haben ihren richtigen Typ', () => {
  const source = readFileSync('scripts/frontend.htaccess', 'utf8');
  assert.match(source, /^AddType application\/manifest\+json \.webmanifest$/m);
  assert.match(source, /^AddType application\/wasm \.wasm$/m);
});

test('Scanner und Anrufe dürfen Kamera und Mikrofon benutzen, auch wenn der Server sie sonst sperrt', () => {
  const source = readFileSync('scripts/frontend.htaccess', 'utf8');
  assert.match(source, /^\s*Header onsuccess unset Permissions-Policy$/m);
  assert.match(source, /^\s*Header always set Permissions-Policy "geolocation=\(\), microphone=\(self\), camera=\(self\)"$/m);
});
