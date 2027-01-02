<?php
declare(strict_types=1);

use FamilyHub\Config\Config;
use FamilyHub\Core\AppException;
use FamilyHub\Core\CalendarSourceCipher;
use FamilyHub\Core\HouseholdClock;
use FamilyHub\Core\SecretCipher;
use FamilyHub\Repositories\CalendarRepository;
use FamilyHub\Repositories\CalendarSourceRepository;
use FamilyHub\Repositories\FamilyMemberRepository;
use FamilyHub\Repositories\GoogleCalendarRepository;
use FamilyHub\Repositories\GoogleOAuthRepository;
use FamilyHub\Repositories\HolidayRepository;
use FamilyHub\Repositories\PlannerRepository;
use FamilyHub\Repositories\SchoolRepository;
use FamilyHub\Repositories\TaskRepository;
use FamilyHub\Services\BirthdayEventFactory;
use FamilyHub\Services\CalendarRecurrenceExpander;
use FamilyHub\Services\CalendarService;
use FamilyHub\Services\CalendarSourceService;
use FamilyHub\Services\GoogleApiClient;
use FamilyHub\Services\GoogleCalendarService;
use FamilyHub\Services\GoogleOAuthService;
use FamilyHub\Services\IcalFetcher;
use FamilyHub\Services\IcalParser;
use FamilyHub\Services\PlannerMagnetService;
use FamilyHub\Services\PlannerPlaceService;
use FamilyHub\Services\PlannerTaskService;
use FamilyHub\Services\PlannerWeekService;
use FamilyHub\Services\SchoolService;
use FamilyHub\Services\TaskService;

$apiPath = dirname(__DIR__);
spl_autoload_register(static function (string $class) use ($apiPath): void {
    $prefix = 'FamilyHub\\'; if (!str_starts_with($class, $prefix)) { return; }
    $segments = explode('\\', substr($class, strlen($prefix))); $segments[0] = strtolower($segments[0]);
    $path = $apiPath . DIRECTORY_SEPARATOR . implode(DIRECTORY_SEPARATOR, $segments) . '.php'; if (is_file($path)) { require $path; }
});

function plannerCheck(bool $condition, string $message): void
{
    if (!$condition) { fwrite(STDERR, "Planner: {$message}\n"); exit(1); }
}

$database = new PDO('sqlite::memory:');
$database->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
$database->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
$files = glob($apiPath . '/database/migrations/*.sql') ?: []; sort($files, SORT_NATURAL);
foreach ($files as $file) { $database->exec((string) file_get_contents($file)); }
$database->exec('PRAGMA foreign_keys = ON');
$now = gmdate('c');
$alex = ['id' => '11111111-1111-4111-8111-111111111111', 'name' => 'Alex', 'color' => '#345B48', 'role' => 'ADMIN'];
$sam = ['id' => '22222222-2222-4222-8222-222222222222', 'name' => 'Sam', 'color' => '#D6855F', 'role' => 'PARENT'];
$kim = ['id' => '33333333-3333-4333-8333-333333333333', 'name' => 'Kim', 'color' => '#6C8AB8', 'role' => 'CHILD'];
foreach ([$alex, $sam, $kim] as $person) {
    $database->prepare('INSERT INTO family_members (uuid, name, color, role, is_active, birth_date, created_at, updated_at) VALUES (?, ?, ?, ?, 1, ?, ?, ?)')->execute([$person['id'], $person['name'], $person['color'], $person['role'], $person === $kim ? '2018-12-16' : null, $now, $now]);
}
$householdId = '44444444-4444-4444-8444-444444444444'; $calendarId = '55555555-5555-4555-8555-555555555555';
$database->prepare('INSERT INTO households (id, uuid, name, locale, timezone, setup_completed_at, created_at, updated_at) VALUES (1, ?, ?, ?, ?, ?, ?, ?)')->execute([$householdId, 'Testhaushalt', 'de-DE', 'Europe/Berlin', $now, $now, $now]);
$database->prepare('INSERT INTO calendars (uuid, household_uuid, owner_member_uuid, name, color, calendar_type, is_active, created_at, updated_at) VALUES (?, ?, NULL, ?, ?, ?, 1, ?, ?)')->execute([$calendarId, $householdId, 'Familie', '#345B48', 'SHARED', $now, $now]);

