<?php
declare(strict_types=1);

use FamilyHub\Core\AppException;
use FamilyHub\Core\PhotoStore;
use FamilyHub\Repositories\FamilyMemberRepository;
use FamilyHub\Repositories\MealPollRepository;
use FamilyHub\Repositories\MealRepository;
use FamilyHub\Repositories\PantryRepository;
use FamilyHub\Repositories\ShoppingRepository;
use FamilyHub\Services\IngredientParser;
use FamilyHub\Services\MealPollReminders;
use FamilyHub\Services\MealPollService;
use FamilyHub\Services\MealService;
use FamilyHub\Services\PantryService;
use FamilyHub\Services\PublicWebFetcher;
use FamilyHub\Services\RecipeCatchService;
use FamilyHub\Services\RecipeLook;
use FamilyHub\Services\RecipePageReader;
use FamilyHub\Services\RecipePhotoService;
use FamilyHub\Services\RecipeStepReader;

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
$alex = $person(1, 'Alex', 'PARENT'); $kim = $person(3, 'Kim', 'ADMIN'); $sam = $person(4, 'Sam', 'CHILD');
$database->prepare('INSERT INTO shopping_lists (uuid, name, icon, color, created_by_member_uuid, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)')->execute([$listId, 'Wocheneinkauf', '🛒', '#345B48', $alex['id'], $now, $now]);

// Mengen und Zutaten
$parser = new IngredientParser();
foreach ([
    '500 g Rinderhack' => ['500 g', 'Rinderhack'], '1.5 l Milch' => ['1,5 l', 'Milch'], '½ TL Zimt' => ['½ TL', 'Zimt'], '1 1/2 Tassen Reis' => ['1 1/2 Tasse', 'Reis'], '250g Quark' => ['250 g', 'Quark'],
    '2 bis 3 Zwiebel(n)' => ['2–3', 'Zwiebel'], '3 große Eier' => ['3', 'große Eier'], 'Prise Salz' => ['1 Prise', 'Salz'], 'etwas Öl' => ['etwas', 'Öl'], 'Salz' => ['', 'Salz'], '1 Glas' => ['1', 'Glas'], '1.500 g Kartoffeln' => ['1.500 g', 'Kartoffeln'],
    '1 Pck. Backpulver' => ['1 Packung', 'Backpulver'], '- 2 Gurken' => ['2', 'Gurken'],
] as $line => [$quantity, $name]) {
    $check($parser->parse($line) === ['name' => $name, 'quantity' => $quantity], "Zutat falsch gelesen: {$line} → " . json_encode($parser->parse($line), JSON_UNESCAPED_UNICODE));
}
$check(count($parser->parseLines("Zutaten\nFür den Teig:\n200 g Mehl\n\n3 Eier\r\n")) === 2, 'Überschriften sind keine Zutaten.');

