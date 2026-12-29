<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Core\AppException;

/**
 * Windinsel Golf für 2 bis 4 Personen, reihum über eine Bahn, über alle oder als „Nah ran“. Den Ballflug rechnen die
 * Geräte: gleicher Boden und gleicher Schlag ergeben den gleichen Flug (src/features/games/golf/model/). Der Server hält
 * fest, wer dran ist, wo jeder Ball liegt und was gezählt ist, und reicht die letzten Schläge zum Nachspielen weiter.
 */
final class GolfRules implements OnlineGame
{
    /** Figuren wie in src/features/games/golf/golfer/looks.ts */
    public const LOOKS = ['miriam', 'jonas', 'paul', 'lina'];
    /** So viele Schläge kann ein Gerät nachholen, das kurz weg war. */
    private const RECENT = 6;
    private const CLUBS = 4;
    /** Grüße wie in model/emotes.ts: feste Bilder, keine eigenen Texte. So viele bleiben für die anderen Geräte liegen. */
    public const EMOTES = ['winken', 'lachen', 'klatschen', 'staunen', 'aergern'];
    private const HEARD = 8;
    /** Turbo und Spezialschläge (model/boost.ts) und Helfer (model/items.ts). Leer heißt: ohne. */
    public const BOOSTS = ['', 'turbo', 'super', 'tomahawk', 'cobra', 'spike', 'drall', 'links', 'rechts', 'eis'];
    /** Turbo-Ladung: am Anfang ein Feld von dreien. */
    private const CHARGE = 4;
    private const FULL = 12;

    public function maxPlayers(): int { return 4; }

    public function options(array $input): array
    {
        $mode = $input['mode'] ?? 'stroke';
        $holes = $input['holes'] ?? ['muehlenbucht'];
        if (!in_array($mode, GolfHoles::MODES, true) || !GolfHoles::playable($holes)) { throw $this->invalid('Diese Bahn gibt es nicht.'); }
        return ['mode' => $mode, 'holes' => $holes];
    }

    public function label(array $options): string { return GolfHoles::text($options['mode'], $options['holes']); }

    public function start(array $options, array $order): array
    {
        $kept = is_array($options['looks'] ?? null) ? $options['looks'] : [];
        $free = array_values(array_diff(self::LOOKS, $kept));
        $looks = [];
        $chosen = [];
        foreach ($order as $id) {
            $chosen[] = isset($kept[$id]);
            $looks[] = $kept[$id] ?? array_shift($free);
        }
        $first = array_search($options['starter'] ?? null, $order, true);
        $state = [
            'game' => random_int(1, 2_000_000_000),
            'mode' => $options['mode'],
            'holes' => $options['holes'],
            'order' => $order,
            'looks' => $looks,
            'chosen' => $chosen,
            'wears' => array_map(static fn (string $id): array => $options['wears'][$id] ?? [], $order),
            'turn' => $first === false ? random_int(0, count($order) - 1) : $first,
            'moves' => 0,
            'card' => [],
            'last' => null,
            'recent' => [],
            'emotes' => [],
            'finished' => false,
        ];
        $this->tee($state, 0, array_fill(0, count($order), self::CHARGE));
        return $state;
    }

    /** Alle an ihren Platz, neuer Wind. Die Turbo-Ladung kommt von Bahn zu Bahn mit. @param array<string, mixed> $state @param list<int> $charges */
    private function tee(array &$state, int $number, array $charges): void
    {
        $leg = GolfHoles::legs($state['mode'], $state['holes'])[$number];
        $angle = random_int(0, 6283) / 1000;
        $force = random_int(100, 400) / 100;
        $state['leg'] = $number;
        $state['from'] = $state['moves'];
        $state['wind'] = ['x' => round(cos($angle) * $force, 3), 'z' => round(sin($angle) * $force, 3)];
        $state['lies'] = array_map(static fn (int $charge): array => ['x' => $leg['x'], 'z' => $leg['z'], 'strokes' => 0, 'over' => false, 'holed' => false, 'careful' => false, 'charge' => $charge, 'far' => GolfHoles::OUT], $charges);
    }

    /** Gleiche Bahnen, alle behalten Figur und Kleidung, und wer gewonnen hat, schlägt zuerst ab. */
    public function rematch(array $last): array
    {
        $looks = [];
        $wears = [];
        foreach ($last['order'] ?? [] as $seat => $id) {
            if ($last['chosen'][$seat]) { $looks[$id] = $last['looks'][$seat]; $wears[$id] = $last['wears'][$seat]; }
        }
        $winners = $this->winners($last);
        return ['mode' => $last['mode'], 'holes' => $last['holes'], 'looks' => $looks, 'wears' => $wears, 'starter' => $winners === [] ? null : $last['order'][$winners[0]]];
    }

