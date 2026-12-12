<?php

declare(strict_types=1);

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class DesktopNotificationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) config('nativephp-internal.running');
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        if ($this->isMethod('PUT')) {
            return [
                'revision' => ['required', 'integer', 'min:0', 'max:9007199254740991'],
                'events' => ['present', 'array', 'max:30'],
                'events.*' => ['array:id,kind,prayer,at'],
                'events.*.id' => ['required', 'string', 'max:160', 'regex:/^[a-zA-Z0-9.:-]+$/', 'distinct'],
                'events.*.kind' => ['required', Rule::in(['adhan', 'iqama'])],
                'events.*.prayer' => ['required', Rule::in(['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'])],
                'events.*.at' => ['required', 'date_format:Y-m-d\TH:i:s.v\Z', 'after:'.now()->subDays(1)->toIso8601String(), 'before:'.now()->addDays(3)->toIso8601String()],
            ];
        }

        return [
            'id' => ['required', 'string', 'max:160', 'regex:/^[a-zA-Z0-9.:-]+$/'],
            'kind' => ['required', Rule::in(['test', 'wird', 'adhan', 'iqama'])],
            'prayer' => ['required_if:kind,adhan,iqama', Rule::in(['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'])],
        ];
    }

    /** @return array{id: string, kind: string, prayer?: string} */
    public function event(): array
    {
        $event = ['id' => $this->string('id')->toString(), 'kind' => $this->string('kind')->toString()];
        if (in_array($event['kind'], ['adhan', 'iqama'], true)) {
            $event['prayer'] = $this->string('prayer')->toString();
        }

        return $event;
    }
}
