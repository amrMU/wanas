<?php

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/*
|--------------------------------------------------------------------------
| Test Case
|--------------------------------------------------------------------------
|
| The closure you provide to your test functions is always bound to a specific PHPUnit test
| case class. By default, that class is "PHPUnit\Framework\TestCase". Of course, you may
| need to change it using the "pest()" function to bind different classes or traits.
|
*/

pest()->extend(TestCase::class)
    ->use(RefreshDatabase::class)
    ->in('Feature');

/*
|--------------------------------------------------------------------------
| Expectations
|--------------------------------------------------------------------------
|
| When you're writing tests, you often need to check that values meet certain conditions. The
| "expect()" function gives you access to a set of "expectations" methods that you can use
| to assert different things. Of course, you may extend the Expectation API at any time.
|
*/

expect()->extend('toBeOne', function () {
    return $this->toBe(1);
});

/*
|--------------------------------------------------------------------------
| Functions
|--------------------------------------------------------------------------
|
| While Pest is very powerful out-of-the-box, you may have some testing code specific to your
| project that you don't want to repeat in every file. Here you can also expose helpers as
| global functions to help you to reduce the number of lines of code in your test files.
|
*/

/** @return array<string, mixed> */
function prayerApiDay(): array
{
    return [
        'code' => 200,
        'data' => [
            'timings' => [
                'Fajr' => '05:05', 'Sunrise' => '06:38', 'Dhuhr' => '11:45',
                'Asr' => '14:33', 'Sunset' => '16:52', 'Maghrib' => '16:52',
                'Isha' => '18:15', 'Imsak' => '04:55', 'Midnight' => '23:45',
                'Firstthird' => '21:27', 'Lastthird' => '02:02', 'Forbidden' => '00:00',
            ],
            'date' => [
                'readable' => '05 Dec 2026',
                'timestamp' => '1796446800',
                'hijri' => ['date' => '25-06-1448', 'day' => '25', 'weekday' => ['ar' => 'السبت'], 'month' => ['number' => 6, 'ar' => 'جُمادى الآخرة'], 'year' => '1448', 'holidays' => []],
                'gregorian' => ['date' => '05-12-2026', 'day' => '05', 'weekday' => ['en' => 'Saturday'], 'month' => ['number' => 12, 'en' => 'December'], 'year' => '2026'],
            ],
            'meta' => ['latitude' => 31.0187, 'longitude' => 31.4411, 'timezone' => 'Africa/Cairo', 'method' => ['id' => 5, 'name' => 'Egyptian General Authority of Survey']],
        ],
    ];
}
