<?php
declare(strict_types=1);

namespace FamilyHub\Services;

use FamilyHub\Core\AppException;
use FamilyHub\Core\Transaction;
use FamilyHub\Repositories\GameRoomRepository;
use PDO;

/**
 * Online-Runden: eröffnen, mitspielen, starten, Züge, verlassen. Jede Person sitzt am eigenen Gerät und fragt den Stand ab.
 * Ablauf: waiting → playing → finished (→ playing bei „Nochmal“), closed, sobald jemand geht. Vergessene Runden schließt die Lobby.
 */
final class GameRoomService
{
    /** Fremde wartende Runden stehen in der Lobby, solange dort in der letzten halben Stunde etwas passiert ist. */
    private const WAITING_VISIBLE = 1800;
    private const WAITING_IDLE = 7200;
    /** Eine Runde darf über Nacht liegen bleiben. */
    private const PLAYING_IDLE = 129_600;
    private const FINISHED_IDLE = 1800;
    /** So lange erfahren die anderen Geräte noch, dass die Runde beendet wurde. */
    private const CLOSED_KEEP = 86_400;

    /** @param array<string, OnlineGame> $games */
    public function __construct(private PDO $database, private GameRoomRepository $rooms, private GameAccessService $access, private array $games) {}

    /** @param array{id: string, role: string} $actor @return list<array<string, mixed>> */
    public function lobby(array $actor, string $game): array
    {
        $this->game($game);
        $this->access->assertMayPlay($actor, $game);
        $now = time();
        // Erst lesen: geschrieben wird nur, wenn wirklich etwas liegen geblieben ist.
        if ($this->rooms->staleCodes($now - self::WAITING_IDLE, $now - self::PLAYING_IDLE, $now - self::FINISHED_IDLE) !== []) { $this->tidy($now); }
        return array_map(fn (string $code): array => $this->view($code), $this->rooms->openCodes($game, $actor['id'], $now - self::WAITING_VISIBLE));
    }

    /** @param array{id: string, role: string} $actor @param array<string, mixed> $input Wahl für dieses Spiel @return array<string, mixed> */
    public function open(array $actor, string $game, array $input = []): array
    {
        $rules = $this->game($game);
        $this->access->assertMayPlay($actor, $game);
        $options = $rules->options($input);
        $this->tidy(time());
        return Transaction::immediate($this->database, function () use ($actor, $game, $options): array {
            $this->rooms->closeOpenOf($actor['id']);
            do { $code = (string) random_int(1000, 9999); } while ($this->rooms->find($code) !== null);
            $this->rooms->create($code, $game, $actor['id'], $options);
            return $this->view($code);
        });
    }

    /** Laufende Runden sehen nur, die mitspielen. Wartende darf jeder sehen. @param array{id: string, role: string} $actor @return array<string, mixed> */
    public function show(array $actor, string $code): array
    {
        $room = $this->room($actor, $code);
        if ($room['status'] !== 'waiting' && !$this->sits($actor, $code)) { throw new AppException('FORBIDDEN', 'Du spielst in dieser Runde nicht mit.', 403); }
        return $this->view($code);
    }

    /** @param array{id: string, role: string} $actor @return array<string, mixed> */
    public function join(array $actor, string $code): array
    {
        return Transaction::immediate($this->database, function () use ($actor, $code): array {
            $room = $this->room($actor, $code);
            if (!$this->sits($actor, $code)) {
                if ($room['status'] !== 'waiting') { throw new AppException('GAME_STARTED', 'Das Spiel hat schon angefangen.', 409); }
                if (count($this->rooms->players($code)) >= $this->game($room['game'])->maxPlayers()) { throw new AppException('ROOM_FULL', 'Die Runde ist voll.', 409); }
                $this->rooms->addPlayer($code, $actor['id']);
            }
            return $this->view($code);
        });
    }

