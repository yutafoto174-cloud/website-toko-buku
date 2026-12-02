<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Validasi upload bukti pembayaran pesanan (PaymentController::store).
 */
class PaymentRequest extends FormRequest
{
    /**
     * Hanya user yang sudah login yang dapat mengirim bukti pembayaran.
     */
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * Aturan validasi metode pembayaran (bca, mandiri, qris) dan file gambar bukti (maks 2MB).
     */
    public function rules(): array
    {
        return [
            'method' => [
                'required_without:payment_method',
                'string',
                Rule::in(['bca', 'mandiri', 'qris']),
            ],

            'payment_method' => [
                'required_without:method',
                'string',
                Rule::in(['bca', 'mandiri', 'qris']),
            ],

            'proof' => [
                'required',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:2048',
            ],
        ];
    }
}