// Abruf: nur öffentlich, nur https, jede Weiterleitung neu geprüft
$visits = []; $png = (string) base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl2nWQAAAAASUVORK5CYII=', true);
$pages = [
    'https://topfgucker.example/lasagne' => [301, '', '/rezepte/lasagne'], 'https://topfgucker.example/rezepte/lasagne' => [200, (string) file_get_contents(__DIR__ . '/fixtures/recipe_page.html'), ''],
    'https://bilder.topfgucker.example/lasagne.png' => [200, $png, ''], 'https://zu.example/' => [403, '', ''], 'https://leer.example/' => [200, '<html>nichts</html>', ''],
    'https://falle.example/' => [302, '', 'https://heimnetz.example/'], 'https://klartext.example/' => [302, '', 'http://topfgucker.example/'], 'https://kreis.example/' => [302, '', 'https://kreis.example/'],
];
$web = new PublicWebFetcher(static function (string $url, string $address) use (&$visits, $pages): array { $visits[] = [$url, $address]; return $pages[$url] ?? [404, '', '']; }, static fn (string $host): array => match ($host) { 'heimnetz.example' => ['192.168.0.10'], 'gemischt.example' => ['93.184.216.34', '10.0.0.1'], 'weg.example' => [], default => ['93.184.216.34'] });
foreach (['http://topfgucker.example/', 'https://user:pass@topfgucker.example/', 'https://topfgucker.example:8443/', 'https://127.0.0.1/', 'https://[::1]/', 'https://localhost/', 'file:///etc/passwd', 'https://heimnetz.example/', 'https://gemischt.example/', 'https://falle.example/', 'https://klartext.example/'] as $address) {
    $fails(static fn () => $web->get($address, 'text/html', 1000), 'WEB_ADDRESS_REJECTED');
}
$fails(static fn () => $web->get('https://kreis.example/', 'text/html', 1000), 'WEB_PAGE_FAILED');
$fails(static fn () => $web->get('https://weg.example/', 'text/html', 1000), 'WEB_PAGE_FAILED');
$check(array_filter($visits, static fn (array $visit): bool => $visit[1] !== '93.184.216.34') === [], 'Eine nicht öffentliche Adresse wurde besucht.');
foreach (['10.1.2.3', '127.0.0.1', '169.254.169.254', '172.16.0.1', '192.168.1.1', '100.64.0.1', '0.0.0.0', '224.0.0.1', '198.18.0.1'] as $address) { $check(!PublicWebFetcher::isPublic($address), "{$address} ist nicht öffentlich."); }

// Fangen, Vorschau, ins Regal
$root = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'familyhub-magnet-' . bin2hex(random_bytes(4)); mkdir($root);
register_shutdown_function(static function () use ($root): void { foreach (glob($root . '/*/*') ?: [] as $file) { unlink($file); } foreach (glob($root . '/*') ?: [] as $folder) { rmdir($folder); } rmdir($root); });
$meals = new MealRepository($database); $shopping = new ShoppingRepository($database); $service = new MealService($meals, $shopping); $pantry = new PantryService(new PantryRepository($database));
$catches = new RecipeCatchService($meals, $service, new RecipePhotoService($meals, new PhotoStore($root . '/photos')), new PhotoStore($root . '/previews'), $web, new RecipePageReader($parser, new RecipeStepReader(), new RecipeLook()), $parser, $pantry);
$recipe = $catches->preview(['url' => 'Schau mal: https://topfgucker.example/lasagne?utm_source=app#kommentare'])['recipe'];
$home = array_column($recipe['ingredients'], 'atHome', 'name');
$check($recipe['title'] === 'Omas Lasagne & Salat' && $recipe['description'] === 'Mit viel Käse. Und Liebe.' && $recipe['prepMinutes'] === 90 && $recipe['servings'] === 4 && $recipe['icon'] === '🥘', 'Kopfdaten falsch gelesen.');
$check($recipe['instructions'] === ['Hack anbraten.', 'Milch dazu.', 'Alles schichten und backen.'], 'Schritte falsch gelesen.');
$check($home['Mehl (Type 405)'] && $home['Salz und Pfeffer'] && $home['Olivenöl zum Braten'] && !$home['mehlig kochende Kartoffeln'] && !$home['Rinderhack'] && !$home['Milch'] && isset($home['Lasagneplatten']), 'Vorräte falsch erkannt: ' . json_encode($home, JSON_UNESCAPED_UNICODE));
$check(end($recipe['ingredients'])['name'] === 'Parmesan' && preg_match('/<|alert/', json_encode($recipe, JSON_THROW_ON_ERROR)) === 0, 'HTML darf nicht übernommen werden.');
$check($recipe['sourceUrl'] === 'https://topfgucker.example/lasagne' && is_file($catches->photo($recipe['photoToken'])['path']), 'Link oder Foto fehlt.');
$check($service->planner('2026-12-01', '2026-12-07')['recipes'] === [], 'Die Vorschau speichert nichts.');
foreach (['../photos/x.png', 'a.php', ''] as $token) { $fails(static fn () => $catches->photo($token), 'NOT_FOUND'); }
$fails(static fn () => $catches->preview(['url' => 'https://zu.example/']), 'RECIPE_SITE_CLOSED');
$fails(static fn () => $catches->preview(['url' => 'https://leer.example/']), 'RECIPE_NOT_FOUND');
$fails(static fn () => $catches->preview(['url' => 'kein link']), 'WEB_ADDRESS_REJECTED');
$fails(static fn () => $catches->preview(['text' => " \nZutaten:\n"]), 'RECIPE_NOT_FOUND');
$check(count($catches->preview(['text' => "500 g Nudeln\n1 Zwiebel"])['recipe']['ingredients']) === 2, 'Zutaten aus Text fehlen.');

