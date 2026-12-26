<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Core\AppException;
use FamilyHub\Core\PhotoStore;
use FamilyHub\Core\ProductCode;
use FamilyHub\Repositories\ProductRepository;

/** Was ist das für eine Packung? Erst das eigene Gedächtnis, dann einmal Open Food Facts. */
final class ProductService
{
    private const LOOKUPS_PER_MINUTE = 15;
    private const CATEGORIES = ['PRODUCE', 'BAKERY', 'DAIRY', 'MEAT', 'PANTRY', 'FROZEN', 'DRINKS', 'HOUSEHOLD', 'HYGIENE', 'OTHER'];

    public function __construct(private ProductRepository $products, private OpenFoodFactsClient $database, private PhotoStore $photos) {}

    /** Das Produkt, sonst null. `answered` ist falsch, wenn die Produktdatenbank gerade nicht antwortet. @return array{product: array<string, mixed>|null, answered: bool} */
    public function identify(string $code): array
    {
        $row = $this->products->find($code);
        if ($row !== null && $row['name'] !== null) { return ['product' => ProductRepository::map($row), 'answered' => true]; }
        if (($row !== null && (bool) $row['is_answered']) || ProductCode::isInternal($code)) { return ['product' => null, 'answered' => true]; }
        if ($this->products->askedSince(gmdate('c', time() - 60)) >= self::LOOKUPS_PER_MINUTE) { return ['product' => null, 'answered' => false]; }
        $this->products->markAsked($code);
        try { $this->products->saveAnswer($code, $this->database->find($code)); }
        catch (AppException) { return ['product' => null, 'answered' => false]; }
        $row = $this->products->find($code);
        return ['product' => $row === null || $row['name'] === null ? null : ProductRepository::map($row), 'answered' => true];
    }

    /** Neues beschreibt, wer es scannt. Gemerktes ändern nur Erwachsene. @param array<string, mixed> $input @param array{role: string} $actor @return array<string, mixed> */
    public function save(string $value, array $input, array $actor): array
    {
        $code = $this->code($value); $name = trim((string) ($input['name'] ?? '')); $category = (string) ($input['category'] ?? '');
        if ($code === ProductCode::TEST || $name === '' || mb_strlen($name) > 100 || !in_array($category, self::CATEGORIES, true)) { throw new AppException('VALIDATION_ERROR', 'Bitte Name und Bereich angeben.', 422); }
        if (($this->products->find($code)['name'] ?? null) !== null) { $this->requireAdult($actor); }
        $this->products->saveOwn($code, $name, $category);
        return ProductRepository::map((array) $this->products->find($code));
    }

    /** @param array<string, mixed> $file @param array{role: string} $actor @return array<string, mixed> */
    public function upload(string $value, array $file, array $actor): array
    {
        $row = $this->known($value);
        if (ProductRepository::photoId($row['photo_uuid'], $row['image_url']) !== null) { $this->requireAdult($actor); }
        $photo = $this->photos->add($file);
        $this->products->savePhoto($row['code'], $photo, true);
        $this->photos->remove($row['photo_stored_name']);
        return ProductRepository::map((array) $this->products->find($row['code']));
    }

    /** Das Bild aus der Produktdatenbank holt der Server beim ersten Ansehen. @return array{path: string, mimeType: string} */
    public function photo(string $value): array
    {
        $row = $this->known($value);
        $path = $row['photo_stored_name'] === null ? null : $this->photos->find($row['photo_stored_name']);
        if ($path !== null) { return ['path' => $path, 'mimeType' => $row['photo_mime_type']]; }
        if ($row['photo_uuid'] !== null || $row['image_url'] === null) { throw $this->missing(); }
        $photo = $this->photos->addContent($this->database->image($row['image_url']));
        $this->products->savePhoto($row['code'], $photo, false);
        return ['path' => (string) $this->photos->find($photo['storedName']), 'mimeType' => $photo['mimeType']];
    }

    public function forget(string $value): void
    {
        $row = $this->known($value);
        $this->products->delete($row['code']);
        $this->photos->remove($row['photo_stored_name']);
    }

    public function code(string $value): string
    {
        return ProductCode::normalize($value) ?? throw new AppException('INVALID_CODE', 'Das ist keine gültige Nummer. Sie steht unter den Strichen und hat 8 oder 13 Ziffern.', 422);
    }

    /** @return array<string, mixed> */
    private function known(string $value): array
    {
        $row = $this->products->find($this->code($value));
        return $row !== null && $row['name'] !== null ? $row : throw $this->missing();
    }

    /** @param array{role: string} $actor */
    private function requireAdult(array $actor): void
    {
        if (!in_array($actor['role'], ['ADMIN', 'PARENT'], true)) { throw new AppException('FORBIDDEN', 'Gemerkte Produkte ändern die Eltern.', 403); }
    }

    private function missing(): AppException { return new AppException('NOT_FOUND', 'Dieses Produkt oder Bild ist nicht bekannt.', 404); }
}
