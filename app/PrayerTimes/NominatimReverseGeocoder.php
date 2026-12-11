<?php

namespace App\PrayerTimes;

use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

class NominatimReverseGeocoder implements ReverseGeocoder
{
    public function reverse(float $latitude, float $longitude): array
    {
        $cacheKey = 'reverse-geocode:'.number_format($latitude, 5, '.', '').':'.number_format($longitude, 5, '.', '');

        return Cache::remember($cacheKey, now()->addDays(30), function () use ($latitude, $longitude): array {
            $data = Http::baseUrl((string) config('services.nominatim.url'))
                ->acceptJson()
                ->withHeaders([
                    'Accept-Language' => 'ar,en',
                    'User-Agent' => (string) config('services.nominatim.user_agent'),
                ])
                ->connectTimeout(3)
                ->timeout(8)
                ->retry([200, 500], throw: false)
                ->get('/reverse', [
                    'format' => 'jsonv2',
                    'lat' => $latitude,
                    'lon' => $longitude,
                    'addressdetails' => 1,
                    'layer' => 'address',
                    'zoom' => 18,
                ])
                ->throw()
                ->json();

            $address = (array) Arr::get($data, 'address', []);

            return [
                'display_name' => Arr::get($data, 'display_name'),
                'country' => Arr::get($address, 'country'),
                'country_code' => strtoupper((string) Arr::get($address, 'country_code')),
                'city' => $this->first($address, ['city', 'town', 'municipality', 'county', 'state_district']),
                'district' => $this->first($address, ['village', 'suburb', 'neighbourhood', 'quarter', 'hamlet']),
                'road' => $this->first($address, ['road', 'pedestrian', 'residential']),
            ];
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
