<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Model kategori buku (tabel `categories`).
 */
class Category extends Model
{
    use HasFactory;

    // Kolom yang boleh diisi secara massal.
    protected $fillable = [
        'name',
        'description',
    ];

    /**
     * Relasi hasMany ke daftar buku dalam kategori ini (Book).
     */
    public function books(): HasMany
    {
        return $this->hasMany(Book::class);
    }
}
