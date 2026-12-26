<?php

namespace App\Http\Requests;

class UpdateInspectionRequest extends StoreInspectionRequest
{
    public function rules(): array
    {
        return collect(parent::rules())
            ->map(fn (array $rules): array => array_merge(['sometimes'], array_filter($rules, fn (string $rule): bool => $rule !== 'required')))
            ->all();
    }
}

