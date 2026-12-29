<?php
declare(strict_types=1);

namespace FamilyHub\Repositories;

use PDO;

/** Online-Runden und ihre Plätze. */
final class GameRoomRepository
{
    public function __construct(private PDO $database) {}

    /** @return array{code: string, game: string, host: string, status: string, options: array<string, mixed>, state: array<string, mixed>|null, version: int}|null */
    public function find(string $code): ?array
    {
        $statement = $this->database->prepare('SELECT code, game, host_uuid, status, options, state, version FROM game_rooms WHERE code = ?');
        $statement->execute([$code]);
        $row = $statement->fetch(PDO::FETCH_ASSOC);
        return $row === false ? null : [
            'code' => (string) $row['code'], 'game' => (string) $row['game'], 'host' => (string) $row['host_uuid'], 'status' => (string) $row['status'],
            'options' => json_decode((string) $row['options'], true) ?: [],
            'state' => $row['state'] === null ? null : json_decode((string) $row['state'], true),
            'version' => (int) $row['version'],
        ];
    }

    /** @param array<string, mixed> $options */
    public function create(string $code, string $game, string $hostId, array $options): void
    {
        $this->database->prepare("INSERT INTO game_rooms (code, game, host_uuid, status, options, updated_at) VALUES (?, ?, ?, 'waiting', ?, ?)")
            ->execute([$code, $game, $hostId, $this->json($options), time()]);
        $this->addPlayer($code, $hostId);
    }

    /** @param array<string, mixed> $options @param array<string, mixed> $state */
    public function save(string $code, string $status, array $options, array $state): void
    {
        $this->database->prepare('UPDATE game_rooms SET status = ?, options = ?, state = ?, version = version + 1, updated_at = ? WHERE code = ?')
            ->execute([$status, $this->json($options), $this->json($state), time(), $code]);
    }

    public function close(string $code): void
    {
        $this->database->prepare("UPDATE game_rooms SET status = 'closed', version = version + 1, updated_at = ? WHERE code = ?")->execute([time(), $code]);
    }

    /** Personen in Sitzreihenfolge. @return list<array{id: string, name: string, color: string}> */
    public function players(string $code): array
    {
        $statement = $this->database->prepare(
            'SELECT m.uuid AS id, m.name, m.color FROM game_room_players p JOIN family_members m ON m.uuid = p.member_uuid WHERE p.room_code = ? ORDER BY p.seat'
        );
        $statement->execute([$code]);
        return $statement->fetchAll(PDO::FETCH_ASSOC);
    }

    public function addPlayer(string $code, string $memberId): void
    {
        $this->database->prepare(
            'INSERT INTO game_room_players (room_code, member_uuid, seat) VALUES (?, ?, (SELECT COALESCE(MAX(seat), -1) + 1 FROM game_room_players WHERE room_code = ?))'
        )->execute([$code, $memberId, $code]);
        $this->touch($code);
    }

    public function removePlayer(string $code, string $memberId): void
    {
        $this->database->prepare('DELETE FROM game_room_players WHERE room_code = ? AND member_uuid = ?')->execute([$code, $memberId]);
        $this->touch($code);
    }

    private function touch(string $code): void
    {
        $this->database->prepare('UPDATE game_rooms SET version = version + 1, updated_at = ? WHERE code = ?')->execute([time(), $code]);
    }

    /** Für die Lobby: eigene wartende und laufende Runden, dazu fremde wartende, in denen gerade etwas passiert. @return list<string> */
    public function openCodes(string $game, string $memberId, int $waitingSince): array
    {
        $statement = $this->database->prepare(
            "SELECT code FROM game_rooms WHERE game = ? AND (
                (status = 'waiting' AND updated_at > ?)
                OR (status IN ('waiting', 'playing') AND EXISTS (SELECT 1 FROM game_room_players WHERE room_code = game_rooms.code AND member_uuid = ?))
             ) ORDER BY updated_at DESC LIMIT 20"
        );
        $statement->execute([$game, $waitingSince, $memberId]);
        return $statement->fetchAll(PDO::FETCH_COLUMN);
    }

    /** Runden, in denen zu lange nichts passiert oder aus denen jemand verschwunden ist. @return list<string> */
    public function staleCodes(int $waitingBefore, int $playingBefore, int $finishedBefore): array
    {
        $statement = $this->database->prepare(
            "SELECT code FROM game_rooms WHERE (status = 'waiting' AND updated_at < ?) OR (status = 'playing' AND updated_at < ?) OR (status = 'finished' AND updated_at < ?)
                OR (status IN ('playing', 'finished') AND (SELECT COUNT(*) FROM game_room_players WHERE room_code = game_rooms.code) < 2)"
        );
        $statement->execute([$waitingBefore, $playingBefore, $finishedBefore]);
        return $statement->fetchAll(PDO::FETCH_COLUMN);
    }

    /** Eine Person hat höchstens eine wartende Runde, und alte Ergebnisse sind mit einer neuen erledigt. */
    public function closeOpenOf(string $hostId): void
    {
        $this->database->prepare("UPDATE game_rooms SET status = 'closed', version = version + 1, updated_at = ? WHERE host_uuid = ? AND status IN ('waiting', 'finished')")
            ->execute([time(), $hostId]);
    }

    public function deleteClosed(int $closedBefore): void
    {
        $this->database->prepare("DELETE FROM game_rooms WHERE status = 'closed' AND updated_at < ?")->execute([$closedBefore]);
    }

    /** @param array<string, mixed> $value */
    private function json(array $value): string { return json_encode((object) $value, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR); }
}
