<?php
declare(strict_types=1);

/** Anrufe: wer wen erreicht, klingeln, annehmen, auflegen, verpasste Anrufe, Bild und Rufname. */

use FamilyHub\Core\AppException;
use FamilyHub\Core\PhotoStore;
use FamilyHub\Repositories\CallProfileRepository;
use FamilyHub\Repositories\CallRepository;
use FamilyHub\Repositories\FamilyMemberRepository;
use FamilyHub\Services\CallProfileService;
use FamilyHub\Services\CallService;

$apiPath = dirname(__DIR__);
spl_autoload_register(static function (string $class) use ($apiPath): void {
    $prefix = 'FamilyHub\\'; if (!str_starts_with($class, $prefix)) { return; }
    $segments = explode('\\', substr($class, strlen($prefix))); $segments[0] = strtolower($segments[0]);
    $path = $apiPath . DIRECTORY_SEPARATOR . implode(DIRECTORY_SEPARATOR, $segments) . '.php'; if (is_file($path)) { require $path; }
});
$check = static function (bool $condition, string $message): void { if (!$condition) { fwrite(STDERR, $message . "\n"); exit(1); } };
$fails = static function (callable $action, string $code) use ($check): void {
    try { $action(); } catch (AppException $error) { $check($error->errorCode() === $code, "Erwartet {$code}, bekommen {$error->errorCode()}: {$error->getMessage()}"); return; }
    $check(false, "Erwartet {$code}, aber es ging durch.");
};

