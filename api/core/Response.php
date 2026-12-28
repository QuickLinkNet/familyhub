<?php
declare(strict_types=1);

namespace FamilyHub\Core;

final class Response
{
    public static function success(mixed $data, int $status = 200): void
    {
        self::send(['success' => true, 'data' => $data], $status);
    }
    public static function error(string $code, string $message, int $status): void
    {
        self::send(['success' => false, 'error' => ['code' => $code, 'message' => $message]], $status);
    }
    /** Geschütztes Bild ausliefern, nur der eigene Browser darf es behalten. */
    public static function image(string $path, string $mimeType): void
    {
        header('Content-Type: ' . $mimeType);
        header('Cache-Control: private, max-age=86400');
        header('X-Content-Type-Options: nosniff');
        readfile($path);
        exit;
    }

    /** Geschützte Tondatei ausliefern, auf Wunsch nur einen Ausschnitt. */
    public static function audio(string $path, string $mimeType): void
    {
        $size = (int) filesize($path);
        $range = ByteRange::from($_SERVER['HTTP_RANGE'] ?? null, $size);
        header('Accept-Ranges: bytes');
        header('X-Content-Type-Options: nosniff');
        if ($range === null) { http_response_code(416); header("Content-Range: bytes */{$size}"); exit; }
        if ($range->isPart) { http_response_code(206); header("Content-Range: bytes {$range->start}-{$range->end}/{$size}"); }
        header('Content-Type: ' . $mimeType);
        header('Content-Length: ' . (string) $range->length());
        header('Cache-Control: private, max-age=86400');
        $file = fopen($path, 'rb');
        if ($file === false) { exit; }
        while (ob_get_level() > 0) { ob_end_clean(); }
        @set_time_limit(0);
        fseek($file, $range->start);
        for ($left = $range->length(); $left > 0 && !feof($file) && !connection_aborted(); $left -= strlen($chunk)) {
            $chunk = (string) fread($file, min(65_536, $left));
            echo $chunk;
            flush();
        }
        exit;
    }

    public static function noContent(): void
    {
        http_response_code(204);
        header('Cache-Control: no-store');
        exit;
    }
    private static function send(array $payload, int $status): void
    {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
        echo json_encode($payload, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE);
        exit;
    }
}