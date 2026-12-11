<?php

use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

it('searches for places and returns normalized coordinates', function () {
    Cache::flush();
    Http::preventStrayRequests();
    Http::fake([
        'nominatim.openstreetmap.org/search*' => Http::response([
            [
                'lat' => '31.0187000',
                'lon' => '31.4411000',
                'name' => 'برق العز',
                'display_name' => 'برق العز، مركز المنصورة، الدقهلية، مصر',
                'type' => 'village',
                'address' => [
                    'village' => 'برق العز',
                    'city' => 'المنصورة',
                    'country' => 'مصر',
                ],
            ],
        ]),
    ]);

    $response = $this->getJson(route('api.locations.search', [
        'query' => 'برق العز المنصورة',
    ]));

    $response
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.latitude', 31.0187)
        ->assertJsonPath('data.0.longitude', 31.4411)
        ->assertJsonPath('data.0.name', 'برق العز')
        ->assertJsonPath('data.0.source', 'openstreetmap')
        ->assertJsonPath('data.0.district', 'برق العز')
        ->assertJsonPath('data.0.city', 'المنصورة');

    Http::assertSent(fn (Request $request): bool => str_starts_with($request->url(), 'https://nominatim.openstreetmap.org/search')
        && $request['q'] === 'برق العز المنصورة'
        && $request['limit'] === 5
        && str_contains($request->header('User-Agent')[0], 'Wanas'));
});

it('requires a useful search query', function () {
    Http::preventStrayRequests();

    $this->getJson(route('api.locations.search', ['query' => 'ب']))
        ->assertUnprocessable()
        ->assertJsonValidationErrors('query');
});

it('returns an empty list when no place matches', function () {
    Cache::flush();
    Http::preventStrayRequests();
    Http::fake([
        'nominatim.openstreetmap.org/search*' => Http::response([]),
    ]);

    $this->getJson(route('api.locations.search', ['query' => 'مكان غير موجود']))
        ->assertOk()
        ->assertExactJson(['data' => []]);
});

it('falls back to the bundled Egypt index for villages missing from OpenStreetMap', function () {
    Cache::flush();
    Http::preventStrayRequests();
    Http::fake([
        'nominatim.openstreetmap.org/search*' => Http::response([]),
    ]);

    $this->getJson(route('api.locations.search', [
        'query' => 'برق العز، المنصورة، الدقهلية',
    ]))
        ->assertOk()
        ->assertJsonPath('data.0.name', 'برق العز')
        ->assertJsonPath('data.0.latitude', 31.02047)
        ->assertJsonPath('data.0.longitude', 31.44232)
        ->assertJsonPath('data.0.source', 'geonames');
});

it('returns 503 when place search is unavailable', function () {
    Cache::flush();
    Http::preventStrayRequests();
    Http::fake([
        'nominatim.openstreetmap.org/search*' => Http::response([], 500),
    ]);

    $this->getJson(route('api.locations.search', ['query' => 'موقع اختبار غير موجود مطلقا']))
        ->assertServiceUnavailable()
        ->assertJsonPath('message', 'تعذر البحث عن المكان الآن. حاول مرة أخرى.');
});
