<?php

namespace App\Services;

use App\Models\Address;
use App\Models\Book;
use App\Models\Cart;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use RuntimeException;

/**
 * Service untuk memproses transaksi checkout dari keranjang menjadi pesanan (Order & OrderItem).
 * Dipanggil oleh CheckoutController; berkoordinasi dengan StockService dan CartService.
 */
class CheckoutService
{
    public function __construct(
        protected StockService $stockService,
        protected CartService $cartService,
    ) {}

    /**
     * Memvalidasi keranjang & stok, membuat Order + OrderItem, mengurangi stok, dan mengosongkan keranjang.
     */
    public function checkout(User $user, array $data): Order
    {
        // Seluruh proses checkout dibungkus DB::transaction (retry 3x) agar atomik
        return DB::transaction(function () use ($user, $data) {
            $cart = $this->lockUserCart($user);
            [$lineItems, $subtotalInCents] = $this->collectValidatedLineItems($cart);
            $address = $this->resolveShippingAddress($user, $data);

            $order = $this->createOrderRecord($user, $address, $subtotalInCents, $data);
            $this->recordOrderItemsAndDecreaseStock($order, $lineItems, $user);

            // Keranjang dikosongkan setelah seluruh transaksi order dan stok berhasil.
            $this->cartService->clearCart($user);

            return $order->load(['items.book', 'payment']);
        }, 3);
    }

    /**
     * Mengunci keranjang belanja milik user dan memastikan isinya tidak kosong.
     */
    private function lockUserCart(User $user): Cart
    {
        $cart = Cart::query()
            ->where('user_id', $user->id)
            ->lockForUpdate()
            ->first();

        if (! $cart || $cart->items()->doesntExist()) {
            throw new RuntimeException('Keranjang belanja kosong.');
        }

        return $cart;
    }

    /**
     * Mengunci setiap baris buku di keranjang, memvalidasi status & stok, dan menghitung subtotal (sen).
     *
     * @return array{0: array<int, array{book: Book, quantity: int}>, 1: int}
     */
    private function collectValidatedLineItems(Cart $cart): array
    {
        $cartItems = $cart->items()->with('book')->get();
        $lineItems = [];
        $subtotalInCents = 0;

        foreach ($cartItems as $cartItem) {
            // Kunci setiap baris buku sebelum memeriksa & mengurangi stok
            $book = Book::query()->lockForUpdate()->findOrFail($cartItem->book_id);
            $quantity = (int) $cartItem->quantity;

            if (! $book->is_active) {
                throw new RuntimeException("Buku '{$book->title}' sudah tidak tersedia.");
            }

            if ($quantity < 1 || $book->stock < $quantity) {
                throw new RuntimeException("Stok buku '{$book->title}' tidak mencukupi.");
            }

            // Hitung dalam sen (integer) untuk menghindari galat pembulatan floating-point
            $priceInCents = (int) round(((float) $book->price) * 100);
            $subtotalInCents += $priceInCents * $quantity;

            $lineItems[] = [
                'book' => $book,
                'quantity' => $quantity,
            ];
        }

        return [$lineItems, $subtotalInCents];
    }

    /**
     * Mengambil alamat tersimpan milik user atau membuat alamat pengiriman baru.
     */
    private function resolveShippingAddress(User $user, array $data): Address
    {
        $addressId = $data['address_id'] ?? null;

        if ($addressId) {
            return Address::query()
                ->where('user_id', $user->id)
                ->findOrFail($addressId);
        }

        return Address::query()->create([
            'user_id' => $user->id,
            'recipient_name' => $data['recipient_name'],
            'phone' => $data['phone'],
            'address' => $data['street'],
            'city' => $data['city'],
            'province' => $data['province'] ?? '-',
            'postal_code' => $data['postal_code'],
        ]);
    }

    /**
     * Membuat header pesanan dengan snapshot alamat pengiriman dan total tagihan.
     */
    private function createOrderRecord(User $user, Address $address, int $subtotalInCents, array $data): Order
    {
        $subtotal = $subtotalInCents / 100;
        $shippingCost = (float) ($data['shipping_cost'] ?? 0);
        $totalAmount = round($subtotal + $shippingCost, 2);

        return Order::query()->create([
            'user_id' => $user->id,
            'address_id' => $address->id,
            'order_number' => 'ORD-'.now()->format('Ymd').'-'.strtoupper(Str::random(10)),
            'recipient_name' => $address->recipient_name,
            'recipient_phone' => $address->phone,
            'shipping_address' => $address->address,
            'shipping_city' => $address->city,
            'shipping_province' => $address->province,
            'shipping_postal_code' => $address->postal_code,
            'subtotal' => $subtotal,
            'shipping_cost' => $shippingCost,
            'total_amount' => $totalAmount,
            'order_status' => 'pending',
            'payment_status' => 'pending',
            'notes' => $data['notes'] ?? null,
        ]);
    }

    /**
     * Menyimpan snapshot setiap item pesanan sekaligus mengurangi stok melalui StockService.
     *
     * @param  array<int, array{book: Book, quantity: int}>  $lineItems
     */
    private function recordOrderItemsAndDecreaseStock(Order $order, array $lineItems, User $user): void
    {
        foreach ($lineItems as $entry) {
            $book = $entry['book'];
            $quantity = $entry['quantity'];

            $this->stockService->decreaseStock(
                $book,
                $quantity,
                $user->id,
                "Pesanan #{$order->order_number}"
            );

            OrderItem::query()->create([
                'order_id' => $order->id,
                'book_id' => $book->id,
                'book_title' => $book->title,
                'price' => $book->price,
                'quantity' => $quantity,
                'subtotal' => round(((float) $book->price) * $quantity, 2),
            ]);
        }
    }
}