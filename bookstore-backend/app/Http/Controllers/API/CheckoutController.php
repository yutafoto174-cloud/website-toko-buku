<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Requests\CheckoutRequest;
use App\Http\Resources\OrderResource;
use App\Services\CheckoutService;
use Illuminate\Http\JsonResponse;
use RuntimeException;
use Symfony\Component\HttpFoundation\Response;

/**
 * Controller untuk memproses checkout dari keranjang menjadi pesanan (Order).
 * Terhubung ke POST /api/checkout dan mendelegasikan transaksi ke CheckoutService.
 */
class CheckoutController extends Controller
{
    public function __construct(protected CheckoutService $checkoutService) {}

    /**
     * Memvalidasi data pengiriman & metode bayar, lalu membuat pesanan via CheckoutService.
     */
    public function store(CheckoutRequest $request): JsonResponse
    {
        try {
            $order = $this->checkoutService->checkout($request->user(), $request->validated());

            return response()->json([
                'message' => 'Pesanan berhasil dibuat.',
                'order' => new OrderResource($order),
            ], Response::HTTP_CREATED);
        } catch (RuntimeException $e) {
            return response()->json([
                'message' => $e->getMessage(),
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }
    }
}
