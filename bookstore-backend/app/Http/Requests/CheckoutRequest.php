<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CheckoutRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'address_id' => ['nullable', 'integer', 'exists:addresses,id'],
            'recipient_name' => ['required_without:address_id', 'string', 'max:100'],
            'phone' => ['required_without:address_id', 'string', 'max:20'],
            'street' => ['required_without_all:address_id,shipping_address', 'string'],
            'shipping_address' => ['nullable', 'string'],
            'city' => ['required_without_all:address_id,shipping_city', 'string', 'max:100'],
            'shipping_city' => ['nullable', 'string', 'max:100'],
            'province' => ['nullable', 'string', 'max:100'],
            'postal_code' => ['required_without_all:address_id,shipping_postal_code', 'string', 'max:10'],
            'shipping_postal_code' => ['nullable', 'string', 'max:10'],
            'shipping_cost' => ['nullable', 'numeric', 'min:0'],
            'notes' => ['nullable', 'string'],
            'items' => ['nullable', 'array'],
            'items.*.book_id' => ['required_with:items', 'integer', 'exists:books,id'],
            'items.*.quantity' => ['required_with:items', 'integer', 'min:1'],
        ];
    }
}
