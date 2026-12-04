<?php
namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Book;
use App\Models\Order;
use App\Models\Payment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Controller untuk ringkasan statistik dashboard pelanggan, admin, dan laporan penjualan.
 * Terhubung ke rute /api/customer/dashboard, /api/admin/dashboard, dan /api/admin/reports/sales.
 */
class DashboardController extends Controller
{
    /**
     * Mengambil ringkasan jumlah pesanan dan pembayaran tertunda milik pelanggan.
     */
    public function customer(Request $request): JsonResponse
    {
        $user = $request->user();

        return response()->json([
            'total_orders' => Order::query()
                ->where('user_id', $user->id)
                ->count(),

            // Hitung pesanan aktif yang benar-benar belum dibayar oleh pelanggan:
            // - status pembayaran 'rejected' (perlu unggah ulang), ATAU
            // - status pembayaran 'pending' dan belum memiliki bukti transfer (proof_image).
            'pending_payments' => Order::query()
                ->where('user_id', $user->id)
                ->where('order_status', '!=', 'cancelled')
                ->where(function ($query) {
                    $query->where('payment_status', 'rejected')
                        ->orWhere(function ($subQuery) {
                            $subQuery->where('payment_status', 'pending')
                                ->whereDoesntHave('payment', fn ($paymentQuery) => $paymentQuery->whereNotNull('proof_image'));
                        });
                })
                ->count(),
        ]);
    }

    /**
     * Mengambil metrik utama toko untuk dashboard admin (buku, pesanan, verifikasi bayar, omzet).
     * Menggabungkan agregasi tabel books dan orders agar lebih hemat query database.
     */
    public function admin(): JsonResponse
    {
        $bookStats = Book::query()
            ->selectRaw('COUNT(*) as total_books, SUM(CASE WHEN is_active = 1 THEN 1 ELSE 0 END) as active_books')
            ->first();

        $orderStats = Order::query()
            ->selectRaw("COUNT(*) as total_orders, COALESCE(SUM(CASE WHEN payment_status = 'paid' AND order_status != 'cancelled' THEN total_amount ELSE 0 END), 0) as total_revenue")
            ->first();

        return response()->json([
            'total_books' => (int) ($bookStats->total_books ?? 0),

            'active_books' => (int) ($bookStats->active_books ?? 0),

            'total_orders' => (int) ($orderStats->total_orders ?? 0),

            // Hitung pembayaran pending yang sudah mengunggah bukti transfer
            'pending_payments' => Payment::query()
                ->where('status', 'pending')
                ->whereNotNull('proof_image')
                ->count(),

            // Total omzet hanya dari pesanan yang sudah dibayar dan tidak dibatalkan
            'total_revenue' => (float) ($orderStats->total_revenue ?? 0),
        ]);
    }

    /**
     * Menghasilkan laporan penjualan lunas dengan filter opsional rentang tanggal (from/to).
     */
    public function salesReport(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'from' => ['nullable', 'date'],
            'to' => ['nullable', 'date'],
        ]);

        $query = Order::query()
            ->where('payment_status', 'paid')
            ->where('order_status', '!=', 'cancelled');

        if (!empty($validated['from'])) {
            $query->whereDate(
                'created_at',
                '>=',
                $validated['from']
            );
        }

        if (!empty($validated['to'])) {
            $query->whereDate(
                'created_at',
                '<=',
                $validated['to']
            );
        }

        $orders = $query
            ->latest()
            ->get([
                'id',
                'order_number',
                'total_amount',
                'created_at',
            ])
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
