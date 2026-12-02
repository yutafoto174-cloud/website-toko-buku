
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Migrasi tabel `cart_items` untuk daftar buku di dalam keranjang.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('cart_items', function (Blueprint $table) {
            $table->id();

            // FK ke `carts` (hapus item otomatis jika keranjang dihapus).
            $table->foreignId('cart_id')
                ->constrained('carts')
                ->cascadeOnDelete();

            // FK ke `books` (buku tidak dapat dihapus jika masih ada di keranjang).
            $table->foreignId('book_id')
                ->constrained('books')
                ->restrictOnDelete();

            $table->unsignedInteger('quantity')->default(1);

            $table->timestamps();

            // Mencegah duplikasi buku yang sama dalam satu keranjang.
            $table->unique(['cart_id', 'book_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cart_items');
    }
};
