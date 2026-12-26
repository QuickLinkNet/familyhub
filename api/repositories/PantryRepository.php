<?php
declare(strict_types=1);

namespace FamilyHub\Repositories;

use PDO;

final class PantryRepository
{
    public function __construct(private PDO $database) {}

    /** @return array<string, bool> Zutat in Kleinschreibung → ist meist da */
    public function all(): array
    {
        return array_map(static fn (mixed $value): bool => (bool) $value, $this->database->query('SELECT name_key, at_home FROM meal_pantry')->fetchAll(PDO::FETCH_KEY_PAIR));
    }

    public function set(string $key, bool $atHome): void
    {
        $this->database->prepare('INSERT OR REPLACE INTO meal_pantry (name_key, at_home, updated_at) VALUES (?, ?, ?)')->execute([$key, $atHome ? 1 : 0, gmdate('c')]);
    }
}
