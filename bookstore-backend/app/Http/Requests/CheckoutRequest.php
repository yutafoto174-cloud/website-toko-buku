<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Validasi input saat pelanggan melakukan checkout pesanan (OrderController::checkout).
 */
class CheckoutRequest extends FormRequest
{
    /**
     * Hanya user terautentikasi non-admin yang boleh melakukan checkout.
     */
    public function authorize(): bool
    {
        return $this->user() !== null
            && !$this->user()->isAdmin();
    }

    /**
     * Aturan validasi alamat pengiriman (pakai address_id milik user atau isi manual) dan catatan.
     */
    public function rules(): array
    {
        return [
            // Jika address_id diisi, pastikan alamat tersebut milik user yang sedang login.
            'address_id' => [
                'nullable',
                'integer',
                Rule::exists('addresses', 'id')
                    ->where(fn ($query) =>
                        $query->where(
                            'user_id',
                            $this->user()->id
                        )
                    ),
            ],

            'recipient_name' => [
                'required_without:address_id',
                'string',
                'max:100',
            ],

            'phone' => [
                'required_without:address_id',
                'string',
                'max:20',
            ],

            'street' => [
                'required_without:address_id',
                'string',
                'max:2000',
            ],

            'city' => [
                'required_without:address_id',
                'string',
                'max:100',
            ],

            'province' => [
                'nullable',
                'string',
                'max:100',
            ],

            'postal_code' => [
                'required_without:address_id',
                'string',
                'max:10',
            ],

            'shipping_cost' => [
                'nullable',
                'numeric',
                'min:0',
            ],

            'notes' => [
                'nullable',
                'string',
                'max:1000',
            ],

            // Daftar ID item keranjang yang dipilih untuk Selective Checkout.
            'cart_item_ids' => [
                'sometimes',
                'array',
                'min:1',
            ],

            'cart_item_ids.*' => [
                'required',
                'integer',
                'distinct',
            ],

            // Checkout harus menggunakan isi keranjang database.
            'items' => [
                'prohibited',
            ],
        ];
    }
}