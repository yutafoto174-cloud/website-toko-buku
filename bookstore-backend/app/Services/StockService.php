<?php

namespace App\Services;

use App\Models\Book;
use App\Models\StockMovement;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;
use RuntimeException;

/**
 * Service terpusat untuk mutasi stok buku dan pencatatan riwayat ke StockMovement.
 * Dipanggil oleh BookController, StockController, CheckoutService, dan OrderService.
 */
class StockService
{
    /**
     * Menetapkan stok buku ke nilai absolut baru dan mencatat selisihnya (in/out) ke StockMovement.
     */
    public function adjustStock(Book $book, int $newStock, ?int $userId = null, string $description = 'Penyesuaian stok'): Book
    {
        if ($newStock < 0) {
            throw new InvalidArgumentException('Stok tidak boleh bernilai negatif.');
        }

        // Gunakan DB::transaction + lockForUpdate agar pembacaan stok lama dan update bersifat atomik
        return DB::transaction(function () use ($book, $newStock, $userId, $description) {
            $lockedBook = Book::query()->lockForUpdate()->findOrFail($book->id);
            $diff = $newStock - $lockedBook->stock;

            if ($diff !== 0) {
                $lockedBook->update(['stock' => $newStock]);

                StockMovement::query()->create([
                    'book_id' => $lockedBook->id,
                    'user_id' => $userId,
                    'movement_type' => $diff > 0 ? 'in' : 'out',
                    'quantity' => abs($diff),
                    'description' => $description,
                ]);
            }

            return $lockedBook->fresh();
        });
    }

    /**
     * Mengurangi stok buku sejumlah quantity (misal saat checkout) dengan validasi kecukupan stok.
     */
    public function decreaseStock(Book $book, int $quantity, ?int $userId = null, string $description = 'Penjualan'): Book
    {
        if ($quantity <= 0) {
            throw new InvalidArgumentException('Jumlah pengurangan stok harus lebih dari 0.');
        }

        return DB::transaction(function () use ($book, $quantity, $userId, $description) {
            // Kunci baris buku sebelum mengecek stok dan melakukan decrement
            $lockedBook = Book::query()->lockForUpdate()->findOrFail($book->id);

            if ($lockedBook->stock < $quantity) {
                throw new RuntimeException("Stok buku '{$lockedBook->title}' tidak mencukupi.");
            }

            $lockedBook->decrement('stock', $quantity);

            StockMovement::query()->create([
                'book_id' => $lockedBook->id,
                'user_id' => $userId,
                'movement_type' => 'out',
                'quantity' => $quantity,
                'description' => $description,
            ]);

            return $lockedBook->fresh();
        });
    }

    /**
     * Menambah stok buku sejumlah quantity (misal pengembalian stok saat pesanan dibatalkan).
     */
    public function increaseStock(Book $book, int $quantity, ?int $userId = null, string $description = 'Penambahan stok'): Book
    {
        if ($quantity <= 0) {
            throw new InvalidArgumentException('Jumlah penambahan stok harus lebih dari 0.');
        }

        return DB::transaction(function () use ($book, $quantity, $userId, $description) {
            // Kunci baris buku sebelum melakukan increment dan mencatat StockMovement
            $lockedBook = Book::query()->lockForUpdate()->findOrFail($book->id);
            $lockedBook->increment('stock', $quantity);

            StockMovement::query()->create([
                'book_id' => $lockedBook->id,
                'user_id' => $userId,
                'movement_type' => 'in',
                'quantity' => $quantity,
                'description' => $description,
            ]);

            return $lockedBook->fresh();
        });
    }
}