$config = new Config($apiPath);
$clock = new HouseholdClock($database, new DateTimeImmutable('2026-12-18T10:00:00Z'));
$members = new FamilyMemberRepository($database); $events = new CalendarRepository($database); $sources = new CalendarSourceRepository($database);
$secret = new SecretCipher($config); $client = new GoogleApiClient();
$calendar = new CalendarService($events, $sources, new CalendarSourceService($sources, new CalendarSourceCipher($config), new IcalFetcher(), new IcalParser()),
    new GoogleCalendarService(new GoogleCalendarRepository($database), new GoogleOAuthService(new GoogleOAuthRepository($database), $secret, $client), $client, $secret),
    $members, new CalendarRecurrenceExpander($clock), new BirthdayEventFactory());
$taskRepository = new TaskRepository($database); $taskService = new TaskService($taskRepository, $members);
$planner = new PlannerRepository($database); $holidays = new HolidayRepository($database); $school = new SchoolRepository($database);
$places = new PlannerPlaceService($planner, $members);
$weeks = new PlannerWeekService($calendar, $taskRepository, new SchoolService($school, $members), $holidays, $members, $planner, $places, $clock);
$magnets = new PlannerMagnetService($calendar, $events, new PlannerTaskService($taskService, $taskRepository), $clock);

/** „Datum Abschnitt Titel“ je Magnet, so liest sich jede Prüfung wie der Planer. */
$hanging = static fn (string $week, string $list = 'magnets', ?array $viewer = null, bool $wall = false): array => array_map(
    static fn (array $item): string => trim($item['date'] . ' ' . ($item['dayPart'] ?? 'DAY') . ' ' . $item['title'] . ' ' . $item['time']),
    $weeks->week($viewer ?? $alex, $week, $wall)[$list]
);
$find = static function (string $week, string $title) use ($weeks, $alex): array {
    foreach (array_merge($weeks->week($alex, $week)['magnets'], $weeks->week($alex, $week)['ribbons']) as $item) { if ($item['title'] === $title) { return $item; } }
    plannerCheck(false, $title . ' hängt nicht in der Woche ' . $week . '.'); return [];
};
$football = ['icon' => '⚽', 'group' => 'sport', 'title' => 'Fußball', 'memberIds' => [$kim['id']]];

// Die Woche beginnt am Montag und weiß, was heute ist. Geburtstage sind ein Band.
$week = $weeks->week($alex);
plannerCheck($week['today'] === '2026-12-18' && $week['weekStart'] === '2026-12-14' && count($week['people']) === 3, 'Woche oder Familie stimmt nicht.');
plannerCheck($week['ribbons'][0]['kind'] === 'BIRTHDAY' && $week['ribbons'][0]['date'] === '2026-12-16' && $week['ribbons'][0]['until'] === '2026-12-16', 'Der Geburtstag fehlt als Band.');

// Anheften ohne Uhrzeit: ganztägig, mit Tagesabschnitt, ohne nächtliche Erinnerung.
$magnets->pin($football + ['date' => '2026-12-19', 'dayPart' => 'AFTERNOON'], $alex);
plannerCheck($hanging('2026-12-14') === ['2026-12-19 AFTERNOON Fußball'], 'Anheften ohne Uhrzeit ging schief.');
$single = $find('2026-12-14', 'Fußball');
$stored = $events->findEvent($single['ref']);
plannerCheck($stored !== null && $stored->allDay && $stored->reminderOffsets === [] && $stored->icon === '⚽' && $single['editable'], 'Der Termin im Kalender passt nicht zum Magneten.');

