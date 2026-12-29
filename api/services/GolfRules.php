<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Core\AppException;

/**
 * Windinsel Golf für 2 bis 4 Personen, reihum. Den Ballflug rechnen die Geräte: gleicher Boden und gleicher Schlag
 * ergeben den gleichen Flug (src/features/games/golf/model/). Der Server hält fest, wer dran ist, wo jeder Ball liegt
 * und wie viele Schläge gezählt sind, und reicht die letzten Schläge zum Nachspielen weiter.
 */
final class GolfRules implements OnlineGame
{
    /** Figuren wie in src/features/games/golf/golfer/looks.ts */
    public const LOOKS = ['miriam', 'jonas', 'paul', 'lina'];
    /** Danach wird der Ball aufgehoben (LIMIT in model/round.ts). */
    public const LIMIT = 10;
    /** So viele Schläge kann ein Gerät nachholen, das kurz weg war. */
    private const RECENT = 4;
    private const CLUBS = 4;
    private const PIN = [25.0, -190.0];
    /** Rechteck der Bahn: x von/bis, z von/bis (AREA in model/course.ts). */
    private const AREA = [-220.0, 220.0, -340.0, 100.0];

    public function maxPlayers(): int { return 4; }

    public function label(): string { return 'Bahn 3, Mühlenbucht'; }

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
        $angle = random_int(0, 6283) / 1000;
        $force = random_int(100, 400) / 100;
        return [
            'game' => random_int(1, 2_000_000_000),
            'order' => $order,
            'looks' => $looks,
            'chosen' => $chosen,
            'wind' => ['x' => round(cos($angle) * $force, 3), 'z' => round(sin($angle) * $force, 3)],
            'lies' => array_map(static fn (): array => ['x' => 0, 'z' => 0, 'strokes' => 0, 'over' => false, 'holed' => false, 'careful' => false], $order),
            'turn' => $first === false ? random_int(0, count($order) - 1) : $first,
            'moves' => 0,
            'recent' => [],
            'finished' => false,
        ];
    }

    /** Alle behalten ihre Figur, und wer gewonnen hat, schlägt zuerst ab. */
    public function rematch(array $last): array
    {
        $looks = [];
        foreach ($last['order'] ?? [] as $seat => $id) {
            if ($last['chosen'][$seat]) { $looks[$id] = $last['looks'][$seat]; }
        }
        $winners = $this->winners($last);
        return ['looks' => $looks, 'starter' => $winners === [] ? null : $last['order'][$winners[0]]];
    }

    public function act(array &$state, string $memberId, array $action): void
    {
        $seat = array_search($memberId, $state['order'], true);
        if ($state['finished'] || $seat === false) { throw new AppException('GAME_FINISHED', 'Das Spiel ist schon vorbei.', 409); }
        switch ($action['type'] ?? '') {
            case 'look': $this->look($state, $seat, $action); break;
            case 'stroke': $this->stroke($state, $seat, $action); break;
            default: throw $this->invalid('Diesen Zug gibt es nicht.');
        }
    }

    public function view(array $state): array
    {
        $winners = $state['finished'] ? $this->winners($state) : [];
        $turn = $state['finished'] ? null : $state['order'][$state['turn']];
        unset($state['turn']);
        return array_merge($state, ['turnId' => $turn, 'winnerId' => count($winners) === 1 ? $state['order'][$winners[0]] : null]);
    }

    /**
     * Figur wählen, solange der eigene erste Schlag aussteht. Jede Figur gibt es nur einmal: wer zuerst wählt, bekommt sie.
     *
     * @param array<string, mixed> $state @param array<string, mixed> $action
     */
    private function look(array &$state, int $seat, array $action): void
    {
        $who = $action['who'] ?? null;
        if (!in_array($who, self::LOOKS, true)) { throw $this->invalid('Diese Figur gibt es nicht.'); }
        if ($state['lies'][$seat]['strokes'] > 0) { return; }
        $holder = array_search($who, $state['looks'], true);
        if ($holder === false || !$state['chosen'][$holder]) {
            if ($holder !== false) { $state['looks'][$holder] = $state['looks'][$seat]; }
            $state['looks'][$seat] = $who;
        }
        $state['chosen'][$seat] = true;
    }

    /** @param array<string, mixed> $state @param array<string, mixed> $action */
    private function stroke(array &$state, int $seat, array $action): void
    {
        if ($state['turn'] !== $seat) { throw new AppException('NOT_YOUR_TURN', 'Du bist gerade nicht dran.', 409); }
        // Kam ein Schlag schon an und nur die Antwort ging verloren, zählt er beim erneuten Senden nicht doppelt.
        if (($action['n'] ?? null) !== $state['moves'] + 1) { throw new AppException('OUTDATED', 'Dieser Schlag ist schon gezählt.', 409); }
        $stroke = $this->readStroke(is_array($action['stroke'] ?? null) ? $action['stroke'] : []);
        $lie = $this->readLie(is_array($action['lie'] ?? null) ? $action['lie'] : [], $state['lies'][$seat]);
        $state['lies'][$seat] = $lie;
        $state['moves']++;
        $state['recent'][] = ['n' => $state['moves'], 'seat' => $seat, 'stroke' => $stroke, 'lie' => $lie];
        $state['recent'] = array_slice($state['recent'], -self::RECENT);
        $count = count($state['order']);
        for ($i = 1; $i <= $count; $i++) {
            $next = ($seat + $i) % $count;
            if (!$state['lies'][$next]['over']) { $state['turn'] = $next; return; }
        }
        $state['finished'] = true;
    }

    /** @param array<string, mixed> $input @return array<string, int|float> */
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
        ];
    }

    /**
     * Neue Lage: ein Schlag mehr, mit Strafe zwei, nie über dem Limit.
     *
     * @param array<string, mixed> $input @param array<string, mixed> $before @return array<string, mixed>
     */
    private function readLie(array $input, array $before): array
    {
        [$x0, $x1, $z0, $z1] = self::AREA;
        $x = $this->number($input, 'x', $x0, $x1);
        $z = $this->number($input, 'z', $z0, $z1);
        $strokes = $input['strokes'] ?? null;
        $holed = ($input['holed'] ?? null) === true;
        $over = ($input['over'] ?? null) === true;
        $one = min(self::LIMIT, $before['strokes'] + 1);
        $two = min(self::LIMIT, $before['strokes'] + 2);
        $counted = $strokes === $one || ($strokes === $two && !$holed);
        $inCup = !$holed || hypot($x - self::PIN[0], $z - self::PIN[1]) < 1;
        if (!$counted || !$inCup || $over !== ($holed || $strokes === self::LIMIT)) { throw $this->invalid('Dieser Schlag passt nicht zum Spielstand.'); }
        return ['x' => $x, 'z' => $z, 'strokes' => $strokes, 'over' => $over, 'holed' => $holed, 'careful' => ($input['careful'] ?? null) === true];
    }

    /** Endliche Zahl in [min, max]. @param array<string, mixed> $input */
    private function number(array $input, string $key, float $min, float $max): int|float
    {
        $value = $input[$key] ?? null;
        if ((!is_int($value) && !is_float($value)) || !is_finite((float) $value) || $value < $min || $value > $max) { throw $this->invalid('Dieser Schlag geht nicht.'); }
        return $value;
    }

    /** Plätze mit den wenigsten Schlägen. Wer nicht ins Loch kam, gewinnt nicht. @param array<string, mixed> $state @return list<int> */
    private function winners(array $state): array
    {
        $holed = array_filter($state['lies'] ?? [], static fn (array $lie): bool => $lie['holed']);
        $best = $holed === [] ? 0 : min(array_column($holed, 'strokes'));
        return array_keys(array_filter($holed, static fn (array $lie): bool => $lie['strokes'] === $best));
    }

    private function invalid(string $message): AppException { return new AppException('INVALID_MOVE', $message, 422); }
}
