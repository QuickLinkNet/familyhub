<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Core\AppException;

/** Prüft, was ein Gerät dem anderen zum Verbinden schickt, und lässt nur Bekanntes durch. */
final class CallSignals
{
    private const MAX_AT_ONCE = 40;
    private const MAX_SDP = 40_000;
    private const MAX_CANDIDATE = 1_000;

    /** @param array<string, mixed> $input @return list<string> je Meldung ein JSON-Text */
    public static function read(array $input): array
    {
        $signals = $input['signals'] ?? null;
        if (!is_array($signals) || $signals === [] || count($signals) > self::MAX_AT_ONCE) { throw self::problem(); }
        return array_map(static fn (mixed $signal): string => json_encode(self::signal($signal), JSON_THROW_ON_ERROR | JSON_UNESCAPED_SLASHES), array_values($signals));
    }

    /** @return array<string, string|int|null> */
    private static function signal(mixed $signal): array
    {
        $type = is_array($signal) ? ($signal['type'] ?? null) : null;
        if ($type === 'offer' || $type === 'answer') {
            $sdp = $signal['sdp'] ?? null;
            if (!is_string($sdp) || !str_starts_with($sdp, 'v=0') || strlen($sdp) > self::MAX_SDP) { throw self::problem(); }
            return ['type' => $type, 'sdp' => $sdp];
        }
        if ($type === 'candidate') {
            $candidate = $signal['candidate'] ?? null; $mid = $signal['sdpMid'] ?? null; $line = $signal['sdpMLineIndex'] ?? null;
            if (!is_string($candidate) || strlen($candidate) > self::MAX_CANDIDATE || ($mid !== null && (!is_string($mid) || strlen($mid) > 32)) || ($line !== null && !is_int($line))) { throw self::problem(); }
            return ['type' => $type, 'candidate' => $candidate, 'sdpMid' => $mid, 'sdpMLineIndex' => $line];
        }
        throw self::problem();
    }

    private static function problem(): AppException { return new AppException('VALIDATION_ERROR', 'Die Verbindungsdaten sind ungültig.', 422); }
}
