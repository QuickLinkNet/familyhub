<?php
declare(strict_types=1);

use FamilyHub\Config\Config;
use FamilyHub\Core\AppException;
use FamilyHub\Core\PublicUrl;
use FamilyHub\Core\SecretCipher;
use FamilyHub\Repositories\MemoryAlbumShareRepository;
use FamilyHub\Repositories\MemoryEventRepository;
use FamilyHub\Repositories\MemoryShareRepository;
use FamilyHub\Services\MemoryAlbumShareService;
use FamilyHub\Services\MemoryShareService;
use FamilyHub\Services\ShareLinkRules;

$apiPath = dirname(__DIR__);
spl_autoload_register(static function (string $class) use ($apiPath): void {
    $prefix = 'FamilyHub\\'; if (!str_starts_with($class, $prefix)) { return; }
    $segments = explode('\\', substr($class, strlen($prefix))); $segments[0] = strtolower($segments[0]);
    $path = $apiPath . DIRECTORY_SEPARATOR . implode(DIRECTORY_SEPARATOR, $segments) . '.php'; if (is_file($path)) { require $path; }
});
$check = static function (bool $condition, string $message): void { if (!$condition) { fwrite(STDERR, $message . "\n"); exit(1); } };
$fails = static function (callable $action, string $code, string $message) use ($check): void {
    try { $action(); } catch (AppException $error) { $check($error->errorCode() === $code, $message . ' (' . $error->errorCode() . ')'); return; }
    $check(false, $message . ' (kein Fehler)');
};

putenv('FAMILYHUB_PUBLIC_URL=https://familyhub.example');
$root = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'familyhub-links-' . bin2hex(random_bytes(6)); mkdir($root . '/storage', 0777, true);
register_shutdown_function(static function () use ($root): void { @unlink($root . '/storage/application-secrets.key'); @rmdir($root . '/storage'); @rmdir($root); });

