<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Model notifikasi untuk pengguna (tabel `notifications`).
 */
class Notification extends Model
{
    use HasFactory;

    // Kolom yang boleh diisi secara massal.
    protected $fillable = [
        'user_id',
        'title',
        'message',
        'is_read',
    ];

    /**
     * Konversi status baca notifikasi menjadi boolean.
     */
    protected function casts(): array
    {
        return [
            'is_read' => 'boolean',
        ];
    }

    /**
     * Relasi belongsTo ke pengguna penerima notifikasi (User).
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
