<?php
declare(strict_types=1);

namespace FamilyHub\Controllers;

use FamilyHub\Core\JsonBody;
use FamilyHub\Core\Response;
use FamilyHub\Services\MealPollService;
use FamilyHub\Services\RecipeCatchService;

/** Rezepte fangen und gemeinsam abstimmen. Jede Änderung an der Abstimmung antwortet mit ihrem Stand. */
final class RecipeMagnetController
{
    public function __construct(private RecipeCatchService $catches, private MealPollService $polls) {}

    public function preview(): void
    {
        $input = JsonBody::read();
        // Fremde Seiten antworten manchmal langsam. Der Rest von FamilyHub soll darauf nicht warten.
        if (session_status() === PHP_SESSION_ACTIVE) { session_write_close(); }
        Response::success($this->catches->preview($input));
    }

    public function photo(string $token): void { $photo = $this->catches->photo($token); Response::image($photo['path'], $photo['mimeType']); }

    /** @param array{id: string} $actor */
    public function keep(array $actor): void { Response::success($this->catches->keep(JsonBody::read(), $actor), 201); }

    /** @param array{id: string} $actor */
    public function poll(array $actor): void { Response::success($this->polls->current($actor)); }

    /** @param array{id: string} $actor */
    public function startPoll(array $actor): void { $this->polls->start(JsonBody::read(), $actor); $this->poll($actor); }

    /** @param array{id: string} $actor */
    public function vote(array $actor): void { $this->polls->vote(JsonBody::read(), $actor); $this->poll($actor); }

    /** @param array{id: string} $actor */
    public function countPoll(array $actor): void { $this->polls->count(JsonBody::read()); $this->poll($actor); }

    /** @param array{id: string} $actor */
    public function chooseWinner(array $actor): void { $this->polls->choose(JsonBody::read()); $this->poll($actor); }

    public function closePoll(): void { $this->polls->close(); Response::noContent(); }
}
