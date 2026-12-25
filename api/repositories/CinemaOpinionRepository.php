<?php
declare(strict_types=1);

namespace FamilyHub\Repositories;

use FamilyHub\Core\Transaction;
use FamilyHub\Core\Uuid;
use PDO;

/** Was die beiden meinen: Dringlichkeit, Noten und kurze Kommentare. */
final class CinemaOpinionRepository
{
    public function __construct(private PDO $database) {}

    /** @return array<string, list<array{memberId: string, urgency: int, sort: int}>> je Titel */
    public function wishes(): array
    {
        $byTitle = [];
        foreach ($this->database->query('SELECT * FROM cinema_wishes ORDER BY title_uuid, member_uuid')->fetchAll() as $row) {
            $byTitle[$row['title_uuid']][] = ['memberId' => $row['member_uuid'], 'urgency' => (int) $row['urgency'], 'sort' => (int) $row['sort']];
        }
        return $byTitle;
    }

    /** Eine neue Stufe stellt den Titel in seiner Gruppe hinten an. */
    public function setWish(string $titleUuid, string $memberUuid, int $urgency): void
    {
        $last = $this->database->prepare('SELECT COALESCE(MAX(sort), 0) + 1 FROM cinema_wishes WHERE member_uuid = ?');
        $last->execute([$memberUuid]);
        $this->saveWish($titleUuid, $memberUuid, $urgency, (int) $last->fetchColumn());
    }

    /** @param list<array{id: string, urgency: int}> $titles */
    public function saveOrder(string $memberUuid, array $titles): void
    {
        Transaction::immediate($this->database, function () use ($memberUuid, $titles): void {
            foreach ($titles as $index => $title) { $this->saveWish($title['id'], $memberUuid, $title['urgency'], $index); }
        });
    }

    /** @return array<string, list<array{memberId: string, score: int, sentence: string|null, uncovered: bool}>> je Titel */
    public function ratings(): array
    {
        $byTitle = [];
        foreach ($this->database->query('SELECT * FROM cinema_ratings ORDER BY title_uuid, member_uuid')->fetchAll() as $row) {
            $byTitle[$row['title_uuid']][] = ['memberId' => $row['member_uuid'], 'score' => (int) $row['score'], 'sentence' => $row['sentence'], 'uncovered' => $row['uncovered_at'] !== null];
        }
        return $byTitle;
    }

    public function saveRating(string $titleUuid, string $memberUuid, int $score, ?string $sentence): void
    {
        $this->database->prepare('INSERT OR REPLACE INTO cinema_ratings (title_uuid, member_uuid, score, sentence, created_at) VALUES (?, ?, ?, ?, ?)')
            ->execute([$titleUuid, $memberUuid, $score, $sentence, gmdate('c')]);
    }

    public function uncover(string $titleUuid, string $memberUuid): void
    {
        $this->database->prepare('UPDATE cinema_ratings SET uncovered_at = COALESCE(uncovered_at, ?) WHERE title_uuid = ? AND member_uuid = ?')
            ->execute([gmdate('c'), $titleUuid, $memberUuid]);
    }

    /** @return array<string, int> Anzahl je Titel */
    public function commentCounts(): array
    {
        return array_map('intval', $this->database->query('SELECT title_uuid, COUNT(*) FROM cinema_comments GROUP BY title_uuid')->fetchAll(PDO::FETCH_KEY_PAIR));
    }

    /** @return list<array{id: string, memberId: string, text: string, createdAt: string}> */
    public function comments(string $titleUuid): array
    {
        $statement = $this->database->prepare('SELECT uuid, member_uuid, body, created_at FROM cinema_comments WHERE title_uuid = ? ORDER BY id');
        $statement->execute([$titleUuid]);
        return array_map(static fn (array $row): array => ['id' => $row['uuid'], 'memberId' => $row['member_uuid'], 'text' => $row['body'], 'createdAt' => $row['created_at']], $statement->fetchAll());
    }

    public function addComment(string $titleUuid, string $memberUuid, string $text): void
    {
        $this->database->prepare('INSERT INTO cinema_comments (uuid, title_uuid, member_uuid, body, created_at) VALUES (?, ?, ?, ?, ?)')
            ->execute([Uuid::v4(), $titleUuid, $memberUuid, $text, gmdate('c')]);
    }

    /** Nur eigene Kommentare. */
    public function removeComment(string $uuid, string $memberUuid): bool
    {
        $statement = $this->database->prepare('DELETE FROM cinema_comments WHERE uuid = ? AND member_uuid = ?');
        $statement->execute([$uuid, $memberUuid]);
        return $statement->rowCount() === 1;
    }

    private function saveWish(string $titleUuid, string $memberUuid, int $urgency, int $sort): void
    {
        $this->database->prepare('INSERT OR REPLACE INTO cinema_wishes (title_uuid, member_uuid, urgency, sort, updated_at) VALUES (?, ?, ?, ?, ?)')
            ->execute([$titleUuid, $memberUuid, $urgency, $sort, gmdate('c')]);
    }
}