// Uhrzeit dazu: Der Abschnitt ergibt sich von selbst, erinnert wird zwei Stunden vorher.
$magnets->change($single['ref'], $football + ['from' => '2026-12-19', 'date' => '2026-12-18', 'time' => '18:30'], $alex);
plannerCheck($hanging('2026-12-14') === ['2026-12-18 EVENING Fußball 18:30'], 'Ändern auf Uhrzeit ging schief.');
plannerCheck($events->findEvent($single['ref'])?->reminderOffsets === [120], 'Mit Uhrzeit fehlt die Erinnerung.');

// Umhängen behält die Uhrzeit, Abnehmen entfernt den Termin.
$magnets->move($single['ref'], ['from' => '2026-12-18', 'date' => '2026-12-15', 'dayPart' => 'MORNING'], $alex);
plannerCheck($hanging('2026-12-14') === ['2026-12-15 EVENING Fußball 18:30'], 'Umhängen ging schief.');
$magnets->remove($single['ref'], '2026-12-15', false, $alex);
plannerCheck($hanging('2026-12-14') === [], 'Abnehmen ging schief.');

// Jede Woche montags 16 Uhr bleibt 16 Uhr, auch nach der Umstellung auf Sommerzeit.
$magnets->pin($football + ['date' => '2026-12-14', 'time' => '16:00', 'weekly' => true], $alex);
$series = $find('2026-12-14', 'Fußball');
plannerCheck($series['repeat'] === 'WEEKLY' && $hanging('2026-12-21') === ['2026-12-21 AFTERNOON Fußball 16:00'] && $hanging('2027-04-05') === ['2027-04-05 AFTERNOON Fußball 16:00'], 'Die Serie verrutscht.');
// Ganztägige Serien bleiben an ihrem Wochentag, obwohl Mitternacht in Weltzeit noch der Vortag ist.
$magnets->pin(['icon' => '🧁', 'group' => 'freizeit', 'title' => 'Backen', 'memberIds' => [$alex['id']], 'date' => '2026-12-17', 'dayPart' => 'EVENING', 'weekly' => true], $alex);
plannerCheck(in_array('2026-12-24 EVENING Backen', $hanging('2026-12-21'), true), 'Eine ganztägige Serie rutscht auf den Folgetag.');
$magnets->remove($find('2026-12-14', 'Backen')['ref'], '2026-12-17', true, $alex);
plannerCheck(count($hanging('2026-12-21')) === 1, '„Immer“ am ersten Tag muss die ganze Serie entfernen.');

// Ein Tag fällt aus, ein Tag wandert, der Rest der Serie bleibt.
$magnets->remove($series['ref'], '2026-12-21', false, $alex);
plannerCheck($hanging('2026-12-21') === [] && count($hanging('2026-12-28')) === 1, '„Nur diesen Tag“ ging schief.');
$calendar->skipDay($series['ref'], '2026-12-21', $alex, false);
plannerCheck(count($hanging('2026-12-21')) === 1, 'Ein ausgefallener Tag lässt sich nicht zurückholen.');
$magnets->move($series['ref'], ['from' => '2026-12-21', 'date' => '2026-12-23'], $alex);
plannerCheck($hanging('2026-12-21') === ['2026-12-23 AFTERNOON Fußball 16:00'] && $hanging('2026-12-28') === ['2026-12-28 AFTERNOON Fußball 16:00'], 'Aus der Serie darf nur ein Tag wandern.');

// Die ganze Serie wechselt den Wochentag, danach endet sie. Vergangene Wochen bleiben stehen.
$magnets->change($series['ref'], $football + ['from' => '2026-12-28', 'date' => '2026-12-29', 'time' => '17:00', 'weekly' => true], $alex);
plannerCheck($hanging('2026-12-28') === ['2026-12-29 AFTERNOON Fußball 17:00'] && $hanging('2027-01-04') === ['2027-01-05 AFTERNOON Fußball 17:00'], 'Die Serie wechselt den Wochentag nicht.');
$magnets->remove($series['ref'], '2027-01-05', true, $alex);
plannerCheck(count($hanging('2026-12-28')) === 1 && $hanging('2027-01-04') === [], '„Immer“ muss ab diesem Tag gelten.');
$magnets->change($series['ref'], $football + ['from' => '2026-12-29', 'date' => '2026-12-30', 'time' => '17:00', 'weekly' => false], $alex);
plannerCheck($hanging('2026-12-28') === ['2026-12-30 AFTERNOON Fußball 17:00'] && count($hanging('2026-12-14')) === 1, 'Aus der Serie wurde kein einzelner Termin.');

