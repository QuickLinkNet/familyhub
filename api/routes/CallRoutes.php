<?php
declare(strict_types=1);

namespace FamilyHub\Routes;

use FamilyHub\Config\Config;
use FamilyHub\Core\JsonBody;
use FamilyHub\Core\PhotoStore;
use FamilyHub\Core\Response;
use FamilyHub\Core\Router;
use FamilyHub\Core\SecretCipher;
use FamilyHub\Core\SessionLock;
use FamilyHub\Repositories\CallProfileRepository;
use FamilyHub\Repositories\CallRelayRepository;
use FamilyHub\Repositories\CallRelayUsageRepository;
use FamilyHub\Repositories\CallRepository;
use FamilyHub\Repositories\FamilyMemberRepository;
use FamilyHub\Services\AuthService;
use FamilyHub\Services\CallProfileService;
use FamilyHub\Services\CallRelayBudget;
use FamilyHub\Services\CallRelayClient;
use FamilyHub\Services\CallRelayService;
use FamilyHub\Services\CallService;
use FamilyHub\Services\PushService;
use PDO;

/** Anrufe von App zu App. Bild und Rufname ändern nur Erwachsene, den Vermittler nur Admins. */
final class CallRoutes
{
    public static function register(Router $router, AuthService $auth, PDO $database, Config $config, SecretCipher $cipher, PushService $push): void
    {
        $relay = new CallRelayService(new CallRelayRepository($database), $cipher, new CallRelayClient(), new CallRelayBudget($database, new CallRelayUsageRepository($database)));
        $people = new CallProfileService(new CallProfileRepository($database), new FamilyMemberRepository($database), new PhotoStore($config->personPhotosPath()));
        $calls = new CallService($database, new CallRepository($database), $people, static fn (string $memberId, array $payload, int $seconds): int => $push->call($memberId, $payload, $seconds));
        // Die App fragt auf jeder Seite nach Anrufen, und das Klingeln beim Nachrichtendienst kann dauern.
        $viewer = static fn (): array => SessionLock::release($auth->requireUser());
        $caller = static function () use ($auth): array { $actor = $auth->requireUser(); $auth->requireCsrf(); return SessionLock::release($actor); };
        $adult = static function () use ($auth): array { $actor = $auth->requireAdult(); $auth->requireCsrf(); return SessionLock::release($actor); };

        $router->get('/v1/admin/call-relay', static function () use ($auth, $relay): void { $auth->requireAdmin(); Response::success($relay->status()); });
        $router->put('/v1/admin/call-relay', static function () use ($auth, $relay): void { $auth->requireAdmin(); $auth->requireCsrf(); Response::success($relay->connect(JsonBody::read())); });
        $router->delete('/v1/admin/call-relay', static function () use ($auth, $relay): void { $auth->requireAdmin(); $auth->requireCsrf(); $relay->disconnect(); Response::success($relay->status()); });

        $router->get('/v1/calls/people', static function () use ($viewer, $people): void { Response::success($people->people($viewer())); });
        $router->put('/v1/calls/people/{uuid}', static function (string $uuid) use ($adult, $people): void { Response::success($people->rename($adult(), $uuid, JsonBody::read())); });
        $router->get('/v1/calls/people/{uuid}/photo', static function (string $uuid) use ($viewer, $people): void {
            $viewer(); $photo = $people->photo($uuid); Response::image($photo['path'], $photo['mimeType']);
        });
        $router->post('/v1/calls/people/{uuid}/photo', static function (string $uuid) use ($adult, $people): void { Response::success($people->upload($adult(), $uuid, $_FILES['photo'] ?? []), 201); });
        $router->delete('/v1/calls/people/{uuid}/photo', static function (string $uuid) use ($adult, $people): void { Response::success($people->removePhoto($adult(), $uuid)); });

        $router->get('/v1/calls/incoming', static function () use ($viewer, $calls): void { Response::success($calls->incoming($viewer())); });
        $router->get('/v1/calls/recent', static function () use ($viewer, $calls): void { Response::success($calls->recent($viewer())); });
        $router->post('/v1/calls', static function () use ($caller, $calls): void { Response::success($calls->start($caller(), JsonBody::read()), 201); });
        $router->get('/v1/calls/{uuid}', static function (string $uuid) use ($viewer, $calls): void {
            Response::success($calls->show($viewer(), $uuid, (string) ($_GET['device'] ?? ''), (int) ($_GET['after'] ?? 0)));
        });
        $router->post('/v1/calls/{uuid}/accept', static function (string $uuid) use ($caller, $calls): void { Response::success($calls->accept($caller(), $uuid, JsonBody::read())); });
        $router->post('/v1/calls/{uuid}/signals', static function (string $uuid) use ($caller, $calls): void { $calls->signal($caller(), $uuid, JsonBody::read()); Response::noContent(); });
        $router->post('/v1/calls/{uuid}/remind', static function (string $uuid) use ($caller, $calls): void { Response::success($calls->remind($caller(), $uuid, JsonBody::read())); });
        $router->post('/v1/calls/{uuid}/relay', static function (string $uuid) use ($caller, $calls, $relay): void { $calls->requireOpen($caller(), $uuid); Response::success($relay->servers($uuid)); });
        $router->post('/v1/calls/{uuid}/end', static function (string $uuid) use ($caller, $calls, $relay): void { $calls->end($caller(), $uuid, JsonBody::read()); $relay->settle(); Response::noContent(); });
    }
}
