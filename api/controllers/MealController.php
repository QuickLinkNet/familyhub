<?php
declare(strict_types=1);

namespace FamilyHub\Controllers;

use FamilyHub\Core\AppException;
use FamilyHub\Core\Response;
use FamilyHub\Services\MealService;
use FamilyHub\Services\RecipePhotoService;

final class MealController
{
    public function __construct(private MealService $service, private RecipePhotoService $photos) {}
    public function index(): void { Response::success($this->service->planner((string) ($_GET['from'] ?? ''), (string) ($_GET['to'] ?? ''))); }
    /** @param array{id: string} $actor */
    public function createRecipe(array $actor): void { Response::success($this->service->createRecipe($this->input(), $actor), 201); }
    public function updateRecipe(string $uuid): void { Response::success($this->service->updateRecipe($uuid, $this->input())); }
    public function deleteRecipe(string $uuid): void { $this->service->deleteRecipe($uuid); $this->photos->remove($uuid); Response::noContent(); }
    public function uploadPhoto(string $uuid): void { Response::success($this->photos->upload($uuid, $_FILES['photo'] ?? []), 201); }
    public function deletePhoto(string $uuid): void { $this->photos->remove($uuid); Response::noContent(); }
    public function photo(string $uuid): void { $photo = $this->photos->photo($uuid); Response::image($photo['path'], $photo['mimeType']); }
    /** @param array{id: string} $actor */
    public function plan(array $actor): void { Response::success($this->service->plan($this->input(), $actor), 201); }
    public function deleteEntry(string $uuid): void { $this->service->deleteEntry($uuid); Response::noContent(); }
    /** @param array{id: string} $actor */
    public function addToShopping(string $uuid, array $actor): void { Response::success($this->service->addToShopping($uuid, $this->input(), $actor), 201); }

    /** @return array<string, mixed> */
    private function input(): array
    {
        $raw = file_get_contents('php://input');
        try { $input = json_decode($raw === false ? '' : $raw, true, 512, JSON_THROW_ON_ERROR); }
        catch (\JsonException) { throw new AppException('VALIDATION_ERROR', 'Es wurde ein gültiger JSON-Request erwartet.', 400); }
        if (!is_array($input) || $input === [] || \FamilyHub\Core\ArrayShape::isList($input)) { throw new AppException('VALIDATION_ERROR', 'Es wurde ein JSON-Objekt erwartet.', 400); }
        return $input;
    }
}
