<?php
declare(strict_types=1);

use FamilyHub\Core\AppException;
use FamilyHub\Core\PhotoStore;
use FamilyHub\Core\ProductCode;
use FamilyHub\Repositories\ProductRepository;
use FamilyHub\Repositories\ScanRepository;
use FamilyHub\Repositories\ShoppingRepository;
use FamilyHub\Services\OpenFoodFactsClient;
use FamilyHub\Services\ProductAisle;
use FamilyHub\Services\ProductService;
use FamilyHub\Services\PublicWebFetcher;
use FamilyHub\Services\ScanService;
use FamilyHub\Services\ShoppingService;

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
$now = gmdate('c'); $listId = '22222222-2222-4222-8222-222222222222';
$person = static function (int $number, string $name, string $role) use ($database, $now): array {
    $id = str_repeat((string) $number, 8) . '-1111-4111-8111-111111111111';
    $database->prepare('INSERT INTO family_members (uuid, name, color, role, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, 1, ?, ?)')->execute([$id, $name, '#345B48', $role, $now, $now]);
    return ['id' => $id, 'role' => $role];
};
$alex = $person(1, 'Alex', 'PARENT'); $sam = $person(4, 'Sam', 'CHILD');
$database->prepare('INSERT INTO shopping_lists (uuid, name, icon, color, created_by_member_uuid, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)')->execute([$listId, 'Wocheneinkauf', '🛒', '#345B48', $alex['id'], $now, $now]);

$check(ProductCode::normalize('4000000000013') === '4000000000013' && ProductCode::normalize('036000291452') === '0036000291452' && ProductCode::normalize('96385074') === '96385074', 'Gültige Codes werden gelesen.');
foreach (['4000000000014', '123', 'abc', '', null, '40000000000130'] as $wrong) { $check(ProductCode::normalize($wrong) === null, 'Ein falscher Code ging durch.'); }
$check(ProductAisle::for(['en:snacks', 'en:milk-chocolates'], 'food') === 'PANTRY' && ProductAisle::for(['en:dairies', 'en:yogurts'], 'food') === 'DAIRY' && ProductAisle::for(['en:frozen-foods', 'en:meats'], 'food') === 'FROZEN' && ProductAisle::for([], 'beauty') === 'HYGIENE' && ProductAisle::for(['en:canned-tomatoes', 'en:vegetables'], 'food') === 'PANTRY', 'Bereiche falsch zugeordnet.');
foreach ([[null, '2 Stück'], ['1 Stück', '2 Stück'], ['3', '4 Stück'], ['2 Dosen', '3 Dosen'], ['500 g', null], ['1 l', null], ['etwas', null]] as [$before, $after]) { $check(ScanService::raise($before) === $after, "Menge falsch erhöht: {$before}"); }

$root = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'familyhub-scanner-' . bin2hex(random_bytes(4)); mkdir($root);
register_shutdown_function(static function () use ($root): void { foreach (glob($root . '/*/*') ?: [] as $file) { unlink($file); } foreach (glob($root . '/*') ?: [] as $path) { is_dir($path) ? rmdir($path) : unlink($path); } rmdir($root); });
$png = (string) base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl2nWQAAAAASUVORK5CYII=', true);
$source = require __DIR__ . '/fixtures/product_source.php'; $calls = [];
$web = new PublicWebFetcher(static function (string $url) use (&$calls, $source, $png): array {
    $calls[] = $url;
    if (str_starts_with($url, 'https://images.openfoodfacts.org/')) { return [200, $png, '']; }
    return preg_match('#/product/(\d+)\.json#', $url, $match) === 1 ? $source[$match[1]] ?? [404, '{"status":0}', ''] : [404, '', ''];
}, static fn (): array => ['93.184.216.34']);
$store = new class($root . DIRECTORY_SEPARATOR . 'photos') extends PhotoStore {
    protected function isUpload(string $temporary): bool { return is_file($temporary); }
    protected function moveUpload(string $temporary, string $target): bool { return rename($temporary, $target); }
};
$upload = static function () use ($root, $png): array { $path = $root . DIRECTORY_SEPARATOR . 'upload-' . bin2hex(random_bytes(3)); file_put_contents($path, $png); return ['error' => UPLOAD_ERR_OK, 'size' => strlen($png), 'tmp_name' => $path]; };
$shopping = new ShoppingRepository($database); $lists = new ShoppingService($shopping); $scanRows = new ScanRepository($database);
$products = new ProductService(new ProductRepository($database), new OpenFoodFactsClient($web), $store); $scanner = new ScanService($database, $scanRows, $products, $shopping);
$scan = static fn (string $code, string $mode = 'add', ?array $who = null): array => $scanner->scan(['code' => $code, 'listId' => $listId, 'mode' => $mode], $who ?? $sam);
$items = static fn (): array => $shopping->all()[0]['items'];
[$oat, $pasta, $nameless, $broken, $strange] = ['4000000000013', '4000000000020', '4000000000037', '4000000000044', '4000000000051'];

