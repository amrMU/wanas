<?php

declare(strict_types=1);

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class RadioScheduleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'station' => ['required', Rule::in(array_keys(config('services.radio_schedule.stations', [])))],
            'date' => ['required', 'date_format:Y-m-d', 'after_or_equal:'.now()->subDays(7)->toDateString(), 'before_or_equal:'.now()->addDays(7)->toDateString()],
        ];
    }
}
