<?php

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

it('returns a normalized monthly prayer calendar', function () {
    Cache::flush();
    Http::preventStrayRequests();
    $day = prayerApiDay()['data'];
    $day['date']['gregorian']['date'] = '01-12-2026';
    $day['date']['gregorian']['day'] = '01';

    Http::fake([
        'api.aladhan.com/v1/calendar/*' => Http::response(['code' => 200, 'data' => [$day]]),
    ]);

    $response = $this->getJson(route('api.prayer-times.calendar', [
        'latitude' => 31.0187,
        'longitude' => 31.4411,
        'year' => 2026,
        'month' => 12,
        'method' => 5,
    ]));

    $response
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.date.gregorian.date', '01-12-2026')
        ->assertJsonPath('data.0.timings.Imsak', '04:55');

    Http::assertSentCount(1);
});

it('requires a valid calendar month', function () {
    Http::preventStrayRequests();

    $response = $this->getJson(route('api.prayer-times.calendar', [
        'latitude' => 31.0187,
        'longitude' => 31.4411,
        'year' => 2026,
        'month' => 13,
        'method' => 5,
    ]));

    $response->assertUnprocessable()->assertJsonValidationErrors('month');
});
