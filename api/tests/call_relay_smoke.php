<?php
declare(strict_types=1);

use FamilyHub\Config\Config;
use FamilyHub\Core\AppException;
use FamilyHub\Core\SecretCipher;
use FamilyHub\Repositories\CallRelayRepository;
use FamilyHub\Services\CallRelayClient;
use FamilyHub\Services\CallRelayService;

spl_autoload_register(static function (string $class): void {
    $parts = explode('\\', substr($class, strlen('FamilyHub\\')));
    $parts[0] = strtolower($parts[0]);
    $path = dirname(__DIR__) . '/' . implode('/', $parts) . '.php';
    if (is_file($path)) { require $path; }
});

function check(bool $condition, string $message): void { if (!$condition) { throw new RuntimeException($message); } }
function refused(callable $work, string $code): void
{
    try { $work(); } catch (AppException $problem) { check($problem->errorCode() === $code, 'Erwartet war ' . $code . ', nicht ' . $problem->errorCode()); return; }
    throw new RuntimeException('Hier fehlt ' . $code);
}

$root = sys_get_temp_dir() . '/familyhub-relay-' . bin2hex(random_bytes(4));
mkdir($root . '/storage/config', 0777, true); mkdir($root . '/storage/database', 0777, true);
$config = new Config($root);
@mkdir(dirname($config->secretKeyPath()), 0777, true);
$database = new PDO('sqlite::memory:', null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
$database->exec((string) file_get_contents(dirname(__DIR__) . '/database/migrations/053_call_relay.sql'));

$host = 'turn.example.org';
$answer = [201, json_encode(['iceServers' => [
    ['urls' => ['stun:stun.example.org:3478', 'stun:stun.example.org:53']],
    ['urls' => ["turn:$host:3478?transport=udp", "turn:$host:3478?transport=tcp", "turn:$host:80?transport=tcp", "turns:$host:5349?transport=tcp", "turns:$host:443?transport=tcp", "turn:$host:53?transport=udp"], 'username' => 'kurz', 'credential' => 'lebig'],
]])];
$requests = [];
$client = new CallRelayClient(static function (string $url, array $headers, string $body) use (&$answer, &$requests): array {
    $requests[] = [$url, $headers[0], json_decode($body, true)['ttl']];
    return $answer;
});
$relay = new CallRelayService(new CallRelayRepository($database), new SecretCipher($config), $client);
$keyId = str_repeat('a1', 16); $token = 'k1.' . str_repeat('Geheim7', 8);

check($relay->servers() === [] && $requests === [] && $relay->status() === ['connected' => false, 'refusedAt' => null], 'Ohne Schlüssel bleibt es beim eigenen Netz.');
refused(static fn () => $relay->connect(['keyId' => 'kurz', 'token' => $token]), 'VALIDATION_ERROR');
refused(static fn () => $relay->connect(['keyId' => $keyId, 'token' => 'kurz']), 'VALIDATION_ERROR');
check($requests === [], 'Offensichtlich Falsches geht gar nicht erst raus.');

$good = $answer; $answer = [401, '{}'];
refused(static fn () => $relay->connect(['keyId' => $keyId, 'token' => $token]), 'CALL_RELAY_REJECTED');
check($relay->status()['connected'] === false, 'Ein abgelehnter Schlüssel wird nicht gespeichert.');

$answer = $good;
check($relay->connect(['keyId' => " $keyId ", 'token' => "Bearer $token\n"]) === ['connected' => true, 'refusedAt' => null], 'Verbunden');
check(end($requests) === ["https://rtc.live.cloudflare.com/v1/turn/keys/$keyId/credentials/generate-ice-servers", "Authorization: Bearer $token", 60], 'Der Schlüssel wird mit einem kurzen Zugang geprüft.');
$stored = $database->query('SELECT * FROM call_relay')->fetch();
check(!str_contains(json_encode($stored), 'Geheim7'), 'Der Schlüssel liegt verschlüsselt.');

$servers = $relay->servers();
check($servers === [['urls' => ['stun:stun.example.org:3478']], ['urls' => ["turn:$host:3478?transport=udp", "turns:$host:443?transport=tcp"], 'username' => 'kurz', 'credential' => 'lebig']], 'Nur die nützlichen Wege, mit Zugang.');
check(end($requests)[2] === 21_600 && !str_contains(json_encode($servers), 'Geheim7'), 'Geräte bekommen nur den kurzlebigen Zugang.');

$answer = [503, '']; check($relay->servers() === [] && $relay->status()['refusedAt'] === null, 'Eine Störung ist kein falscher Schlüssel.');
$answer = [403, '{}']; check($relay->servers() === [] && $relay->status()['refusedAt'] !== null, 'Ein abgelehnter Schlüssel fällt in der Administration auf.');
$answer = [201, json_encode(['iceServers' => ['urls' => ["turn:$host:3478?transport=udp"], 'username' => 'u', 'credential' => 'c']])];
check(count($relay->servers()) === 1 && $relay->status()['refusedAt'] === null, 'Geht es wieder, ist der Hinweis weg. Auch die ältere Antwortform klappt.');
$relay->disconnect(); check($relay->status()['connected'] === false && $relay->servers() === [], 'Getrennt');

echo "Call relay smoke test passed.\n";
