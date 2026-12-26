<?php
declare(strict_types=1);

namespace FamilyHub\Controllers;

use FamilyHub\Core\JsonBody;
use FamilyHub\Core\Response;
use FamilyHub\Services\ProductService;
use FamilyHub\Services\ScanService;

final class ScannerController
{
    public function __construct(private ScanService $scans, private ProductService $products) {}

    public function overview(): void { Response::success($this->scans->overview()); }

    /** @param array{id: string} $actor */
    public function scan(array $actor): void { $input = JsonBody::read(); $this->release(); Response::success($this->scans->scan($input, $actor), 201); }

    public function undo(string $scanId): void { $this->scans->undo($scanId); Response::noContent(); }

    /** @param array{id: string, role: string} $actor */
    public function save(string $code, array $actor): void { Response::success($this->products->save($code, JsonBody::read(), $actor)); }

    /** @param array{id: string, role: string} $actor */
    public function upload(string $code, array $actor): void { Response::success($this->products->upload($code, $_FILES['photo'] ?? [], $actor), 201); }

    public function photo(string $code): void { $this->release(); $photo = $this->products->photo($code); Response::image($photo['path'], $photo['mimeType']); }

    public function forget(string $code): void { $this->products->forget($code); Response::noContent(); }

    /** Nachschlagen und viele Bilder auf einmal dürfen einander nicht über die Sitzung aufhalten. */
    private function release(): void { if (session_status() === PHP_SESSION_ACTIVE) { session_write_close(); } }
}
