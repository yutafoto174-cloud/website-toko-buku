<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Model item buku di dalam keranjang belanja (tabel `cart_items`).
 */
class CartItem extends Model
{
    use HasFactory;

    // Kolom yang boleh diisi secara massal.
    protected $fillable = [
        'cart_id',
        'book_id',
        'quantity',
    ];

    /**
     * Konversi tipe atribut jumlah item menjadi integer.
     */
    protected function casts(): array
    {
        return [
            'quantity' => 'integer',
        ];
    }

    /**
     * Relasi belongsTo ke keranjang induk (Cart).
     */
    public function cart(): BelongsTo
    {
        return $this->belongsTo(Cart::class);
    }

    /**
     * Relasi belongsTo ke buku yang dipilih (Book).
     */
    public function book(): BelongsTo
    {
        return $this->belongsTo(Book::class);
    }
}
