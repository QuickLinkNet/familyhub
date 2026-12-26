<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Core\AppException;
use FamilyHub\Core\ProductCode;
use FamilyHub\Core\Transaction;
use FamilyHub\Core\Uuid;
use FamilyHub\Repositories\ProductRepository;
use FamilyHub\Repositories\ScanRepository;
use FamilyHub\Repositories\ShoppingRepository;
use PDO;

/** Leer? Piep! Ein Scan schreibt auf, erhöht die Menge oder hakt im Laden ab. */
final class ScanService
{
    private const LIVE_SECONDS = 120;
    private const FREQUENT_DAYS = 60;

    public function __construct(private PDO $database, private ScanRepository $scans, private ProductService $products, private ShoppingRepository $shopping) {}

    /** @param array<string, mixed> $input @param array{id: string} $actor @return array<string, mixed> */
    public function scan(array $input, array $actor): array
    {
        $code = $this->products->code((string) ($input['code'] ?? ''));
        if ($code === ProductCode::TEST) { return $this->answer('test', $code, $this->scans->add($code, 'test', 'test', null, $actor['id'])); }
        $listId = (string) ($input['listId'] ?? ''); $mode = (string) ($input['mode'] ?? 'add');
        if (!in_array($mode, ['add', 'check', 'tap'], true) || $this->shopping->findList($listId) === null) { throw new AppException('VALIDATION_ERROR', 'Die Einkaufsliste wurde nicht gefunden.', 422); }
        ['product' => $product, 'answered' => $answered] = $this->products->identify($code);
        if ($product === null) { return $this->answer('unknown', $code) + ['answered' => $answered]; }
        return Transaction::immediate($this->database, function () use ($product, $mode, $listId, $actor): array {
            $open = $this->shopping->findOpenProduct($listId, $product['code'], $product['name']);
            [$result, $item] = $mode === 'check' ? $this->check($open, $actor) : $this->write($open, $product, $listId, $actor);
            $scanId = $item === null ? null : $this->scans->add($product['code'], $mode, $result, $open ?? $item, $actor['id']);
            return $this->answer($result, $product['code'], $scanId, $product, $item);
        });
    }

    /** Nimmt genau diesen einen Scan zurück. */
    public function undo(string $scanId): void
    {
        $scan = $this->scans->find($scanId) ?? throw new AppException('NOT_FOUND', 'Dieser Scan ist schon zurückgenommen.', 404);
        Transaction::immediate($this->database, function () use ($scan): void {
            $item = $scan['item_uuid'] === null ? null : $this->shopping->findItem($scan['item_uuid']);
            if ($item !== null && $scan['result'] === 'added') { $this->shopping->deleteItem($item['uuid']); }
            if ($item !== null && $scan['result'] === 'raised') { $this->shopping->setQuantity($item['uuid'], $scan['previous_quantity']); }
            if ($item !== null && $scan['result'] === 'checked' && (bool) $item['is_checked']) { $this->shopping->toggleItem($item['uuid'], $scan['member_uuid']); }
            $this->scans->delete($scan['uuid']);
        });
    }

    /** @return array<string, mixed> */
    public function overview(): array
    {
        $latest = $this->scans->latest(gmdate('c', time() - self::LIVE_SECONDS), 4);
        $frequent = $this->scans->frequent(gmdate('c', time() - self::FREQUENT_DAYS * 86_400), 3, 6);
        return [
            'live' => $latest === [] ? null : [
                'member' => ['id' => $latest[0]['member_uuid'], 'name' => $latest[0]['member_name'], 'color' => $latest[0]['member_color']], 'at' => $latest[0]['scanned_at'],
                'products' => array_map([ProductRepository::class, 'map'], $latest),
            ],
            // Ein oder zwei Produkte sind noch kein Muster.
            'frequent' => count($frequent) < 3 ? [] : array_map([ProductRepository::class, 'map'], $frequent),
            'testedAt' => $this->scans->lastTestAt(gmdate('c', time() - 3600)),
        ];
    }

    /** „1 Stück“ wird „2 Stück“. Gewogenes wie „500 g“ bleibt, wie es ist. */
    public static function raise(?string $quantity): ?string
    {
        if ($quantity === null || trim($quantity) === '') { return '2 Stück'; }
        if (preg_match('/^(\d{1,3})(?:\s*(\p{L}[\p{L}.]*))?$/u', trim($quantity), $match) !== 1) { return null; }
        $unit = $match[2] ?? 'Stück';
        return in_array(mb_strtolower($unit), ['g', 'kg', 'mg', 'ml', 'cl', 'dl', 'l', 'el', 'tl'], true) ? null : ((int) $match[1] + 1) . ' ' . $unit;
    }

    /** @param array<string, mixed>|null $open @param array<string, mixed> $product @param array{id: string} $actor @return array{string, array<string, mixed>} */
    private function write(?array $open, array $product, string $listId, array $actor): array
    {
        if ($open !== null) {
            $quantity = self::raise($open['quantity']);
            if ($quantity !== null) { $this->shopping->setQuantity($open['uuid'], $quantity); }
            $this->shopping->linkProduct($open['uuid'], $product['code']);
            return [$quantity === null ? 'present' : 'raised', ['quantity' => $quantity ?? $open['quantity']] + $open];
        }
        $now = gmdate('c');
        $item = [
            'uuid' => Uuid::v4(), 'list_uuid' => $listId, 'name' => $product['name'], 'quantity' => '1 Stück', 'category' => $product['category'], 'note' => null, 'is_urgent' => 0,
            'product_code' => $product['code'], 'added_by_member_uuid' => $actor['id'], 'created_at' => $now, 'updated_at' => $now,
        ];
        $this->shopping->createItem($item);
        return ['added', $item];
    }

    /** @param array<string, mixed>|null $open @param array{id: string} $actor @return array{string, array<string, mixed>|null} */
    private function check(?array $open, array $actor): array
    {
        if ($open === null) { return ['missing', null]; }
        $this->shopping->toggleItem($open['uuid'], $actor['id']);
        return ['checked', $open];
    }

    /** @param array<string, mixed>|null $product @param array<string, mixed>|null $item @return array<string, mixed> */
    private function answer(string $result, string $code, ?string $scanId = null, ?array $product = null, ?array $item = null): array
    {
        return ['result' => $result, 'code' => $code, 'scanId' => $scanId, 'product' => $product, 'item' => $item === null ? null : ['id' => $item['uuid'], 'quantity' => $item['quantity']]];
    }
}