$database = new PDO('sqlite::memory:', null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
$database->exec('PRAGMA foreign_keys = ON');
$files = glob($apiPath . '/database/migrations/*.sql') ?: []; sort($files, SORT_NATURAL); foreach ($files as $file) { $database->exec((string) file_get_contents($file)); }
$now = gmdate('c'); $alex = ['id' => '11111111-1111-4111-8111-111111111111'];
$database->prepare('INSERT INTO family_members (uuid, name, color, role, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, 1, ?, ?)')->execute([$alex['id'], 'Alex', '#345B48', 'PARENT', $now, $now]);

$albums = new MemoryEventRepository($database); $config = new Config($root);
foreach (['see' => '2026-07-01', 'wald' => '2026-06-01'] as $id => $date) {
    $albums->create(['uuid' => $id, 'title' => $id, 'description' => null, 'event_date' => $date, 'created_by_member_uuid' => $alex['id'], 'created_at' => $now, 'updated_at' => $now]);
}
$rules = new ShareLinkRules(new SecretCipher($config), new PublicUrl());
$single = new MemoryShareService(new MemoryShareRepository($database), $albums, $config, $rules);
$family = new MemoryAlbumShareService(new MemoryAlbumShareRepository($database), $albums, $config, $rules);
$token = static fn (string $url): string => basename($url);
$byId = static fn (array $links): array => array_column($links, null, 'id');
$expire = static fn (string $id) => $database->prepare('UPDATE memory_share_links SET expires_at = ? WHERE uuid = ?')->execute([gmdate('c', time() - 60), $id]);

// Link für ein Album: Adresse bleibt abrufbar, liegt aber nur verschlüsselt in der Datenbank.
$see = $single->create('see', ['expiresIn' => '7d', 'pin' => '2468'], $alex);
$check(str_starts_with($see['url'], 'https://familyhub.example/share/') && $see['hasPin'] && $see['lastAccessedAt'] === null, 'Neuer Albumlink mit Adresse und PIN.');
$row = $database->query('SELECT * FROM memory_share_links')->fetch();
$check(!str_contains(implode('|', array_map('strval', $row)), $token($see['url'])) && !str_contains((string) json_encode($see), (string) $row['pin_hash']), 'Weder Schlüssel noch PIN-Hash verlassen ihren Platz.');
$check($single->list('see')[0]['url'] === $see['url'] && $single->all()[0]['url'] === $see['url'], 'Die Adresse lässt sich später erneut kopieren.');

// Zuletzt geöffnet: erst wenn der Inhalt wirklich zu sehen war.
$check($single->view($token($see['url'])) === ['requiresPin' => true] && $single->all()[0]['lastAccessedAt'] === null, 'Nur die PIN-Abfrage zählt nicht als geöffnet.');
$single->unlock($token($see['url']), ['pin' => '2468']);
$check($single->all()[0]['lastAccessedAt'] !== null, 'Nach der PIN gilt der Link als geöffnet.');

// Ändern: Ohne Angabe bleibt alles, wie es war.
$same = $single->update('see', $see['id'], ['pin' => '']);
$check($same['expiresAt'] === $see['expiresAt'] && $same['hasPin'] && $same['url'] === $see['url'], 'Ohne neue Wahl bleiben Dauer, PIN und Adresse.');
$open = $single->update('see', $see['id'], ['expiresIn' => 'never', 'pin' => '', 'removePin' => true]);
$check($open['expiresAt'] === null && !$open['hasPin'] && $open['active'], 'Unbegrenzt und ohne PIN.');
$fails(static fn () => $single->update('see', $see['id'], ['pin' => '12']), 'VALIDATION_ERROR', 'Eine zu kurze PIN wird abgelehnt.');
$fails(static fn () => $single->update('see', $see['id'], ['expiresIn' => '99d']), 'VALIDATION_ERROR', 'Eine unbekannte Dauer wird abgelehnt.');
$fails(static fn () => $single->update('wald', $see['id'], ['expiresIn' => '1d']), 'NOT_FOUND', 'Ein Link gehört nur zu seinem Album.');

// Verlängern weckt einen abgelaufenen Link auf, ein beendeter bleibt zu.
$expire($see['id']);
$fails(static fn () => $single->view($token($see['url'])), 'SHARE_UNAVAILABLE', 'Abgelaufen heißt zu.');
$check($single->update('see', $see['id'], ['expiresIn' => '30d'])['active'] && $single->view($token($see['url']))['event']['id'] === 'see', 'Verlängert gilt dieselbe Adresse wieder.');
$single->revoke('see', $see['id']);
$fails(static fn () => $single->update('see', $see['id'], ['expiresIn' => '30d']), 'NOT_FOUND', 'Ein beendeter Link lässt sich nicht verlängern.');
$fails(static fn () => $single->view($token($see['url'])), 'SHARE_UNAVAILABLE', 'Beendet heißt zu.');

// Alte Links ohne gespeicherte Adresse.
$old = $single->create('wald', ['expiresIn' => 'never', 'pin' => ''], $alex);
$database->prepare('UPDATE memory_share_links SET token_ciphertext = NULL WHERE uuid = ?')->execute([$old['id']]);
$check($byId($single->all())[$old['id']]['url'] === null && $single->view($token($old['url']))['requiresPin'] === false, 'Alte Links gelten weiter, nur ohne Kopieren.');

// Familienlinks teilen sich dieselben Regeln.
$both = $family->create(['scope' => 'SELECTED', 'eventIds' => ['see', 'wald'], 'expiresIn' => '1d', 'pin' => '1357'], $alex);
$check(str_starts_with($both['url'], 'https://familyhub.example/album-share/') && $family->list()[0]['url'] === $both['url'] && $family->list()[0]['lastAccessedAt'] === null, 'Familienlink mit Adresse.');
$family->unlock($token($both['url']), ['pin' => '1357']);
$check($family->list()[0]['lastAccessedAt'] !== null, 'Auch Familienlinks merken sich das letzte Öffnen.');
$kept = $family->update($both['id'], ['scope' => 'SELECTED', 'eventIds' => ['see', 'wald'], 'pin' => '']);
$check($kept['hasPin'] && $kept['expiresAt'] === $both['expiresAt'], 'Auch hier bleibt ohne neue Wahl alles gleich.');

// Gelöschte Alben verschwinden aus der Übersicht und blockieren das Ändern nicht.
$albums->softDelete('wald');
$check(array_column($single->all(), 'eventId') === ['see'], 'Links gelöschter Alben stehen nicht mehr da.');
$check($family->list()[0]['eventIds'] === ['see'], 'Ein gelöschtes Album zählt nicht mehr zur Auswahl.');
$check($family->update($both['id'], ['scope' => 'SELECTED', 'eventIds' => ['see'], 'pin' => '', 'removePin' => true])['hasPin'] === false, 'Der Familienlink bleibt änderbar.');
echo "Memory share links smoke test passed.\n";