$categorized = array_map(static fn (array $ingredient): array => $ingredient + ['category' => 'PANTRY'], $recipe['ingredients']);
$kept = $catches->keep(['ingredients' => $categorized, 'pantry' => [['name' => 'Mehl (Type 405)', 'atHome' => false], ['name' => 'Milch', 'atHome' => true], ['name' => 'Rinderhack', 'atHome' => false]]] + $recipe, $alex)['recipe'];
$check($kept['sourceUrl'] === 'https://topfgucker.example/lasagne' && $kept['photoId'] !== null && count(glob($root . '/previews/*') ?: []) === 0 && count(glob($root . '/photos/*') ?: []) === 1, 'Rezept oder Foto wurde nicht übernommen.');
$check($catches->preview(['url' => 'http://topfgucker.example/lasagne'])['existingRecipeId'] === $kept['id'], 'Ein bekannter Link öffnet das vorhandene Rezept.');
$check($catches->keep(['sourceUrl' => $kept['sourceUrl']] + $recipe, $alex)['recipe']['id'] === $kept['id'], 'Dasselbe Rezept darf nicht doppelt entstehen.');
$check(array_column($pantry->mark([['name' => 'Mehl'], ['name' => 'Milch'], ['name' => 'Rinderhack'], ['name' => 'Butter, weich'], ['name' => 'Erdnussbutter'], ['name' => 'Buttermilch'], ['name' => 'Paprika'], ['name' => 'Paprikapulver, edelsüß']]), 'atHome') === [false, true, false, true, false, false, false, true], 'Vorräte werden falsch gemerkt.');
$check((int) $database->query('SELECT COUNT(*) FROM meal_pantry')->fetchColumn() === 2, 'Nur Abweichungen werden gemerkt.');

