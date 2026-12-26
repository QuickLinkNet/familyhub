<?php
declare(strict_types=1);

namespace FamilyHub\Repositories;

use PDO;

/** Das Produkt-Gedächtnis der Familie. */
final class ProductRepository
{
    public function __construct(private PDO $database) {}

    /** @return array<string, mixed>|null Zeile der Datenbank */
    public function find(string $code): ?array
    {
        $statement = $this->database->prepare('SELECT * FROM products WHERE code = ?');
        $statement->execute([$code]);
        return $statement->fetch() ?: null;
    }

    /** So viele Codes wurden seit dem Zeitpunkt nachgeschlagen. */
    public function askedSince(string $since): int
    {
        $statement = $this->database->prepare('SELECT COUNT(*) FROM products WHERE asked_at > ?');
        $statement->execute([$since]);
        return (int) $statement->fetchColumn();
    }

    /** Vermerkt die Nachfrage schon vorher. So zählt sie auch dann, wenn keine Antwort kommt. */
    public function markAsked(string $code): void
    {
        $now = gmdate('c');
        $this->database->prepare('INSERT OR IGNORE INTO products (code, created_at, updated_at) VALUES (?, ?, ?)')->execute([$code, $now, $now]);
        $this->database->prepare('UPDATE products SET asked_at = ? WHERE code = ?')->execute([$now, $code]);
    }

    /** Überschreibt nie, was die Familie selbst eingetragen hat. @param array<string, mixed>|null $found */
    public function saveAnswer(string $code, ?array $found): void
    {
        $this->database->prepare('UPDATE products SET is_answered = 1, updated_at = ? WHERE code = ?')->execute([gmdate('c'), $code]);
        if ($found === null) { return; }
        $this->database->prepare('UPDATE products SET name = ?, brand = ?, amount = ?, category = ?, image_url = ? WHERE code = ? AND is_own = 0')
            ->execute([$found['name'], $found['brand'], $found['amount'], $found['category'], $found['imageUrl'], $code]);
    }

    /** Das eigene Wort gewinnt. Offene Einträge heißen sofort mit um. */
    public function saveOwn(string $code, string $name, string $category): void
    {
        $now = gmdate('c');
        $this->database->prepare('INSERT OR IGNORE INTO products (code, created_at, updated_at) VALUES (?, ?, ?)')->execute([$code, $now, $now]);
        $this->database->prepare('UPDATE shopping_items SET name = :name, category = :category, updated_at = :now WHERE product_code = :code AND is_checked = 0 AND deleted_at IS NULL AND name = (SELECT name FROM products WHERE code = :code)')
            ->execute(['name' => $name, 'category' => $category, 'now' => $now, 'code' => $code]);
        $this->database->prepare('UPDATE products SET name = ?, category = ?, is_own = 1, updated_at = ? WHERE code = ?')->execute([$name, $category, $now, $code]);
    }

    /** Ohne `$own` ist es das Bild aus der Produktdatenbank. @param array{uuid: string, storedName: string, mimeType: string} $photo */
    public function savePhoto(string $code, array $photo, bool $own): void
    {
        $this->database->prepare('UPDATE products SET photo_uuid = ?, photo_stored_name = ?, photo_mime_type = ? WHERE code = ?')->execute([$own ? $photo['uuid'] : null, $photo['storedName'], $photo['mimeType'], $code]);
    }

    public function delete(string $code): void
    {
        $this->database->prepare('UPDATE shopping_items SET product_code = NULL WHERE product_code = ?')->execute([$code]);
        $this->database->prepare('DELETE FROM products WHERE code = ?')->execute([$code]);
    }

    /** @param array<string, mixed> $row @return array<string, mixed> */
    public static function map(array $row): array
    {
        return [
            'code' => $row['code'], 'name' => $row['name'], 'brand' => $row['brand'], 'amount' => $row['amount'], 'category' => $row['category'],
            'photoId' => self::photoId($row['photo_uuid'], $row['image_url']), 'source' => self::source($row['image_url'], $row['brand'], (bool) $row['is_own']),
        ];
    }

    /** Woher Bild und Angaben stammen. Danach richtet sich die Quellenangabe. */
    public static function source(?string $imageUrl, ?string $brand, bool $isOwn): string
    {
        return $imageUrl !== null || $brand !== null || !$isOwn ? 'openfoodfacts' : 'family';
    }

    /** Ändert sich mit dem Bild, damit der Browser nie ein altes zeigt. */
    public static function photoId(?string $photoUuid, ?string $imageUrl): ?string
    {
        return $photoUuid ?? ($imageUrl === null ? null : substr(sha1($imageUrl), 0, 12));
    }
}
