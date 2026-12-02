<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Model riwayat perubahan stok buku masuk/keluar/penyesuaian (tabel `stock_movements`).
 */
class StockMovement extends Model
{
    use HasFactory;

    // Kolom yang boleh diisi secara massal.
    protected $fillable = [
        'book_id',
        'user_id',
        'movement_type',
        'quantity',
        'description',
    ];

    /**
     * Konversi tipe atribut jumlah perubahan stok menjadi integer.
     */
    protected function casts(): array
    {
        return [
            'quantity' => 'integer',
        ];
    }

    /**
     * Relasi belongsTo ke buku yang stoknya berubah (Book).
     */
    public function book(): BelongsTo
    {
        return $this->belongsTo(Book::class);
    }

    /**
     * Relasi belongsTo ke pengguna/admin yang memicu perubahan stok (User).
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