// Aufschreiben, erhöhen, zurücknehmen
$first = $scan($oat);
$check($first['result'] === 'added' && $first['product']['name'] === 'Haferdrink & mehr' && $first['product']['brand'] === 'Haferglück' && $first['product']['amount'] === '1 l' && $first['product']['category'] === 'DRINKS', 'Produkt falsch gelesen: ' . json_encode($first['product'], JSON_UNESCAPED_UNICODE));
$check($items()[0]['quantity'] === '1 Stück' && $items()[0]['product']['photoId'] !== null && $items()[0]['product']['source'] === 'openfoodfacts' && $items()[0]['addedBy']['name'] === 'Sam', 'Der Artikel steht nicht mit Bild auf der Liste.');
$second = $scan($oat); $check($second['result'] === 'raised' && count($items()) === 1 && $items()[0]['quantity'] === '2 Stück', 'Zweimal gescannt heißt zwei Stück, nicht zwei Zeilen.');
$check(count($calls) === 1 && !str_contains($calls[0], 'Sam') && str_contains($calls[0], $oat), 'Nachgeschlagen wird nur beim ersten Mal, und nur mit der Nummer.');
$scanner->undo($second['scanId']); $check($items()[0]['quantity'] === '1 Stück', 'Rückgängig stellt die Menge wieder her.');
$scanner->undo($first['scanId']); $check($items() === [], 'Rückgängig nimmt den Artikel von der Liste.'); $fails(static fn () => $scanner->undo($first['scanId']), 'NOT_FOUND');

// Bilder nur vom Bildserver der Datenbank, einmal geholt
$check(is_file($products->photo($oat)['path']) && is_file($products->photo($oat)['path']) && count($calls) === 2, 'Das Bild wird einmal geholt.');
$noodles = $scan($pasta); $check($noodles['product']['photoId'] === null && $noodles['product']['brand'] === null && $noodles['product']['category'] === 'PANTRY', 'Fremde Bildadressen sind tabu.'); $fails(static fn () => $products->photo($pasta), 'NOT_FOUND');

// Von Hand eingetragen und gescannt ist dasselbe
$lists->createItem($listId, ['name' => 'haferdrink & mehr', 'quantity' => '500 ml', 'category' => 'DRINKS'], $alex);
$check($scan($oat)['result'] === 'present' && count($items()) === 2, 'Gewogene Mengen bleiben stehen, eine zweite Zeile entsteht nicht.');
$typed = array_values(array_filter($items(), static fn (array $item): bool => $item['name'] === 'haferdrink & mehr'))[0]; $check($typed['product']['code'] === $oat, 'Getippte Artikel bekommen das Bild.');
$lists->updateItem($typed['id'], ['name' => 'Saft', 'quantity' => '1 l', 'category' => 'DRINKS']); $renamed = array_values(array_filter($items(), static fn (array $item): bool => $item['id'] === $typed['id']))[0]; $check($renamed['product'] === null, 'Umbenannt heißt: anderes Produkt.');

