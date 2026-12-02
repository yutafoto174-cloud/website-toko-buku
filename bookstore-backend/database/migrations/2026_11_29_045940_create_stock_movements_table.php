
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Migrasi tabel `stock_movements` untuk log perubahan stok buku.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('stock_movements', function (Blueprint $table) {
            $table->id();

            // FK ke `books`; buku tidak dapat dihapus jika masih memiliki riwayat stok.
            $table->foreignId('book_id')
                ->constrained('books')
                ->restrictOnDelete();

            // FK opsional ke `users` (pemicu perubahan stok); menjadi null jika user dihapus.
            $table->foreignId('user_id')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->string('movement_type', 20);
            $table->unsignedInteger('quantity');
            $table->text('description')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('stock_movements');
    }
};
