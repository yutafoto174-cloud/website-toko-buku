<?php

namespace App\Services;

use App\Models\Book;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\User;
use RuntimeException;

class CartService
{
    public function getOrCreateCart(User $user): Cart
    {
        return Cart::query()->firstOrCreate(['user_id' => $user->id]);
    }

    public function getCartWithItems(User $user): Cart
    {
        $cart = $this->getOrCreateCart($user);

        return $cart->load(['items.book.category']);
    }

    public function addItem(User $user, int $bookId, int $quantity = 1): CartItem
    {
        $book = Book::query()->findOrFail($bookId);
        $cart = $this->getOrCreateCart($user);

        $item = CartItem::query()
            ->where('cart_id', $cart->id)
            ->where('book_id', $book->id)
            ->first();

        $newQty = ($item?->quantity ?? 0) + $quantity;
        if ($book->stock < $newQty) {
            throw new RuntimeException("Stok buku '{$book->title}' tidak mencukupi.");
        }

        if ($item) {
            $item->update(['quantity' => $newQty]);
            return $item->fresh('book');
        }

        return CartItem::query()->create([
            'cart_id' => $cart->id,
            'book_id' => $book->id,
            'quantity' => $quantity,
        ])->load('book');
    }

    public function updateItemQuantity(User $user, int $itemId, int $quantity): CartItem
    {
        $cart = $this->getOrCreateCart($user);

        $item = CartItem::query()
            ->where('cart_id', $cart->id)
            ->where('id', $itemId)
            ->with('book')
            ->firstOrFail();

        if ($item->book && $item->book->stock < $quantity) {
            throw new RuntimeException("Stok buku '{$item->book->title}' tidak mencukupi.");
        }

        $item->update(['quantity' => $quantity]);

        return $item->fresh('book');
    }

    public function removeItem(User $user, int $itemId): void
    {
        $cart = $this->getOrCreateCart($user);

        CartItem::query()
            ->where('cart_id', $cart->id)
            ->where('id', $itemId)
            ->delete();
    }

    public function clearCart(User $user): void
    {
        $cart = $this->getOrCreateCart($user);
        $cart->items()->delete();
    }
}
