<?php
declare(strict_types=1);

use FamilyHub\Config\Config;
use FamilyHub\Core\AppException;
use FamilyHub\Core\SecretCipher;
use FamilyHub\Repositories\CinemaNightRepository;
use FamilyHub\Repositories\CinemaOpinionRepository;
use FamilyHub\Repositories\CinemaSeriesRepository;
use FamilyHub\Repositories\CinemaSettingsRepository;
use FamilyHub\Repositories\CinemaTitleRepository;
use FamilyHub\Services\CinemaImageService;
use FamilyHub\Services\CinemaNightService;
use FamilyHub\Services\CinemaOpinionService;
use FamilyHub\Services\CinemaReminders;
use FamilyHub\Services\CinemaSeriesService;
use FamilyHub\Services\CinemaService;
use FamilyHub\Services\CinemaSettingsService;
use FamilyHub\Services\CinemaTitleService;
use FamilyHub\Services\TmdbClient;

$apiPath = dirname(__DIR__);
spl_autoload_register(static function (string $class) use ($apiPath): void {
    $prefix = 'FamilyHub\\'; if (!str_starts_with($class, $prefix)) { return; }
    $segments = explode('\\', substr($class, strlen($prefix))); $segments[0] = strtolower($segments[0]);
    $path = $apiPath . DIRECTORY_SEPARATOR . implode(DIRECTORY_SEPARATOR, $segments) . '.php'; if (is_file($path)) { require $path; }
});

function cinemaCheck(bool $condition, string $message): void { if (!$condition) { fwrite(STDERR, $message . "\n"); exit(1); } }

/** @param callable(): mixed $action */
function cinemaError(callable $action, string $code, string $message): void
{
    try { $action(); } catch (AppException $error) { cinemaCheck($error->errorCode() === $code, $message . ' (got ' . $error->errorCode() . ')'); return; }
    cinemaCheck(false, $message . ' (no error)');
}

