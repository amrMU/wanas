<?php

namespace App\PrayerTimes;

interface ReverseGeocoder
{
    /** @return array<string, string|null> */
    public function reverse(float $latitude, float $longitude): array;
}
