<?php

namespace App\PrayerTimes;

interface LocationSearcher
{
    /** @return list<array<string, float|string|null>> */
    public function search(string $query): array;
}
