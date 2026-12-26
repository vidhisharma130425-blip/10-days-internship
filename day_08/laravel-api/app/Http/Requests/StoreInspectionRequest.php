<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreInspectionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'facility_id' => ['required', 'integer', 'exists:facilities,id'],
            'inspector_id' => ['required', 'integer', 'exists:users,id'],
            'inspected_at' => ['required', 'date'],
            'score' => ['required', 'numeric', 'between:0,100'],
            'status' => ['sometimes', 'in:passed,failed,follow_up'],
            'notes' => ['nullable', 'string'],
        ];
    }
}

