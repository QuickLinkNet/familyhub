<?php
declare(strict_types=1);

namespace FamilyHub\Core;

/** Ein Ausschnitt einer Datei. iPhones spielen Musik nur, wenn der Server Ausschnitte liefern kann. */
final class ByteRange
{
    private function __construct(public int $start, public int $end, public bool $isPart) {}

    /** Liest den Kopf `Range`. Mehrere oder unverständliche Ausschnitte bekommen die ganze Datei, unerfüllbare `null`. */
    public static function from(?string $header, int $size): ?self
    {
        $whole = new self(0, $size - 1, false);
        if ($header === null || preg_match('/^bytes=(\d{0,15})-(\d{0,15})$/D', trim($header), $match) !== 1 || $match[1] . $match[2] === '') { return $whole; }
        [, $from, $to] = $match;
        if ($from === '') { return (int) $to === 0 ? null : new self(max(0, $size - (int) $to), $size - 1, true); }
        $start = (int) $from;
        $end = $to === '' ? $size - 1 : min((int) $to, $size - 1);
        if ($to !== '' && (int) $to < $start) { return $whole; }
        return $start >= $size ? null : new self($start, $end, true);
    }

    public function length(): int { return $this->end - $this->start + 1; }
}
