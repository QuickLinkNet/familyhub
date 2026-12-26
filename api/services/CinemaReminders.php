<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Core\AppException;
use FamilyHub\Repositories\CinemaNightRepository;
use FamilyHub\Repositories\CinemaOpinionRepository;
use FamilyHub\Repositories\CinemaTitleRepository;

/** Hinweise für die beiden: neuer Eintrag, wartende Note, Kinoabend. Kinder bekommen davon nie etwas. */
final class CinemaReminders
{
    private const DAYS = 14;

    public function __construct(private CinemaTitleRepository $titles, private CinemaOpinionRepository $opinions, private CinemaNightRepository $nights, private CinemaSettingsService $settings) {}

    /** @param array{id: string, role: string} $actor @return list<array<string, mixed>> */
    public function pending(array $actor): array
    {
        if (!in_array($actor['role'], ['ADMIN', 'PARENT'], true)) { return []; }
        try { $members = array_column($this->settings->members($actor), null, 'id'); }
        catch (AppException) { return []; }
        $items = [];
        $night = count($members) > 1 ? $this->nights->open(gmdate('c', time() - 3 * 3600)) : null;
        if ($night !== null && $night['matchId'] === null && $night['startedBy'] !== $actor['id'] && !in_array($actor['id'], array_column($this->nights->votes($night['id']), 'memberId'), true)) {
            $items[] = $this->item($night['id'], 'Kinoabend?', 'Such mit aus', $night['createdAt'], '/cinema/night', 'Mitmachen', $members[$night['startedBy']] ?? null);
        }
        $wishes = $this->opinions->wishes(); $ratings = $this->opinions->ratings(); $since = gmdate('c', time() - self::DAYS * 86_400);
        foreach (array_reverse($this->titles->all()) as $title) {
            $author = $members[$title['addedBy']] ?? null;
            if ($title['status'] === 'wish' && $author !== null && $author['id'] !== $actor['id'] && $title['addedAt'] >= $since && !in_array($actor['id'], array_column($wishes[$title['id']] ?? [], 'memberId'), true)) {
                $items[] = $this->item($title['id'], $title['title'], 'Neu im Heimkino. Wie dringend ist dir das?', $title['addedAt'], '/cinema/' . $title['id'], 'Bewerten', $author);
            }
            $rated = array_column($ratings[$title['id']] ?? [], 'memberId');
            if ($title['status'] === 'seen' && $title['seenAt'] >= $since && $rated !== [] && !in_array($actor['id'], $rated, true)) {
                $items[] = $this->item($title['id'], $title['title'], 'Deine Note fehlt noch. Dann deckt ihr auf.', (string) $title['seenAt'], '/cinema/' . $title['id'], 'Note geben', $members[$rated[0]] ?? null);
            }
        }
        return array_slice($items, 0, 3);
    }

    /** @param array<string, mixed>|null $member @return array<string, mixed> */
    private function item(string $id, string $title, string $message, string $since, string $href, string $label, ?array $member): array
    {
        return ['type' => 'CINEMA', 'id' => $id, 'title' => '🍿 ' . $title, 'message' => $message, 'createdAt' => $since, 'href' => $href, 'label' => $label, 'member' => $member];
    }
}
