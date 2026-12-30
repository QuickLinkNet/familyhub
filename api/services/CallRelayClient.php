<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use Closure;
use FamilyHub\Config\Config;
use FamilyHub\Core\AppException;

/** Holt bei Cloudflare kurzlebige Zugänge zum Vermittler. Der Schlüssel bleibt auf dem Server und steht nie in einer Fehlermeldung. */
final class CallRelayClient
{
    private const API = 'https://rtc.live.cloudflare.com/v1/turn/keys/';
    private const MAX_BYTES = 65_536;

    /** @param (Closure(string, list<string>, string): array{int, string})|null $transport nur für Tests */
    public function __construct(private ?Closure $transport = null) {}

    /** @return list<array{urls: list<string>, username?: string, credential?: string}> */
    public function servers(string $keyId, string $token, int $seconds): array
    {
        $url = self::API . rawurlencode($keyId) . '/credentials/generate-ice-servers';
        [$status, $answer] = $this->post($url, $token, json_encode(['ttl' => $seconds], JSON_THROW_ON_ERROR));
        if ($status >= 400 && $status < 429) { throw new AppException('CALL_RELAY_REJECTED', self::reason($status), 422); }
        $data = $status >= 200 && $status < 300 ? json_decode($answer, true) : null;
        $servers = is_array($data) && is_array($data['iceServers'] ?? null) ? $data['iceServers'] : [];
        $servers = array_values(array_filter(array_map([self::class, 'server'], isset($servers['urls']) ? [$servers] : $servers)));
        if ($servers === []) { throw self::unavailable(); }
        return $servers;
    }

    /** Macht einen Zugang vor seinem Ablauf ungültig. `false`: Er könnte noch gelten. */
    public function revoke(string $keyId, string $token, string $username): bool
    {
        try { [$status] = $this->post(self::API . rawurlencode($keyId) . '/credentials/' . rawurlencode($username) . '/revoke', $token, ''); }
        catch (AppException) { return false; }
        return $status >= 200 && $status < 300;
    }

    /** @return array{urls: list<string>, username?: string, credential?: string}|null */
    private static function server(mixed $server): ?array
    {
        $urls = array_values(array_filter((array) ($server['urls'] ?? []), [self::class, 'isUseful']));
        if ($urls === []) { return null; }
        return is_string($server['username'] ?? null) && is_string($server['credential'] ?? null)
            ? ['urls' => $urls, 'username' => $server['username'], 'credential' => $server['credential']]
            : ['urls' => $urls];
    }

    /** Ein Weg über UDP und einer über den Port für Webseiten reichen. Jeder weitere macht das Verbinden nur langsamer. */
    private static function isUseful(mixed $url): bool
    {
        return is_string($url) && preg_match('/^(stun:[^?]+:3478|turn:[^?]+:3478\?transport=udp|turns:[^?]+:443\?transport=tcp)$/', $url) === 1;
    }

    /** @return array{int, string} */
    private function post(string $url, string $token, string $body): array
    {
        $headers = ['Authorization: Bearer ' . $token, 'Content-Type: application/json', 'Accept: application/json'];
        if ($this->transport !== null) { return ($this->transport)($url, $headers, $body); }
        $handle = curl_init($url);
        if ($handle === false) { throw self::unavailable(); }
        curl_setopt_array($handle, [
            CURLOPT_POST => true, CURLOPT_POSTFIELDS => $body, CURLOPT_HTTPHEADER => $headers, CURLOPT_USERAGENT => Config::userAgent(),
            CURLOPT_FOLLOWLOCATION => false, CURLOPT_CONNECTTIMEOUT => 3, CURLOPT_TIMEOUT => 5, CURLOPT_PROTOCOLS => CURLPROTO_HTTPS, CURLOPT_RETURNTRANSFER => true,
        ]);
        $answer = curl_exec($handle);
        $status = (int) curl_getinfo($handle, CURLINFO_RESPONSE_CODE);
        curl_close($handle);
        if (!is_string($answer) || strlen($answer) > self::MAX_BYTES) { throw self::unavailable(); }
        return [$status, $answer];
    }

    /** Cloudflare sagt genau, welches Feld nicht stimmt. */
    private static function reason(int $status): string
    {
        return match ($status) {
            404 => 'Diese ID gehört zu keinem TURN-Schlüssel. Lege ihn bei Cloudflare unter „Realtime“ → „TURN Server“ an, nicht unter „Serverless SFU“.',
            401, 403 => 'Das Geheimnis passt nicht zu dieser Schlüssel-ID. Kopiere es noch einmal oder lege bei Cloudflare einen neuen Schlüssel an.',
            default => 'Cloudflare nimmt den Schlüssel nicht an. Bitte prüfe beide Felder.',
        };
    }

    private static function unavailable(): AppException
    {
        return new AppException('CALL_RELAY_UNAVAILABLE', 'Cloudflare antwortet gerade nicht. Bitte gleich noch einmal versuchen.', 502);
    }
}
