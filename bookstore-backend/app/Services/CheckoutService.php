<?php

namespace App\Services;

use App\Models\Address;
use App\Models\Book;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use RuntimeException;

class CheckoutService
{
    public function __construct(
        protected StockService $stockService,
        protected CartService $cartService,
    ) {}

    public function checkout(User $user, array $data): Order
    {
        return DB::transaction(function () use ($user, $data) {
            $cart = $this->cartService->getCartWithItems($user);

            $lineItems = [];
            if (! empty($data['items']) && is_array($data['items'])) {
                foreach ($data['items'] as $entry) {
                    $book = Book::query()->findOrFail($entry['book_id']);
                    $lineItems[] = [
                        'book' => $book,
                        'quantity' => max(1, (int) $entry['quantity']),
                    ];
                }
            } else {
                foreach ($cart->items as $cartItem) {
                    if ($cartItem->book) {
                        $lineItems[] = [
                            'book' => $cartItem->book,
                            'quantity' => $cartItem->quantity,
                        ];
                    }
                }
            }

            if (count($lineItems) === 0) {
                throw new RuntimeException('Keranjang belanja kosong.');
            }

            $subtotal = 0;
            foreach ($lineItems as $entry) {
                $subtotal += (float) $entry['book']->price * $entry['quantity'];
            }

            $shippingCost = (float) ($data['shipping_cost'] ?? 0);
            $totalAmount = $subtotal + $shippingCost;

            $addressId = $data['address_id'] ?? null;
            if (! $addressId) {
                $address = Address::query()->create([
                    'user_id' => $user->id,
                    'recipient_name' => $data['recipient_name'],
                    'phone' => $data['phone'] ?? $data['recipient_phone'] ?? '-',
                    'address' => $data['street'] ?? $data['shipping_address'],
                    'city' => $data['city'] ?? $data['shipping_city'],
                    'province' => $data['province'] ?? $data['shipping_province'] ?? '-',
                    'postal_code' => $data['postal_code'] ?? $data['shipping_postal_code'],
                ]);
                $addressId = $address->id;
            } else {
                $address = Address::query()->where('user_id', $user->id)->findOrFail($addressId);
            }

            $order = Order::query()->create([
                'user_id' => $user->id,
                'address_id' => $addressId,
                'order_number' => 'ORD-'.now()->format('Ymd').'-'.strtoupper(Str::random(6)),
                'recipient_name' => $data['recipient_name'] ?? $address->recipient_name,
                'recipient_phone' => $data['phone'] ?? $data['recipient_phone'] ?? $address->phone,
                'shipping_address' => $data['street'] ?? $data['shipping_address'] ?? $address->address,
                'shipping_city' => $data['city'] ?? $data['shipping_city'] ?? $address->city,
                'shipping_province' => $data['province'] ?? $data['shipping_province'] ?? $address->province,
                'shipping_postal_code' => $data['postal_code'] ?? $data['shipping_postal_code'] ?? $address->postal_code,
                'subtotal' => $subtotal,
                'shipping_cost' => $shippingCost,
                'total_amount' => $totalAmount,
                'order_status' => 'pending',
                'payment_status' => 'pending',
                'notes' => $data['notes'] ?? null,
            ]);

            foreach ($lineItems as $entry) {
                /** @var Book $book */
                $book = $entry['book'];
                $qty = $entry['quantity'];

                $this->stockService->decreaseStock(
                    $book,
                    $qty,
                    $user->id,
                    "Pesanan #{$order->order_number}"
                );

                OrderItem::query()->create([
                    'order_id' => $order->id,
                    'book_id' => $book->id,
                    'book_title' => $book->title,
                    'price' => $book->price,
                    'quantity' => $qty,
                    'subtotal' => (float) $book->price * $qty,
                ]);
            }

            $this->cartService->clearCart($user);

            return $order->load(['items', 'payment']);
        });
    }
}
