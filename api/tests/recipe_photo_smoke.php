<?php
declare(strict_types=1);

use FamilyHub\Core\AppException;
use FamilyHub\Core\PhotoStore;
use FamilyHub\Core\QuantityScaler;
use FamilyHub\Repositories\MealRepository;
use FamilyHub\Repositories\ShoppingRepository;
use FamilyHub\Services\MealService;
use FamilyHub\Services\RecipePhotoService;

$apiPath = dirname(__DIR__);
spl_autoload_register(static function (string $class) use ($apiPath): void {
    $prefix = 'FamilyHub\\'; if (!str_starts_with($class, $prefix)) { return; }
    $segments = explode('\\', substr($class, strlen($prefix))); $segments[0] = strtolower($segments[0]);
    $path = $apiPath . DIRECTORY_SEPARATOR . implode(DIRECTORY_SEPARATOR, $segments) . '.php'; if (is_file($path)) { require $path; }
});
$check = static function (bool $condition, string $message): void { if (!$condition) { throw new RuntimeException($message); } };

foreach (json_decode((string) file_get_contents(__DIR__ . '/fixtures/quantities.json'), true, 8, JSON_THROW_ON_ERROR) as $case) {
    $actual = QuantityScaler::scale($case['quantity'], (float) $case['factor']);
    $check($actual === $case['expected'], "{$case['quantity']} × {$case['factor']}: {$actual} statt {$case['expected']}");
}

$database = new PDO('sqlite::memory:', null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
$files = glob($apiPath . '/database/migrations/*.sql') ?: []; sort($files, SORT_NATURAL); foreach ($files as $file) { $database->exec((string) file_get_contents($file)); }
$now = gmdate('c'); $memberId = '11111111-1111-4111-8111-111111111111';
$database->prepare('INSERT INTO family_members (uuid, name, color, role, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, 1, ?, ?)')->execute([$memberId, 'Testperson', '#345B48', 'PARENT', $now, $now]);

$root = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'familyhub-recipe-photo-' . bin2hex(random_bytes(4));
mkdir($root);
/** Im Test gibt es keinen echten HTTP-Upload. */
$store = new class($root . DIRECTORY_SEPARATOR . 'photos') extends PhotoStore {
    protected function isUpload(string $temporary): bool { return is_file($temporary); }
    protected function moveUpload(string $temporary, string $target): bool { return rename($temporary, $target); }
};
$meals = new MealRepository($database);
$service = new MealService($meals, new ShoppingRepository($database));
$photos = new RecipePhotoService($meals, $store);
$png = (string) base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl2nWQAAAAASUVORK5CYII=', true);
$upload = static function (string $content) use ($root): array {
    $path = $root . DIRECTORY_SEPARATOR . 'upload-' . bin2hex(random_bytes(3)); file_put_contents($path, $content);
    return ['error' => UPLOAD_ERR_OK, 'size' => strlen($content), 'tmp_name' => $path, 'name' => 'foto.png'];
};
$stored = static fn (): array => glob($root . '/photos/*') ?: [];
$fails = static function (callable $action, int $status) use ($check): void {
    try { $action(); } catch (AppException $error) { $check($error->statusCode() === $status, 'Falscher Fehlercode: ' . $error->getMessage()); return; }
    throw new RuntimeException('Eine ungültige Anfrage wurde angenommen.');
};

try {
    $created = $service->createRecipe(['title' => 'Kürbissuppe', 'ingredients' => [], 'instructions' => []], ['id' => $memberId]);
    $recipeId = (string) $created['recipeId'];
    $check($recipeId !== '' && $created['recipes'][0]['photoId'] === null, 'Ein neues Gericht hat noch kein Foto.');
    $fails(static fn () => $photos->photo($recipeId), 404);
    $fails(static fn () => $photos->upload($recipeId, $upload('kein Bild')), 422);
    $fails(static fn () => $photos->upload($recipeId, ['size' => PhotoStore::MAX_FILE_SIZE + 1] + $upload($png)), 422);
    $fails(static fn () => $photos->upload('unbekannt', $upload($png)), 404);
    $check($stored() === [], 'Abgelehnte Fotos dürfen nicht liegen bleiben.');

    $first = $photos->upload($recipeId, $upload($png));
    $check($meals->findRecipe($recipeId)['photoId'] === $first['photoId'] && $photos->photo($recipeId)['mimeType'] === 'image/png', 'Das Foto wurde nicht gespeichert.');
    $second = $photos->upload($recipeId, $upload($png));
    $check($second['photoId'] !== $first['photoId'] && count($stored()) === 1, 'Beim Ersetzen blieb die alte Datei liegen.');
    $service->updateRecipe($recipeId, ['title' => 'Kürbissuppe mit Brot', 'ingredients' => [], 'instructions' => []]);
    $check($meals->findRecipe($recipeId)['photoId'] === $second['photoId'], 'Beim Bearbeiten ging das Foto verloren.');
    $photos->remove($recipeId);
    $check($meals->findRecipe($recipeId)['photoId'] === null && $stored() === [], 'Das Foto wurde nicht entfernt.');
    $photos->upload($recipeId, $upload($png));
    $service->deleteRecipe($recipeId); $photos->remove($recipeId);
    $check($stored() === [], 'Das Foto eines gelöschten Gerichts blieb liegen.');
    echo "Recipe photo smoke test passed.\n";
} finally {
    foreach (array_merge($stored(), glob($root . '/upload-*') ?: []) as $path) { @unlink($path); }
    @rmdir($root . '/photos'); @rmdir($root);
}
