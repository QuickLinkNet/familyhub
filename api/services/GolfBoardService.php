<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Repositories\GolfBestRepository;

/** Familien-Bestenliste: die wenigsten Schläge je Bahn, der weiteste Schlag, der längste Putt. */
final class GolfBoardService
{
    /** Für alle, die jemand anderen von Platz 1 verdrängen. */
    public const RECORD_COINS = 25;
    /** Rekorde in Metern, mehr ist besser. Sie heißen wie die Zähler in GolfCareerService. */
    public const METERS = ['long' => 'Weitester Schlag', 'putt' => 'Längster Putt'];

    public function __construct(private GolfBestRepository $bests, private GameAccessService $access) {}

    /** @param array{id: string, role: string} $actor @return array{boards: list<array{id: string, rows: list<array<string, mixed>>}>} */
    public function show(array $actor): array
    {
        $this->access->assertMayPlay($actor, 'golf');
        $ids = [...array_keys(GolfHoles::HOLES), ...array_keys(self::METERS)];
        return ['boards' => array_map(fn (string $id): array => ['id' => $id, 'rows' => $this->bests->ranked($id, !isset(self::METERS[$id]))], $ids)];
    }

    /** Trägt einen Wert ein, wenn er besser ist als der eigene bisher. Liefert den Namen der Liste, wenn damit jemand anderes Platz 1 verliert. */
    public function enter(string $memberId, string $board, int $value, bool $bare, int $now): ?string
    {
        $fewest = !isset(self::METERS[$board]);
        $rows = $this->bests->ranked($board, $fewest);
        $own = array_values(array_filter($rows, static fn (array $row): bool => $row['memberId'] === $memberId))[0] ?? null;
        $better = static fn (array $than): bool => $value === $than['value'] ? $bare && !$than['bare'] : ($value < $than['value']) === $fewest;
        if ($own !== null && !$better($own)) { return null; }
        $this->bests->save($memberId, $board, $value, $bare, $now);
        if ($rows === [] || $rows[0]['memberId'] === $memberId || !$better($rows[0])) { return null; }
        return self::METERS[$board] ?? GolfHoles::HOLES[$board]['name'];
    }
}