// Überraschung: Eltern sehen den Zirkus, Kinder und die Wand nicht. Nichts davon darf durchsickern.
$magnets->pin(['icon' => '🎪', 'group' => 'freizeit', 'title' => 'Zirkus', 'memberIds' => [$kim['id'], $sam['id']], 'date' => '2027-02-06', 'time' => '18:00', 'surprise' => true], $alex);
plannerCheck($find('2027-02-01', 'Zirkus')['surprise'] && !$find('2027-02-01', 'Zirkus')['hidden'], 'Eltern müssen die Überraschung sehen.');
$wall = $weeks->week($alex, '2027-02-01', true);
plannerCheck($wall['magnets'][0]['title'] === 'Überraschung' && $wall['magnets'][0]['icon'] === null && $wall['magnets'][0]['hidden'] && !str_contains((string) json_encode($wall, JSON_UNESCAPED_UNICODE), 'Zirkus'), 'Die Wand verrät die Überraschung.');
$range = ['2027-02-06T00:00:00Z', '2027-02-07T00:00:00Z'];
plannerCheck(!str_contains((string) json_encode($calendar->events($range[0], $range[1], $kim), JSON_UNESCAPED_UNICODE), 'Zirkus'), 'Der Kalender verrät Kindern die Überraschung.');
plannerCheck($calendar->events($range[0], $range[1], $sam)[0]['title'] === 'Zirkus' && $calendar->events($range[0], $range[1], $sam, true)[0]['title'] === 'Überraschung', 'Erwachsene und Wand sehen das Falsche.');

// Ein neuer Titel aus dem Kalender nimmt das alte Bild mit weg, der Tagesabschnitt bleibt.
$magnets->pin(['icon' => '🎳', 'group' => 'freizeit', 'title' => 'Bowling', 'memberIds' => [$alex['id']], 'date' => '2027-02-09', 'dayPart' => 'EVENING'], $alex);
$bowling = $find('2027-02-08', 'Bowling')['ref'];
$calendar->update($bowling, ['title' => 'Zahnarzt'], $alex);
plannerCheck($events->findEvent($bowling)?->icon === null && $events->findEvent($bowling)?->dayPart === 'EVENING', 'Das alte Bild bleibt am neuen Titel hängen.');
// Private Termine: für andere Eltern verdeckt, an der Wand für alle.
$calendar->update($bowling, ['isPrivate' => true], $alex);
$seen = $weeks->week($sam, '2027-02-08')['magnets'][0];
plannerCheck($seen['hidden'] && !$seen['editable'] && $seen['title'] === 'Privater Termin' && $weeks->week($alex, '2027-02-08', true)['magnets'][0]['hidden'], 'Ein privater Termin ist nicht verdeckt.');
try { $magnets->move($bowling, ['from' => '2027-02-09', 'date' => '2027-02-10'], $sam); plannerCheck(false, 'Fremde private Termine dürfen nicht wandern.'); }
catch (AppException $error) { plannerCheck($error->statusCode() === 403, 'Falscher Fehler beim Umhängen.'); }