// Unbekannt: genau einmal fragen, das eigene Wort gewinnt
$calls = [];
$check($scan($strange)['result'] === 'unknown' && $scan($nameless)['result'] === 'unknown' && $scan($strange)['answered'] && count($calls) === 2, 'Unbekanntes wird nur einmal nachgeschlagen.');
$failed = $scan($broken); $check($failed['result'] === 'unknown' && $failed['answered'] === false, 'Ein Ausfall ist kein „unbekannt für immer“.');
$check($scan('2099999000007')['result'] === 'unknown' && count($calls) === 3, 'Codes vom Laden selbst gehen nicht nach außen.');
$own = $products->save($strange, ['name' => 'Spülmittel', 'category' => 'HOUSEHOLD'], $sam); $products->upload($strange, $upload(), $sam);
$check($own['source'] === 'family' && $scan($strange)['result'] === 'added' && $products->photo($strange)['mimeType'] === 'image/png', 'Eigene Produkte piepen beim nächsten Mal sofort.');
$fails(static fn () => $products->save($strange, ['name' => 'Quatsch', 'category' => 'OTHER'], $sam), 'FORBIDDEN'); $fails(static fn () => $products->upload($strange, $upload(), $sam), 'FORBIDDEN');
$fails(static fn () => $products->save($oat, ['name' => '', 'category' => 'DRINKS'], $alex), 'VALIDATION_ERROR'); $fails(static fn () => $products->save(ProductCode::TEST, ['name' => 'Probe', 'category' => 'OTHER'], $alex), 'VALIDATION_ERROR');
$products->save($strange, ['name' => 'Papas Spüli', 'category' => 'HOUSEHOLD'], $alex); $products->upload($strange, $upload(), $alex);
$check(in_array('Papas Spüli', array_column($items(), 'name'), true) && count(glob($root . '/photos/*') ?: []) === 2, 'Umbenennen gilt sofort, alte Fotos verschwinden.');

// Probe-Code, falsche Eingaben, im Laden abhaken
$count = count($items()); $check($scanner->scan(['code' => ProductCode::TEST], $sam)['result'] === 'test' && count($items()) === $count && $scanner->overview()['testedAt'] !== null, 'Der Probe-Code landet nie auf der Liste.');
$fails(static fn () => $scan('4000000000014'), 'INVALID_CODE'); $fails(static fn () => $scanner->scan(['code' => $oat, 'listId' => 'weg'], $sam), 'VALIDATION_ERROR');
$checked = $scan($strange, 'check'); $check($checked['result'] === 'checked' && $scan($strange, 'check')['result'] === 'missing', 'Im Laden wird abgehakt.');
$scanner->undo($checked['scanId']); $check(count(array_filter($items(), static fn (array $item): bool => $item['isChecked'])) === 0, 'Auch Abhaken lässt sich zurücknehmen.');

// „scannt gerade“ und „Geht bei euch oft leer“
$live = $scanner->overview(); $check($live['live']['member']['name'] === 'Sam' && $live['live']['products'][0]['code'] === $strange && $live['frequent'] === [], 'Die Live-Karte stimmt nicht.');
$database->exec("UPDATE product_scans SET created_at = '" . gmdate('c', time() - 600) . "'"); $check($scanner->overview()['live'] === null, 'Nach zwei Minuten ist die Live-Karte weg.');
foreach ([$oat, $pasta, $strange] as $code) { for ($round = 0; $round < 3; $round++) { $scanRows->add($code, 'tap', 'added', null, $sam['id']); } }
$check($scanner->overview()['frequent'] === [], 'Was schon auf einer Liste steht, wird nicht vorgeschlagen.');
foreach ($items() as $item) { $lists->toggle($item['id'], $alex); } $check(count($scanner->overview()['frequent']) === 3, 'Dreimal leer heißt: oft leer.');

$products->forget($strange); $fails(static fn () => $products->photo($strange), 'NOT_FOUND');
$calls = []; $database->exec("UPDATE products SET asked_at = NULL"); foreach (range(1, 16) as $number) { $base = '40000001' . str_pad((string) $number, 4, '0', STR_PAD_LEFT); foreach (range(0, 9) as $digit) { if (ProductCode::normalize($base . $digit) !== null) { $last = $scan($base . $digit); } } }
$check(count($calls) === 15 && $last['answered'] === false, 'Mehr als 15 Anfragen pro Minute gehen nicht hinaus.');
echo "Scanner smoke test passed.\n";
