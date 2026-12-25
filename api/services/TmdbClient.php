<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use Closure;
use FamilyHub\Config\Config;
use FamilyHub\Core\AppException;

/** Spricht mit der Filmdatenbank TMDB. Der Zugang bleibt auf dem Server und steht nie in einer Fehlermeldung. */
final class TmdbClient
{
    private const API = 'https://api.themoviedb.org/3/';
    private const IMAGES = 'https://image.tmdb.org/t/p/';
    private const MAX_BYTES = 6_291_456;

    /** @param (Closure(string, list<string>): array{int, string})|null $transport nur für Tests */
    public function __construct(private ?Closure $transport = null) {}

    /** @param array<string, scalar> $query @return array<string, mixed> */
    public function get(string $token, string $path, array $query = []): array
    {
        $headers = ['Accept: application/json'];
        $query += ['language' => 'de-DE'];
        // TMDB vergibt zwei Arten von Zugängen: einen kurzen API-Schlüssel und ein langes Lesetoken.
        if (self::isShortKey($token)) { $query['api_key'] = $token; } else { $headers[] = 'Authorization: Bearer ' . $token; }
        [$status, $body] = $this->request(self::API . $path . '?' . http_build_query($query), $headers);
        if ($status === 401) { throw new AppException('CINEMA_SOURCE_REJECTED', 'Die Filmdatenbank nimmt den Schlüssel nicht an. Bitte prüfe ihn.', 422); }
        if ($status === 404) { throw new AppException('CINEMA_SOURCE_MISSING', 'Diesen Titel kennt die Filmdatenbank nicht mehr.', 404); }
        if ($status !== 200) { throw $this->unavailable(); }
        $data = json_decode($body, true);
        if (!is_array($data)) { throw $this->unavailable(); }
        return $data;
    }

    /** Ein Plakat oder Szenenbild als Datei-Inhalt. */
    public function image(string $size, string $file): string
    {
        [$status, $body] = $this->request(self::IMAGES . $size . '/' . $file, ['Accept: image/*']);
        if ($status !== 200 || $body === '') { throw $this->unavailable(); }
        return $body;
    }

    public static function isShortKey(string $token): bool { return preg_match('/^[a-f0-9]{32}$/i', $token) === 1; }

    /** @param list<string> $headers @return array{int, string} */
    private function request(string $url, array $headers): array
    {
        if ($this->transport !== null) { return ($this->transport)($url, $headers); }
        return function_exists('curl_init') ? $this->curl($url, $headers) : $this->stream($url, $headers);
    }

    /** @param list<string> $headers @return array{int, string} */
    private function curl(string $url, array $headers): array
    {
        $handle = curl_init($url);
        if ($handle === false) { throw $this->unavailable(); }
        $content = '';
        curl_setopt_array($handle, [
            CURLOPT_FOLLOWLOCATION => false, CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_TIMEOUT => 12, CURLOPT_PROTOCOLS => CURLPROTO_HTTPS,
            CURLOPT_HTTPHEADER => $headers, CURLOPT_USERAGENT => Config::userAgent(),
            CURLOPT_WRITEFUNCTION => static function ($curl, string $chunk) use (&$content): int {
                if (strlen($content) + strlen($chunk) > self::MAX_BYTES) { return 0; }
                $content .= $chunk;
                return strlen($chunk);
            },
        ]);
        $success = curl_exec($handle);
        $status = (int) curl_getinfo($handle, CURLINFO_RESPONSE_CODE);
        curl_close($handle);
        if ($success === false) { throw $this->unavailable(); }
        return [$status, $content];
    }

    /** @param list<string> $headers @return array{int, string} */
    private function stream(string $url, array $headers): array
    {
        $context = stream_context_create(['http' => [
            'method' => 'GET', 'header' => implode("\r\n", [...$headers, 'User-Agent: ' . Config::userAgent()]),
            'timeout' => 12, 'follow_location' => 0, 'ignore_errors' => true,
        ]]);
        $content = @file_get_contents($url, false, $context, 0, self::MAX_BYTES + 1);
        if ($content === false || strlen($content) > self::MAX_BYTES) { throw $this->unavailable(); }
        preg_match('/\s(\d{3})\s?/', (string) ($http_response_header[0] ?? ''), $match);
        return [(int) ($match[1] ?? 0), $content];
    }

    private function unavailable(): AppException
    {
        return new AppException('CINEMA_SOURCE_UNAVAILABLE', 'Die Filmdatenbank antwortet gerade nicht. Bitte gleich noch einmal versuchen.', 502);
    }
}
