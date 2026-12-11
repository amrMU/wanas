<?php

use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

it('returns prayer times for exact coordinates', function () {
    Cache::flush();
    Http::preventStrayRequests();
    Http::fake([
        'api.aladhan.com/v1/timings/*' => Http::response(prayerApiDay()),
    ]);

    $response = $this->getJson(route('api.prayer-times.daily', [
        'latitude' => 31.0187,
        'longitude' => 31.4411,
        'date' => '2026-12-05',
        'method' => 5,
    ]));

    $response
        ->assertOk()
        ->assertJsonPath('data.timings.Fajr', '05:05')
        ->assertJsonPath('data.timings.Sunrise', '06:38')
        ->assertJsonPath('data.timings.Lastthird', '02:02')
        ->assertJsonPath('data.date.hijri.date', '25-06-1448')
        ->assertJsonMissingPath('data.timings.Forbidden');

    Http::assertSent(fn (Request $request): bool => str_starts_with($request->url(), 'https://api.aladhan.com/v1/timings/05-12-2026')
        && (float) $request['latitude'] === 31.0187
        && (float) $request['longitude'] === 31.4411
        && (int) $request['method'] === 5
    );
});

it('rejects invalid coordinates', function () {
    Http::preventStrayRequests();

    $response = $this->getJson(route('api.prayer-times.daily', [
        'latitude' => 100,
        'longitude' => 31.4411,
        'date' => '2026-12-05',
        'method' => 5,
    ]));

    $response->assertUnprocessable()->assertJsonValidationErrors('latitude');
});

it('returns 503 when the prayer provider is unavailable', function () {
    Cache::flush();
    Http::preventStrayRequests();
    Http::fake([
        'api.aladhan.com/v1/timings/*' => Http::response([], 500),
    ]);

    $response = $this->getJson(route('api.prayer-times.daily', [
        'latitude' => 31.0187,
        'longitude' => 31.4411,
        'date' => '2026-12-05',
        'method' => 5,
    ]));

    $response
        ->assertServiceUnavailable()
        ->assertJsonPath('message', 'تعذر تحميل مواقيت الصلاة الآن. حاول مرة أخرى.');
});
