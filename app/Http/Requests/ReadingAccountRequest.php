<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

class ReadingAccountRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        $register = $this->routeIs('reading.register');

        return [
            'phone' => $register ? ['required', 'string', 'regex:/^\+[1-9][0-9]{7,14}$/'] : ['exclude'],
            'device_name' => ['sometimes', 'string', 'max:100'],
            'email' => ['required', 'string', 'email', 'max:254', ...($register ? ['unique:users,email'] : [])],
            'password' => $register ? ['required', 'string', 'max:128', 'confirmed', Password::min(8)->letters()->numbers()] : ['required', 'string', 'max:128'],
            'name' => $register ? ['required', 'string', 'max:100'] : ['exclude'],
        ];
    }

    protected function prepareForValidation(): void
    {
        if (is_string($this->input('phone'))) {
            $this->merge(['phone' => preg_replace('/[\s()-]+/', '', $this->input('phone'))]);
        }
        if (is_string($this->input('email'))) {
            $this->merge(['email' => strtolower(trim($this->input('email')))]);
        }
    }
}
