<?php
declare(strict_types=1);

namespace FamilyHub\Services;

/**
 * Regeln eines Online-Spiels ohne Datenbank. Der Server hält den Stand, prüft jede Aktion und reicht ihn an die Geräte weiter.
 * Ein neues Online-Spiel braucht eine Klasse mit diesen Methoden und einen Eintrag in `GameRoomRoutes`.
 */
interface OnlineGame
{
    public function maxPlayers(): int;

    /** Prüft, was beim Eröffnen gewählt wurde. @param array<string, mixed> $input @return array<string, mixed> */
    public function options(array $input): array;

    /** Kurzbeschreibung für die Lobby. @param array<string, mixed> $options */
    public function label(array $options): string;

    /** Neue Runde. @param array<string, mixed> $options @param list<string> $order Personen in Sitzreihenfolge @return array<string, mixed> */
    public function start(array $options, array $order): array;

    /** Was „Nochmal“ aus der letzten Runde mitnimmt. @param array<string, mixed> $last @return array<string, mixed> Optionen für die neue Runde */
    public function rematch(array $last): array;

    /** @param array<string, mixed> $state @param array<string, mixed> $action */
    public function act(array &$state, string $memberId, array $action): void;

    /** Was die Geräte sehen. @param array<string, mixed> $state @return array<string, mixed> */
    public function view(array $state): array;
}
