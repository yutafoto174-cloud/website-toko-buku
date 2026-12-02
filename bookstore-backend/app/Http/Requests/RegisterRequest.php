<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Validasi data pendaftaran akun baru (AuthController::register).
 */
class RegisterRequest extends FormRequest
{
    /**
     * Izinkan semua pengunjung mendaftar akun baru.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Aturan validasi nama, email unik, password minimal 6 karakter dengan konfirmasi, dan telepon opsional.
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'string', 'email', 'max:100', 'unique:users,email'],
            'password' => ['required', 'string', 'min:6', 'confirmed'],
            'phone' => ['nullable', 'string', 'max:20'],
        ];
    }
}
