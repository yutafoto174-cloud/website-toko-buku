<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Model ulasan dan rating buku dari pembeli (tabel `reviews`).
 */
class Review extends Model
{
    use HasFactory;

    // Kolom yang boleh diisi secara massal.
    protected $fillable = [
        'user_id',
        'book_id',
        'order_item_id',
        'rating',
        'comment',
    ];

    /**
     * Konversi tipe atribut rating menjadi integer.
     */
    protected function casts(): array
    {
        return [
            'rating' => 'integer',
        ];
    }

    /**
     * Relasi belongsTo ke pengguna pemberi ulasan (User).
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Relasi belongsTo ke buku yang diulas (Book).
     */
    public function book(): BelongsTo
    {
        return $this->belongsTo(Book::class);
    }

    /**
     * Relasi belongsTo ke item pesanan terkait ulasan (OrderItem).
     */
    public function orderItem(): BelongsTo
    {
        return $this->belongsTo(OrderItem::class);
    }
}