    public function act(array &$state, string $memberId, array $action): void
    {
        $seat = array_search($memberId, $state['order'], true);
        if ($state['finished'] || $seat === false) { throw new AppException('GAME_FINISHED', 'Das Spiel ist schon vorbei.', 409); }
        switch ($action['type'] ?? '') {
            case 'look': $this->look($state, $seat, $action); break;
            case 'stroke': $this->stroke($state, $seat, $action); break;
            case 'emote': $this->emote($state, $seat, $action); break;
            default: throw $this->invalid('Diesen Zug gibt es nicht.');
        }
    }

    public function view(array $state): array
    {
        $winners = $state['finished'] ? $this->winners($state) : [];
        $turn = $state['finished'] ? null : $state['order'][$state['turn']];
        unset($state['turn']);
        // Runden von vor dem Update kennen noch keine Grüße
        return array_merge(['emotes' => []], $state, ['turnId' => $turn, 'winnerId' => count($winners) === 1 ? $state['order'][$winners[0]] : null]);
    }

    /**
     * Figur und Kleidung wählen, solange der eigene erste Schlag aussteht. Jede Figur gibt es nur einmal: wer zuerst wählt, bekommt sie.
     *
     * @param array<string, mixed> $state @param array<string, mixed> $action
     */
    private function look(array &$state, int $seat, array $action): void
    {
        $who = $action['who'] ?? null;
        if (!in_array($who, self::LOOKS, true)) { throw $this->invalid('Diese Figur gibt es nicht.'); }
        if ($state['leg'] > 0 || $state['lies'][$seat]['strokes'] > 0) { return; }
        $holder = array_search($who, $state['looks'], true);
        if ($holder === false || !$state['chosen'][$holder]) {
            if ($holder !== false) { $state['looks'][$holder] = $state['looks'][$seat]; }
            $state['looks'][$seat] = $who;
        }
        $state['chosen'][$seat] = true;
        $state['wears'][$seat] = GolfCatalog::wear($action['wear'] ?? []);
    }

    /** Kurz grüßen darf man immer, auch wenn andere dran sind. Am Spiel ändert das nichts. @param array<string, mixed> $state @param array<string, mixed> $action */
    private function emote(array &$state, int $seat, array $action): void
    {
        if (!in_array($action['emote'] ?? null, self::EMOTES, true)) { throw $this->invalid('Diesen Gruß gibt es nicht.'); }
        $emotes = $state['emotes'] ?? [];
        $last = $emotes === [] ? 0 : $emotes[count($emotes) - 1]['n'];
        $emotes[] = ['n' => $last + 1, 'seat' => $seat, 'emote' => $action['emote']];
        $state['emotes'] = array_slice($emotes, -self::HEARD);
    }

    /** @param array<string, mixed> $state @param array<string, mixed> $action */
    private function stroke(array &$state, int $seat, array $action): void
    {
        if ($state['turn'] !== $seat) { throw new AppException('NOT_YOUR_TURN', 'Du bist gerade nicht dran.', 409); }
        // Kam ein Schlag schon an und nur die Antwort ging verloren, zählt er beim erneuten Senden nicht doppelt.
        if (($action['n'] ?? null) !== $state['moves'] + 1) { throw new AppException('OUTDATED', 'Dieser Schlag ist schon gezählt.', 409); }
        $stroke = $this->readStroke(is_array($action['stroke'] ?? null) ? $action['stroke'] : []);
        $legs = GolfHoles::legs($state['mode'], $state['holes']);
        $lie = $this->readLie(is_array($action['lie'] ?? null) ? $action['lie'] : [], $state['lies'][$seat], $legs[$state['leg']]);
        $state['lies'][$seat] = $lie;
        $state['moves']++;
        $state['recent'][] = ['n' => $state['moves'], 'leg' => $state['leg'], 'seat' => $seat, 'stroke' => $stroke, 'lie' => $lie];
        $state['recent'] = array_slice($state['recent'], -self::RECENT);
        $count = count($state['order']);
        for ($i = 1; $i <= $count; $i++) {
            $next = ($seat + $i) % $count;
            if (!$state['lies'][$next]['over']) { $state['turn'] = $next; return; }
        }
        $this->close($state, count($legs));
    }

    /** Alle Bälle sind fertig: Ergebnis aufschreiben. Wer hier vorn lag, beginnt den nächsten Abschnitt. @param array<string, mixed> $state */
    private function close(array &$state, int $legs): void
    {
        $results = array_map(static fn (array $lie): array => ['strokes' => $lie['strokes'], 'holed' => $lie['holed'], 'far' => $lie['far']], $state['lies']);
        $state['card'][] = $results;
        $state['last'] = $state['lies'];
        if (count($state['card']) >= $legs) { $state['finished'] = true; return; }
        $worth = array_map(fn (array $result): int|float => $this->worth($state['mode'], $result), $results);
        $state['turn'] = array_search(min($worth), $worth, true);
        $this->tee($state, $state['leg'] + 1, array_column($state['lies'], 'charge'));
    }

