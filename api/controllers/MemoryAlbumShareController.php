<?php
declare(strict_types=1);

namespace FamilyHub\Controllers;

use FamilyHub\Core\AppException;
use FamilyHub\Core\ArrayShape;
use FamilyHub\Core\Response;
use FamilyHub\Services\MemoryAlbumShareService;

final class MemoryAlbumShareController
{
    public function __construct(private MemoryAlbumShareService $service) {}

    public function index(): void { Response::success($this->service->list()); }
    /** @param array{id: string} $actor */
    public function create(array $actor): void { Response::success($this->service->create($this->input(), $actor), 201); }
    public function update(string $uuid): void { Response::success($this->service->update($uuid, $this->input())); }
    public function revoke(string $uuid): void { $this->service->revoke($uuid); Response::noContent(); }
    public function show(string $token): void { Response::success($this->service->view($token)); }
    public function unlock(string $token): void { Response::success($this->service->unlock($token, $this->input())); }
    public function event(string $token, string $eventUuid): void { Response::success($this->service->event($token, $eventUuid)); }
    public function media(string $token, string $mediaUuid): void
    {
        $media = $this->service->mediaFile($token, $mediaUuid);
        header('Content-Type: ' . $media['mimeType']);
        header('Content-Length: ' . (string) $media['size']);
        header('Content-Disposition: inline; filename="' . addcslashes($media['name'], "\\\"") . '"');
        header('Cache-Control: private, max-age=300');
        header('X-Content-Type-Options: nosniff');
        readfile($media['path']);
        exit;
    }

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
