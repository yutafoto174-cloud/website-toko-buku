<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Book;
use App\Models\Order;
use App\Models\Payment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function customer(Request $request): JsonResponse
    {
        $user = $request->user();

        return response()->json([
            'total_orders' => Order::query()->where('user_id', $user->id)->count(),
            'pending_payments' => Order::query()
                ->where('user_id', $user->id)
                ->where('payment_status', 'pending')
                ->count(),
        ]);
    }

    public function admin(): JsonResponse
    {
        return response()->json([
            'total_books' => Book::query()->count(),
            'total_orders' => Order::query()->count(),
            'pending_payments' => Payment::query()->where('status', 'pending')->count(),
            'total_revenue' => (float) Order::query()
                ->whereIn('payment_status', ['paid', 'verified'])
                ->sum('total_amount'),
        ]);
    }

    public function salesReport(Request $request): JsonResponse
    {
        $query = Order::query()->whereIn('payment_status', ['paid', 'verified']);

        if ($request->filled('from')) {
            $query->whereDate('created_at', '>=', $request->string('from'));
        }

        if ($request->filled('to')) {
            $query->whereDate('created_at', '<=', $request->string('to'));
        }

        $orders = $query->latest()->get(['id', 'order_number', 'total_amount', 'created_at'])
            ->map(fn (Order $order) => [
                'id' => $order->id,
                'order_number' => $order->order_number,
                'total_price' => (float) $order->total_amount,
                'created_at' => $order->created_at,
            ]);

        return response()->json([
            'total_sales' => (float) $orders->sum('total_price'),
            'total_orders' => $orders->count(),
            'items' => $orders,
        ]);
    }
}
