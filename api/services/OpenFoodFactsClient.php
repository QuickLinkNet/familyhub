<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Core\AppException;
use FamilyHub\Core\PhotoStore;

/** Schlägt einen Strichcode bei Open Food Facts nach (Daten ODbL, Bilder CC BY-SA). Hinaus geht nur die Nummer. */
final class OpenFoodFactsClient
{
    private const HOSTS = 'open(?:food|beauty|products|petfood)facts\.org';
    private const FIELDS = 'product_name,product_name_de,brands,quantity,image_front_url,categories_tags,product_type';

    public function __construct(private PublicWebFetcher $web) {}

    /** Null heißt: Die Datenbank kennt den Code nicht. @return array{name: string, brand: string|null, amount: string|null, category: string, imageUrl: string|null}|null */
    public function find(string $code): ?array
    {
        $answer = $this->web->get('https://world.openfoodfacts.org/api/v2/product/' . $code . '.json?product_type=all&fields=' . self::FIELDS, 'application/json', 524_288);
        if ($answer['status'] === 404) { return null; }
        $data = json_decode($answer['body'], true);
        if ($answer['status'] !== 200 || !is_array($data)) { throw new AppException('PRODUCT_LOOKUP_FAILED', 'Die Produktdatenbank antwortet gerade nicht.', 502); }
        $product = is_array($data['product'] ?? null) ? $data['product'] : [];
        $brand = self::text(explode(',', self::text($product['brands'] ?? '', 200))[0], 60);
        $name = self::text($product['product_name_de'] ?? '', 100) ?: self::text($product['product_name'] ?? '', 100) ?: $brand;
        if ($name === '') { return null; }
        $image = is_string($product['image_front_url'] ?? null) ? $product['image_front_url'] : '';
        return [
            'name' => $name, 'brand' => $brand === '' || mb_stripos($name, $brand) !== false ? null : $brand, 'amount' => self::amount(self::text($product['quantity'] ?? '', 30)),
            'category' => ProductAisle::for(array_values(array_filter((array) ($product['categories_tags'] ?? []), 'is_string')), (string) ($product['product_type'] ?? 'food')),
            'imageUrl' => self::isImage($image) ? $image : null,
        ];
    }

    public function image(string $url): string
    {
        if (!self::isImage($url)) { throw new AppException('NOT_FOUND', 'Dieses Bild gibt es nicht.', 404); }
        $image = $this->web->get($url, 'image/jpeg,image/png,image/webp', PhotoStore::MAX_FILE_SIZE);
        if ($image['status'] !== 200) { throw new AppException('NOT_FOUND', 'Dieses Bild gibt es nicht.', 404); }
        return $image['body'];
    }

    private static function isImage(string $url): bool { return preg_match('#^https://(?:images|static)\.' . self::HOSTS . '/[\w./-]+$#', $url) === 1; }

    /** „500g“ wird „500 g“. Leere Angaben wie „0“ entfallen. */
    private static function amount(string $amount): ?string
    {
        $amount = trim((string) preg_replace(['/(\d)(?=\p{L})/u', '/(\d)\.(?=\d)/'], ['$1 ', '$1,'], $amount));
        return $amount === '' || $amount === '0' || mb_strlen($amount) > 30 ? null : $amount;
    }

    private static function text(mixed $value, int $length): string
    {
        return trim(mb_substr(RecipePageReader::text($value), 0, $length));
    }
}
