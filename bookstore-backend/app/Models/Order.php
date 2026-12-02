<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

/**
 * Model pesanan pelanggan (tabel `orders`).
 */
class Order extends Model
{
    use HasFactory;

    // Kolom yang boleh diisi secara massal.
    protected $fillable = [
        'user_id',
        'address_id',
        'order_number',
        'recipient_name',
        'recipient_phone',
        'shipping_address',
        'shipping_city',
        'shipping_province',
        'shipping_postal_code',
        'subtotal',
        'shipping_cost',
        'total_amount',
        'order_status',
        'payment_status',
        'notes',
    ];

    /**
     * Konversi tipe atribut nominal biaya menjadi desimal 2 angka.
     */
    protected function casts(): array
    {
        return [
            'subtotal' => 'decimal:2',
            'shipping_cost' => 'decimal:2',
            'total_amount' => 'decimal:2',
        ];
    }

    /**
     * Relasi belongsTo ke pengguna pemesan (User).
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Relasi belongsTo ke alamat tersimpan yang dipilih (Address).
     */
    public function address(): BelongsTo
    {
        return $this->belongsTo(Address::class);
    }

    /**
     * Relasi hasMany ke rincian buku yang dipesan (OrderItem).
     */
    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    /**
     * Relasi hasOne ke data pembayaran pesanan (Payment).
     */
    public function payment(): HasOne
    {
        return $this->hasOne(Payment::class);
    }
}
