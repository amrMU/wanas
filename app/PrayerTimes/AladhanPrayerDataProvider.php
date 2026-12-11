<?php

namespace App\PrayerTimes;

use Illuminate\Http\Client\PendingRequest;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

class AladhanPrayerDataProvider implements PrayerDataProvider
{
    /** @var list<string> */
    private const TIMING_NAMES = [
        'Imsak',
        'Fajr',
        'Sunrise',
        'Dhuhr',
        'Asr',
        'Sunset',
        'Maghrib',
        'Isha',
        'Midnight',
        'Firstthird',
        'Lastthird',
    ];

    public function daily(float $latitude, float $longitude, string $date, int $method): array
    {
        $cacheKey = $this->cacheKey('daily', $latitude, $longitude, $method, $date);

        return Cache::remember($cacheKey, now()->addHours(12), function () use ($latitude, $longitude, $date, $method): array {
            $response = $this->client()
                ->get('/v1/timings/'.date('d-m-Y', strtotime($date)), [
                    'latitude' => $latitude,
                    'longitude' => $longitude,
                    'method' => $method,
                ])
                ->throw();

            return $this->normalizeDay($response->json('data', []));
        });
    }

    public function calendar(float $latitude, float $longitude, int $year, int $month, int $method): array
    {
        $cacheKey = $this->cacheKey('calendar', $latitude, $longitude, $method, $year.'-'.$month);

        return Cache::remember($cacheKey, now()->addHours(12), function () use ($latitude, $longitude, $year, $month, $method): array {
            $response = $this->client()
                ->get("/v1/calendar/{$year}/{$month}", [
                    'latitude' => $latitude,
                    'longitude' => $longitude,
                    'method' => $method,
                ])
                ->throw();

            return collect($response->json('data', []))
                ->map(fn (array $day): array => $this->normalizeDay($day))
                ->values()
                ->all();
        });
    }

    private function client(): PendingRequest
    {
        return Http::baseUrl((string) config('services.aladhan.url'))
            ->acceptJson()
            ->connectTimeout(3)
            ->timeout(8)
            ->retry([150, 400], throw: false);
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function normalizeDay(array $data): array
    {
        return [
            'timings' => Arr::only((array) Arr::get($data, 'timings', []), self::TIMING_NAMES),
            'date' => [
                'readable' => Arr::get($data, 'date.readable'),
                'timestamp' => Arr::get($data, 'date.timestamp'),
                'gregorian' => Arr::get($data, 'date.gregorian'),
                'hijri' => Arr::get($data, 'date.hijri'),
            ],
            'meta' => [
                'latitude' => Arr::get($data, 'meta.latitude'),
                'longitude' => Arr::get($data, 'meta.longitude'),
                'timezone' => Arr::get($data, 'meta.timezone'),
                'method' => Arr::get($data, 'meta.method'),
            ],
        ];
    }

    private function cacheKey(string $scope, float $latitude, float $longitude, int $method, string $period): string
    {
        return implode(':', [
            'prayer-times',
            $scope,
            number_format($latitude, 6, '.', ''),
            number_format($longitude, 6, '.', ''),
            $method,
            $period,
        ]);
    }
}
