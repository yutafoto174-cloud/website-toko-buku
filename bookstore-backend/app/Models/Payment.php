<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Model pembayaran pesanan beserta bukti transfer (tabel `payments`).
 */
class Payment extends Model
{
    use HasFactory;

    // Kolom yang boleh diisi secara massal.
    protected $fillable = [
        'order_id',
        'payment_method',
        'amount',
        'proof_image',
        'status',
        'verified_by',
        'verified_at',
    ];

    /**
     * Konversi tipe atribut nominal pembayaran dan waktu verifikasi.
     */
    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'verified_at' => 'datetime',
        ];
    }

    /**
     * Relasi belongsTo ke pesanan yang dibayar (Order).
     */
    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    /**
     * Relasi belongsTo ke admin yang memverifikasi pembayaran (User via `verified_by`).
     */
    public function verifier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by');
    }
}
