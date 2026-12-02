<?php

namespace App\Services;

use App\Models\Order;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use RuntimeException;

/**
 * Service untuk mengelola daftar pesanan dan transisi status pesanan.
 * Dipanggil oleh OrderController; menggunakan StockService saat pembatalan pesanan.
 */
class OrderService
{
    public function __construct(
        protected StockService $stockService
    ) {}

    /**
     * Mengambil daftar pesanan milik pelanggan tertentu dengan paginasi.
     */
    public function getCustomerOrders(
        User $user,
        int $perPage = 15
    ): LengthAwarePaginator {

        return Order::query()
            ->where('user_id', $user->id)
            ->with(['items.book', 'payment'])
            ->latest()
            ->paginate($perPage);
    }

    /**
     * Mengambil seluruh pesanan untuk panel admin dengan paginasi.
     */
    public function getAllOrders(
        int $perPage = 15
    ): LengthAwarePaginator {

        return Order::query()
            ->with(['user', 'items.book', 'payment'])
            ->latest()
            ->paginate($perPage);
    }

    /**
     * Memperbarui status pesanan sesuai alur transisi yang valid dan mengembalikan stok jika dibatalkan.
     */
    public function updateStatus(
        Order $order,
        string $status
    ): Order {

        // Gunakan DB::transaction + lockForUpdate agar transisi status & pengembalian stok aman
        return DB::transaction(function () use (
            $order,
            $status
        ) {

            $lockedOrder = Order::query()
                ->lockForUpdate()
                ->findOrFail($order->id);

            $currentStatus = $lockedOrder->order_status;

            if ($status === $currentStatus) {
                return $lockedOrder->fresh([
                    'user',
                    'items.book',
                    'payment',
                ]);
            }

            // Peta transisi status yang diizinkan (pending -> cancelled, paid -> shipped -> completed)
            $allowedTransitions = [
                'pending' => ['cancelled'],
                'paid' => ['shipped'],
                'shipped' => ['completed'],
                'completed' => [],
                'cancelled' => [],
            ];

            if (!in_array(
                $status,
                $allowedTransitions[$currentStatus] ?? [],
                true
            )) {
                throw new RuntimeException(
                    "Perubahan status dari '{$currentStatus}' ke '{$status}' tidak diperbolehkan."
                );
            }

            if ($status === 'cancelled') {

                if ($lockedOrder->payment_status === 'paid') {
                    throw new RuntimeException(
                        'Pesanan yang sudah dibayar tidak dapat dibatalkan melalui proses ini.'
                    );
                }

                // Kembalikan stok setiap buku yang dipesan via StockService
                foreach ($lockedOrder->items()->get() as $item) {

                    if ($item->book_id) {

                        $book = $item->book()->first();

                        if ($book) {
                            $this->stockService->increaseStock(
                                $book,
                                (int) $item->quantity,
                                null,
                                "Pengembalian stok pesanan #{$lockedOrder->order_number}"
                            );
                        }
                    }
                }

                // Pembayaran yang masih menunggu verifikasi
                // tidak boleh tetap muncul sebagai pembayaran pending.
                $pendingPayment = $lockedOrder->payment()
                    ->where('status', 'pending')
                    ->first();

                if ($pendingPayment) {
                    $pendingPayment->update([
                        'status' => 'rejected',
                    ]);

                    $lockedOrder->payment_status = 'rejected';
                }
            }

            $lockedOrder->order_status = $status;
            $lockedOrder->save();

            return $lockedOrder->fresh([
                'user',
                'items.book',
                'payment',
            ]);

        }, 3);
    }
}