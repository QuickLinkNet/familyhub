<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Core\AppException;
use FamilyHub\Core\PhotoStore;
use FamilyHub\Repositories\MealRepository;
use Throwable;

/** Das Foto zu einem Lieblingsgericht. Beim Ersetzen und Löschen bleibt keine alte Datei liegen. */
final class RecipePhotoService
{
    public function __construct(private MealRepository $meals, private PhotoStore $store) {}

    /** @param array<string, mixed> $file @return array{photoId: string} */
    public function upload(string $recipeUuid, array $file): array
    {
        if ($this->meals->findRecipe($recipeUuid) === null) { throw $this->recipeMissing(); }
        return $this->attach($recipeUuid, $this->store->add($file));
    }

    /** Das Foto eines gefangenen Rezepts. @return array{photoId: string} */
    public function adopt(string $recipeUuid, string $content): array
    {
        return $this->attach($recipeUuid, $this->store->addContent($content));
    }

    /** @param array{uuid: string, storedName: string, mimeType: string} $photo @return array{photoId: string} */
    private function attach(string $recipeUuid, array $photo): array
    {
        try {
            $previous = $this->meals->recipePhoto($recipeUuid);
            if (!$this->meals->setRecipePhoto($recipeUuid, $photo)) { throw $this->recipeMissing(); }
        } catch (Throwable $error) {
            $this->store->remove($photo['storedName']);
            throw $error;
        }
        $this->store->remove($previous['storedName'] ?? null);
        return ['photoId' => $photo['uuid']];
    }

    /** @return array{path: string, mimeType: string} */
    public function photo(string $recipeUuid): array
    {
        $photo = $this->meals->recipePhoto($recipeUuid);
        $path = $photo === null ? null : $this->store->find($photo['storedName']);
        if ($photo === null || $path === null) { throw new AppException('NOT_FOUND', 'Zu diesem Gericht gibt es kein Foto.', 404); }
        return ['path' => $path, 'mimeType' => $photo['mimeType']];
    }

    /** Auch nach dem Löschen des Gerichts, dann nur zum Aufräumen. */
    public function remove(string $recipeUuid): void
    {
        $photo = $this->meals->recipePhoto($recipeUuid);
        if ($photo === null) { return; }
        $this->meals->setRecipePhoto($recipeUuid, null);
        $this->store->remove($photo['storedName']);
    }

    private function recipeMissing(): AppException { return new AppException('NOT_FOUND', 'Das Lieblingsgericht wurde nicht gefunden.', 404); }
}