// Was essen wir?
$polls = new MealPollService(new MealPollRepository($database), $meals, new FamilyMemberRepository($database), $shopping, $service, $pantry); $reminders = new MealPollReminders($polls, new FamilyMemberRepository($database));
$today = date('Y-m-d'); $slot = ['date' => $today, 'mealType' => 'DINNER', 'listId' => $listId];
$fails(static fn () => $polls->start($slot, $alex), 'MEAL_POLL_NO_CARDS');
$add = static fn (string $title, string $category = 'MAIN'): string => $service->createRecipe(['title' => $title, 'category' => $category, 'ingredients' => [['name' => 'Nudeln', 'quantity' => '500 g', 'category' => 'PANTRY'], ['name' => 'Salz', 'quantity' => '', 'category' => 'PANTRY']]], $alex)['recipeId'];
$pasta = $add('Pasta'); $soup = $add('Suppe', 'SOUP'); $cake = $add('Kuchen', 'DESSERT'); $eaten = $add('Gestern gegessen'); $old = $add('Lange her');
$service->plan(['date' => date('Y-m-d', strtotime('-1 day')), 'mealType' => 'LUNCH', 'recipeId' => $eaten], $alex); $service->plan(['date' => date('Y-m-d', strtotime('-40 days')), 'mealType' => 'LUNCH', 'recipeId' => $old], $alex);
$polls->start($slot, $alex); $poll = $polls->current($sam); $cards = $poll['cards'];
$check(count($cards) === 4 && end($cards) === $old && !in_array($cake, $cards, true) && !in_array($eaten, $cards, true), 'Der Stapel ist falsch.');
$check(array_column($reminders->pending($sam), 'href') === ['/meals/vote'] && $reminders->pending($alex) === [], 'Alle außer der startenden Person bekommen Bescheid.');
$vote = static function (array $who, string $recipeId, bool $wants) use ($polls): void { $polls->vote(['pollId' => $polls->current($who)['id'], 'recipeId' => $recipeId, 'wants' => $wants], $who); };
$fails(static fn () => $vote($sam, $cake, true), 'VALIDATION_ERROR'); $fails(static fn () => $polls->vote(['pollId' => 'alt', 'recipeId' => $pasta, 'wants' => true], $sam), 'MEAL_POLL_OVER');
$vote($alex, $pasta, true); $vote($alex, $soup, true); $vote($sam, $soup, false); $vote($sam, $pasta, true);
$secret = $polls->current($kim); $check($secret['votes'] === [] && $secret['winnerId'] === null && $secret['fans'] === [] && $secret['runnersUp'] === [] && !str_contains(json_encode($secret, JSON_THROW_ON_ERROR), 'wants'), 'Stimmen bleiben geheim.');
$vote($kim, $pasta, true); $match = $polls->current($sam);
$check($match['winnerId'] === $pasta && count($match['fans']) === 3 && $match['planned'] && $match['addedCount'] === 1 && $match['leftOut'] === ['Salz'] && array_column($match['runnersUp'], 'recipeId') === [$soup], 'Wollen alle dasselbe, steht es sofort fest: ' . json_encode($match));
$check(array_column($meals->planner($today, $today)['entries'], 'recipeId') === [$pasta] && array_column($shopping->all()[0]['items'], 'name') === ['Nudeln'] && $reminders->pending($sam) === [], 'Plan oder Einkauf stimmt nicht.');
$vote($sam, $soup, true); $check(count($shopping->all()[0]['items']) === 1, 'Nach dem Treffer zählt keine Stimme mehr.');
$fails(static fn () => $polls->start($slot, $alex), 'CONFLICT');

$slot = ['date' => $today, 'mealType' => 'LUNCH', 'listId' => null]; $polls->start($slot, $kim); $poll = $polls->current($kim); $check(!in_array($pasta, $poll['cards'], true), 'Heute Geplantes bleibt weg.');
$fails(static fn () => $polls->choose(['pollId' => $poll['id'], 'recipeId' => $soup]), 'VALIDATION_ERROR');
$vote($alex, $soup, true); $vote($sam, $old, true); $polls->count(['pollId' => $poll['id']]); $tie = $polls->current($alex);
$check($tie['winnerId'] === null && $tie['over'] && count($tie['tie']) === 2, 'Gleichstand wird erkannt.'); $vote($kim, $soup, true); $check($polls->current($alex)['winnerId'] === null, 'Nach dem Auszählen ist Schluss.');
$fails(static fn () => $polls->choose(['pollId' => $poll['id'], 'recipeId' => $kept['id']]), 'VALIDATION_ERROR');
$polls->choose(['pollId' => $poll['id'], 'recipeId' => $old]); $done = $polls->current($alex); $check($done['winnerId'] === $old && $done['addedCount'] === 0 && count($shopping->all()[0]['items']) === 1, 'Ohne Schalter kommt nichts auf die Liste.');
$polls->close(); $check($polls->current($alex) === null, 'Die Abstimmung lässt sich beenden.');

$polls->start(['date' => date('Y-m-d', strtotime('+2 days')), 'mealType' => 'DINNER', 'listId' => null], $alex); $poll = $polls->current($alex);
foreach ([$alex, $kim, $sam] as $who) { foreach ($poll['cards'] as $card) { $vote($who, $card, $who !== $sam && $card === $soup); } }
$check($polls->current($sam)['winnerId'] === $soup, 'Sind alle fertig, gewinnt das Rezept mit den meisten Stimmen.');
echo "Recipe magnet smoke test passed.\n";
