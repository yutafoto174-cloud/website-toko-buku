
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Migrasi tabel `reviews` untuk ulasan dan rating buku dari pembeli.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reviews', function (Blueprint $table) {
            $table->id();

            // FK ke `users`; ulasan ikut terhapus jika user dihapus.
            $table->foreignId('user_id')
                ->constrained('users')
                ->cascadeOnDelete();

            // FK ke `books`; buku tidak dapat dihapus jika masih memiliki ulasan.
            $table->foreignId('book_id')
                ->constrained('books')
                ->restrictOnDelete();

            // FK opsional ke `order_items` untuk verifikasi pembelian.
            $table->foreignId('order_item_id')
                ->nullable()
                ->constrained('order_items')
                ->nullOnDelete();

            $table->unsignedTinyInteger('rating');
            $table->text('comment')->nullable();

            $table->timestamps();

            // Satu pengguna hanya dapat memberi satu ulasan per buku.
            $table->unique(['user_id', 'book_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reviews');
    }
};
