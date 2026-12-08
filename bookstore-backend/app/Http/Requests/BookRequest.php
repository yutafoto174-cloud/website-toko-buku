<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Validasi input untuk tambah dan ubah data buku (BookController).
 */
class BookRequest extends FormRequest
{
    /**
     * Izinkan request (otorisasi admin ditangani middleware rute).
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Aturan validasi field buku, termasuk cover_image maksimal 2MB.
     */
    public function rules(): array
    {
        return [
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'title' => ['required', 'string', 'max:200'],
            'author' => ['required', 'string', 'max:150'],
            'publisher' => ['nullable', 'string', 'max:150'],
            'isbn' => ['nullable', 'string', 'max:30'],
            'publication_year' => ['nullable', 'integer', 'min:1900', 'max:2100'],
            'price' => ['required', 'numeric', 'min:0'],
            'stock' => ['required', 'integer', 'min:0'],
            'description' => ['nullable', 'string'],
            'cover_image' => ['nullable', 'image', 'max:2048'],
            'is_active' => ['nullable', 'boolean'],
        ];
    }
}


//BookRequest.php adalah Form Request Laravel yang berfungsi sebagai penyaring dan pemeriksa (validasi) data input buku sebelum data tersebut masuk ke BookController.php (method store dan update).
// Jika ada data yang salah atau kosong, Laravel otomatis menghentikan proses dan mengembalikan response JSON 422 Unprocessable Entity berisi daftar error (errors), sehingga pesan error bisa langsung ditampilkan di form frontend dan data kotor tidak masuk ke database. 
