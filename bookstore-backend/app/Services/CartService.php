<?php

namespace App\Services;

use App\Models\Book;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use RuntimeException;

/**
 * service untuk mengelola logika bisnis keranjang belanja (Cart & CartItem 
 * Dipanggil oleh CartController dan CheckoutService dengan penguncian stok yang aman.
 */

class CartService
{
    /**
     * Mengambil keranjang milik user atau membuatnya jika belum ada.
     */
    public function getOrCreateCart(User $user): Cart
    {
        return Cart::query()->firstOrCreate([
            'user_id' => $user->id,
        ]);
    }

    /**
     * Mengambil keranjang user beserta relasi item, buku, dan kategori.
     */
    public function getCartWithItems(User $user): Cart
    {
        return $this->getOrCreateCart($user)
            ->load(['items.book.category']);
    }

    /**
     * Menambahkan buku ke keranjang dengan validasi status aktif & kecukupan stok.
     */
    public function addItem(
        User $user,
        int $bookId,
        int $quantity = 1
    ): CartItem {
        if ($quantity < 1) {
            throw new RuntimeException(
                'Jumlah buku minimal satu.'
            );
        }

        // Gunakan DB::transaction + lockForUpdate agar pengecekan stok aman dari race condition
        return DB::transaction(function () use (
            $user,
            $bookId,
            $quantity
        ) {
            $book = Book::query()
                ->lockForUpdate()
                ->findOrFail($bookId);

            if (!$book->is_active) {
                throw new RuntimeException(
                    'Buku ini sedang tidak tersedia.'
                );
            }

            $cart = $this->getOrCreateCart($user);

            // Kunci baris CartItem yang sama agar penambahan paralel tidak bentrok
            $item = CartItem::query()
                ->where('cart_id', $cart->id)
                ->where('book_id', $book->id)
                ->lockForUpdate()
                ->first();

            $newQuantity = ($item?->quantity ?? 0) + $quantity;

            if ($book->stock < $newQuantity) {
                throw new RuntimeException(
                    "Stok buku '{$book->title}' tidak mencukupi."
                );
            }

            if ($item) {
                $item->update([
                    'quantity' => $newQuantity,
                ]);

                return $item->fresh(['book.category']);
            }

            return CartItem::query()->create([
                'cart_id' => $cart->id,
                'book_id' => $book->id,
                'quantity' => $quantity,
            ])->load(['book.category']);
        }, 3);
    }

    /**
     * Mengubah jumlah item di keranjang dengan penguncian baris item & buku.
     */
    public function updateItemQuantity(
        User $user,
        int $itemId,
        int $quantity
    ): CartItem {
        if ($quantity < 1) {
            throw new RuntimeException(
                'Jumlah buku minimal satu.'
            );
        }

        return DB::transaction(function () use (
            $user,
            $itemId,
            $quantity
        ) {
            $cart = $this->getOrCreateCart($user);

            // Kunci CartItem dan Book terkait sebelum validasi stok
            $item = CartItem::query()
                ->where('cart_id', $cart->id)
                ->whereKey($itemId)
                ->lockForUpdate()
                ->firstOrFail();

            $book = Book::query()
                ->lockForUpdate()
                ->findOrFail($item->book_id);

            if (!$book->is_active) {
                throw new RuntimeException(
                    'Buku ini sudah tidak tersedia. Hapus dari keranjang.'
                );
            }

            if ($book->stock < $quantity) {
                throw new RuntimeException(
                    "Stok buku '{$book->title}' tidak mencukupi."
                );
            }

            $item->update([
                'quantity' => $quantity,
            ]);

            return $item->fresh(['book.category']);
        }, 3);
    }

    /**
     * Menghapus satu item dari keranjang milik user.
     */
    public function removeItem(User $user, int $itemId): void
    {
        $cart = $this->getOrCreateCart($user);

        CartItem::query()
            ->where('cart_id', $cart->id)
            ->whereKey($itemId)
            ->delete();
    }

    /**
     * Menghapus daftar item tertentu di keranjang user (digunakan saat Selective Checkout).
     *
     * @param  array<int, int>  $itemIds
     */
    public function removeItems(User $user, array $itemIds): void
    {
        $cleanIds = array_values(array_unique(array_map('intval', $itemIds)));

        if ($cleanIds === []) {
            return;
        }

        $cart = $this->getOrCreateCart($user);

        CartItem::query()
            ->where('cart_id', $cart->id)
            ->whereIn('id', $cleanIds)
            ->delete();
    }

    /**
     * Menghapus seluruh item di keranjang user (dipanggil setelah checkout atau clear manual).
     */
    public function clearCart(User $user): void
    {
        $cart = $this->getOrCreateCart($user);

        $cart->items()->delete();
    }
}

//service ini bertanggung jawab untuk mengelola logika bisnis terkait keranjang belanja, termasuk menambahkan item, memperbarui jumlah item, menghapus item, dan mengambil keranjang beserta itemnya. Service ini juga memastikan bahwa stok buku diperiksa dengan aman menggunakan transaksi database dan penguncian baris untuk mencegah kondisi balapan (race condition) saat beberapa pengguna mencoba menambahkan atau memperbarui item yang sama secara bersamaan.
//saat user menambah buku ke keranjang, harus cek apakah bukunya masih aktif, kunci datanya (lockForUpdate), hitung jumlah lama + baru, cek stok cukup atau tidak, baru simpan. Semua kerumitan itu diurus CartService, sehingga CartController tinggal memanggil $this->cartService->addItem(...).