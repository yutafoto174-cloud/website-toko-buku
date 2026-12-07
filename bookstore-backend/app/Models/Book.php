<?php

namespace App\Models;

use Database\Factories\BookFactory;
use Illuminate\Database\Eloquent\Casts\Attribute;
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

    // Sertakan atribut virtual cover_url saat model diserialisasi ke JSON.
    protected $appends = [
        'cover_url',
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
     * Accessor URL gambar sampul buku.
     * Mendukung URL Cloudinary dan path storage lokal lama.
     */
    protected function coverUrl(): Attribute
    {
        return Attribute::make(
            get: function (): ?string {
                if (!$this->cover_image) {
                    return null;
                }

                // Jika sudah berupa URL lengkap, gunakan langsung.
                if (
                    str_starts_with($this->cover_image, 'https://') ||
                    str_starts_with($this->cover_image, 'http://')
                ) {
                    return $this->cover_image;
                }

                // Untuk gambar lama yang masih tersimpan di storage lokal.
                return asset('storage/'.$this->cover_image);
            },
        );
    }

    /**
     * Relasi belongsTo ke kategori buku.
     */
    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    /**
     * Relasi hasMany ke item keranjang.
     */
    public function cartItems(): HasMany
    {
        return $this->hasMany(CartItem::class);
    }

    /**
     * Relasi hasMany ke item pesanan.
     */
    public function orderItems(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    /**
     * Relasi hasMany ke riwayat pergerakan stok.
     */
    public function stockMovements(): HasMany
    {
        return $this->hasMany(StockMovement::class);
    }

    /**
     * Relasi hasMany ke ulasan buku.
     */
    public function reviews(): HasMany
    {
        return $this->hasMany(Review::class);
    }
}
