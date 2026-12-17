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