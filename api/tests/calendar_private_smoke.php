<?php
declare(strict_types=1);

use FamilyHub\Core\AppException;
use FamilyHub\Repositories\CalendarRepository;
use FamilyHub\Repositories\CalendarSourceRepository;
use FamilyHub\Services\CalendarPrivacy;
use FamilyHub\Services\CalendarRecurrenceExpander;
use FamilyHub\Services\CalendarService;

$apiPath = dirname(__DIR__);
spl_autoload_register(static function (string $class) use ($apiPath): void {
    $prefix = 'FamilyHub\\'; if (!str_starts_with($class, $prefix)) { return; }
    $segments = explode('\\', substr($class, strlen($prefix))); $segments[0] = strtolower($segments[0]);
    $path = $apiPath . DIRECTORY_SEPARATOR . implode(DIRECTORY_SEPARATOR, $segments) . '.php'; if (is_file($path)) { require $path; }
});

function privateCheck(bool $condition, string $message): void
{
    if (!$condition) { fwrite(STDERR, $message . "\n"); exit(1); }
}

$database = new PDO('sqlite::memory:');
$database->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
$database->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
$files = glob($apiPath . '/database/migrations/*.sql') ?: []; sort($files, SORT_NATURAL);
foreach ($files as $file) { $database->exec((string) file_get_contents($file)); }
$now = gmdate('c');
$alex = ['id' => '11111111-1111-4111-8111-111111111111', 'name' => 'Alex', 'role' => 'PARENT'];
$sam = ['id' => '22222222-2222-4222-8222-222222222222', 'name' => 'Sam', 'role' => 'ADMIN'];
$kim = ['id' => '33333333-3333-4333-8333-333333333333', 'name' => 'Kim', 'role' => 'CHILD'];
$memberInsert = $database->prepare('INSERT INTO family_members (uuid, name, color, role, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, 1, ?, ?)');
foreach ([$alex, $sam, $kim] as $member) { $memberInsert->execute([$member['id'], $member['name'], '#345B48', $member['role'], $now, $now]); }
$householdId = '44444444-4444-4444-8444-444444444444'; $calendarId = '55555555-5555-4555-8555-555555555555';
$database->prepare('INSERT INTO households (id, uuid, name, locale, timezone, setup_completed_at, created_at, updated_at) VALUES (1, ?, ?, ?, ?, ?, ?, ?)')->execute([$householdId, 'Testhaushalt', 'de-DE', 'Europe/Berlin', $now, $now, $now]);
$database->prepare('INSERT INTO calendars (uuid, household_uuid, owner_member_uuid, name, color, calendar_type, is_active, created_at, updated_at) VALUES (?, ?, NULL, ?, ?, ?, 1, ?, ?)')->execute([$calendarId, $householdId, 'Familie', '#345B48', 'SHARED', $now, $now]);

$repository = new CalendarRepository($database); $eventId = '66666666-6666-4666-8666-666666666666';
$repository->createEvent([
    'uuid' => $eventId, 'calendar_uuid' => $calendarId, 'title' => 'Arzttermin', 'description' => 'Vertraulich', 'location' => 'Praxis',
    'starts_at' => '2026-11-21T09:00:00Z', 'ends_at' => '2026-11-21T10:00:00Z', 'all_day' => 0, 'is_private' => 1,
    'recurrence_frequency' => 'WEEKLY', 'recurrence_interval' => 1, 'recurrence_until' => null, 'recurrence_weekdays_json' => '[6]',
    'reminder_offsets_json' => '[120]', 'board_sound' => 0,
    'created_by_member_uuid' => $alex['id'], 'created_at' => $now, 'updated_at' => $now,
], [$alex['id'], $kim['id']]);

