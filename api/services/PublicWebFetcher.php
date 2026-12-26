<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use Closure;
use FamilyHub\Config\Config;
use FamilyHub\Core\AppException;

/**
 * Ruft öffentliche Adressen ab, die jemand aus der Familie eingegeben hat.
 * Nur HTTPS, nie ins Heim- oder Servernetz. Jede Weiterleitung wird neu geprüft, die geprüfte IP ist fest vorgegeben.
 */
final class PublicWebFetcher
{
    private const REDIRECTS = 3;
    private const SECONDS = 10;
    /** Ergänzt die PHP-Filter: geteilte Anbieternetze, Protokoll-, Test- und Multicast-Bereiche. */
    private const CLOSED_RANGES = [['100.64.0.0', 10], ['192.0.0.0', 24], ['198.18.0.0', 15], ['224.0.0.0', 4]];

    /**
     * @param (Closure(string, string, string, int): array{int, string, string})|null $transport nur für Tests: Adresse, IP, Accept, Höchstgröße → Status, Inhalt, Weiterleitung
     * @param (Closure(string): list<string>)|null $resolver nur für Tests
     */
    public function __construct(private ?Closure $transport = null, private ?Closure $resolver = null) {}

    /** @return array{status: int, body: string, url: string} */
    public function get(string $url, string $accept, int $maxBytes): array
    {
        for ($hop = 0; $hop <= self::REDIRECTS; $hop++) {
            $host = $this->host($url);
            $address = $this->publicAddress($host);
            [$status, $body, $location] = $this->transport === null
                ? $this->curl($url, $host, $address, $accept, $maxBytes)
                : ($this->transport)($url, $address, $accept, $maxBytes);
            if ($status < 300 || $status >= 400 || $location === '') { return ['status' => $status, 'body' => $body, 'url' => $url]; }
            $url = $this->absolute($url, $location);
        }
        throw $this->failed('Diese Seite leitet zu oft weiter.');
    }

    private function host(string $url): string
    {
        $parts = strlen($url) <= 2_048 && filter_var($url, FILTER_VALIDATE_URL) !== false ? parse_url($url) : false;
        $host = strtolower((string) ($parts['host'] ?? ''));
        if ($parts === false || ($parts['scheme'] ?? '') !== 'https' || isset($parts['user']) || isset($parts['pass']) || ($parts['port'] ?? 443) !== 443
            || preg_match('/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]*[a-z0-9]$/', $host) !== 1) {
            throw new AppException('WEB_ADDRESS_REJECTED', 'Bitte eine normale Adresse eingeben, die mit https:// beginnt.', 422);
        }
        return $host;
    }

    private function publicAddress(string $host): string
    {
        $addresses = $this->resolver === null ? (gethostbynamel($host) ?: []) : ($this->resolver)($host);
        if ($addresses === []) { throw $this->failed('Diese Seite wurde nicht gefunden.'); }
        foreach ($addresses as $address) {
            if (!self::isPublic($address)) { throw new AppException('WEB_ADDRESS_REJECTED', 'Diese Adresse ist nicht öffentlich.', 422); }
        }
        return $addresses[0];
    }

    public static function isPublic(string $address): bool
    {
        if (filter_var($address, FILTER_VALIDATE_IP, FILTER_FLAG_IPV4 | FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE) === false) { return false; }
        foreach (self::CLOSED_RANGES as [$start, $bits]) {
            $mask = -1 << (32 - $bits);
            if ((ip2long($address) & $mask) === (ip2long($start) & $mask)) { return false; }
        }
        return true;
    }

    /** @return array{int, string, string} */
    private function curl(string $url, string $host, string $address, string $accept, int $maxBytes): array
    {
        $handle = function_exists('curl_init') ? curl_init($url) : false;
        if ($handle === false) { throw $this->failed('Der Server kann gerade keine Seiten abrufen.'); }
        $content = ''; $location = ''; $tooBig = false;
        curl_setopt_array($handle, [
            CURLOPT_FOLLOWLOCATION => false, CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_TIMEOUT => self::SECONDS, CURLOPT_PROTOCOLS => CURLPROTO_HTTPS,
            CURLOPT_RESOLVE => [$host . ':443:' . $address], CURLOPT_IPRESOLVE => CURL_IPRESOLVE_V4, CURLOPT_PROXY => '', CURLOPT_ENCODING => '',
            CURLOPT_HTTPHEADER => ['Accept: ' . $accept, 'Accept-Language: de'], CURLOPT_USERAGENT => 'Mozilla/5.0 (compatible; ' . Config::userAgent() . ')',
            CURLOPT_HEADERFUNCTION => static function ($curl, string $line) use (&$location): int {
                if (stripos($line, 'location:') === 0) { $location = trim(substr($line, 9)); }
                return strlen($line);
            },
            CURLOPT_WRITEFUNCTION => static function ($curl, string $chunk) use (&$content, &$tooBig, $maxBytes): int {
                if (strlen($content) + strlen($chunk) > $maxBytes) { $tooBig = true; return 0; }
                $content .= $chunk;
                return strlen($chunk);
            },
        ]);
        $success = curl_exec($handle);
        $status = (int) curl_getinfo($handle, CURLINFO_RESPONSE_CODE);
        curl_close($handle);
        if ($tooBig) { throw $this->failed('Diese Seite ist zu groß.'); }
        if ($success === false) { throw $this->failed('Diese Seite antwortet gerade nicht.'); }
        return [$status, $content, $location];
    }

    private function absolute(string $base, string $location): string
    {
        if (preg_match('#^[a-z][a-z0-9+.-]*:#i', $location) === 1) { return $location; }
        $host = (string) parse_url($base, PHP_URL_HOST);
        if (str_starts_with($location, '//')) { return 'https:' . $location; }
        if (str_starts_with($location, '/')) { return 'https://' . $host . $location; }
        return 'https://' . $host . rtrim(str_replace('\\', '/', dirname((string) (parse_url($base, PHP_URL_PATH) ?: '/'))), '/') . '/' . $location;
    }

    private function failed(string $message): AppException { return new AppException('WEB_PAGE_FAILED', $message, 502); }
}
