<?php

declare(strict_types=1);

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class DesktopPrayerSettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) config('nativephp-internal.running');
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        $rules = [
            'revision' => ['required', 'integer', 'min:1', 'max:9007199254740991'],
            'settings' => ['required', 'array:location,method,iqamaDelays,prayerAdjustments,adhanEnabled,duaAfterAdhanEnabled,iqamaEnabled,adhanVolume,notificationsEnabled,onboardingCompleted'],
            'settings.location' => ['present', 'nullable', 'array:latitude,longitude,accuracyMeters,capturedAt,displayName,country,countryCode,city,district,road'],
            'settings.location.latitude' => ['required_with:settings.location', 'numeric', 'between:-90,90'],
            'settings.location.longitude' => ['required_with:settings.location', 'numeric', 'between:-180,180'],
            'settings.location.accuracyMeters' => ['nullable', 'numeric', 'min:0'],
            'settings.location.capturedAt' => ['required_with:settings.location', 'date'],
            'settings.method' => ['required', 'integer', 'between:0,23'],
            'settings.adhanVolume' => ['required', 'numeric', 'between:0,1'],
            'settings.iqamaDelays' => ['required', 'array:Fajr,Dhuhr,Asr,Maghrib,Isha'],
            'settings.prayerAdjustments' => ['required', 'array:Fajr,Dhuhr,Asr,Maghrib,Isha'],
        ];
        foreach (['displayName', 'country', 'countryCode', 'city', 'district', 'road'] as $field) {
            $rules['settings.location.'.$field] = ['nullable', 'string', 'max:1024'];
        }
        foreach (['adhanEnabled', 'duaAfterAdhanEnabled', 'iqamaEnabled', 'notificationsEnabled', 'onboardingCompleted'] as $field) {
            $rules['settings.'.$field] = ['required', 'boolean'];
        }
        foreach (['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as $prayer) {
            $rules['settings.iqamaDelays.'.$prayer] = ['required', 'integer', 'between:0,120'];
            $rules['settings.prayerAdjustments.'.$prayer] = ['required', 'integer', 'between:-30,30'];
        }

        return $rules;
    }
}