$database = new PDO('sqlite::memory:', null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
$files = glob($apiPath . '/database/migrations/*.sql') ?: []; sort($files, SORT_NATURAL); foreach ($files as $file) { $database->exec((string) file_get_contents($file)); }
$database->exec('PRAGMA foreign_keys = ON');
$person = static function (int $number, string $name, string $role, int $active = 1) use ($database): array {
    $id = str_repeat((string) $number, 8) . '-1111-4111-8111-111111111111'; $now = gmdate('c');
    $database->prepare('INSERT INTO family_members (uuid, name, color, role, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)')->execute([$id, $name, '#345B48', $role, $active, $now, $now]);
    return ['id' => $id, 'role' => $role];
};
$alex = $person(1, 'Alex', 'ADMIN'); $kim = $person(2, 'Kim', 'PARENT'); $sam = $person(4, 'Sam', 'CHILD'); $robin = $person(5, 'Robin', 'CHILD'); $person(6, 'Noa', 'PARENT', 0);

$folder = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'familyhub-call-' . bin2hex(random_bytes(4)); mkdir($folder);
$store = new class($folder) extends PhotoStore {
    protected function isUpload(string $path): bool { return is_file($path); }
    protected function moveUpload(string $from, string $to): bool { return rename($from, $to); }
};
$sent = [];
$people = new CallProfileService(new CallProfileRepository($database), new FamilyMemberRepository($database), $store);
$calls = new CallService($database, new CallRepository($database), $people, static function (string $memberId, array $payload, int $seconds) use (&$sent): int {
    $sent[] = [$memberId, $payload['title'], $payload['body'], $seconds, $payload['kind']]; return 2;
});
$names = static fn (array $list): array => array_column($list, 'name');
$age = static fn (string $column, string $id, int $seconds) => $database->prepare("UPDATE calls SET {$column} = ? WHERE uuid = ?")->execute([time() - $seconds, $id]);
$signalRows = static fn (): int => (int) $database->query('SELECT COUNT(*) FROM call_signals')->fetchColumn();
$tablet = ['device' => 'tablet-sam-1']; $phone = ['device' => 'phone-kim-1']; $computer = ['device' => 'computer-kim-1'];
$offer = ['type' => 'offer', 'sdp' => "v=0\r\no=- 1 2 IN IP4 127.0.0.1\r\n"]; $answer = ['type' => 'answer', 'sdp' => "v=0\r\nantwort\r\n"];
$candidate = ['type' => 'candidate', 'candidate' => 'candidate:1 1 udp 2122260223 192.168.0.10 50000 typ host', 'sdpMid' => '0', 'sdpMLineIndex' => 0];

// Kinder rufen Erwachsene an, Erwachsene alle. Wer pausiert, fehlt.
$check($names($people->people($sam)) === ['Alex', 'Kim'] && $names($people->people($alex)) === ['Kim', 'Robin', 'Sam'], 'Die Liste der Personen stimmt nicht.');
foreach ([[$sam, $robin['id']], [$sam, $sam['id']], [$alex, str_repeat('6', 8) . '-1111-4111-8111-111111111111'], [$alex, 'unbekannt']] as [$actor, $target]) { $fails(static fn () => $calls->start($actor, $tablet + ['memberId' => $target]), 'NOT_FOUND'); }
$fails(static fn () => $calls->start($sam, ['memberId' => $kim['id']]), 'VALIDATION_ERROR');

// Rufname nur für die Kinder.
$fails(static fn () => $people->rename($alex, $kim['id'], ['callName' => str_repeat('a', 21)]), 'VALIDATION_ERROR');
$people->rename($alex, $kim['id'], ['callName' => ' Mama ']);
$check($names($people->people($sam)) === ['Alex', 'Mama'] && $names($people->people($alex))[0] === 'Kim' && $people->people($alex)[0]['callName'] === 'Mama', 'Der Rufname stimmt nicht.');

// Bild: hochladen, ersetzen, entfernen, nie liegen lassen.
$png = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==');
$upload = static function (string $content) use ($folder): array { $path = $folder . DIRECTORY_SEPARATOR . 'eingang'; file_put_contents($path, $content); return ['error' => UPLOAD_ERR_OK, 'size' => strlen($content), 'tmp_name' => $path]; };
$fails(static fn () => $people->photo($kim['id']), 'NOT_FOUND');
$first = $people->upload($alex, $kim['id'], $upload($png))[0]['photoId'];
$second = $people->upload($alex, $kim['id'], $upload($png))[0]['photoId'];
$check($first !== null && $second !== $first && count(glob($folder . '/*.png') ?: []) === 1 && is_file($people->photo($kim['id'])['path']), 'Das Bild wurde nicht sauber ersetzt.');
$fails(static fn () => $people->upload($alex, $kim['id'], $upload('kein Bild')), 'VALIDATION_ERROR');
@unlink($folder . DIRECTORY_SEPARATOR . 'eingang');
$check($people->removePhoto($alex, $kim['id'])[0]['photoId'] === null && (glob($folder . '/*') ?: []) === [] && $people->people($sam)[1]['name'] === 'Mama', 'Beim Entfernen bleibt etwas liegen.');
rmdir($folder);

// Es klingelt an allen Geräten, das erste bekommt den Anruf.
$check($calls->incoming($kim) === null, 'Es klingelt ohne Anruf.');
$call = $calls->start($sam, $tablet + ['memberId' => $kim['id']]); $id = $call['id'];
$check($call['status'] === 'ringing' && $call['person']['name'] === 'Mama' && $call['isHere'] && !$call['hasRung'], 'Der neue Anruf stimmt nicht.');
$calls->signal($sam, $id, $tablet + ['signals' => [$offer, $candidate]]);
$ringing = $calls->incoming($kim);
$check($ringing !== null && $ringing['id'] === $id && $ringing['person']['name'] === 'Sam' && $ringing['signals'] === [] && $calls->show($sam, $id, $tablet['device'])['hasRung'], 'Bei Kim klingelt es nicht.');
$check($calls->incoming($alex) === null && $calls->incoming($sam) === null, 'Es klingelt bei den Falschen.');
foreach ([static fn () => $calls->show($alex, $id, 'computer-alex'), static fn () => $calls->accept($robin, $id, $phone), static fn () => $calls->end($alex, $id, $phone)] as $attempt) { $fails($attempt, 'NOT_FOUND'); }
$fails(static fn () => $calls->accept($sam, $id, $tablet), 'CALL_OVER');
$fails(static fn () => $calls->signal($kim, $id, $phone + ['signals' => [$answer]]), 'CALL_OVER');
$fails(static fn () => $calls->start($alex, $computer + ['memberId' => $kim['id']]), 'CALL_BUSY');
$fails(static fn () => $calls->start($kim, $phone + ['memberId' => $sam['id']]), 'CALL_CROSSED');

$taken = $calls->accept($kim, $id, $phone);
$check($taken['status'] === 'active' && array_column($taken['signals'], 'type') === ['offer', 'candidate'] && $taken['signals'][0]['sdp'] === $offer['sdp'], 'Nach dem Annehmen fehlen die Verbindungsdaten.');
$fails(static fn () => $calls->accept($kim, $id, $computer), 'CALL_TAKEN');
$check($calls->show($kim, $id, $computer['device'])['signals'] === [] && !$calls->show($kim, $id, $computer['device'])['isHere'] && $calls->incoming($kim) === null, 'Das zweite Gerät klingelt weiter oder hört mit.');
$check($calls->show($kim, $id, $phone['device'], $taken['signals'][0]['id'])['signals'][0]['type'] === 'candidate', '`after` überspringt nicht.');
$calls->signal($kim, $id, $phone + ['signals' => [$answer]]);
$check(array_column($calls->show($sam, $id, $tablet['device'])['signals'], 'type') === ['answer'], 'Die Antwort kommt nicht an.');
foreach ([[], ['signals' => []], ['signals' => [['type' => 'offer', 'sdp' => 'x']]], ['signals' => [['type' => 'candidate', 'candidate' => str_repeat('a', 1001)]]], ['signals' => ['text']], ['signals' => array_fill(0, 41, $candidate)]] as $bad) { $fails(static fn () => $calls->signal($sam, $id, $tablet + $bad), 'VALIDATION_ERROR'); }

// Nur die beiden Geräte legen auf, danach sind die Netzadressen weg.
$calls->end($kim, $id, $computer);
$check($calls->show($sam, $id, $tablet['device'])['status'] === 'active', 'Ein fremdes Gerät konnte auflegen.');
$age('answered_at', $id, 65); $calls->end($kim, $id, $phone); $calls->end($sam, $id, $tablet);
$over = $calls->show($sam, $id, $tablet['device']);
$check($over['status'] === 'ended' && $over['outcome'] === 'answered' && $signalRows() === 0 && $sent === [], 'Auflegen räumt nicht auf.');
$recent = $calls->recent($kim)[0];
$check($recent['person']['name'] === 'Sam' && !$recent['isOutgoing'] && $recent['outcome'] === 'answered' && $recent['seconds'] >= 65 && $calls->recent($sam)[0]['person']['name'] === 'Mama' && $calls->recent($robin) === [], 'Die letzten Anrufe stimmen nicht.');

// Ablehnen geht von jedem Gerät, ohne Nachricht.
$id = $calls->start($sam, $tablet + ['memberId' => $kim['id']])['id'];
$calls->end($kim, $id, $computer);
$check($calls->show($sam, $id, $tablet['device'])['outcome'] === 'declined' && $sent === [], 'Ablehnen klappt nicht.');

// Nachrichten aufs Handy: höchstens drei, mit Pause, nur vom anrufenden Gerät. Aufgeben meldet den verpassten Anruf.
$id = $calls->start($sam, $tablet + ['memberId' => $kim['id']])['id'];
$check($calls->remind($sam, $id, $tablet) === ['reached' => 2] && $calls->remind($sam, $id, $tablet) === ['reached' => 0] && $calls->remind($kim, $id, $phone) === ['reached' => 0], 'Die erste Nachricht stimmt nicht.');
$check($sent === [[$kim['id'], 'Sam ruft an', 'Tippe hier, um ranzugehen.', 24, 'call']], 'Der Text der Nachricht stimmt nicht.');
for ($round = 0; $round < 4; $round++) { $age('pushed_at', $id, 13); $calls->remind($sam, $id, $tablet); }
$check(count($sent) === 3, 'Es kommen zu viele Nachrichten.');
$calls->end($sam, $id, $tablet); $calls->end($sam, $id, $tablet);
$check(count($sent) === 4 && $sent[3][1] === 'Verpasster Anruf' && $sent[3][2] === 'Sam hat dich angerufen.' && $sent[3][4] === 'missed-call' && $calls->recent($kim)[0]['outcome'] === 'missed', 'Der verpasste Anruf fehlt.');
$id = $calls->start($kim, $phone + ['memberId' => $sam['id']])['id']; $calls->remind($kim, $id, $phone);
$check(end($sent)[1] === 'Mama ruft an', 'Das Kind sieht nicht den Rufnamen.');

// Wer wieder anruft, beendet den alten Versuch. Nach einer Minute oder ohne Lebenszeichen ist Schluss.
$again = $calls->start($kim, $computer + ['memberId' => $sam['id']])['id'];
$check($calls->show($kim, $id, $phone['device'])['status'] === 'ended' && $calls->incoming($sam)['id'] === $again, 'Der alte Versuch klingelt weiter.');
$age('created_at', $again, 61);
$check($calls->incoming($sam) === null && $calls->show($kim, $again, $computer['device'])['outcome'] === 'missed', 'Es klingelt länger als eine Minute.');
$id = $calls->start($sam, $tablet + ['memberId' => $kim['id']])['id']; $age('seen_at', $id, 21);
$check($calls->incoming($kim) === null, 'Es klingelt, obwohl das anrufende Gerät weg ist.');
$fails(static fn () => $calls->accept($kim, $id, $phone), 'CALL_OVER');
$id = $calls->start($sam, $tablet + ['memberId' => $kim['id']])['id']; $age('seen_at', $id, 10); $calls->show($sam, $id, $tablet['device']);
$check((int) $database->query("SELECT seen_at FROM calls WHERE uuid = '{$id}'")->fetchColumn() >= time() - 1, 'Das Lebenszeichen fehlt.');
$calls->accept($kim, $id, $phone); $age('seen_at', $id, 61);
$id = $calls->start($alex, $computer + ['memberId' => $kim['id']])['id'];
$check($calls->incoming($kim)['id'] === $id, 'Ein liegen gebliebenes Gespräch hält besetzt.');
$calls->end($alex, $id, $computer);

// Nach 30 Tagen vergessen.
$database->exec('UPDATE calls SET ended_at = ' . (time() - 31 * 86_400) . " WHERE status = 'ended'");
$calls->start($robin, $tablet + ['memberId' => $alex['id']]);
$check($calls->recent($sam) === [], 'Alte Anrufe bleiben liegen.');

echo "Call smoke test passed.\n";