$root = sys_get_temp_dir() . '/familyhub-cinema-' . bin2hex(random_bytes(4));
mkdir($root . '/storage', 0775, true);
register_shutdown_function(static function () use ($root): void {
    foreach (glob($root . '/storage/*/*') ?: [] as $file) { unlink($file); }
    foreach (glob($root . '/storage/*') ?: [] as $path) { is_dir($path) ? rmdir($path) : unlink($path); }
    rmdir($root . '/storage'); rmdir($root);
});
$database = new PDO('sqlite::memory:', null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
$database->exec('PRAGMA foreign_keys = ON');
$files = glob($apiPath . '/database/migrations/*.sql') ?: []; sort($files, SORT_NATURAL);
foreach ($files as $file) { $database->exec((string) file_get_contents($file)); }
$alex = ['id' => '11111111-1111-4111-8111-111111111111', 'name' => 'Alex', 'color' => '#C98B6B', 'role' => 'ADMIN'];
$kim = ['id' => '22222222-2222-4222-8222-222222222222', 'name' => 'Kim', 'color' => '#9B7AA6', 'role' => 'PARENT'];
$sam = ['id' => '33333333-3333-4333-8333-333333333333', 'name' => 'Sam', 'color' => '#6C8AB8', 'role' => 'CHILD'];
$oma = ['id' => '44444444-4444-4444-8444-444444444444', 'name' => 'Oma', 'color' => '#6F9A7E', 'role' => 'PARENT'];
$insert = $database->prepare('INSERT INTO family_members (uuid, name, color, role, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, 1, ?, ?)');
$join = static fn (array $member) => $insert->execute([$member['id'], $member['name'], $member['color'], $member['role'], gmdate('c'), gmdate('c')]);
foreach ([$alex, $kim, $sam] as $member) { $join($member); }

$answers = require __DIR__ . '/fixtures/cinema_source.php';
$requests = []; $online = true;
$client = new TmdbClient(static function (string $url, array $headers) use ($answers, &$requests, &$online): array {
    $requests[] = $url;
    if (!$online) { return [503, '']; }
    if (str_starts_with($url, 'https://image.tmdb.org/')) { return [200, (string) base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==')]; }
    if (str_contains(implode('', $headers), 'falsch')) { return [401, '{}']; }
    $path = substr((string) parse_url($url, PHP_URL_PATH), 3);
    return isset($answers[$path]) ? [200, json_encode($answers[$path])] : [404, '{}'];
});
$settingsRows = new CinemaSettingsRepository($database); $titles = new CinemaTitleRepository($database); $opinions = new CinemaOpinionRepository($database);
$series = new CinemaSeriesRepository($database); $nightRows = new CinemaNightRepository($database);
$settings = new CinemaSettingsService($settingsRows, new SecretCipher(new Config($root)), $client);
$titleService = new CinemaTitleService($titles, $opinions, $settings, $client);
$seriesService = new CinemaSeriesService($series, $titles, $titleService, $settings, $client);
$opinion = new CinemaOpinionService($opinions, $titles, $titleService);
$cinema = new CinemaService($titles, $opinions, $series, $settings, $titleService, $seriesService);
$nights = new CinemaNightService($nightRows, $titles, $opinions, $settings);
$reminders = new CinemaReminders($titles, $opinions, $nightRows, $settings);

// Zugang: Kinder nie, der Schlüssel wird erst geprüft und nur verschlüsselt gespeichert.
cinemaError(static fn () => $cinema->overview($sam), 'CINEMA_PRIVATE', 'Children must never see the cinema.');
$empty = $cinema->overview($kim);
cinemaCheck(array_column($empty['members'], 'name') === ['Kim', 'Alex'] && $empty['connected'] === false && $empty['canSetUp'] === false, 'The own person comes first.');
cinemaError(static fn () => $titleService->search('mond'), 'CINEMA_SOURCE_NEEDED', 'Searching needs a key.');
cinemaError(static fn () => $settings->connect(['token' => 'kurz']), 'VALIDATION_ERROR', 'Nonsense is no key.');
cinemaError(static fn () => $settings->connect(['token' => str_repeat('falsch', 12)]), 'CINEMA_SOURCE_REJECTED', 'A rejected key must not be stored.');
cinemaCheck(!$settings->isConnected(), 'A rejected key must not count as connected.');
$key = str_repeat('a1', 16);
$settings->connect(['token' => ' ' . $key . "\n"]);
cinemaCheck($settings->token() === $key && !str_contains((string) $settingsRows->read()['token'], $key), 'The key must be stored encrypted.');

// Suchen und eintragen.
$found = $titleService->search('mond');
cinemaCheck(array_column($found, 'kind') === ['movie', 'series'] && $found[0]['titleId'] === null && $found[1]['poster'] === null, 'Search mixes films and series, without people and odd paths.');
$ferry = $titleService->add(['kind' => 'movie', 'sourceId' => 11, 'urgency' => 4], $alex);
cinemaCheck($titleService->search('mond')[0]['titleId'] === $ferry, 'Known titles must be marked.');
$detail = $cinema->detail($ferry, $alex);
cinemaCheck($detail['trailer'] === ['key' => 'deutsch001', 'language' => 'de'] && $detail['ageRating'] === '12' && $detail['runtime'] === 128, 'The German trailer comes first.');
cinemaCheck(array_column($detail['offers'], 'kind', 'name') === ['Kinoflix' => 'subscription', 'Leihladen' => 'rent'] && $detail['included'] === ['Kinoflix'], 'Every provider appears once.');
cinemaCheck($titleService->add(['kind' => 'movie', 'sourceId' => 11, 'urgency' => 5], $kim) === $ferry && count($titles->all()) === 1, 'A title exists only once.');
cinemaCheck($titles->find($ferry)['addedBy'] === $alex['id'], 'The first person stays the author.');
$fire = $titleService->add(['kind' => 'movie', 'sourceId' => 12, 'urgency' => 2], $alex);
$long = $titleService->add(['kind' => 'movie', 'sourceId' => 13, 'urgency' => 5], $alex);
$own = $titleService->add(['kind' => 'movie', 'title' => 'Omas Videokassette', 'urgency' => 1], $kim);
cinemaCheck($titleService->add(['kind' => 'movie', 'title' => 'omas videokassette', 'urgency' => 1], $kim) === $own, 'Handwritten titles must not double.');
cinemaError(static fn () => $titleService->add(['kind' => 'movie', 'sourceId' => 99, 'urgency' => 3], $alex), 'CINEMA_SOURCE_MISSING', 'Unknown titles fail.');
cinemaError(static fn () => $opinion->wish($ferry, ['urgency' => 6], $alex), 'VALIDATION_ERROR', 'Urgency ends at five.');

// Eigene Reihenfolge.
$opinion->order(['titles' => [['id' => $fire, 'urgency' => 5], ['id' => $long, 'urgency' => 5], ['id' => $ferry, 'urgency' => 4]]], $alex);
$wish = static fn (string $id, array $who): array => array_values(array_filter($opinions->wishes()[$id], static fn (array $entry): bool => $entry['memberId'] === $who['id']))[0];
cinemaCheck($wish($fire, $alex)['urgency'] === 5 && $wish($fire, $alex)['sort'] < $wish($long, $alex)['sort'] && $wish($ferry, $kim)['urgency'] === 5, 'Ordering changes only the own list.');
cinemaError(static fn () => $opinion->order(['titles' => [['id' => $fire, 'urgency' => 2], ['id' => $long, 'urgency' => 5]]], $alex), 'VALIDATION_ERROR', 'More urgent titles stay on top.');

// Noten bleiben verdeckt, bis beide bewertet haben.
$members = $settings->members($alex);
$opinion->rate($ferry, ['score' => 8, 'sentence' => 'Schön still.'], $alex, $members);
$seenByKim = $cinema->detail($ferry, $kim);
cinemaCheck($seenByKim['status'] === 'seen' && $seenByKim['ratings'] === [['memberId' => $alex['id'], 'score' => null, 'sentence' => null]] && !str_contains(json_encode($seenByKim), 'Schön still'), 'The other score must stay on the server.');
cinemaError(static fn () => $opinion->uncover($ferry, $kim, $members), 'CINEMA_NOT_REVEALED', 'Nothing to uncover yet.');
cinemaCheck(array_column($reminders->pending($kim), 'label', 'title')['🍿 Die Mondfähre'] === 'Note geben', 'The waiting person gets a hint.');
$opinion->rate($ferry, ['score' => 9], $kim, $members);
$both = $cinema->detail($ferry, $kim);
cinemaCheck($both['isRevealed'] && !$both['isUncovered'] && array_sum(array_column($both['ratings'], 'score')) === 17, 'Two scores reveal each other.');
$opinion->uncover($ferry, $kim, $members);
cinemaCheck($cinema->detail($ferry, $kim)['isUncovered'] && !$cinema->detail($ferry, $alex)['isUncovered'], 'Everyone uncovers on their own.');
cinemaError(static fn () => $opinion->rate($ferry, ['score' => 1], $alex, $members), 'CINEMA_REVEALED', 'Revealed scores are final.');

// Serien.
$moon = $titleService->add(['kind' => 'series', 'sourceId' => 21, 'urgency' => 3], $kim);
$seriesService->progress($moon, ['season' => 1, 'episode' => 2]);
$position = $cinema->detail($moon, $alex);
cinemaCheck($position['status'] === 'watching' && $position['progress']['episodeName'] === 'Flut' && $position['progress']['seasonEpisodes'] === 2 && $position['progress']['together'] && $position['seasonCount'] === 2, 'Progress must know the episode.');
cinemaCheck($position['nextEpisode'] === ['season' => 3, 'episode' => 1, 'date' => '2027-01-14'] && count($position['episodes']) === 2, 'New seasons must be announced.');
cinemaError(static fn () => $seriesService->progress($moon, ['season' => 1, 'episode' => 3]), 'VALIDATION_ERROR', 'Unknown episodes fail.');
cinemaError(static fn () => $seriesService->progress($fire, ['season' => 1, 'episode' => 1]), 'VALIDATION_ERROR', 'Films have no episodes.');
$seriesService->progress($moon, ['season' => 2, 'episode' => null, 'together' => false]);
cinemaCheck($cinema->detail($moon, $alex)['progress']['episode'] === null, 'Caught up means no next episode.');

// Kinoabend: geheime Stimmen, ein Treffer.
$settings->saveSubscriptions(['providerIds' => [77]]);
cinemaError(static fn () => $nights->start(['kind' => 'movie', 'maxMinutes' => null, 'subscriptionOnly' => true], $alex), 'CINEMA_NO_CARDS', 'Foreign subscriptions must not count.');
$nights->start(['kind' => 'movie', 'maxMinutes' => 120, 'subscriptionOnly' => false], $alex);
$night = $nights->current($kim);
cinemaCheck($night['cards'] === [$fire, $own], 'Cards follow the common wish, without long and seen films.');
cinemaCheck($reminders->pending($kim)[0]['title'] === '🍿 Kinoabend?' && $reminders->pending($alex) !== [] && array_column($reminders->pending($alex), 'title') === ['🍿 Omas Videokassette'], 'Only the other person is invited.');
$nights->vote(['nightId' => $night['id'], 'titleId' => $fire, 'wants' => true], $alex);
$hidden = $nights->current($kim);
cinemaCheck($hidden['votes'] === [] && $hidden['matchId'] === null && array_column($hidden['swiped'], 'count', 'memberId')[$alex['id']] === 1, 'Votes stay secret, only the count is visible.');
$nights->vote(['nightId' => $night['id'], 'titleId' => $fire, 'wants' => false], $kim);
$nights->vote(['nightId' => $night['id'], 'titleId' => $own, 'wants' => false], $alex);
$nights->vote(['nightId' => $night['id'], 'titleId' => $own, 'wants' => true], $kim);
cinemaCheck($nights->current($kim)['matchId'] === null && $nights->current($kim)['suggestionId'] === $fire, 'Without a match the common wish is suggested.');
$nights->start(['kind' => 'movie', 'maxMinutes' => null, 'subscriptionOnly' => false, 'skip' => [$fire]], $kim);
$again = $nights->current($alex);
cinemaCheck($again['cards'] === [$long, $own] && $again['votes'] === [], 'A new round starts empty.');
foreach ([$alex, $kim] as $person) { $nights->vote(['nightId' => $again['id'], 'titleId' => $long, 'wants' => true], $person); }
cinemaCheck($nights->current($alex)['matchId'] === $long, 'Two yes make a match.');
cinemaError(static fn () => $nights->vote(['nightId' => $night['id'], 'titleId' => $fire, 'wants' => true], $alex), 'CINEMA_NIGHT_OVER', 'Old rounds are closed.');
$nights->close($kim);
cinemaCheck($nights->current($alex) === null, 'Closing ends the round for both.');

// Kommentare: nur eigene löschen.
$opinion->comment($fire, ['text' => 'Mit Licht an!'], $kim);
$comment = $cinema->detail($fire, $alex)['comments'][0];
cinemaError(static fn () => $opinion->removeComment($comment['id'], $alex), 'NOT_FOUND', 'Comments belong to their author.');
$opinion->removeComment($comment['id'], $kim);

// Bilder: nur feste Größen, Ausfälle überbrückt der Speicher.
$images = new CinemaImageService($client, $root . '/storage/cinema-images');
cinemaCheck($images->find('w342', 'plakat11.jpg')['mimeType'] === 'image/png', 'Posters come through the server.');
foreach ([['original', 'plakat11.jpg'], ['w342', '..%2Fapp.sqlite'], ['w342', 'app.sqlite']] as [$size, $file]) { cinemaError(static fn () => $images->find($size, $file), 'NOT_FOUND', 'Odd image paths must fail.'); }
$online = false;
$count = count($requests);
cinemaCheck(is_file($images->find('w342', 'plakat11.jpg')['path']) && count($requests) === $count, 'Known posters need no network.');
cinemaCheck($cinema->detail($moon, $alex)['title'] === 'Mondsüchtig', 'The cinema works without the film database.');
$database->exec("UPDATE cinema_titles SET synced_at = '2026-01-01T00:00:00+00:00' WHERE source_id IS NOT NULL");
cinemaCheck($titleService->refresh() === 0, 'An outage must not break refreshing.');
$online = true;
cinemaCheck($titleService->refresh() === 3 && $titleService->refresh() === 1 && $titleService->refresh() === 0, 'Old facts are refreshed in small steps.');

// Mehr als zwei Erwachsene: Das Heimkino gehört genau zweien.
$join($oma);
cinemaCheck($cinema->overview($alex)['members'] === [] && count($cinema->overview($alex)['candidates']) === 3, 'A third adult requires a choice.');
cinemaError(static fn () => $settings->requireMembers($kim), 'CINEMA_MEMBERS_NEEDED', 'Nothing works before the choice.');
cinemaError(static fn () => $settings->chooseMembers(['memberIds' => [$alex['id'], $sam['id']]]), 'VALIDATION_ERROR', 'Children cannot be chosen.');
$settings->chooseMembers(['memberIds' => [$alex['id'], $kim['id']]]);
cinemaCheck(count($cinema->overview($kim)['titles']) === 5, 'The chosen two keep their list.');
cinemaError(static fn () => $cinema->overview($oma), 'CINEMA_PRIVATE', 'Other adults stay outside.');
cinemaCheck($reminders->pending($oma) === [] && $reminders->pending($sam) === [], 'Nobody else gets hints.');
$titleService->remove($ferry);
cinemaCheck(!isset($opinions->ratings()[$ferry]) && count($titles->all()) === 4, 'Removing a title removes its scores.');

echo "Cinema smoke test passed.\n";
