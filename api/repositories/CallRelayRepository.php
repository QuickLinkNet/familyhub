<?php
declare(strict_types=1);

namespace FamilyHub\Repositories;

use PDO;

/** Der eine Zugang zum Vermittler für Anrufe. */
final class CallRelayRepository
{
    public function __construct(private PDO $database) {}

    /** @return array{keyId: string, token: string, refusedAt: string|null}|null Der Schlüssel ist verschlüsselt. */
    public function read(): ?array
    {
        return $this->database->query('SELECT key_id AS keyId, token_encrypted AS token, refused_at AS refusedAt FROM call_relay WHERE id = 1')->fetch() ?: null;
    }

    public function save(string $keyId, string $encryptedToken): void
    {
        $this->database->prepare('INSERT OR REPLACE INTO call_relay (id, key_id, token_encrypted, refused_at, updated_at) VALUES (1, ?, ?, NULL, ?)')
            ->execute([$keyId, $encryptedToken, gmdate('c')]);
    }

    public function markRefused(bool $refused): void
    {
        $this->database->prepare('UPDATE call_relay SET refused_at = ? WHERE id = 1')->execute([$refused ? gmdate('c') : null]);
    }

    public function clear(): void { $this->database->exec('DELETE FROM call_relay'); }
}
