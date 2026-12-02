
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Migrasi tabel `orders` untuk transaksi pesanan pelanggan.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();

            // FK ke `users`; user tidak bisa dihapus jika masih memiliki riwayat pesanan.
            $table->foreignId('user_id')
                ->constrained('users')
                ->restrictOnDelete();

            // FK opsional ke `addresses`; menjadi null jika alamat tersimpan dihapus.
            $table->foreignId('address_id')
                ->nullable()
                ->constrained('addresses')
                ->nullOnDelete();

            $table->string('order_number', 50)->unique();

            // Snapshot alamat saat pesanan dibuat
            $table->string('recipient_name', 100);
            $table->string('recipient_phone', 20);
            $table->text('shipping_address');
            $table->string('shipping_city', 100);
            $table->string('shipping_province', 100);
            $table->string('shipping_postal_code', 10);

            $table->decimal('subtotal', 12, 2);
            $table->decimal('shipping_cost', 12, 2)->default(0);
            $table->decimal('total_amount', 12, 2);

            $table->string('order_status', 30)
                ->default('menunggu_pembayaran');

            $table->string('payment_status', 30)
                ->default('menunggu_pembayaran');

            $table->text('notes')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