    /** @param array<string, mixed> $input @return array<string, int|float|string> */
    private function readStroke(array $input): array
    {
        $club = $input['club'] ?? null;
        if (!is_int($club) || $club < 0 || $club >= self::CLUBS) { throw $this->invalid('Diesen Schläger gibt es nicht.'); }
        return [
            'aim' => $this->number($input, 'aim', -100, 100),
            'power' => $this->number($input, 'power', 0, 1),
            'club' => $club,
            'top' => $this->number($input, 'top', -1.001, 1.001),
            'side' => $this->number($input, 'side', -1.001, 1.001),
            'miss' => $this->number($input, 'miss', -1.001, 1.001),
            'boost' => $this->word($input, 'boost', self::BOOSTS),
            'item' => $this->word($input, 'item', ['', ...GolfCatalog::ITEMS]),
            // Uhrzeit des Spielfelds: danach stehen Windmühle und Ballons
            'at' => $this->number($input, 'at', 0, 1_000_000),
        ];
    }

    /**
     * Neue Lage: ein Schlag mehr, mit Strafe zwei, nie über dem Limit.
     *
     * @param array<string, mixed> $input @param array<string, mixed> $before @param array{hole: string, limit: int} $leg @return array<string, mixed>
     */
    private function readLie(array $input, array $before, array $leg): array
    {
        ['pin' => $pin, 'area' => [$x0, $x1, $z0, $z1]] = GolfHoles::HOLES[$leg['hole']];
        $limit = $leg['limit'];
        $x = $this->number($input, 'x', $x0, $x1);
        $z = $this->number($input, 'z', $z0, $z1);
        $charge = $input['charge'] ?? null;
        $strokes = $input['strokes'] ?? null;
        $holed = ($input['holed'] ?? null) === true;
        $over = ($input['over'] ?? null) === true;
        $far = $this->number($input, 'far', 0, GolfHoles::OUT);
        $one = min($limit, $before['strokes'] + 1);
        $two = min($limit, $before['strokes'] + 2);
        $counted = $strokes === $one || ($strokes === $two && !$holed);
        $away = hypot($x - $pin[0], $z - $pin[1]);
        // Näher, als der Ball liegt, kann er nicht gemessen sein
        $measured = $holed ? $away < 1 : $far >= min(GolfHoles::OUT, $away) - 0.01;
        if (!$counted || !$measured || !is_int($charge) || $charge < 0 || $charge > self::FULL || $over !== ($holed || $strokes === $limit)) { throw $this->invalid('Dieser Schlag passt nicht zum Spielstand.'); }
        return ['x' => $x, 'z' => $z, 'strokes' => $strokes, 'over' => $over, 'holed' => $holed, 'careful' => ($input['careful'] ?? null) === true, 'charge' => $charge, 'far' => $holed ? 0 : $far];
    }

    /** Endliche Zahl in [min, max]. @param array<string, mixed> $input */
    private function number(array $input, string $key, float $min, float $max): int|float
    {
        $value = $input[$key] ?? null;
        if ((!is_int($value) && !is_float($value)) || !is_finite((float) $value) || $value < $min || $value > $max) { throw $this->invalid('Dieser Schlag geht nicht.'); }
        return $value;
    }

    /** @param array<string, mixed> $input @param list<string> $known */
    private function word(array $input, string $key, array $known): string
    {
        $value = $input[$key] ?? '';
        if (!in_array($value, $known, true)) { throw $this->invalid('Dieser Schlag geht nicht.'); }
        return $value;
    }

    /** Weniger ist besser, wie `worthOf` in model/standings.ts. @param array<string, mixed> $result */
    private function worth(string $mode, array $result): int|float
    {
        return $mode === 'near' ? round($result['far'], 2) : ($result['holed'] ? $result['strokes'] : GolfHoles::LIMIT + 1);
    }

    /** Plätze mit dem besten Ergebnis über alle Abschnitte. Kam niemand ins Loch, gewinnt niemand. @param array<string, mixed> $state @return list<int> */
    private function winners(array $state): array
    {
        $totals = [];
        foreach ($state['card'] ?? [] as $results) {
            foreach ($results as $seat => $result) { $totals[$seat] = round(($totals[$seat] ?? 0) + $this->worth($state['mode'], $result), 2); }
        }
        if ($totals === [] || ($state['mode'] === 'stroke' && min($totals) >= count($state['card']) * (GolfHoles::LIMIT + 1))) { return []; }
        return array_keys($totals, min($totals), true);
    }

    private function invalid(string $message): AppException { return new AppException('INVALID_MOVE', $message, 422); }
}
