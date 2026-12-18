import { spawnSync } from 'node:child_process';

/** Prüft den API-Code auf PHP-Syntax über der Server-Mindestversion (siehe scripts/check-php-compat.php). */
export function checkPhpCompat(php = process.env.PHP_BINARY || 'php') {
  const result = spawnSync(php, ['scripts/check-php-compat.php', 'api'], { encoding: 'utf8' });
  if (result.error) {
    throw new Error(`PHP wurde nicht gefunden (${php}). Für die Kompatibilitätsprüfung wird ein lokales PHP gebraucht; Pfad notfalls über PHP_BINARY setzen.`);
  }
  if (result.status !== 0) throw new Error(`${result.stderr || result.stdout}`.trim());
  return result.stdout.trim();
}

/** Health-Adresse relativ zur öffentlichen App-URL, auch bei Unterordnern ohne Schrägstrich am Ende. */
export function healthUrl(publicAppUrl) {
  const base = publicAppUrl.endsWith('/') ? publicAppUrl : `${publicAppUrl}/`;
  return new URL('api/v1/health', base).toString();
}

/** Fragt die Health-Route nach dem Upload ab; mehrere Versuche, weil der Server kurz nachladen kann. */
export async function checkHealth(url, { attempts = 3, pause = 2000, fetchImpl = fetch } = {}) {
  let last = '';
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const response = await fetchImpl(url, { headers: { Accept: 'application/json' }, cache: 'no-store' });
      const body = await response.json().catch(() => null);
      if (response.ok && body?.data?.status === 'ok') return body.data;
      last = `HTTP ${response.status}${body?.error?.code ? ` (${body.error.code})` : ''}`;
    } catch (error) {
      last = error instanceof Error ? error.message : String(error);
    }
    if (attempt < attempts) await new Promise((resolve) => setTimeout(resolve, pause));
  }
  throw new Error(`Die API antwortet nach dem Upload nicht korrekt: ${last}. Server-Log unter storage/logs/app.log prüfen.`);
}
