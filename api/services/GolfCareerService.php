<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Core\AppException;
use FamilyHub\Core\HouseholdClock;
use FamilyHub\Core\Transaction;
use FamilyHub\Repositories\GolfCareerRepository;
use PDO;

/**
 * Münzen verdienen und ausgeben. Die Geräte melden, was gespielt wurde, der Server rechnet die Belohnung aus und zählt
 * jede Meldung nur einmal. Golfmünzen gibt es nur hier: mit Sternen und Schätzen der Familie haben sie nichts zu tun.
 */
final class GolfCareerService
{
    private const MAX_EVENTS = 40;
    private const MAX_ITEMS = 99;
    /** Münzen für 0 bis 3 Sterne. */
    private const STROKE_COINS = [5, 10, 20, 30];
    private const NEAR_COINS = [5, 8, 12, 18];
    /** Für alle, die zusammen zu Ende gespielt haben, egal wer gewinnt. */
    private const TOGETHER_COINS = 15;
    /** So viele Münzen bringt ein perfekter Treffer in einer Serie höchstens (play/streaks.ts). */
    private const COMBO_COINS = 5;
    /** Was ein Gerät aus einem Abschnitt meldet, jeweils mit dem größten glaubhaften Wert. */
    private const TALLY = ['perfect' => 20, 'boosts' => 20, 'long' => 400, 'putt' => 80, 'knocks' => 20, 'ice' => 20, 'combo' => 99, 'bonus' => 100, 'bare' => 1];

    public function __construct(private PDO $database, private GolfCareerRepository $careers, private GameAccessService $access, private GolfBoardService $boards, private HouseholdClock $clock) {}

    /** @param array{id: string, role: string} $actor @return array<string, mixed> */
    public function show(array $actor): array
    {
        $this->access->assertMayPlay($actor, 'golf');
        return $this->view($this->career($actor['id']));
    }

    /** Meldungen eines Geräts, auch mehrere auf einmal nach einer Netzpause. @param array{id: string, role: string} $actor @param array<string, mixed> $input @return array<string, mixed> */
    public function record(array $actor, array $input): array
    {
        $this->access->assertMayPlay($actor, 'golf');
        $events = $input['events'] ?? null;
        if (!is_array($events) || $events === [] || count($events) > self::MAX_EVENTS) { throw $this->invalid(); }
        return Transaction::immediate($this->database, function () use ($actor, $events): array {
            $career = $this->career($actor['id']);
            $news = [];
            $now = time();
            foreach ($events as $event) {
                $key = is_array($event) ? $event['key'] ?? null : null;
                if (!is_string($key) || preg_match('/^[a-z0-9-]{4,60}$/D', $key) !== 1) { throw $this->invalid(); }
                $counts = match ($event['type'] ?? null) {
                    'item' => $this->readItem($event),
                    'leg' => $this->readLeg($event),
                    'round' => ['together' => 1],
                    default => throw $this->invalid(),
                };
                if (!$this->careers->note($actor['id'], $key, $now)) { continue; }
                if ($event['type'] === 'item') { $career['items'][$counts] = max(0, ($career['items'][$counts] ?? 0) - 1); continue; }
                if ($event['type'] === 'round') { $this->reward($career, self::TOGETHER_COINS, 'Zusammen gespielt', $news); }
                else { $this->rewardLeg($career, $event, $counts['bonus'] ?? 0, $news); }
                unset($counts['bonus']);
                $career['stats'] = GolfTasks::add($career['stats'], $counts);
                $career['today'] = GolfTasks::add($career['today'], $counts);
                if ($event['type'] === 'leg') { $this->rank($actor['id'], $career, $event, $now, $news); }
            }
            $this->settle($career, $news);
            $this->careers->save($actor['id'], $career);
            $this->careers->forget($now);
            return array_merge($this->view($career), ['news' => $news]);
        });
    }

