<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class PaymentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'method' => ['required_without:payment_method', 'string', 'max:50'],
            'payment_method' => ['required_without:method', 'string', 'max:50'],
            'proof' => ['required', 'image', 'max:2048'],
        ];
    }
}
