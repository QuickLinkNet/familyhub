<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Core\AppException;
use PDO;

final class SafariProgressService
{
    private const CHAPTER_STARS = [1 => 1, 2 => 1, 3 => 1, 4 => 1, 5 => 2, 6 => 2];

    public function __construct(private PDO $database) {}

    /** @return array{completed: list<int>, stars: int, unlockedGames: list<string>} */
    public function show(string $memberId): array
    {
        $statement = $this->database->prepare('SELECT chapter FROM safari_chapter_progress WHERE member_uuid = :member ORDER BY chapter');
        $statement->execute(['member' => $memberId]);
        $completed = array_map('intval', $statement->fetchAll(PDO::FETCH_COLUMN));
        $stars = array_sum(array_map(static fn (int $chapter): int => self::CHAPTER_STARS[$chapter], $completed));
        $games = [];
        if ($stars >= 3) { $games[] = 'memory'; }
        if ($stars >= 6) { $games[] = 'balloons'; }
        return ['completed' => $completed, 'stars' => $stars, 'unlockedGames' => $games];
    }

    /** @return array{completed: list<int>, stars: int, unlockedGames: list<string>, awardedStars: int} */
    public function complete(string $memberId, string $chapterId): array
    {
        if (!preg_match('/^[1-6]$/D', $chapterId)) {
            throw new AppException('VALIDATION_ERROR', 'Dieses Safari-Kapitel existiert nicht.', 400);
        }
        $chapter = (int) $chapterId;
        // One atomic statement enforces chapter order and makes retries idempotent.
        $statement = $this->database->prepare(
            'INSERT INTO safari_chapter_progress (member_uuid, chapter, completed_at)
             SELECT :member, :chapter, :completed_at
             WHERE (SELECT COUNT(*) FROM safari_chapter_progress
                    WHERE member_uuid = :member AND chapter < :chapter) = :previous
             ON CONFLICT(member_uuid, chapter) DO NOTHING'
        );
        $statement->bindValue(':member', $memberId);
        $statement->bindValue(':chapter', $chapter, PDO::PARAM_INT);
        $statement->bindValue(':previous', $chapter - 1, PDO::PARAM_INT);
        $statement->bindValue(':completed_at', gmdate('c'));
        $statement->execute();
        $awardedStars = $statement->rowCount() === 1 ? self::CHAPTER_STARS[$chapter] : 0;

        $progress = $this->show($memberId);
        if (!in_array($chapter, $progress['completed'], true)) {
            throw new AppException('CHAPTER_LOCKED', 'Spiele zuerst die vorherigen Safari-Kapitel.', 409);
        }
        return $progress + ['awardedStars' => $awardedStars];
    }
}
