<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ReadingOperationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null && (string) $this->input('owner_id') === (string) $this->user()->id;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        $type = $this->input('type');
        $fields = match ($type) {
            'position' => ['stream' => ['required', Rule::in(['browse', 'listen'])], 'page' => ['required', 'integer', 'between:1,604'], 'verse_id' => ['present', 'nullable', 'integer', 'between:1,6236'], 'expected_revision' => ['required', 'integer', 'min:0']],
            'khatma' => ['id' => ['required', 'uuid'], 'title' => ['required', 'string', 'max:120'], 'start_page' => ['required', 'integer', 'between:1,604'], 'end_page' => ['required', 'integer', 'between:1,604', 'gte:data.start_page'], 'daily_goal' => ['required', 'integer', 'between:1,604'], 'timezone' => ['required', 'timezone']],
            'complete' => ['khatma_id' => ['required', 'uuid'], 'page' => ['required', 'integer', 'between:1,604'], 'completed_on' => ['required', 'date_format:Y-m-d', 'before_or_equal:'.now()->addDay()->toDateString()]],
            'reminder' => ['enabled' => ['required', 'boolean'], 'time' => ['required', 'date_format:H:i'], 'timezone' => ['required', 'timezone'], 'expected_revision' => ['required', 'integer', 'min:0']],
            default => [],
        };
        $rules = ['owner_id' => ['required', 'integer'], 'operation_id' => ['required', 'uuid'], 'type' => ['required', Rule::in(['position', 'khatma', 'complete', 'reminder'])], 'data' => ['required', 'array:'.implode(',', array_keys($fields))]];
        foreach ($fields as $key => $value) {
            $rules['data.'.$key] = $value;
        }

        return $rules;
    }
}