    /** Startet die erste Runde oder „Nochmal“. @param array{id: string, role: string} $actor @return array<string, mixed> */
    public function start(array $actor, string $code): array
    {
        return Transaction::immediate($this->database, function () use ($actor, $code): array {
            $room = $this->room($actor, $code);
            if ($room['host'] !== $actor['id']) { throw new AppException('FORBIDDEN', 'Nur wer das Spiel eröffnet hat, kann starten.', 403); }
            $order = array_column($this->rooms->players($code), 'id');
            if (!in_array($room['status'], ['waiting', 'finished'], true) || count($order) < 2) { throw new AppException('CANNOT_START', 'Es braucht mindestens zwei Personen.', 409); }
            $game = $this->game($room['game']);
            $options = $room['status'] === 'finished' ? $game->rematch($room['state'] ?? []) : $room['options'];
            $this->rooms->save($code, 'playing', $options, $game->start($options, $order));
            return $this->view($code);
        });
    }

    /** @param array{id: string, role: string} $actor @param array<string, mixed> $action @return array<string, mixed> */
    public function act(array $actor, string $code, array $action): array
    {
        return Transaction::immediate($this->database, function () use ($actor, $code, $action): array {
            $room = $this->room($actor, $code);
            if ($room['status'] !== 'playing' || $room['state'] === null) { throw new AppException('NOT_PLAYING', 'Das Spiel läuft gerade nicht.', 409); }
            $state = $room['state'];
            // Wurde ein Profil gelöscht, kann die Runde nicht weitergehen.
            if (array_diff($state['order'], array_column($this->rooms->players($code), 'id')) !== []) {
                $this->rooms->close($code);
                return $this->view($code);
            }
            $this->game($room['game'])->act($state, $actor['id'], $action);
            $this->rooms->save($code, $state['finished'] ? 'finished' : 'playing', $room['options'], $state);
            return $this->view($code);
        });
    }

    /** Vor dem Start wird nur der eigene Platz frei. Danach, oder wenn die eröffnende Person geht, ist die Runde für alle vorbei. @param array{id: string, role: string} $actor */
    public function leave(array $actor, string $code): void
    {
        Transaction::immediate($this->database, function () use ($actor, $code): void {
            $room = $this->rooms->find($code);
            if ($room === null || $room['status'] === 'closed' || !$this->sits($actor, $code)) { return; }
            if ($room['host'] === $actor['id'] || $room['status'] !== 'waiting') { $this->rooms->close($code); }
            else { $this->rooms->removePlayer($code, $actor['id']); }
        });
    }

    private function tidy(int $now): void
    {
        Transaction::immediate($this->database, function () use ($now): void {
            foreach ($this->rooms->staleCodes($now - self::WAITING_IDLE, $now - self::PLAYING_IDLE, $now - self::FINISHED_IDLE) as $code) { $this->rooms->close($code); }
            $this->rooms->deleteClosed($now - self::CLOSED_KEEP);
        });
    }

    private function game(string $game): OnlineGame
    {
        return $this->games[$game] ?? throw new AppException('NOT_FOUND', 'Dieses Spiel gibt es nicht.', 404);
    }

    /** @param array{id: string, role: string} $actor @return array<string, mixed> */
    private function room(array $actor, string $code): array
    {
        $room = $this->rooms->find($code) ?? throw new AppException('NO_ROOM', 'Diese Runde gibt es nicht mehr.', 404);
        $this->access->assertMayPlay($actor, $room['game']);
        return $room;
    }

    /** @param array{id: string, role: string} $actor */
    private function sits(array $actor, string $code): bool
    {
        return in_array($actor['id'], array_column($this->rooms->players($code), 'id'), true);
    }

    /** @return array<string, mixed> */
    private function view(string $code): array
    {
        $room = $this->rooms->find($code) ?? throw new AppException('NO_ROOM', 'Diese Runde gibt es nicht mehr.', 404);
        $game = $this->game($room['game']);
        return [
            'code' => $room['code'], 'status' => $room['status'], 'hostId' => $room['host'], 'version' => $room['version'],
            'label' => $game->label($room['options']), 'maxPlayers' => $game->maxPlayers(), 'players' => $this->rooms->players($code),
            'game' => $room['state'] === null ? null : $game->view($room['state']),
        ];
    }
}
