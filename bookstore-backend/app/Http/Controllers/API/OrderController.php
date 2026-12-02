<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Services\OrderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use RuntimeException;
use Symfony\Component\HttpFoundation\Response;

/**
 * Controller untuk melihat daftar/detail pesanan dan memperbarui status pesanan.
 * Terhubung ke rute /api/orders* & /api/admin/orders*, menggunakan OrderService.
 */
class OrderController extends Controller
{
    public function __construct(
        protected OrderService $orderService
    ) {}

    /**
     * Menampilkan daftar pesanan milik pelanggan yang sedang login.
     */
    public function index(
        Request $request
    ): AnonymousResourceCollection {

        return OrderResource::collection(
            $this->orderService->getCustomerOrders(
                $request->user()
            )
        );
    }

    /**
     * Menampilkan seluruh pesanan dari semua pelanggan (khusus admin).
     */
    public function adminIndex(): AnonymousResourceCollection
    {
        return OrderResource::collection(
            $this->orderService->getAllOrders()
        );
    }

    /**
     * Menampilkan detail pesanan beserta item, buku, pembayaran, dan pemesan.
     * Pelanggan hanya boleh melihat pesanannya sendiri, sedangkan admin bisa melihat semua.
     */
    public function show(
        Request $request,
        Order $order
    ): OrderResource|JsonResponse {

        $user = $request->user();

        // Batasi akses agar pelanggan tidak bisa melihat pesanan milik user lain
        if (
            !$user->isAdmin() &&
            (int) $order->user_id !== (int) $user->id
        ) {
            return response()->json([
                'message' => 'Akses ditolak.',
            ], Response::HTTP_FORBIDDEN);
        }

        return new OrderResource(
            $order->load([
                'items.book',
                'payment',
                'user',
            ])
        );
    }

    /**
     * Memperbarui status pesanan (pending/paid/shipped/completed/cancelled) via OrderService (admin).
     */
    public function updateStatus(
        Request $request,
        Order $order
    ): OrderResource|JsonResponse {

        $validated = $request->validate([
            'status' => [
                'required',
                'string',
                'in:pending,paid,shipped,completed,cancelled',
            ],
        ]);

        try {

            return new OrderResource(
                $this->orderService->updateStatus(
                    $order,
                    $validated['status']
                )
            );

        } catch (RuntimeException $exception) {

            return response()->json([
                'message' => $exception->getMessage(),
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }
    }
}