<?php

use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

it('resolves the village city and country for exact coordinates', function () {
    Cache::flush();
    Http::preventStrayRequests();
    Http::fake([
        'nominatim.openstreetmap.org/reverse*' => Http::response([
            'display_name' => 'برق العز، مركز المنصورة، الدقهلية، مصر',
            'address' => [
                'village' => 'برق العز',
                'city' => 'المنصورة',
                'state' => 'الدقهلية',
                'country' => 'مصر',
                'country_code' => 'eg',
            ],
        ]),
    ]);

    $response = $this->getJson(route('api.locations.reverse', [
        'latitude' => 31.0187,
        'longitude' => 31.4411,
    ]));

    $response
        ->assertOk()
        ->assertJsonPath('data.district', 'برق العز')
        ->assertJsonPath('data.city', 'المنصورة')
        ->assertJsonPath('data.country', 'مصر')
        ->assertJsonPath('data.country_code', 'EG');

    Http::assertSent(fn (Request $request): bool => str_starts_with($request->url(), 'https://nominatim.openstreetmap.org/reverse')
        && (float) $request['lat'] === 31.0187
        && (float) $request['lon'] === 31.4411
        && str_contains($request->header('User-Agent')[0], 'Wanas')
    );
});

it('rejects missing longitude', function () {
    Http::preventStrayRequests();

    $response = $this->getJson(route('api.locations.reverse', [
        'latitude' => 31.0187,
    ]));

    $response->assertUnprocessable()->assertJsonValidationErrors('longitude');
});

it('returns 503 when reverse geocoding is unavailable', function () {
    Cache::flush();
    Http::preventStrayRequests();
    Http::fake([
        'nominatim.openstreetmap.org/reverse*' => Http::response([], 500),
    ]);

    $response = $this->getJson(route('api.locations.reverse', [
        'latitude' => 31.0187,
        'longitude' => 31.4411,
    ]));

    $response
        ->assertServiceUnavailable()
        ->assertJsonPath('message', 'تم تحديد الإحداثيات، لكن تعذر قراءة اسم المكان.');
});
