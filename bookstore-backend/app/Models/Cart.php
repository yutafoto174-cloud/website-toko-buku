<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Model keranjang belanja milik pengguna (tabel `carts`).
 */
class Cart extends Model
{
    use HasFactory;

    // Kolom yang boleh diisi secara massal.
    protected $fillable = [
        'user_id',
    ];

    /**
     * Relasi belongsTo ke pemilik keranjang (User).
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Relasi hasMany ke daftar item di dalam keranjang (CartItem).
     */
    public function items(): HasMany
    {
        return $this->hasMany(CartItem::class);
    }
}
