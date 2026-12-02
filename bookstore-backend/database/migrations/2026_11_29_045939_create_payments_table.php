
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Migrasi tabel `payments` untuk catatan pembayaran dan verifikasi admin.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id();

            // FK ke `orders`; data pembayaran terhapus jika pesanan dihapus.
            $table->foreignId('order_id')
                ->constrained('orders')
                ->cascadeOnDelete();

            $table->string('payment_method', 50);
            $table->decimal('amount', 12, 2);
            $table->string('proof_image')->nullable();

            $table->string('status', 30)
                ->default('menunggu_verifikasi');

            // FK ke `users` (admin yang memverifikasi); menjadi null jika akun admin dihapus.
            $table->foreignId('verified_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->timestamp('verified_at')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};
