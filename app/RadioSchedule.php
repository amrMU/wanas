<?php

declare(strict_types=1);

namespace App;

use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Validator;
use Throwable;

class RadioSchedule
{
    /** @return array<string, mixed> */
    public function day(string $station, string $date): array
    {
        $source = config("services.radio_schedule.stations.{$station}");
        $base = [
            'stationId' => $station, 'date' => $date, 'timezone' => $source['timezone'],
            'sourceUrl' => $source['source_url'], 'sourceName' => $source['source_name'],
            'basis' => 'published_schedule', 'fetchedAt' => null, 'updatedAt' => null, 'programs' => [],
        ];
        if (empty($source['feed_url'])) {
            return [...$base, 'status' => 'unavailable'];
        }

        $cache = Cache::store(config('services.radio_schedule.cache_store', 'file'));
        $key = 'radio-schedule.'.hash('sha256', $source['feed_url'].$station.$date);
        try {
            return $cache->remember($key, 300, function () use ($cache, $key, $source, $station, $date, $base): array {
                $payload = Http::acceptJson()->connectTimeout(3)->timeout(8)->retry(2, 200)
                    ->get($source['feed_url'], ['station' => $station, 'date' => $date])->throw()->json();
                $data = $this->validate($payload, $date, $source['timezone']);
                $result = [...$base, ...$data, 'fetchedAt' => CarbonImmutable::now()->toIso8601String(), 'status' => 'available'];
                $cache->put($key.'.last-good', $result, 172800);

                return $result;
            });
        } catch (Throwable) {
            $last = $cache->get($key.'.last-good');

            $fallback = $last ? [...$last, 'status' => 'stale'] : [...$base, 'status' => 'unavailable'];
            $cache->put($key, $fallback, 60);

            return $fallback;
        }
    }

    /** @return array{updatedAt: string, programs: list<array<string, mixed>>} */
    private function validate(mixed $payload, string $date, string $timezone): array
    {
        $data = Validator::make(is_array($payload) ? $payload : [], [
            'date' => ['required', 'in:'.$date],
            'updatedAt' => ['required', 'date', 'before_or_equal:'.now()->addMinutes(5)->toIso8601String()],
            'programs' => ['present', 'array', 'max:200'],
            'programs.*.id' => ['required', 'string', 'max:128', 'distinct'],
            'programs.*.programId' => ['required', 'string', 'max:128'],
            'programs.*.title' => ['required', 'string', 'max:200'],
            'programs.*.startsAt' => ['required', 'date', 'regex:/(Z|[+-]\d{2}:\d{2})$/'],
            'programs.*.endsAt' => ['required', 'date', 'regex:/(Z|[+-]\d{2}:\d{2})$/'],
            'programs.*.cancelled' => ['sometimes', 'boolean'],
        ])->validate();
        $startOfDay = CarbonImmutable::parse($date, $timezone)->startOfDay();
        $programs = [];
        foreach ($data['programs'] as $program) {
            $start = CarbonImmutable::parse($program['startsAt']);
            $end = CarbonImmutable::parse($program['endsAt']);
            if ($end <= $start || $start >= $startOfDay->addDay() || $end <= $startOfDay || $end->getTimestamp() - $start->getTimestamp() > 86400) {
                throw new \UnexpectedValueException('Invalid programme time range.');
            }
            $programs[] = [
                'id' => $program['id'], 'programId' => $program['programId'], 'title' => $program['title'],
                'startsAt' => $start->utc()->toIso8601String(), 'endsAt' => $end->utc()->toIso8601String(),
                'cancelled' => (bool) ($program['cancelled'] ?? false),
            ];
        }
        usort($programs, fn (array $a, array $b): int => [$a['startsAt'], $a['id']] <=> [$b['startsAt'], $b['id']]);

        $previousEnd = null;
        foreach ($programs as $program) {
            if ($program['cancelled']) {
                continue;
            }
            $start = CarbonImmutable::parse($program['startsAt']);
            if ($previousEnd && $start < $previousEnd) {
                throw new \UnexpectedValueException('Overlapping programme slots.');
            }
            $previousEnd = CarbonImmutable::parse($program['endsAt']);
        }

        return ['updatedAt' => CarbonImmutable::parse($data['updatedAt'])->toIso8601String(), 'programs' => $programs];
    }
}
