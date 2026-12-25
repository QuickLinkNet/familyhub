<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Core\AppException;
use FamilyHub\Core\ArrayShape;
use FamilyHub\Repositories\CinemaOpinionRepository;
use FamilyHub\Repositories\CinemaTitleRepository;

/** Dringlichkeit, eigene Reihenfolge, Noten und Kommentare. Jede Person ändert nur ihre eigenen. */
final class CinemaOpinionService
{
    private const STATUSES = ['wish', 'watching', 'seen'];

    public function __construct(private CinemaOpinionRepository $opinions, private CinemaTitleRepository $titles, private CinemaTitleService $titleService) {}

    /** @param array<string, mixed> $input @param array{id: string} $actor */
    public function wish(string $titleId, array $input, array $actor): void
    {
        $this->titleService->require($titleId);
        $this->opinions->setWish($titleId, $actor['id'], CinemaTitleService::urgency($input['urgency'] ?? null));
    }

    /** Die eigene Liste von oben nach unten. Wer über eine Stufengrenze zieht, ändert die Stufe mit. @param array<string, mixed> $input @param array{id: string} $actor */
    public function order(array $input, array $actor): void
    {
        $entries = $input['titles'] ?? null;
        if (!is_array($entries) || $entries === [] || !ArrayShape::isList($entries) || count($entries) > 500) { throw $this->invalid('Die Reihenfolge ist unvollständig.'); }
        $known = array_column($this->titles->all(), 'id');
        $order = []; $previous = 5;
        foreach ($entries as $entry) {
            $id = is_array($entry) ? (string) ($entry['id'] ?? '') : '';
            $urgency = CinemaTitleService::urgency(is_array($entry) ? ($entry['urgency'] ?? null) : null);
            if (!in_array($id, $known, true) || isset($order[$id])) { throw $this->invalid('Die Liste hat sich geändert. Bitte noch einmal versuchen.'); }
            if ($urgency > $previous) { throw $this->invalid('Dringendere Titel stehen immer weiter oben.'); }
            $order[$id] = ['id' => $id, 'urgency' => $previous = $urgency];
        }
        $this->opinions->saveOrder($actor['id'], array_values($order));
    }

    /** @param array<string, mixed> $input */
    public function status(string $titleId, array $input): void
    {
        $this->titleService->require($titleId);
        $status = (string) ($input['status'] ?? '');
        if (!in_array($status, self::STATUSES, true)) { throw $this->invalid('Der Stand ist unbekannt.'); }
        $this->titles->setStatus($titleId, $status);
    }

    /** @param array<string, mixed> $input @param array{id: string} $actor @param list<array{id: string}> $members */
    public function rate(string $titleId, array $input, array $actor, array $members): void
    {
        $title = $this->titleService->require($titleId);
        $score = $input['score'] ?? null;
        $sentence = trim((string) ($input['sentence'] ?? ''));
        if (!is_int($score) || $score < 1 || $score > 10) { throw $this->invalid('Die Note geht von 1 bis 10.'); }
        if (mb_strlen($sentence) > 160) { throw $this->invalid('Der Satz darf höchstens 160 Zeichen lang sein.'); }
        if (count($members) > 1 && self::isRevealed($this->opinions->ratings()[$titleId] ?? [], $members)) {
            throw new AppException('CINEMA_REVEALED', 'Die Noten sind schon aufgedeckt.', 409);
        }
        if ($title['status'] !== 'seen') { $this->titles->setStatus($titleId, 'seen'); }
        $this->opinions->saveRating($titleId, $actor['id'], $score, $sentence === '' ? null : $sentence);
    }

    /** @param array{id: string} $actor @param list<array{id: string}> $members */
    public function uncover(string $titleId, array $actor, array $members): void
    {
        if (!self::isRevealed($this->opinions->ratings()[$titleId] ?? [], $members)) {
            throw new AppException('CINEMA_NOT_REVEALED', 'Aufgedeckt wird, sobald beide bewertet haben.', 409);
        }
        $this->opinions->uncover($titleId, $actor['id']);
    }

    /** @param array<string, mixed> $input @param array{id: string} $actor */
    public function comment(string $titleId, array $input, array $actor): void
    {
        $this->titleService->require($titleId);
        $text = trim((string) ($input['text'] ?? ''));
        if ($text === '' || mb_strlen($text) > 300) { throw $this->invalid('Bitte schreib 1 bis 300 Zeichen.'); }
        $this->opinions->addComment($titleId, $actor['id'], $text);
    }

    /** @param array{id: string} $actor */
    public function removeComment(string $commentId, array $actor): void
    {
        if (!$this->opinions->removeComment($commentId, $actor['id'])) { throw new AppException('NOT_FOUND', 'Dieser Kommentar ist nicht (mehr) deiner.', 404); }
    }

    /** Aufgedeckt ist, was alle aus dem Heimkino bewertet haben. @param list<array{memberId: string}> $ratings @param list<array{id: string}> $members */
    public static function isRevealed(array $ratings, array $members): bool
    {
        return array_diff(array_column($members, 'id'), array_column($ratings, 'memberId')) === [];
    }

    private function invalid(string $message): AppException { return new AppException('VALIDATION_ERROR', $message, 422); }
}