// Mehrtägiges ist ein Band, eine Übernachtung bleibt ein Magnet.
$calendar->create(['calendarId' => $calendarId, 'title' => 'Ferienhaus', 'startsAt' => '2027-02-15T23:00:00Z', 'endsAt' => '2027-02-18T23:00:00Z', 'allDay' => true, 'memberIds' => [$alex['id']]], $alex);
$calendar->create(['calendarId' => $calendarId, 'title' => 'Übernachten', 'startsAt' => '2027-02-19T17:00:00Z', 'endsAt' => '2027-02-20T08:00:00Z', 'allDay' => false, 'memberIds' => [$kim['id']]], $alex);
$ribbon = $find('2027-02-15', 'Ferienhaus');
plannerCheck([$ribbon['date'], $ribbon['until'], $ribbon['dayPart']] === ['2027-02-16', '2027-02-18', null] && $hanging('2027-02-15') === ['2027-02-19 EVENING Übernachten 18:00'], 'Band und Magnet sind vertauscht.');

// Aufgaben aus dem Kasten sind echte Aufgaben und stehen auch an den nächsten Tagen.
$magnets->pin(['icon' => '🗑️', 'group' => 'aufgaben', 'title' => 'Müll rausbringen', 'memberIds' => [$kim['id']], 'date' => '2027-03-03', 'dayPart' => 'EVENING', 'weekly' => true, 'asTask' => true], $alex);
plannerCheck($hanging('2027-03-01') === ['2027-03-03 EVENING Müll rausbringen'] && $hanging('2027-03-08') === ['2027-03-10 EVENING Müll rausbringen'], 'Die Aufgabe hängt nicht im Planer.');
$task = $find('2027-03-01', 'Müll rausbringen');
plannerCheck($task['kind'] === 'TASK' && $taskRepository->find($task['ref'])?->assignedMemberId === $kim['id'], 'Es wurde keine echte Aufgabe angelegt.');
$magnets->move($task['ref'], ['from' => '2027-03-03', 'date' => '2027-03-05', 'dayPart' => 'MORNING'], $alex);
plannerCheck($hanging('2027-03-01') === ['2027-03-05 MORNING Müll rausbringen'] && $hanging('2027-03-08') === ['2027-03-12 MORNING Müll rausbringen'], 'Die Aufgabe wandert nicht.');
$taskService->complete($task['ref'], $kim);
$done = $weeks->week($alex, '2027-03-01')['magnets'][0];
plannerCheck($done['done'] && !$done['editable'] && $hanging('2027-03-08') === ['2027-03-12 MORNING Müll rausbringen'], 'Nach dem Erledigen fehlt die nächste Aufgabe.');

