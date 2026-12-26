<?php
declare(strict_types=1);

namespace FamilyHub\Repositories;

use FamilyHub\Core\Uuid;
use PDO;

/** Was wann gescannt wurde: für „Rückgängig“, „scannt gerade“ und „Geht bei euch oft leer“. */
final class ScanRepository
{
    private const KEEP_DAYS = 120;

    public function __construct(private PDO $database) {}

    /** @param array<string, mixed>|null $item */
    public function add(string $code, string $mode, string $result, ?array $item, string $memberUuid): string
    {
        $uuid = Uuid::v4();
        $this->database->prepare('DELETE FROM product_scans WHERE created_at < ?')->execute([gmdate('c', time() - self::KEEP_DAYS * 86_400)]);
        $this->database->prepare('INSERT INTO product_scans (uuid, code, mode, result, item_uuid, previous_quantity, member_uuid, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
            ->execute([$uuid, $code, $mode, $result, $item['uuid'] ?? null, $item['quantity'] ?? null, $memberUuid, gmdate('c')]);
        return $uuid;
    }

    /** @return array<string, mixed>|null */
    public function find(string $uuid): ?array
    {
        $statement = $this->database->prepare('SELECT * FROM product_scans WHERE uuid = ?');
        $statement->execute([$uuid]);
        return $statement->fetch() ?: null;
    }

    public function delete(string $uuid): void { $this->database->prepare('DELETE FROM product_scans WHERE uuid = ?')->execute([$uuid]); }

    public function lastTestAt(string $since): ?string
    {
        $statement = $this->database->prepare("SELECT MAX(created_at) FROM product_scans WHERE mode = 'test' AND created_at >= ?");
        $statement->execute([$since]);
        return $statement->fetchColumn() ?: null;
    }

    /** Die letzten Scans der Person, die zuletzt gescannt hat. Neueste zuerst. @return list<array<string, mixed>> */
    public function latest(string $since, int $limit): array
    {
        $statement = $this->database->prepare("SELECT s.member_uuid, s.created_at AS scanned_at, m.name AS member_name, m.color AS member_color, p.* FROM product_scans s
            JOIN products p ON p.code = s.code JOIN family_members m ON m.uuid = s.member_uuid
            WHERE s.mode IN ('add', 'check') AND s.created_at >= ? AND p.name IS NOT NULL ORDER BY s.id DESC LIMIT 20");
        $statement->execute([$since]);
        $rows = $statement->fetchAll();
        $same = array_filter($rows, static fn (array $row): bool => $row['member_uuid'] === $rows[0]['member_uuid']);
        return array_slice(array_values($same), 0, $limit);
    }

    /** Oft leer, aber gerade auf keiner Liste. @return list<array<string, mixed>> */
    public function frequent(string $since, int $minimum, int $limit): array
    {
        $statement = $this->database->prepare("SELECT p.*, COUNT(*) AS times FROM product_scans s JOIN products p ON p.code = s.code
            WHERE s.mode IN ('add', 'tap') AND s.created_at >= :since AND p.name IS NOT NULL
              AND NOT EXISTS (SELECT 1 FROM shopping_items i JOIN shopping_lists l ON l.uuid = i.list_uuid AND l.deleted_at IS NULL WHERE i.product_code = p.code AND i.is_checked = 0 AND i.deleted_at IS NULL)
            GROUP BY p.code HAVING COUNT(*) >= CAST(:minimum AS INTEGER) ORDER BY times DESC, MAX(s.id) DESC LIMIT " . $limit);
        $statement->execute(['since' => $since, 'minimum' => $minimum]);
        return $statement->fetchAll();
    }
}
