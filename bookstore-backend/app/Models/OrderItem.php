<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

/**
 * Model rincian item buku dalam sebuah pesanan (tabel `order_items`).
 */
class OrderItem extends Model
{
    use HasFactory;

    // Kolom yang boleh diisi secara massal.
    protected $fillable = [
        'order_id',
        'book_id',
        'book_title',
        'price',
        'quantity',
        'subtotal',
    ];

    /**
     * Konversi tipe atribut harga, jumlah, dan subtotal.
     */
    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'quantity' => 'integer',
            'subtotal' => 'decimal:2',
        ];
    }

    /**
     * Relasi belongsTo ke pesanan induk (Order).
     */
    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    /**
     * Relasi belongsTo ke buku yang dibeli (Book).
     */
    public function book(): BelongsTo
    {
        return $this->belongsTo(Book::class);
    }

    /**
     * Relasi hasOne ke ulasan yang diberikan untuk item ini (Review).
     */
    public function review(): HasOne
    {
        return $this->hasOne(Review::class);
    }
}
