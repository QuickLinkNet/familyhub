<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Core\AppException;
use FamilyHub\Repositories\CinemaNightRepository;
use FamilyHub\Repositories\CinemaOpinionRepository;
use FamilyHub\Repositories\CinemaTitleRepository;

/** Kinoabend: Beide wischen auf dem eigenen Gerät. Wer was mag, erfährt niemand, erst der Treffer zählt. */
final class CinemaNightService
{
    private const HOURS = 3;
    private const CARDS = 20;

    public function __construct(private CinemaNightRepository $nights, private CinemaTitleRepository $titles, private CinemaOpinionRepository $opinions, private CinemaSettingsService $settings) {}

    /** @param array{id: string} $actor @return array<string, mixed>|null */
    public function current(array $actor): ?array
    {
        $members = $this->settings->requireMembers($actor);
        $night = $this->nights->open(gmdate('c', time() - self::HOURS * 3600));
        if ($night === null) { return null; }
        // Entfernte Titel fallen aus dem Stapel.
        $night['cards'] = array_values(array_intersect($night['cards'], array_column($this->titles->all(), 'id')));
        $mine = []; $counts = array_fill_keys(array_column($members, 'id'), 0);
        foreach ($this->nights->votes($night['id']) as $vote) {
            if ($vote['memberId'] === $actor['id']) { $mine[] = ['titleId' => $vote['titleId'], 'wants' => $vote['wants']]; }
            if (isset($counts[$vote['memberId']]) && in_array($vote['titleId'], $night['cards'], true)) { $counts[$vote['memberId']]++; }
        }
        $finished = $night['cards'] !== [] && min($counts) >= count($night['cards']);
        return $night + [
            'votes' => $mine,
            'swiped' => array_map(static fn (string $id, int $count): array => ['memberId' => $id, 'count' => $count], array_keys($counts), array_values($counts)),
            // Kein Treffer: Dann schlägt das Heimkino vor, was ihr zusammen am dringendsten wollt.
            'suggestionId' => $finished && $night['matchId'] === null ? $night['cards'][0] : null,
        ];
    }

    /** @param array<string, mixed> $input @param array{id: string} $actor */
    public function start(array $input, array $actor): void
    {
        $this->settings->requireMembers($actor);
        $kind = (string) ($input['kind'] ?? '');
        $minutes = $input['maxMinutes'] ?? null;
        $only = $input['subscriptionOnly'] ?? false;
        $skip = is_array($input['skip'] ?? null) ? $input['skip'] : [];
        if (!in_array($kind, ['movie', 'series'], true) || !is_bool($only) || ($minutes !== null && (!is_int($minutes) || $minutes < 10 || $minutes > 600))) {
            throw new AppException('VALIDATION_ERROR', 'Die Auswahl für den Kinoabend ist ungültig.', 422);
        }
        $cards = $this->cards($kind, $minutes, $only, $skip);
        if ($cards === []) { throw new AppException('CINEMA_NO_CARDS', 'Dazu passt gerade nichts von eurer Merkliste.', 422); }
        $this->nights->start(['kind' => $kind, 'maxMinutes' => $minutes, 'subscriptionOnly' => $only], $cards, $actor['id']);
    }

    /** @param array<string, mixed> $input @param array{id: string} $actor */
    public function vote(array $input, array $actor): void
    {
        $members = $this->settings->requireMembers($actor);
        $night = $this->nights->open(gmdate('c', time() - self::HOURS * 3600));
        $titleId = (string) ($input['titleId'] ?? '');
        if ($night === null || ($input['nightId'] ?? '') !== $night['id']) { throw new AppException('CINEMA_NIGHT_OVER', 'Diese Runde ist schon vorbei.', 409); }
        if (!in_array($titleId, $night['cards'], true) || $this->titles->find($titleId) === null || !is_bool($input['wants'] ?? null)) { throw new AppException('VALIDATION_ERROR', 'Diese Karte gehört nicht zur Runde.', 422); }
        if ($night['matchId'] === null) { $this->nights->vote($night['id'], $titleId, $actor['id'], $input['wants'], count($members)); }
    }

    /** @param array{id: string} $actor */
    public function close(array $actor): void
    {
        $this->settings->requireMembers($actor);
        $night = $this->nights->open(gmdate('c', time() - self::HOURS * 3600));
        if ($night !== null) { $this->nights->close($night['id']); }
    }

    /** Was ihr zusammen am dringendsten wollt, liegt oben. @param array<mixed> $skip @return list<string> */
    private function cards(string $kind, ?int $minutes, bool $subscriptionOnly, array $skip): array
    {
        $wishes = $this->opinions->wishes(); $subscriptions = $this->settings->subscriptions(); $ranked = [];
        foreach ($this->titles->all() as $title) {
            $facts = $title['facts']; $runtime = $facts['runtime'] ?? null;
            if ($title['kind'] !== $kind || $title['status'] === 'seen' || in_array($title['id'], $skip, true)) { continue; }
            if ($minutes !== null && $runtime !== null && $runtime > $minutes) { continue; }
            if ($subscriptionOnly && array_filter($facts['offers'] ?? [], static fn (array $offer): bool => CinemaService::isIncluded($offer, $subscriptions)) === []) { continue; }
            $urgencies = array_column($wishes[$title['id']] ?? [], 'urgency');
            $ranked[$title['id']] = [array_sum($urgencies), $urgencies === [] ? 0 : min($urgencies)];
        }
        arsort($ranked);
        return array_slice(array_keys($ranked), 0, self::CARDS);
    }
}
