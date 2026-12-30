<?php
declare(strict_types=1);

use FamilyHub\Config\Config;
use FamilyHub\Core\AppException;
use FamilyHub\Core\SecretCipher;
use FamilyHub\Repositories\CallRelayRepository;
use FamilyHub\Repositories\CallRelayUsageRepository;
use FamilyHub\Services\CallRelayBudget;
use FamilyHub\Services\CallRelayClient;
use FamilyHub\Services\CallRelayService;

spl_autoload_register(static function (string $class): void {
    $parts = explode('\\', substr($class, strlen('FamilyHub\\')));
    $parts[0] = strtolower($parts[0]);
    $path = dirname(__DIR__) . '/' . implode('/', $parts) . '.php';
    if (is_file($path)) { require $path; }
});

function check(bool $condition, string $message): void { if (!$condition) { throw new RuntimeException($message); } }
function refused(callable $work, string $code, string $hint = ''): void
{
    try { $work(); } catch (AppException $problem) { check($problem->errorCode() === $code, 'Erwartet war ' . $code . ', nicht ' . $problem->errorCode()); check($hint === '' || str_contains($problem->getMessage(), $hint), 'Die Meldung nennt den Grund.'); return; }
    throw new RuntimeException('Hier fehlt ' . $code);
}

$root = sys_get_temp_dir() . '/familyhub-relay-' . bin2hex(random_bytes(4));
mkdir($root . '/storage/config', 0777, true); mkdir($root . '/storage/database', 0777, true);
$config = new Config($root);
@mkdir(dirname($config->secretKeyPath()), 0777, true);
$database = new PDO('sqlite::memory:', null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
foreach (['053_call_relay', '054_call_relay_usage'] as $migration) { $database->exec((string) file_get_contents(dirname(__DIR__) . "/database/migrations/$migration.sql")); }
$database->exec('CREATE TABLE calls (uuid TEXT PRIMARY KEY, status TEXT NOT NULL)');
$ring = static function (string ...$ids) use ($database): void { foreach ($ids as $id) { $database->prepare("INSERT INTO calls VALUES (?, 'active')")->execute([$id]); } };
$hangUp = static function (string $id) use ($database): void { $database->prepare("UPDATE calls SET status = 'ended' WHERE uuid = ?")->execute([$id]); };

$host = 'turn.example.org';
$answer = [201, json_encode(['iceServers' => [
    ['urls' => ['stun:stun.example.org:3478', 'stun:stun.example.org:53']],
    ['urls' => ["turn:$host:3478?transport=udp", "turn:$host:3478?transport=tcp", "turn:$host:80?transport=tcp", "turns:$host:5349?transport=tcp", "turns:$host:443?transport=tcp", "turn:$host:53?transport=udp"], 'username' => 'kurz', 'credential' => 'lebig'],
]])];
$requests = []; $revoked = []; $revokes = 204; $now = 1_800_000_000;
$client = new CallRelayClient(static function (string $url, array $headers, string $body) use (&$answer, &$requests, &$revoked, &$revokes): array {
    if (str_ends_with($url, '/revoke')) { $revoked[] = [$url, $headers[0]]; return [$revokes, '']; }
    $requests[] = [$url, $headers[0], json_decode($body, true)['ttl']];
    return $answer;
});
$relay = new CallRelayService(new CallRelayRepository($database), new SecretCipher($config), $client, new CallRelayBudget($database, new CallRelayUsageRepository($database), static function () use (&$now): int { return $now; }));
$fresh = ['gigabytes' => 0.0, 'limit' => 900, 'isUsedUp' => false];
$used = static fn (): float => $relay->status()['usage']['gigabytes'];
$keyId = str_repeat('a1', 16); $token = 'k1.' . str_repeat('Geheim7', 8);

check($relay->servers('a') === [] && $requests === [] && $relay->status() === ['connected' => false, 'refusedAt' => null, 'usage' => $fresh], 'Ohne Schlüssel bleibt es beim eigenen Netz.');
refused(static fn () => $relay->connect(['keyId' => 'kurz', 'token' => $token]), 'VALIDATION_ERROR');
refused(static fn () => $relay->connect(['keyId' => $keyId, 'token' => 'kurz']), 'VALIDATION_ERROR');
check($requests === [], 'Offensichtlich Falsches geht gar nicht erst raus.');

$good = $answer; $answer = [401, '{}'];
refused(static fn () => $relay->connect(['keyId' => $keyId, 'token' => $token]), 'CALL_RELAY_REJECTED', 'Geheimnis passt nicht');
$answer = [404, '{"error":"cannot find specified key"}'];
refused(static fn () => $relay->connect(['keyId' => $keyId, 'token' => $token]), 'CALL_RELAY_REJECTED', 'TURN Server');
check($relay->status()['connected'] === false, 'Ein abgelehnter Schlüssel wird nicht gespeichert.');

$answer = $good;
check($relay->connect(['keyId' => " $keyId ", 'token' => "Bearer $token\n"]) === ['connected' => true, 'refusedAt' => null, 'usage' => $fresh], 'Verbunden');
check(end($requests) === ["https://rtc.live.cloudflare.com/v1/turn/keys/$keyId/credentials/generate-ice-servers", "Authorization: Bearer $token", 60], 'Der Schlüssel wird mit einem kurzen Zugang geprüft.');
$stored = $database->query('SELECT * FROM call_relay')->fetch();
check(!str_contains(json_encode($stored), 'Geheim7'), 'Der Schlüssel liegt verschlüsselt.');

$ring('a', 'b', 'c', 'd');
$servers = $relay->servers('a');
check($servers === [['urls' => ['stun:stun.example.org:3478']], ['urls' => ["turn:$host:3478?transport=udp", "turns:$host:443?transport=tcp"], 'username' => 'kurz', 'credential' => 'lebig']], 'Nur die nützlichen Wege, mit Zugang.');
check(end($requests)[2] === 14_400 && !str_contains(json_encode($servers), 'Geheim7'), 'Geräte bekommen nur den kurzlebigen Zugang.');

// Kostensperre: Gebucht ist immer der höchste Verbrauch bis zum Ablauf, nach dem Widerruf nur noch die Zeit bis dahin.
check($used() === 8.0, 'Vier Stunden zu je 2 GB sind schon vor dem ersten Ton gebucht.');
$now += 1800; $relay->settle();
check($revoked === [] && $used() === 8.0, 'Solange telefoniert wird, bleibt der Zugang.');
$hangUp('a'); $revokes = 500; $relay->settle();
check(count($revoked) === 1 && $used() === 8.0, 'Ohne Bestätigung von Cloudflare zählt weiter der volle Zugang.');
$revokes = 204; $relay->settle(); $relay->settle();
check(count($revoked) === 2 && end($revoked) === ["https://rtc.live.cloudflare.com/v1/turn/keys/$keyId/credentials/kurz/revoke", "Authorization: Bearer $token"], 'Nach dem Auflegen genau einmal widerrufen.');
check($used() === 1.0, 'Eine halbe Stunde zählt 1 GB.');
$now += 31 * 86_400; check($used() === 0.0, 'Nach 31 Tagen ist die Menge wieder frei.');

$before = count($requests); $given = 0;
for ($i = 0; $i < 300; $i++) { $ring("voll-$i"); if ($relay->servers("voll-$i") !== []) { $given++; } }
check($given === 112 && count($requests) - $before === 112, 'Bei 900 GB ist Schluss, und Cloudflare wird gar nicht mehr gefragt. Es waren ' . $given);
check($relay->status()['usage'] === ['gigabytes' => 896.0, 'limit' => 900, 'isUsedUp' => true], 'Das sieht man auch in der Administration.');
$now += 30 * 86_400; check($relay->servers('b') === [] && $relay->status()['usage']['isUsedUp'], 'Auch kurz vor Ablauf der 31 Tage bleibt gesperrt.');
$now += 86_400 + 14_400; check($relay->status()['usage'] === $fresh && $relay->servers('b') !== [], 'Danach geht es von selbst weiter.');
for ($i = 0; $i < 20; $i++) { $relay->servers('c'); }
check($used() === 72.0, 'Ein einzelner Anruf bekommt höchstens acht Zugänge.');
$database->exec("DELETE FROM calls WHERE uuid = 'c'"); $relay->settle();
check($used() === 8.0, 'Auch Zugänge gelöschter Anrufe werden widerrufen.');
$relay->connect(['keyId' => $keyId, 'token' => $token]); $hangUp('b'); $count = count($revoked); $relay->settle();
check(count($revoked) === $count && $used() === 8.0, 'Zugänge eines früheren Schlüssels bleiben gebucht.');
$now += 32 * 86_400;

$answer = [503, '']; check($relay->servers('d') === [] && $relay->status()['refusedAt'] === null, 'Eine Störung ist kein falscher Schlüssel.');
check($used() === 8.0, 'Nach einer Störung könnte es den Zugang geben, also zählt er.');
$answer = [403, '{}']; check($relay->servers('d') === [] && $relay->status()['refusedAt'] !== null, 'Ein abgelehnter Schlüssel fällt in der Administration auf.');
$answer = [201, json_encode(['iceServers' => ['urls' => ["turn:$host:3478?transport=udp"], 'username' => 'u', 'credential' => 'c']])];
check($used() === 8.0, 'Ein abgelehnter Zugang zählt nicht.');
check(count($relay->servers('d')) === 1 && $relay->status()['refusedAt'] === null, 'Geht es wieder, ist der Hinweis weg. Auch die ältere Antwortform klappt.');
$relay->disconnect(); check($relay->status()['connected'] === false && $relay->servers('d') === [] && $used() === 16.0, 'Getrennt, der Verbrauch bleibt gemerkt');

echo "Call relay smoke test passed.\n";
