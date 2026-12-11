<?php

namespace App\PrayerTimes;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;

class CompositeLocationSearcher implements LocationSearcher
{
    public function __construct(
        private NominatimLocationSearcher $nominatim,
        private GeoNamesLocationSearcher $geoNames,
    ) {}

    public function search(string $query): array
    {
        $providerFailure = null;

        try {
            $results = $this->nominatim->search($query);

            if ($results !== []) {
                return $results;
            }
        } catch (ConnectionException|RequestException $exception) {
            $providerFailure = $exception;
        }

        $results = $this->geoNames->search($query);

        if ($results !== []) {
            return $results;
        }

        if ($providerFailure) {
            throw $providerFailure;
        }

        return [];
    }
}
