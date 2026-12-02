<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Validasi kredensial login pengguna (AuthController::login).
 */
class LoginRequest extends FormRequest
{
    /**
     * Izinkan semua pengunjung mengakses endpoint login.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Aturan validasi email dan password wajib diisi.
     */
    public function rules(): array
    {
        return [
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string'],
        ];
    }
}
