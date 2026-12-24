<?php
declare(strict_types=1);

namespace FamilyHub\Controllers;

use FamilyHub\Core\AppException;
use FamilyHub\Core\ArrayShape;
use FamilyHub\Core\Response;
use FamilyHub\Services\BoardCardService;
use FamilyHub\Services\BoardService;
use FamilyHub\Services\MagnetService;

/** Änderungen an Karten und Magnetformen antworten mit der neuen Tafel, Magnete nur mit dem neuen Sternestand. */
final class BoardController
{
    public function __construct(private BoardService $board, private BoardCardService $cards, private MagnetService $magnets) {}

    /** @param array{id: string, role: string} $actor */
    public function show(array $actor): void
    {
        Response::success($this->board->week($actor, (string) ($_GET['week'] ?? ''), ($_GET['surface'] ?? '') === 'wall'));
    }

    /** @param array{id: string, role: string} $actor */
    public function pin(array $actor): void { $this->cards->pin($this->input(), $actor); Response::success($this->board->week($actor), 201); }

    /** @param array{id: string, role: string} $actor */
    public function updateCard(string $uuid, array $actor): void { $this->cards->update($uuid, $this->input(), $actor); Response::success($this->board->week($actor)); }

    public function takeDown(string $uuid): void { $this->cards->takeDown($uuid); Response::noContent(); }

    /** @param array{id: string, role: string} $actor */
    public function setMark(array $actor): void { Response::success($this->board->setMark($this->input(), $actor)); }

    /** @param array{id: string, role: string} $actor */
    public function removeMark(string $cardUuid, string $memberUuid, string $date, array $actor): void { Response::success($this->board->removeMark($cardUuid, $memberUuid, $date, $actor)); }

    /** @param array{id: string, role: string} $actor */
    public function chooseMagnet(array $actor): void { $this->magnets->choose($this->input(), $actor); Response::success($this->board->week($actor)); }

    /** @return array<string, mixed> */
    private function input(): array
    {
        try { $input = json_decode((string) file_get_contents('php://input'), true, 512, JSON_THROW_ON_ERROR); }
        catch (\JsonException) { throw new AppException('VALIDATION_ERROR', 'Es wurde ein gültiger JSON-Request erwartet.', 400); }
        if (!is_array($input) || ArrayShape::isList($input)) { throw new AppException('VALIDATION_ERROR', 'Es wurde ein JSON-Objekt erwartet.', 400); }
        return $input;
    }
}
