<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Core\AppException;
use FamilyHub\Core\ArrayShape;
use FamilyHub\Core\Uuid;
use FamilyHub\Repositories\BoardCardRepository;

/** Karten anheften, ändern und abnehmen. Das dürfen nur Eltern. */
final class BoardCardService
{
    private const GROUPS = ['morgen', 'abend', 'haushalt', 'schule', 'essen', 'pflege', 'benehmen'];
    private const RULE_GROUP = 'benehmen';
    private const MAX_STARS = 10;
    private const MAX_CARDS = 40;

    public function __construct(private BoardCardRepository $cards, private MagnetService $magnets) {}

    /** Heftet eine oder mehrere Karten für dieselben Kinder an. @param array<string, mixed> $input @param array{id: string} $actor */
    public function pin(array $input, array $actor): void
    {
        $entries = $input['cards'] ?? null;
        if (!is_array($entries) || $entries === [] || !ArrayShape::isList($entries) || count($entries) > self::MAX_CARDS) {
            throw $this->invalid('Bitte wähle mindestens eine Karte aus.');
        }
        $members = $this->members($input['members'] ?? null);
        $this->cards->atomically(function () use ($entries, $members, $actor): void {
            foreach ($entries as $entry) {
                $known = $this->known($entry);
                $card = $this->card($entry, $known);
                // Hängt die Karte schon, kommen die neuen Kinder dazu.
                $card['members'] = $known !== null && $known['onBoard'] ? $this->merge($known['members'], $members) : $members;
                $this->cards->save($card, $actor['id']);
            }
        });
    }

    /** @param array<string, mixed> $input @param array{id: string} $actor */
    public function update(string $uuid, array $input, array $actor): void
    {
        $known = $this->cards->find($uuid) ?? throw $this->missing();
        $members = $this->members($input['members'] ?? null);
        $this->cards->atomically(fn () => $this->cards->save($this->card($input, $known) + ['members' => $members], $actor['id']));
    }

    public function takeDown(string $uuid): void
    {
        if (!$this->cards->archive($uuid)) { throw $this->missing(); }
    }

    /** @return array<string, mixed>|null */
    private function known(mixed $entry): ?array
    {
        if (!is_array($entry)) { throw $this->invalid('Die Karte ist unvollständig.'); }
        if (isset($entry['id'])) { return $this->cards->find((string) $entry['id']) ?? throw $this->missing(); }
        return isset($entry['key']) ? $this->cards->findByKey((string) $entry['key']) : null;
    }

    /** @param array<string, mixed> $input @param array<string, mixed>|null $known @return array<string, mixed> */
    private function card(array $input, ?array $known): array
    {
        $key = $known['key'] ?? (isset($input['key']) ? (string) $input['key'] : null);
        $title = trim((string) ($input['title'] ?? ''));
        $icon = trim((string) ($input['icon'] ?? ''));
        $group = (string) ($input['group'] ?? '');
        $stars = filter_var($input['stars'] ?? 1, FILTER_VALIDATE_INT);
        if ($known === null && $key !== null && preg_match('/^[a-z0-9-]{2,60}$/', $key) !== 1) { throw $this->invalid('Die Karte ist unbekannt.'); }
        if (mb_strlen($title) < 2 || mb_strlen($title) > 60) { throw $this->invalid('Der Text der Karte muss zwischen 2 und 60 Zeichen lang sein.'); }
        if ($icon === '' || mb_strlen($icon) > 12 || preg_match('/[\p{L}\p{Cc}<>&]/u', str_replace("\u{200D}", '', $icon)) === 1) { throw $this->invalid('Bitte wähle ein Bild für die Karte.'); }
        if (!in_array($group, self::GROUPS, true)) { throw $this->invalid('Bitte wähle eine Farbgruppe.'); }
        if ($stars === false || $stars < 1 || $stars > self::MAX_STARS) { throw $this->invalid(sprintf('Eine Karte bringt 1 bis %d Sterne.', self::MAX_STARS)); }
        $rule = $group === self::RULE_GROUP;
        return [
            'id' => $known['id'] ?? Uuid::v4(), 'key' => $key, 'group' => $group, 'icon' => $icon, 'title' => $title,
            // Regeln bringen immer genau einen Stern (Spec 23 §11).
            'stars' => $rule ? 1 : $stars, 'kind' => $rule ? 'RULE' : 'TASK',
            'isPrivate' => BoardPrivacy::isAlwaysPrivate($key) || ($input['isPrivate'] ?? false) === true,
        ];
    }

    /** @return list<array{memberId: string, weekdays: list<int>}> */
    private function members(mixed $input): array
    {
        if (!is_array($input) || $input === []) { throw $this->invalid('Bitte wähle, für wen die Karte ist.'); }
        $kids = array_column($this->magnets->kids(), 'id');
        $members = [];
        foreach ($input as $entry) {
            $memberId = is_array($entry) ? (string) ($entry['memberId'] ?? '') : '';
            $weekdays = is_array($entry) && is_array($entry['weekdays'] ?? null) ? $entry['weekdays'] : [];
            $days = array_values(array_filter(range(1, 7), static fn (int $day): bool => in_array($day, $weekdays, true)));
            if (!in_array($memberId, $kids, true)) { throw $this->invalid('Karten sind für aktive Kinder der Familie.'); }
            if ($days === []) { throw $this->invalid('Bitte wähle mindestens einen Wochentag.'); }
            $members[$memberId] = ['memberId' => $memberId, 'weekdays' => $days];
        }
        return array_values($members);
    }

    /** @param list<array{memberId: string, weekdays: list<int>}> $old @param list<array{memberId: string, weekdays: list<int>}> $new @return list<array{memberId: string, weekdays: list<int>}> */
    private function merge(array $old, array $new): array
    {
        return array_values(array_column($new, null, 'memberId') + array_column($old, null, 'memberId'));
    }

    private function invalid(string $message): AppException { return new AppException('VALIDATION_ERROR', $message, 422); }

    private function missing(): AppException { return new AppException('NOT_FOUND', 'Diese Karte hängt nicht mehr an der Tafel.', 404); }
}
