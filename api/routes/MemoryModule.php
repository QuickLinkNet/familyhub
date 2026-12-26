<?php
declare(strict_types=1);

namespace FamilyHub\Routes;

use FamilyHub\Config\Config;
use FamilyHub\Controllers\MemoryAlbumShareController;
use FamilyHub\Controllers\MemoryEventController;
use FamilyHub\Controllers\MemoryShareController;
use FamilyHub\Core\MemoryMediaResponse;
use FamilyHub\Core\MemoryPreviewStore;
use FamilyHub\Core\PublicUrl;
use FamilyHub\Core\Router;
use FamilyHub\Core\SecretCipher;
use FamilyHub\Repositories\MemoryAlbumShareRepository;
use FamilyHub\Repositories\MemoryEventRepository;
use FamilyHub\Repositories\MemoryShareRepository;
use FamilyHub\Services\AuthService;
use FamilyHub\Services\MemoryAlbumShareService;
use FamilyHub\Services\MemoryEventService;
use FamilyHub\Services\MemoryShareService;
use FamilyHub\Services\ShareLinkRules;
use PDO;

/** Familienalbum: Erinnerungen, Freigaben einzelner Alben und geteilte Albenlisten samt Vorschaubildern. */
final class MemoryModule
{
    public static function register(Router $router, AuthService $auth, PDO $database, Config $config, SecretCipher $secretCipher): void
    {
        $repository = new MemoryEventRepository($database);
        $previews = new MemoryPreviewStore($config->memoryPreviewPath());
        $media = new MemoryMediaResponse($previews);
        $rules = new ShareLinkRules($secretCipher, new PublicUrl());
        $events = new MemoryEventController(new MemoryEventService($repository, $config, $previews), $media);
        $albumShares = new MemoryAlbumShareController(new MemoryAlbumShareService(new MemoryAlbumShareRepository($database), $repository, $config, $rules), $media);
        $shares = new MemoryShareController(new MemoryShareService(new MemoryShareRepository($database), $repository, $config, $rules), $media);
        MemoryRoutes::register($router, $auth, $events);
        MemoryAlbumShareRoutes::register($router, $auth, $albumShares);
        MemoryShareRoutes::register($router, $auth, $shares);
    }
}
