<?php

use App\DesktopPrayerSettings;
use Illuminate\Support\Facades\Storage;

function desktopSettingsFixture(): array
{
    return [
        'location' => ['latitude' => 30.1, 'longitude' => 31.2, 'accuracyMeters' => null, 'capturedAt' => '2026-12-12T00:00:00Z'],
        'method' => 5, 'adhanVolume' => 0.5,
        'iqamaDelays' => array_fill_keys(['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'], 10),
        'prayerAdjustments' => array_fill_keys(['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'], 0),
        'adhanEnabled' => true, 'duaAfterAdhanEnabled' => true, 'iqamaEnabled' => true,
        'notificationsEnabled' => true, 'onboardingCompleted' => true,
    ];
}

beforeEach(function () {
    Storage::fake('local');
});

it('persists native settings and restores them into the next page', function () {
    config(['nativephp-internal.running' => true]);
    $settings = desktopSettingsFixture();
    $this->putJson('/api/desktop/prayer-settings', ['settings' => $settings, 'revision' => 1])->assertOk();
    expect(app(DesktopPrayerSettings::class)->read()['settings'])->toEqual($settings);
    $this->get('/')->assertInertia(fn ($page) => $page->where('desktopPrayerSettings.settings.location.latitude', 30.1));
});

it('rejects website writes and does not expose native settings to the website', function () {
    app(DesktopPrayerSettings::class)->save(desktopSettingsFixture(), 1);
    config(['nativephp-internal.running' => false]);
    $this->putJson('/api/desktop/prayer-settings', ['settings' => desktopSettingsFixture(), 'revision' => 2])->assertForbidden();
    $this->get('/')->assertInertia(fn ($page) => $page->where('desktopPrayerSettings', null));
});

it('retains newer settings when an older request arrives late', function () {
    $store = app(DesktopPrayerSettings::class);
    $store->save(['location' => 'new'], 2);
    $store->save(['location' => 'old'], 1);
    expect($store->read())->toEqual(['settings' => ['location' => 'new'], 'revision' => 2]);
});

it('validates coordinates and accepts setup without a location', function () {
    config(['nativephp-internal.running' => true]);
    $settings = desktopSettingsFixture();
    $settings['location']['latitude'] = 100;
    $this->putJson('/api/desktop/prayer-settings', ['settings' => $settings, 'revision' => 1])->assertUnprocessable()->assertJsonValidationErrors('settings.location.latitude');
    $settings['location'] = null;
    $this->putJson('/api/desktop/prayer-settings', ['settings' => $settings, 'revision' => 1])->assertOk();
});
