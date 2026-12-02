<?php

namespace App\Models;

use Database\Factories\BookFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Model buku pada katalog toko (tabel `books`).
 */
class Book extends Model
{
    /** @use HasFactory<BookFactory> */
    use HasFactory;

    // Kolom yang boleh diisi secara massal.
    protected $fillable = [
        'category_id',
        'title',
        'author',
        'publisher',
        'isbn',
        'publication_year',
        'price',
        'stock',
        'description',
        'cover_image',
        'is_active',
    ];

    /**
     * Konversi tipe atribut harga, stok, tahun terbit, dan status aktif.
     */
    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'stock' => 'integer',
            'publication_year' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Relasi belongsTo ke kategori buku (Category).
     */
    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    /**
     * Relasi hasMany ke item keranjang yang memuat buku ini (CartItem).
     */
    public function cartItems(): HasMany
    {
        return $this->hasMany(CartItem::class);
    }

    /**
     * Relasi hasMany ke item pesanan yang memuat buku ini (OrderItem).
     */
    public function orderItems(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    /**
     * Relasi hasMany ke riwayat pergerakan stok buku (StockMovement).
     */
    public function stockMovements(): HasMany
    {
        return $this->hasMany(StockMovement::class);
    }

    /**
     * Relasi hasMany ke ulasan buku dari pengguna (Review).
     */
    public function reviews(): HasMany
    {
        return $this->hasMany(Review::class);
    }
}
