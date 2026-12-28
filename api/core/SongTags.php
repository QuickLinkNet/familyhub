<?php
declare(strict_types=1);

namespace FamilyHub\Core;

/** Liest Titel und Titelbild aus dem ID3-Kopf einer MP3 (Version 2.3 und 2.4). */
final class SongTags
{
    private const MAX_TAG_SIZE = 8_388_608;

    /** @return array{title: string|null, cover: string|null} */
    public static function read(string $path): array
    {
        $tags = ['title' => null, 'cover' => null];
        $file = @fopen($path, 'rb');
        if ($file === false) { return $tags; }
        $head = (string) fread($file, 10);
        $version = strlen($head) === 10 && str_starts_with($head, 'ID3') ? ord($head[3]) : 0;
        $size = $version === 3 || $version === 4 ? self::number(substr($head, 6, 4), true) : 0;
        $body = $size > 0 && $size <= self::MAX_TAG_SIZE ? (string) stream_get_contents($file, $size) : '';
        fclose($file);
        if ($body === '') { return $tags; }
        $flags = ord($head[5]);
        if ($flags & 0x80) { $body = str_replace("\xFF\x00", "\xFF", $body); }
        $at = $flags & 0x40 ? self::number(substr($body, 0, 4), $version === 4) + ($version === 4 ? 0 : 4) : 0;
        while ($at + 10 <= strlen($body)) {
            $name = substr($body, $at, 4);
            $length = self::number(substr($body, $at + 4, 4), $version === 4);
            if (preg_match('/^[A-Z0-9]{4}$/D', $name) !== 1 || $length < 1 || $at + 10 + $length > strlen($body)) { break; }
            $content = substr($body, $at + 10, $length);
            if ($name === 'TIT2') { $tags['title'] ??= self::text(ord($content[0]), substr($content, 1)); }
            if ($name === 'APIC') { $tags['cover'] ??= self::picture($content); }
            $at += 10 + $length;
        }
        return $tags;
    }

    /** Vier Bytes als Zahl, je nach Version mit 7 oder 8 Bit pro Byte. */
    private static function number(string $bytes, bool $sevenBit): int
    {
        if (strlen($bytes) !== 4) { return 0; }
        $value = 0;
        foreach (str_split($bytes) as $byte) { $value = $sevenBit ? ($value << 7) | (ord($byte) & 0x7F) : ($value << 8) | ord($byte); }
        return $value;
    }

    private static function text(int $encoding, string $text): ?string
    {
        $from = [0 => 'ISO-8859-1', 1 => str_starts_with($text, "\xFE\xFF") ? 'UTF-16BE' : 'UTF-16LE', 2 => 'UTF-16BE', 3 => 'UTF-8'][$encoding] ?? null;
        if ($from === null) { return null; }
        if ($encoding === 1 && preg_match('/^(\xFF\xFE|\xFE\xFF)/', $text) === 1) { $text = substr($text, 2); }
        $plain = trim(explode("\0", (string) mb_convert_encoding($text, 'UTF-8', $from))[0]);
        return $plain === '' ? null : $plain;
    }

    /** Aufbau: Kodierung, Bildtyp, Art, Beschreibung, Bild. */
    private static function picture(string $content): ?string
    {
        $wide = in_array(ord($content[0]), [1, 2], true);
        $typeEnd = strpos($content, "\0", 1);
        if ($typeEnd === false) { return null; }
        $at = $typeEnd + 2;
        if ($wide) {
            while ($at + 1 < strlen($content) && substr($content, $at, 2) !== "\0\0") { $at += 2; }
            $at += 2;
        } else {
            $end = strpos($content, "\0", min($at, strlen($content)));
            if ($end === false) { return null; }
            $at = $end + 1;
        }
        $image = substr($content, $at);
        return $image === '' ? null : $image;
    }
}
