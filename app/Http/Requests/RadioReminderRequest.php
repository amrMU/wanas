<?php

declare(strict_types=1);

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class RadioReminderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) config('nativephp-internal.running');
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'revision' => ['required', 'integer', 'min:0', 'max:9007199254740991'],
            'follows' => ['present', 'array', 'max:20'],
            'follows.*' => ['array:stationId,programId,leadMinutes'],
            'follows.*.stationId' => ['required', Rule::in(array_keys(config('services.radio_schedule.stations', [])))],
            'follows.*.programId' => ['required', 'string', 'max:128'],
            'follows.*.leadMinutes' => ['required', Rule::in([0, 5, 10, 15])],
        ];
    }
}
