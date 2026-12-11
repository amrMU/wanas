<?php

declare(strict_types=1);

namespace App;

use Carbon\CarbonImmutable;
use Illuminate\Contracts\Cache\Lock;
use Illuminate\Contracts\Cache\LockProvider;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;

class PrayerEventStore
{
    private const FILE = 'desktop-prayer-events.json';

    /** @param list<array{id: string, kind: string, prayer: string, at: string}> $events */
    public function replace(array $events, int $revision): void
    {
        $this->lock()->block(2, function () use ($events, $revision): void {
            $state = $this->read();
            if ($revision < ($state['revision'] ?? 0)) {
                return;
            }
            $state['revision'] = $revision;
            $state['events'] = $events;
            $this->write($state);
        });
    }

    /** @param array{id: string, kind: string, prayer?: string} $event */
    public function deliver(array $event, DesktopNotificationSender $sender, ?string $expectedAt = null): void
    {
        $this->lock()->block(2, function () use ($event, $sender, $expectedAt): void {
            $state = $this->read();
            if ($expectedAt !== null && ! collect($state['events'])->contains(fn (array $current): bool => $current['id'] === $event['id'] && $current['at'] === $expectedAt)) {
                return;
            }
            if (isset($state['delivered'][$event['id']])) {
                return;
            }
            $sender->send($event);
            $state['delivered'][$event['id']] = CarbonImmutable::now()->getTimestamp();
            $this->write($state);
        });
    }

    public function deliverDue(DesktopNotificationSender $sender): void
    {
        $now = CarbonImmutable::now();
        foreach ($this->read()['events'] as $event) {
            $elapsed = $now->getTimestamp() - CarbonImmutable::parse($event['at'])->getTimestamp();
            if ($elapsed >= 0 && $elapsed <= 90) {
                $this->deliver($event, $sender, $event['at']);
            }
        }
    }

    /** @return array{events: list<array{id: string, kind: string, prayer: string, at: string}>, delivered: array<string, int>, revision?: int} */
    private function read(): array
    {
        $disk = Storage::disk('local');
        if (! $disk->exists(self::FILE)) {
            return ['events' => [], 'delivered' => []];
        }

        return json_decode($disk->get(self::FILE), true, flags: JSON_THROW_ON_ERROR);
    }

    /** @param array{events: list<array{id: string, kind: string, prayer: string, at: string}>, delivered: array<string, int>, revision?: int} $state */
    private function write(array $state): void
    {
        $cutoff = CarbonImmutable::now()->subDays(3)->getTimestamp();
        $state['delivered'] = array_filter($state['delivered'], fn (int $at): bool => $at >= $cutoff);
        $path = Storage::disk('local')->path(self::FILE);
        File::ensureDirectoryExists(dirname($path));
        File::replace($path, json_encode($state, JSON_THROW_ON_ERROR), 0600);
    }

    private function lock(): Lock
    {
        $store = Cache::store('file')->getStore();
        if (! $store instanceof LockProvider) {
            throw new \LogicException('Desktop reminders require an atomic local cache lock.');
        }

        return $store->lock('desktop-prayer-events', 15);
    }
}
