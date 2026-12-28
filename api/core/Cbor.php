<?php
declare(strict_types=1);

namespace FamilyHub\Core;

/** Liest den Teil von CBOR (RFC 8949), den Passkeys verwenden: Zahlen, Bytes, Text, Listen, Zuordnungen, true, false und null. */
final class Cbor
{
    private const MAX_DEPTH = 8;
    private int $offset = 0;

    private function __construct(private string $bytes) {}

    /** @return mixed Der erste Wert; was dahinter steht, bleibt unbeachtet. */
    public static function decode(string $bytes): mixed
    {
        return (new self($bytes))->value(0);
    }

    private function value(int $depth): mixed
    {
        if ($depth > self::MAX_DEPTH) { throw new \InvalidArgumentException('CBOR ist zu tief verschachtelt.'); }
        $head = ord($this->take(1));
        $type = $head >> 5;
        $info = $head & 0x1f;
        if ($type === 7) { return $this->simple($info); }
        $size = $this->size($info);
        switch ($type) {
            case 0: return $size;
            case 1: return -1 - $size;
            case 2:
            case 3: return $this->take($size);
            case 4: return $this->items($size, $depth);
            case 5: return $this->map($size, $depth);
            default: throw new \InvalidArgumentException('CBOR enthält einen unbekannten Typ.');
        }
    }

    private function simple(int $info): ?bool
    {
        if ($info === 20) { return false; }
        if ($info === 21) { return true; }
        if ($info === 22) { return null; }
        throw new \InvalidArgumentException('CBOR enthält einen unbekannten Wert.');
    }

    /** @return list<mixed> */
    private function items(int $size, int $depth): array
    {
        $items = [];
        for ($index = 0; $index < $size; $index++) { $items[] = $this->value($depth + 1); }
        return $items;
    }

    /** @return array<int|string, mixed> */
    private function map(int $size, int $depth): array
    {
        $map = [];
        for ($index = 0; $index < $size; $index++) {
            $key = $this->value($depth + 1);
            if (!is_int($key) && !is_string($key)) { throw new \InvalidArgumentException('CBOR enthält einen ungültigen Schlüssel.'); }
            $map[$key] = $this->value($depth + 1);
        }
        return $map;
    }

    private function size(int $info): int
    {
        if ($info < 24) { return $info; }
        if ($info === 24) { return ord($this->take(1)); }
        if ($info === 25) { return (int) unpack('n', $this->take(2))[1]; }
        if ($info === 26) { return (int) unpack('N', $this->take(4))[1]; }
        throw new \InvalidArgumentException('CBOR enthält eine ungültige Länge.');
    }

    private function take(int $length): string
    {
        if ($length > strlen($this->bytes) - $this->offset) { throw new \InvalidArgumentException('CBOR ist unvollständig.'); }
        $part = substr($this->bytes, $this->offset, $length);
        $this->offset += $length;
        return $part;
    }
}