    /** @param array{id: string, role: string} $actor @param array<string, mixed> $input @return array<string, mixed> */
    public function buy(array $actor, array $input): array
    {
        $this->access->assertMayPlay($actor, 'golf');
        $id = is_string($input['id'] ?? null) ? $input['id'] : '';
        $price = GolfCatalog::price($id) ?? throw new AppException('NOT_FOUND', 'Das gibt es im Laden nicht.', 404);
        return Transaction::immediate($this->database, function () use ($actor, $id, $price): array {
            $career = $this->career($actor['id']);
            $piece = GolfCatalog::PIECES[$id] ?? null;
            if ($piece !== null && in_array($id, $career['owned'], true)) { throw new AppException('ALREADY_OWNED', 'Das gehört dir schon.', 409); }
            if ($piece === null && ($career['items'][$id] ?? 0) >= self::MAX_ITEMS) { throw new AppException('BAG_FULL', 'Davon passt nichts mehr in den Beutel.', 409); }
            if ($career['coins'] < $price) { throw new AppException('TOO_EXPENSIVE', 'Dafür reichen deine Münzen noch nicht.', 409); }
            $career['coins'] -= $price;
            if ($piece === null) { $career['items'][$id] = ($career['items'][$id] ?? 0) + 1; }
            // Neue Kleidung sitzt sofort, deshalb kauft man sie ja
            else { $career['owned'][] = $id; $career['worn'][$piece[0]] = $id; }
            $this->careers->save($actor['id'], $career);
            return $this->view($career);
        });
    }

    /** @param array{id: string, role: string} $actor @param array<string, mixed> $input @return array<string, mixed> */
    public function wear(array $actor, array $input): array
    {
        $this->access->assertMayPlay($actor, 'golf');
        $worn = GolfCatalog::wear($input['worn'] ?? []);
        return Transaction::immediate($this->database, function () use ($actor, $worn): array {
            $career = $this->career($actor['id']);
            $career['worn'] = array_intersect($worn, $career['owned']);
            $this->careers->save($actor['id'], $career);
            return $this->view($career);
        });
    }

    /** Stand der Person, am neuen Tag mit frischen Aufgaben. @return array<string, mixed> */
    private function career(string $memberId): array
    {
        $day = $this->clock->today();
        $career = $this->careers->find($memberId) ?? [
            'coins' => GolfCatalog::GIFT_COINS, 'items' => GolfCatalog::GIFT_ITEMS, 'owned' => [], 'worn' => [], 'stats' => [], 'earned' => [],
            'day' => $day, 'today' => [], 'today_done' => [],
        ];
        return $career['day'] === $day ? $career : array_merge($career, ['day' => $day, 'today' => [], 'today_done' => []]);
    }

    /** Geschaffte Aufgaben und Erfolge gutschreiben, jede genau einmal. @param array<string, mixed> $career @param list<array{text: string, coins: int}> $news */
    private function settle(array &$career, array &$news): void
    {
        foreach (GolfTasks::daily($career['day'], $career['today'], $career['today_done']) as $task) {
            if ($task['done'] || $task['have'] < $task['goal']) { continue; }
            $career['today_done'][] = $task['id'];
            $this->reward($career, $task['coins'], "Aufgabe geschafft: {$task['text']}", $news);
        }
        foreach (GolfTasks::earned($career['stats'], $career['earned']) as $entry) {
            if ($entry['done'] || $entry['have'] < $entry['goal']) { continue; }
            $career['earned'][] = $entry['id'];
            $this->reward($career, $entry['coins'], "Erfolg: {$entry['name']}", $news);
        }
    }

    /** Bahn, Kunststücke und Serie. Wer ohne Zielhilfe spielt, bekommt Bahn und Kunststücke doppelt. @param array<string, mixed> $career @param array<string, mixed> $event schon geprüft @param list<array{text: string, coins: int}> $news */
    private function rewardLeg(array &$career, array $event, int $bonus, array &$news): void
    {
        $earned = [['text' => 'Bahn gespielt', 'coins' => $this->coins($event)], ...GolfFeats::rewards($event['tally']['feats'] ?? [])];
        if ($this->bare($event)) { $earned[] = ['text' => 'Ohne Zielhilfe: doppelt', 'coins' => array_sum(array_column($earned, 'coins'))]; }
        if ($bonus > 0) { $earned[] = ['text' => 'Perfekt-Serie', 'coins' => $bonus]; }
        foreach ($earned as ['text' => $text, 'coins' => $coins]) { $this->reward($career, $coins, $text, $news); }
    }

    /** Bestwerte für die Familie. @param array<string, mixed> $career @param array<string, mixed> $event schon geprüft @param list<array{text: string, coins: int}> $news */
    private function rank(string $memberId, array &$career, array $event, int $now, array &$news): void
    {
        $values = array_intersect_key($career['stats'], GolfBoardService::METERS);
        if ($event['mode'] === 'stroke' && $event['holed']) { $values[$event['hole']] = $event['strokes']; }
        foreach (array_filter($values) as $board => $value) {
            $mine = !isset(GolfBoardService::METERS[$board]) || $value === ($event['tally'][$board] ?? 0);
            $beaten = $this->boards->enter($memberId, $board, $value, $mine && $this->bare($event), $now);
            if ($beaten !== null) { $this->reward($career, GolfBoardService::RECORD_COINS, "Familienrekord: {$beaten}", $news); }
        }
    }

