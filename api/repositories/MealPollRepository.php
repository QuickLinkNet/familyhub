<?php
declare(strict_types=1);

namespace FamilyHub\Repositories;

use FamilyHub\Core\Transaction;
use FamilyHub\Core\Uuid;
use PDO;

/** „Was essen wir?“: eine offene Abstimmung, ihre Stimmen und der Treffer. */
final class MealPollRepository
{
    public function __construct(private PDO $database) {}

    /** @return array<string, mixed>|null */
    public function open(string $since): ?array
    {
        $statement = $this->database->prepare('SELECT * FROM meal_polls WHERE closed_at IS NULL AND created_at >= ? ORDER BY id DESC LIMIT 1');
        $statement->execute([$since]);
        $row = $statement->fetch();
        return $row === false ? null : [
            'id' => $row['uuid'], 'date' => $row['planned_date'], 'mealType' => $row['meal_type'], 'cards' => json_decode($row['cards_json'], true) ?: [],
            'listId' => $row['shopping_list_uuid'], 'winnerId' => $row['winner_recipe_uuid'], 'counted' => $row['counted_at'] !== null, 'planned' => (bool) $row['planned'],
            'addedCount' => (int) $row['added_count'], 'leftOut' => json_decode($row['left_out_json'], true) ?: [], 'startedBy' => $row['started_by_member_uuid'], 'createdAt' => $row['created_at'],
        ];
    }

    /** Eine neue Abstimmung beendet jede alte. @param list<string> $cards */
    public function start(string $date, string $mealType, array $cards, ?string $listUuid, string $memberUuid): void
    {
        Transaction::immediate($this->database, function () use ($date, $mealType, $cards, $listUuid, $memberUuid): void {
            $this->database->prepare('UPDATE meal_polls SET closed_at = ? WHERE closed_at IS NULL')->execute([gmdate('c')]);
            $this->database->prepare('INSERT INTO meal_polls (uuid, planned_date, meal_type, cards_json, shopping_list_uuid, started_by_member_uuid, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
                ->execute([Uuid::v4(), $date, $mealType, json_encode($cards, JSON_THROW_ON_ERROR), $listUuid, $memberUuid, gmdate('c')]);
        });
    }

    public function close(string $pollUuid): void { $this->stamp('closed_at', $pollUuid); }
    public function count(string $pollUuid): void { $this->stamp('counted_at', $pollUuid); }

    /** @return list<array{recipeId: string, memberId: string, wants: bool}> */
    public function votes(string $pollUuid): array
    {
        $statement = $this->database->prepare('SELECT recipe_uuid, member_uuid, wants FROM meal_poll_votes WHERE poll_uuid = ?');
        $statement->execute([$pollUuid]);
        return array_map(static fn (array $row): array => ['recipeId' => $row['recipe_uuid'], 'memberId' => $row['member_uuid'], 'wants' => (bool) $row['wants']], $statement->fetchAll());
    }

    public function vote(string $pollUuid, string $recipeUuid, string $memberUuid, bool $wants): void
    {
        $this->database->prepare('INSERT OR REPLACE INTO meal_poll_votes (poll_uuid, recipe_uuid, member_uuid, wants) VALUES (?, ?, ?, ?)')->execute([$pollUuid, $recipeUuid, $memberUuid, $wants ? 1 : 0]);
    }

    /** Wahr nur für den einen Aufruf, der den Treffer festlegt. Nur er plant ein und kauft ein. */
    public function decide(string $pollUuid, string $recipeUuid): bool
    {
        $statement = $this->database->prepare('UPDATE meal_polls SET winner_recipe_uuid = ?, decided_at = ? WHERE uuid = ? AND decided_at IS NULL AND closed_at IS NULL');
        $statement->execute([$recipeUuid, gmdate('c'), $pollUuid]);
        return $statement->rowCount() === 1;
    }

    /** @param list<string> $leftOut */
    public function saveOutcome(string $pollUuid, bool $planned, int $addedCount, array $leftOut): void
    {
        $this->database->prepare('UPDATE meal_polls SET planned = ?, added_count = ?, left_out_json = ? WHERE uuid = ?')
            ->execute([$planned ? 1 : 0, $addedCount, json_encode($leftOut, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE), $pollUuid]);
    }

    /** Wann jedes Rezept zuletzt im Plan stand, bis einschließlich heute. @return array<string, string> */
    public function lastPlanned(string $today): array
    {
        $statement = $this->database->prepare('SELECT recipe_uuid, MAX(planned_date) FROM meal_plan_entries WHERE recipe_uuid IS NOT NULL AND deleted_at IS NULL AND planned_date <= ? GROUP BY recipe_uuid');
        $statement->execute([$today]);
        return $statement->fetchAll(PDO::FETCH_KEY_PAIR);
    }

    private function stamp(string $column, string $pollUuid): void
    {
        $this->database->prepare("UPDATE meal_polls SET {$column} = ? WHERE uuid = ?")->execute([gmdate('c'), $pollUuid]);
    }
}
