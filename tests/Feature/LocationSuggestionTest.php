<?php

use Illuminate\Support\Facades\Http;

it('suggests Egyptian places without contacting a remote geocoder', function () {
    Http::preventStrayRequests();
    $this->getJson('/api/locations/suggestions?query='.urlencode('المنصورة'))
        ->assertOk()->assertJsonPath('data.0.source', 'geonames');
    Http::assertNothingSent();
});

it('requires three characters before suggesting places', function () {
    $this->getJson('/api/locations/suggestions?query=a')->assertUnprocessable();
});