// „Wer ist wo?“: übliche Woche, einzelner Tag, Stundenplan, Ferien und Feiertage.
$whereabouts = static fn (string $week): array => array_map(static fn (array $entry): string => substr($entry['date'], 5) . ' ' . $entry['place'] . rtrim(' ' . $entry['until']), array_values(array_filter($weeks->week($alex, $week)['places'], static fn (array $entry): bool => in_array($entry['memberId'], [$sam['id'], $kim['id']], true))));
foreach (['08:00|08:45', '11:30|13:00'] as $index => $lesson) {
    [$starts, $ends] = explode('|', $lesson);
    $school->createLesson(['uuid' => "99999999-9999-4999-8999-99999999999{$index}", 'member_uuid' => $kim['id'], 'subject' => 'Mathe', 'weekday' => 1, 'starts_at' => $starts, 'ends_at' => $ends, 'room' => '', 'teacher' => '', 'color' => '#345B48', 'created_by_member_uuid' => $alex['id'], 'created_at' => $now, 'updated_at' => $now]);
}
$places->set(['memberId' => $sam['id'], 'date' => '2027-05-04', 'place' => 'WORK', 'weekly' => true]);
plannerCheck($whereabouts('2027-05-03') === ['05-03 SCHOOL 13:00', '05-04 WORK'], 'Stundenplan oder übliche Woche fehlt.');
$places->set(['memberId' => $sam['id'], 'date' => '2027-05-04', 'place' => null]);
$places->set(['memberId' => $kim['id'], 'date' => '2027-05-03', 'place' => 'SICK']);
plannerCheck($whereabouts('2027-05-03') === ['05-03 SICK'] && $whereabouts('2027-05-10') === ['05-10 SCHOOL 13:00', '05-11 WORK'], 'Ein einzelner Tag muss die Woche schlagen.');
$places->set(['memberId' => $sam['id'], 'date' => '2027-05-25', 'place' => 'HOME', 'weekly' => true, 'weekdays' => [3, 5]]);
plannerCheck($whereabouts('2027-05-24') === ['05-24 SCHOOL 13:00', '05-25 WORK', '05-26 HOME', '05-28 HOME'], 'Mehrere Wochentage auf einmal gehen nicht.');
$places->set(['memberId' => $sam['id'], 'date' => '2027-05-24', 'place' => null, 'weekly' => true, 'weekdays' => [3, 5]]);
$day = static fn (string $uid, string $title, string $from, string $to): array => ['uuid' => $uid, 'title' => $title, 'description' => null, 'location' => null, 'starts_at' => $from . 'T00:00:00Z', 'ends_at' => $to . 'T00:00:00Z', 'all_day' => 1, 'is_private' => 0];
$holidays->save('DE-BE', 'Berlin', true, true, $alex['id'], ['PUBLIC' => [$day('p1', 'Feiertag', '2027-05-18', '2027-05-19')], 'SCHOOL' => [$day('s1', 'Pfingstferien', '2027-05-17', '2027-05-22')]], '2027-01-01', '2027-12-31');
plannerCheck($whereabouts('2027-05-17') === [], 'In den Ferien ist keine Schule, am Feiertag keine Arbeit.');
plannerCheck(array_column($weeks->week($alex, '2027-05-17')['ribbons'], 'kind') === ['SCHOOL_HOLIDAY', 'PUBLIC'] && $weeks->week($alex, '2027-05-17')['ribbons'][0]['until'] === '2027-05-21', 'Ferien und Feiertag fehlen als Band.');

// Offene Hausaufgaben hängen am Tag der Abgabe, je Kind ein Magnet.
foreach (['Mathe', 'Deutsch'] as $index => $subject) {
    $school->createItem(['uuid' => "88888888-8888-4888-8888-88888888888{$index}", 'member_uuid' => $kim['id'], 'item_type' => 'HOMEWORK', 'subject' => $subject, 'title' => 'Seite 12', 'description' => null, 'due_date' => '2027-06-02', 'created_by_member_uuid' => $alex['id'], 'created_at' => $now, 'updated_at' => $now]);
}
plannerCheck($hanging('2027-05-31')[0] === '2027-06-02 MORNING Hausaufgabe Deutsch, Mathe' && $weeks->week($alex, '2027-05-31')['magnets'][0]['kind'] === 'SCHOOL', 'Hausaufgaben hängen nicht gebündelt.');

// Eigene Magnete bleiben im Kasten, an der Wand gibt es keinen Kasten.
$planner->addMagnet('familie', '🐔', 'Hühner besuchen', $alex['id']);
$own = $weeks->week($alex)['ownMagnets'];
plannerCheck(count($own) === 1 && $own[0]['title'] === 'Hühner besuchen' && $weeks->week($alex, '', true)['ownMagnets'] === [], 'Der eigene Magnet fehlt im Kasten.');
plannerCheck($planner->archiveMagnet($own[0]['id']) && $weeks->week($alex)['ownMagnets'] === [], 'Der eigene Magnet geht nicht wieder weg.');

// Unsinn wird abgelehnt.
foreach ([['icon' => '<b>'], ['group' => 'quatsch'], ['date' => '2027-02-30'], ['time' => '25:00'], ['title' => 'x'], ['memberIds' => []]] as $wrong) {
    try { $magnets->pin($wrong + $football + ['date' => '2027-07-01'], $alex); plannerCheck(false, 'Angenommen: ' . json_encode($wrong)); }
    catch (AppException $error) { plannerCheck($error->statusCode() === 422, 'Falscher Fehler für ' . json_encode($wrong)); }
}
echo "Planner smoke test passed.\n";
