<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Validasi input untuk tambah dan ubah kategori buku (CategoryController).
 */
class CategoryRequest extends FormRequest
{
    /**
     * Izinkan request (otorisasi admin ditangani middleware rute).
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Aturan validasi nama kategori (wajib, maks 100 karakter) dan deskripsi opsional.
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            'description' => ['nullable', 'string'],
        ];
    }
}
