<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Core\AppException;
use FamilyHub\Core\Transaction;
use PDO;

/** Jedes Kind hat eine eigene Magnetform. Zwei Kinder teilen sich nie eine, damit man sie auch ohne Farbe unterscheidet. */
final class MagnetService
{
    public const SHAPES = ['stern', 'planet', 'blume', 'rakete', 'herz'];

    public function __construct(private PDO $database) {}

    /**
     * Aktive Kinder in fester Reihenfolge. Wer noch nicht gewählt hat, bekommt die nächste freie Form.
     * @return list<array{id: string, name: string, color: string, avatarUrl: ?string, magnet: string}>
     */
    public function kids(): array
    {
        $rows = $this->database->query(
            "SELECT uuid, name, color, avatar_url, magnet_shape FROM family_members
             WHERE role = 'CHILD' AND is_active = 1 AND deleted_at IS NULL ORDER BY id"
        )->fetchAll();
        $free = array_values(array_diff(self::SHAPES, array_column($rows, 'magnet_shape')));
        $kids = [];
        foreach ($rows as $index => $row) {
            $magnet = in_array($row['magnet_shape'], self::SHAPES, true) ? $row['magnet_shape'] : (array_shift($free) ?? self::SHAPES[$index % count(self::SHAPES)]);
            $kids[] = ['id' => $row['uuid'], 'name' => $row['name'], 'color' => $row['color'], 'avatarUrl' => $row['avatar_url'], 'magnet' => $magnet];
        }
        usort($kids, static fn (array $a, array $b): int => strcasecmp($a['name'], $b['name']));
        return $kids;
    }

    /** @param array<string, mixed> $input @param array{id: string, role: string} $actor */
    public function choose(array $input, array $actor): void
    {
        $memberId = BoardPrivacy::isAdult($actor) ? (string) ($input['memberId'] ?? '') : $actor['id'];
        $shape = (string) ($input['shape'] ?? '');
        if (!in_array($shape, self::SHAPES, true)) {
            throw new AppException('VALIDATION_ERROR', 'Diese Magnetform gibt es nicht.', 422);
        }
        Transaction::immediate($this->database, function () use ($memberId, $shape): void {
            $kids = array_column($this->kids(), null, 'id');
            if (!isset($kids[$memberId])) {
                throw new AppException('NOT_FOUND', 'Dieses Kind gibt es nicht an der Tafel.', 404);
            }
            foreach ($kids as $id => $kid) {
                if ($id !== $memberId && $kid['magnet'] === $shape) {
                    throw new AppException('MAGNET_TAKEN', sprintf('Diesen Magneten hat schon %s.', $kid['name']), 409);
                }
            }
            // Alle Formen festschreiben, damit sich durch diese Wahl kein Magnet eines Geschwisters ändert.
            $update = $this->database->prepare('UPDATE family_members SET magnet_shape = ? WHERE uuid = ?');
            foreach ($kids as $id => $kid) { $update->execute([$id === $memberId ? $shape : $kid['magnet'], $id]); }
        });
    }
}
