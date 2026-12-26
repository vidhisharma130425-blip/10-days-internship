<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreFacilityRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'department_id' => ['required', 'integer', 'exists:departments,id'],
            'name' => ['required', 'string', 'max:160'],
            'location' => ['required', 'string', 'max:200'],
            'type' => ['required', 'string', 'max:80'],
            'status' => ['sometimes', 'in:active,maintenance,closed'],
            'capacity' => ['nullable', 'integer', 'min:0'],
            'opened_at' => ['nullable', 'date'],
        ];
    }
}

