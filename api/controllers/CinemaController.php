<?php
declare(strict_types=1);

namespace FamilyHub\Controllers;

use FamilyHub\Core\JsonBody;
use FamilyHub\Core\Response;
use FamilyHub\Services\CinemaImageService;
use FamilyHub\Services\CinemaNightService;
use FamilyHub\Services\CinemaOpinionService;
use FamilyHub\Services\CinemaSeriesService;
use FamilyHub\Services\CinemaService;
use FamilyHub\Services\CinemaSettingsService;
use FamilyHub\Services\CinemaTitleService;

/** Änderungen an einem Titel antworten mit dem Titel, wie ihn die Detailseite zeigt. */
final class CinemaController
{
    public function __construct(
        private CinemaService $cinema, private CinemaTitleService $titles, private CinemaOpinionService $opinions, private CinemaSeriesService $series,
        private CinemaNightService $nights, private CinemaSettingsService $settings, private CinemaImageService $images
    ) {}

    /** @param array<string, mixed> $actor */
    public function overview(array $actor): void { Response::success($this->cinema->overview($actor)); }

    /** @param array<string, mixed> $actor */
    public function search(array $actor): void { $this->settings->requireMembers($actor); Response::success($this->titles->search((string) ($_GET['q'] ?? ''))); }

    /** @param array<string, mixed> $actor */
    public function preview(string $kind, string $sourceId, array $actor): void { $this->settings->requireMembers($actor); Response::success($this->titles->preview($kind, $sourceId)); }

    public function image(string $size, string $file): void
    {
        // Viele Plakate laden gleichzeitig. Ohne das wartet jedes auf die Sitzung des vorherigen.
        if (session_status() === PHP_SESSION_ACTIVE) { session_write_close(); }
        ['path' => $path, 'mimeType' => $mimeType] = $this->images->find($size, $file);
        Response::image($path, $mimeType);
    }

    /** @param array<string, mixed> $actor */
    public function refresh(array $actor): void { $this->settings->requireMembers($actor); Response::success(['updated' => $this->titles->refresh()]); }

    /** @param array<string, mixed> $actor */
    public function add(array $actor): void
    {
        $this->settings->requireMembers($actor);
        Response::success($this->cinema->detail($this->titles->add(JsonBody::read(), $actor), $actor), 201);
    }

    /** @param array<string, mixed> $actor */
    public function show(string $id, array $actor): void { Response::success($this->cinema->detail($id, $actor)); }

    /** @param array<string, mixed> $actor */
    public function remove(string $id, array $actor): void { $this->settings->requireMembers($actor); $this->titles->remove($id); Response::noContent(); }

    /** @param array<string, mixed> $actor */
    public function wish(string $id, array $actor): void { $this->change($id, $actor, fn () => $this->opinions->wish($id, JsonBody::read(), $actor)); }

    /** @param array<string, mixed> $actor */
    public function status(string $id, array $actor): void { $this->change($id, $actor, fn () => $this->opinions->status($id, JsonBody::read())); }

    /** @param array<string, mixed> $actor */
    public function rate(string $id, array $actor): void { $this->change($id, $actor, fn (array $members) => $this->opinions->rate($id, JsonBody::read(), $actor, $members)); }

    /** @param array<string, mixed> $actor */
    public function uncover(string $id, array $actor): void { $this->change($id, $actor, fn (array $members) => $this->opinions->uncover($id, $actor, $members)); }

    /** @param array<string, mixed> $actor */
    public function progress(string $id, array $actor): void { $this->change($id, $actor, fn () => $this->series->progress($id, JsonBody::read())); }

    /** @param array<string, mixed> $actor */
    public function comment(string $id, array $actor): void { $this->change($id, $actor, fn () => $this->opinions->comment($id, JsonBody::read(), $actor)); }

    /** @param array<string, mixed> $actor */
    public function removeComment(string $id, array $actor): void { $this->settings->requireMembers($actor); $this->opinions->removeComment($id, $actor); Response::noContent(); }

    /** @param array<string, mixed> $actor */
    public function order(array $actor): void { $this->settings->requireMembers($actor); $this->opinions->order(JsonBody::read(), $actor); Response::noContent(); }

    /** @param array<string, mixed> $actor */
    public function night(array $actor): void { Response::success($this->nights->current($actor)); }

    /** @param array<string, mixed> $actor */
    public function startNight(array $actor): void { $this->nights->start(JsonBody::read(), $actor); Response::success($this->nights->current($actor), 201); }

    /** @param array<string, mixed> $actor */
    public function vote(array $actor): void { $this->nights->vote(JsonBody::read(), $actor); Response::success($this->nights->current($actor)); }

    /** @param array<string, mixed> $actor */
    public function closeNight(array $actor): void { $this->nights->close($actor); Response::noContent(); }

    public function connect(): void { $this->settings->connect(JsonBody::read()); Response::noContent(); }

    public function disconnect(): void { $this->settings->disconnect(); Response::noContent(); }

    public function chooseMembers(): void { $this->settings->chooseMembers(JsonBody::read()); Response::noContent(); }

    /** @param array<string, mixed> $actor */
    public function providers(array $actor): void { $this->settings->requireMembers($actor); Response::success($this->settings->providerChoices()); }

    /** @param array<string, mixed> $actor */
    public function subscriptions(array $actor): void { $this->settings->requireMembers($actor); $this->settings->saveSubscriptions(JsonBody::read()); Response::noContent(); }

    /** @param array<string, mixed> $actor @param callable(list<array<string, mixed>>): void $work */
    private function change(string $id, array $actor, callable $work): void
    {
        $work($this->settings->requireMembers($actor));
        Response::success($this->cinema->detail($id, $actor));
    }
}
