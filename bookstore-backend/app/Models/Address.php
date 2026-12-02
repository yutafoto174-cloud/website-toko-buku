<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Model alamat pengiriman milik pengguna (tabel `addresses`).
 */
class Address extends Model
{
    use HasFactory;

    // Kolom yang boleh diisi secara massal.
    protected $fillable = [
        'user_id',
        'recipient_name',
        'phone',
        'address',
        'city',
        'province',
        'postal_code',
        'is_default',
    ];

    /**
     * Konversi tipe atribut model.
     */
    protected function casts(): array
    {
        return [
            'is_default' => 'boolean',
        ];
    }

    /**
     * Relasi belongsTo ke pemilik alamat (User).
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Relasi hasMany ke pesanan yang menggunakan alamat ini (Order).
     */
    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }
}



//Jadi, saat program ingin mengambil, menyimpan, mengubah, atau menghapus data di database, kita tidak perlu repot menulis bahasa SQL sendiri—cukup suruh si petugas (Model) itu. Misalnya, kalau mau ambil semua alamat milik user tertentu, kita bisa pakai Address::where('user_id', $userId)->get() tanpa harus menulis SELECT * FROM addresses WHERE user_id = $userId.
