<?php
declare(strict_types=1);

namespace FamilyHub\Controllers;

use FamilyHub\Core\Response;
use FamilyHub\Services\MediaBackupService;
use FamilyHub\Services\MediaRestoreService;

final class AdminMediaBackupController
{
    public function __construct(private MediaBackupService $backups, private MediaRestoreService $restores) {}

    public function index(): void { Response::success($this->backups->overview()); }

    public function download(int $from, int $to): void
    {
        $this->releaseSession();
        $part = $this->backups->createPart($from, $to);
        // Läuft auch, wenn der Browser den Download abbricht.
        register_shutdown_function(static function () use ($part): void { @unlink($part['path']); });
        while (ob_get_level() > 0) { ob_end_clean(); }
        header('Content-Type: application/zip');
        header('Content-Disposition: attachment; filename="' . $part['name'] . '"');
        header('Content-Length: ' . (string) $part['size']);
        header('Cache-Control: no-store');
        header('X-Content-Type-Options: nosniff');
        readfile($part['path']);
        exit;
    }

    public function begin(): void { Response::success($this->restores->begin(), 201); }

    public function append(string $id): void
    {
        $offset = filter_var($_POST['offset'] ?? null, FILTER_VALIDATE_INT);
        Response::success($this->restores->appendUpload($id, $offset === false ? -1 : $offset, $_FILES['chunk'] ?? []));
    }

    public function finish(string $id): void
    {
        $this->releaseSession();
        Response::success($this->restores->finish($id));
    }

    /** Lange Vorgänge dürfen andere Seiten derselben Anmeldung nicht blockieren. */
    private function releaseSession(): void
    {
        if (session_status() === PHP_SESSION_ACTIVE) { session_write_close(); }
        if (function_exists('set_time_limit')) { @set_time_limit(0); }
    }
}