    /** @param array<string, mixed> $event */
    private function bare(array $event): bool { return ($event['tally']['bare'] ?? 0) === 1; }

    /** @param array<string, mixed> $career @param list<array{text: string, coins: int}> $news */
    private function reward(array &$career, int $coins, string $text, array &$news): void
    {
        $career['coins'] += $coins;
        $news[] = ['text' => $text, 'coins' => $coins];
    }

    /** @param array<string, mixed> $event */
    private function readItem(array $event): string
    {
        if (!in_array($event['item'] ?? null, GolfCatalog::ITEMS, true)) { throw $this->invalid(); }
        return $event['item'];
    }

    /** Aus einem gespielten Abschnitt die Zähler für Aufgaben und Erfolge. @param array<string, mixed> $event @return array<string, int> */
    private function readLeg(array $event): array
    {
        $hole = GolfHoles::HOLES[is_string($event['hole'] ?? null) ? $event['hole'] : ''] ?? throw $this->invalid();
        $strokes = $this->whole($event['strokes'] ?? null, 1, GolfHoles::LIMIT);
        $far = $event['far'] ?? null;
        if (!in_array($event['mode'] ?? null, GolfHoles::MODES, true) || !is_bool($event['holed'] ?? null) || (!is_int($far) && !is_float($far)) || $far < 0 || $far > GolfHoles::OUT) { throw $this->invalid(); }
        $counts = $event['mode'] === 'stroke' ? ['holes' => 1] : [];
        foreach (self::TALLY as $key => $most) { $counts[$key] = $this->whole($event['tally'][$key] ?? 0, 0, $most); }
        $feats = GolfFeats::read($event['tally']['feats'] ?? [], $strokes, $event['holed']);
        if ($feats === null || $counts['bonus'] > $counts['perfect'] * self::COMBO_COINS) { throw $this->invalid(); }
        $counts += GolfFeats::counts($feats);
        if ($event['mode'] === 'near') { $done = ['close' => $far < 10, 'spot' => $far < 2]; }
        else { $done = ['par' => $strokes <= $hole['par'], 'birdie' => $strokes < $hole['par'], 'ace' => $strokes === 1, $event['hole'] => true]; }
        // Ohne Zielhilfe zählt nur eine geschaffte Bahn
        $counts['bare'] = $event['mode'] === 'stroke' && $event['holed'] ? $counts['bare'] : 0;
        $done['master'] = $counts['bare'] === 1 && $strokes < $hole['par'];
        if ($event['mode'] === 'stroke' && !$event['holed']) { $done = []; }
        return array_filter($counts + array_map('intval', $done));
    }

    /** @param array<string, mixed> $event schon geprüft */
    private function coins(array $event): int
    {
        ['strokes' => $strokes, 'holed' => $holed, 'far' => $far] = $event;
        // Wie starsNear und starsOf in model/round.ts
        if ($event['mode'] === 'near') { return self::NEAR_COINS[$far < 5 ? 3 : ($far < 12 ? 2 : ($far < 25 ? 1 : 0))] + ($holed ? GolfFeats::FEATS['ace'][1] : 0); }
        $par = GolfHoles::HOLES[$event['hole']]['par'];
        return self::STROKE_COINS[!$holed ? 0 : ($strokes < $par ? 3 : ($strokes === $par ? 2 : 1))] + ($holed && $strokes === 1 ? GolfFeats::FEATS['ace'][1] : 0);
    }

    private function whole(mixed $value, int $min, int $max): int
    {
        if (!is_int($value) || $value < $min || $value > $max) { throw $this->invalid(); }
        return $value;
    }

    /** @param array<string, mixed> $career @return array<string, mixed> */
    private function view(array $career): array
    {
        return [
            'coins' => $career['coins'], 'items' => (object) $career['items'], 'owned' => $career['owned'], 'worn' => (object) $career['worn'],
            'shop' => GolfCatalog::shop(),
            'tasks' => GolfTasks::daily($career['day'], $career['today'], $career['today_done']),
            'earned' => GolfTasks::earned($career['stats'], $career['earned']),
        ];
    }

    private function invalid(): AppException { return new AppException('VALIDATION_ERROR', 'Diese Meldung vom Golfplatz ist unvollständig.', 422); }
}
