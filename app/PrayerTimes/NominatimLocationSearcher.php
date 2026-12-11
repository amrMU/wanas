<?php

namespace App\PrayerTimes;

use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class NominatimLocationSearcher implements LocationSearcher
{
    public function search(string $query): array
    {
        $normalizedQuery = Str::of($query)->squish()->lower()->toString();
        $cacheKey = 'location-search:'.hash('sha256', $normalizedQuery);

        return Cache::remember($cacheKey, now()->addDays(7), function () use ($query): array {
            $results = Http::baseUrl((string) config('services.nominatim.url'))
                ->acceptJson()
                ->withHeaders([
                    'Accept-Language' => 'ar,en',
                    'User-Agent' => (string) config('services.nominatim.user_agent'),
                ])
                ->connectTimeout(3)
                ->timeout(8)
                ->retry([200, 500], throw: false)
                ->get('/search', [
                    'format' => 'jsonv2',
                    'q' => $query,
                    'addressdetails' => 1,
                    'limit' => 5,
                ])
                ->throw()
                ->json();

            return collect(is_array($results) ? $results : [])
                ->filter(fn (mixed $result): bool => is_array($result)
                    && is_numeric(Arr::get($result, 'lat'))
                    && is_numeric(Arr::get($result, 'lon')))
                ->map(function (array $result): array {
                    $address = (array) Arr::get($result, 'address', []);

                    return [
                        'latitude' => (float) Arr::get($result, 'lat'),
                        'longitude' => (float) Arr::get($result, 'lon'),
                        'name' => Arr::get($result, 'name'),
                        'display_name' => Arr::get($result, 'display_name'),
                        'country' => Arr::get($address, 'country'),
                        'city' => $this->first($address, ['city', 'town', 'municipality', 'county', 'state_district']),
                        'district' => $this->first($address, ['village', 'suburb', 'neighbourhood', 'quarter', 'hamlet']),
                        'type' => Arr::get($result, 'type'),
                        'source' => 'openstreetmap',
                    ];
                })
                ->values()
                ->all();
        });
    }

    /**
     * @param  array<string, mixed>  $address
     * @param  list<string>  $keys
     */
    private function first(array $address, array $keys): ?string
    {
        foreach ($keys as $key) {
            $value = Arr::get($address, $key);

            if (is_string($value) && $value !== '') {
                return $value;
            }
        }

        return null;
    }
}
