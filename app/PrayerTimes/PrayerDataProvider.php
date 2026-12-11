<?php

namespace App\PrayerTimes;

interface PrayerDataProvider
{
    /** @return array<string, mixed> */
    public function daily(float $latitude, float $longitude, string $date, int $method): array;

    /** @return list<array<string, mixed>> */
    public function calendar(float $latitude, float $longitude, int $year, int $month, int $method): array;
}