// Wiederholungen werden pro Vorkommen maskiert.
$from = new DateTimeImmutable('2026-11-20T00:00:00Z'); $to = new DateTimeImmutable('2026-12-06T00:00:00Z');
$occurrences = [];
foreach ($repository->eventsBetween('2026-11-20T00:00:00Z', '2026-12-06T00:00:00Z') as $event) {
    array_push($occurrences, ...(new CalendarRecurrenceExpander())->expand($event, $from, $to));
}
privateCheck(count($occurrences) === 3, 'Recurring private event expansion failed.');
foreach ([$sam, $kim] as $viewer) {
    foreach ($occurrences as $occurrence) {
        $seen = CalendarPrivacy::present($occurrence, $viewer);
        privateCheck($seen['title'] === CalendarPrivacy::MASKED_TITLE && $seen['description'] === null && $seen['location'] === null, 'Private details leaked to ' . $viewer['name'] . '.');
        privateCheck($seen['reminders'] === null && $seen['editable'] === false && $seen['masked'] === true, 'Private metadata leaked to ' . $viewer['name'] . '.');
        privateCheck($seen['createdBy']['name'] === 'Alex' && array_column($seen['members'], 'name') === ['Alex', 'Kim'], 'Masked event lost its frame data.');
        privateCheck($seen['startsAt'] === $occurrence['startsAt'] && $seen['isPrivate'] === true, 'Masked event lost its time.');
    }
}
$own = CalendarPrivacy::present($occurrences[0], $alex);
privateCheck($own['title'] === 'Arzttermin' && $own['location'] === 'Praxis' && !isset($own['masked']), 'Creator must see own private event.');
privateCheck(CalendarPrivacy::present($occurrences[0], null)['title'] === CalendarPrivacy::MASKED_TITLE, 'Anonymous view must be masked.');

// Öffentliche Termine bleiben unverändert.
$public = $occurrences[0]; $public['isPrivate'] = false;
privateCheck(CalendarPrivacy::present($public, $kim) === $public, 'Public events must not be masked.');

// Private Termine ohne Urheber (Google) bleiben für alle maskiert.
privateCheck(CalendarPrivacy::present(['title' => 'X', 'isPrivate' => true, 'createdBy' => null], $sam)['title'] === CalendarPrivacy::MASKED_TITLE, 'Private Google events must be masked.');

// Abonnierte iCal-Kalender: Nur die Person, die die Quelle angelegt hat, sieht private Details.
$sourceId = '77777777-7777-4777-8777-777777777777';
$database->prepare("INSERT INTO calendar_sources (uuid, name, provider, source_url_encrypted, color, is_active, created_by_member_uuid, created_at, updated_at) VALUES (?, 'Arbeit', 'GOOGLE_ICAL', 'x', '#345B48', 1, ?, ?, ?)")->execute([$sourceId, $sam['id'], $now, $now]);
$database->prepare("INSERT INTO external_calendar_events (uuid, source_uuid, external_uid, title, description, location, starts_at, ends_at, all_day, is_private, created_at, updated_at) VALUES ('88888888-8888-4888-8888-888888888888', ?, 'u1', 'Gehaltsgespräch', NULL, 'Büro', '2026-11-22T09:00:00Z', '2026-11-22T10:00:00Z', 0, 1, ?, ?)")->execute([$sourceId, $now, $now]);
$external = (new CalendarSourceRepository($database))->eventsBetween('2026-11-20T00:00:00Z', '2026-11-30T00:00:00Z');
privateCheck(count($external) === 1 && CalendarPrivacy::present($external[0], $sam)['title'] === 'Gehaltsgespräch', 'Source owner must see private iCal event.');
privateCheck(CalendarPrivacy::present($external[0], $alex)['location'] === null, 'Private iCal event leaked.');

// Ändern und Löschen bleibt der anlegenden Person vorbehalten.
$service = (new ReflectionClass(CalendarService::class))->newInstanceWithoutConstructor();
$property = new ReflectionProperty(CalendarService::class, 'repository'); $property->setAccessible(true); $property->setValue($service, $repository);
foreach ([[$service, 'update', [$eventId, ['title' => 'Übernommen'], $sam]], [$service, 'delete', [$eventId, $sam]]] as [$target, $method, $arguments]) {
    try { $target->{$method}(...$arguments); privateCheck(false, 'Non-creator could ' . $method . ' a private event.'); }
    catch (AppException $error) { privateCheck($error->statusCode() === 403, 'Unexpected error on ' . $method . '.'); }
}
privateCheck($repository->findEvent($eventId)?->title === 'Arzttermin', 'Private event was modified by a non-creator.');
$service->delete($eventId, $alex);
privateCheck($repository->findEvent($eventId) === null, 'Creator could not delete own private event.');

echo "Calendar private event smoke test passed.\n";
