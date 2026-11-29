<?php

namespace App\Services;

use App\Models\Order;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class OrderService
{
    public function __construct(
        protected StockService $stockService,
    ) {}

    public function getCustomerOrders(User $user, int $perPage = 15): LengthAwarePaginator
    {
        return Order::query()
            ->where('user_id', $user->id)
            ->with(['items.book', 'payment'])
            ->latest()
            ->paginate($perPage);
    }

    public function getAllOrders(int $perPage = 15): LengthAwarePaginator
    {
        return Order::query()
            ->with(['user', 'items', 'payment'])
            ->latest()
            ->paginate($perPage);
    }

    public function updateStatus(Order $order, string $status): Order
    {
        return DB::transaction(function () use ($order, $status) {
            if ($status === 'cancelled' && $order->order_status !== 'cancelled') {
                foreach ($order->items()->with('book')->get() as $item) {
                    if ($item->book) {
                        $this->stockService->increaseStock(
                            $item->book,
                            $item->quantity,
                            null,
                            "Pembatalan pesanan #{$order->order_number}"
                        );
                    }
                }
            }

            $order->update(['order_status' => $status]);

            return $order->fresh(['user', 'items', 'payment']);
        });
    }
}
