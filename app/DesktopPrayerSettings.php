<?php

declare(strict_types=1);

namespace App;

use Illuminate\Contracts\Cache\LockProvider;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;

class DesktopPrayerSettings
{
    private const FILE = 'desktop-prayer-settings.json';

    /** @return array{settings: array<string, mixed>, revision: int}|null */
    public function read(): ?array
    {
        $disk = Storage::disk('local');
        if (! $disk->exists(self::FILE)) {
            return null;
        }

        return json_decode($disk->get(self::FILE), true, flags: JSON_THROW_ON_ERROR);
    }

    /** @param array<string, mixed> $settings */
    public function save(array $settings, int $revision): void
    {
        $store = Cache::store('file')->getStore();
        if (! $store instanceof LockProvider) {
            throw new \LogicException('Desktop settings require a local file lock.');
        }
        $store->lock('desktop-prayer-settings', 10)->block(2, function () use ($settings, $revision): void {
            if (($this->read()['revision'] ?? 0) >= $revision) {
                return;
            }
            $path = Storage::disk('local')->path(self::FILE);
            File::ensureDirectoryExists(dirname($path));
            File::replace($path, json_encode(['settings' => $settings, 'revision' => $revision], JSON_THROW_ON_ERROR), 0600);
        });
    }
}
