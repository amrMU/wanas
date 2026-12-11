<?php

declare(strict_types=1);

namespace App;

use Carbon\CarbonImmutable;
use Illuminate\Contracts\Cache\Lock;
use Illuminate\Contracts\Cache\LockProvider;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;

/**
 * @phpstan-type RadioReminderState array{follows: list<array{stationId: string, programId: string, leadMinutes: int}>, seen: array<string, array{startsAt: string, endsAt: string, cancelled: bool, at: int}>, delivered: array<string, int>, revision?: int}
 */
class RadioReminders
{
    private const FILE = 'desktop-radio-reminders.json';

    /** @return list<array{stationId: string, programId: string, leadMinutes: int}> */
    public function follows(): array
    {
        return $this->read()['follows'];
    }

    /** @param list<array{stationId: string, programId: string, leadMinutes: int}> $follows */
    public function replace(array $follows, int $revision): void
    {
        $this->lock()->block(2, function () use ($follows, $revision): void {
            $state = $this->read();
            if ($revision < ($state['revision'] ?? 0)) {
                return;
            }
            $state['follows'] = $follows;
            $state['revision'] = $revision;
            $this->write($state);
        });
    }

    public function deliverDue(RadioSchedule $schedules, DesktopNotificationSender $sender): void
    {
        $guides = [];
        foreach (array_unique(array_column($this->follows(), 'stationId')) as $station) {
            $timezone = config("services.radio_schedule.stations.{$station}.timezone");
            $today = CarbonImmutable::now($timezone);
            foreach ([$today, $today->addDay()] as $date) {
                $guide = $schedules->day($station, $date->toDateString());
                if ($guide['status'] === 'available') {
                    $guides[] = $guide;
                }
            }
        }
        $this->lock()->get(function () use ($guides, $sender): void {
            $state = $this->read();
            $now = CarbonImmutable::now();
            foreach ($guides as $guide) {
                foreach ($guide['programs'] as $program) {
                    $follow = collect($state['follows'])->first(fn (array $follow): bool => $follow['stationId'] === $guide['stationId'] && $follow['programId'] === $program['programId']);
                    if (! $follow) {
                        continue;
                    }
                    $key = hash('sha256', $guide['stationId'].'.'.$program['id']);
                    $previous = $state['seen'][$key] ?? null;
                    $changed = $previous && ($previous['startsAt'] !== $program['startsAt'] || ($previous['endsAt'] ?? null) !== $program['endsAt'] || $previous['cancelled'] !== $program['cancelled']);
                    if ($changed && CarbonImmutable::parse($program['endsAt'])->isFuture()) {
                        $receipt = $key.'.change.'.hash('sha256', $program['startsAt'].$program['endsAt'].json_encode($program['cancelled']));
                        $this->notify($state, $receipt, $sender, $program['cancelled'] ? 'أُلغي موعد البرنامج' : 'تغيّر موعد البرنامج', $program['title'].' · '.CarbonImmutable::parse($program['startsAt'])->setTimezone($guide['timezone'])->format('H:i').' · '.$guide['sourceName'].' · حسب الجدول المعلن');
                    }
                    $state['seen'][$key] = ['startsAt' => $program['startsAt'], 'endsAt' => $program['endsAt'], 'cancelled' => $program['cancelled'], 'at' => $now->getTimestamp()];
                    $startsAt = CarbonImmutable::parse($program['startsAt']);
                    $dueAt = $startsAt->subMinutes($follow['leadMinutes']);
                    $elapsed = $now->getTimestamp() - $dueAt->getTimestamp();
                    if (! $program['cancelled'] && $elapsed >= 0 && $elapsed <= 90 && $now < CarbonImmutable::parse($program['endsAt'])) {
                        $receipt = $key.'.reminder.'.$startsAt->getTimestamp().'.'.$follow['leadMinutes'];
                        $this->notify($state, $receipt, $sender, 'تذكير برنامج · وَنَس', $program['title'].' · '.$startsAt->setTimezone($guide['timezone'])->format('H:i').' · حسب الجدول المعلن');
                    }
                }
            }
            $this->write($state);
        });
    }

    /** @param RadioReminderState $state */
    private function notify(array &$state, string $receipt, DesktopNotificationSender $sender, string $title, string $body): void
    {
        if (isset($state['delivered'][$receipt])) {
            return;
        }
        $sender->sendRadio('radio.'.$receipt, $title, $body);
        $state['delivered'][$receipt] = CarbonImmutable::now()->getTimestamp();
        $this->write($state);
    }

    /** @return RadioReminderState */
    private function read(): array
    {
        $disk = Storage::disk('local');

        return $disk->exists(self::FILE) ? json_decode($disk->get(self::FILE), true, flags: JSON_THROW_ON_ERROR) : ['follows' => [], 'seen' => [], 'delivered' => []];
    }

    /** @param RadioReminderState $state */
    private function write(array $state): void
    {
        $cutoff = CarbonImmutable::now()->subDays(3)->getTimestamp();
        $state['seen'] = array_filter($state['seen'], fn (array $value): bool => $value['at'] >= $cutoff);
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

        return $store->lock('radio-reminders', 180);
    }
}
