<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

/**
 * Model pengguna aplikasi (pelanggan & admin) pada tabel `users`.
 */
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    // Kolom yang boleh diisi secara massal.
    protected $fillable = [
        'name',
        'email',
        'password',
        'phone',
        'role',
        'api_token',
    ];

    // Kolom sensitif yang disembunyikan saat serialisasi JSON.
    protected $hidden = [
        'password',
        'remember_token',
        'api_token',
    ];

    /**
     * Konversi tipe atribut tanggal verifikasi email dan hashing password otomatis.
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    /**
     * Cek apakah pengguna memiliki peran admin.
     */
    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    /**
     * Relasi hasOne ke keranjang belanja milik pengguna (Cart).
     */
    public function cart(): HasOne
    {
        return $this->hasOne(Cart::class);
    }

    /**
     * Relasi hasMany ke daftar alamat pengiriman milik pengguna (Address).
     */
    public function addresses(): HasMany
    {
        return $this->hasMany(Address::class);
    }

    /**
     * Relasi hasMany ke daftar pesanan milik pengguna (Order).
     */
    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }

    /**
     * Relasi hasMany ke ulasan buku yang ditulis pengguna (Review).
     */
    public function reviews(): HasMany
    {
        return $this->hasMany(Review::class);
    }

    /**
     * Relasi hasMany ke notifikasi milik pengguna (Notification).
     */
    public function notifications(): HasMany
    {
        return $this->hasMany(Notification::class);
    }
}
