<?php
declare(strict_types=1);

namespace FamilyHub\Controllers;

use FamilyHub\Core\AppException;
use FamilyHub\Core\ArrayShape;
use FamilyHub\Core\Response;
use FamilyHub\Services\MemoryEventService;

final class MemoryEventController
{
    public function __construct(private MemoryEventService $service) {}
    public function index(): void { Response::success($this->service->board()); }
    public function show(string $uuid): void { Response::success($this->service->show($uuid)); }
    /** @param array{id: string} $actor */
    public function create(array $actor): void { Response::success($this->service->create($this->input(), $actor), 201); }
    public function update(string $uuid): void { Response::success($this->service->update($uuid, $this->input())); }
    public function setCover(string $uuid): void { Response::success($this->service->setCover($uuid, $this->input())); }
    public function delete(string $uuid): void { $this->service->delete($uuid); Response::noContent(); }
    /** @param array{id: string} $actor */
    public function upload(string $uuid, array $actor): void { Response::success($this->service->upload($uuid, $_FILES['media'] ?? [], $actor), 201); }
    public function media(string $uuid): void
    {
        $media = $this->service->mediaFile($uuid);
        header('Content-Type: ' . $media['mimeType']);
        header('Content-Length: ' . (string) $media['size']);
        header('Content-Disposition: inline; filename="' . addcslashes($media['name'], "\\\"") . '"');
        header('Cache-Control: private, max-age=86400');
        header('X-Content-Type-Options: nosniff');
        readfile($media['path']);
        exit;
    }
    public function deleteMedia(string $uuid): void { $this->service->deleteMedia($uuid); Response::noContent(); }

    /** @return array<string, mixed> */
    private function input(): array
    {
        $raw = file_get_contents('php://input');
        try { $input = json_decode($raw === false ? '' : $raw, true, 512, JSON_THROW_ON_ERROR); }
        catch (\JsonException) { throw new AppException('VALIDATION_ERROR', 'Es wurde ein gültiger JSON-Request erwartet.', 400); }
        if (!is_array($input) || $input === [] || ArrayShape::isList($input)) {
            throw new AppException('VALIDATION_ERROR', 'Es wurde ein JSON-Objekt erwartet.', 400);
        }
        return $input;
    }
}
