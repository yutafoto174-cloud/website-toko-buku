
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Migrasi tabel `order_items` untuk rincian buku di setiap pesanan.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('order_items', function (Blueprint $table) {
            $table->id();

            // FK ke `orders`; item ikut terhapus jika pesanan dihapus.
            $table->foreignId('order_id')
                ->constrained('orders')
                ->cascadeOnDelete();

            // FK ke `books`; menjadi null jika buku dihapus agar riwayat transaksi tetap terjaga.
            $table->foreignId('book_id')
                ->nullable()
                ->constrained('books')
                ->nullOnDelete();

            // Snapshot informasi buku ketika transaksi dibuat
            $table->string('book_title', 200);
            $table->decimal('price', 12, 2);
            $table->unsignedInteger('quantity');
            $table->decimal('subtotal', 12, 2);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('order_items');
    }
};
