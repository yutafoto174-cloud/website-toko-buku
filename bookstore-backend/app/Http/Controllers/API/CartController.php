<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Services\CartService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use RuntimeException;
use Symfony\Component\HttpFoundation\Response;

class CartController extends Controller
{
    public function __construct(protected CartService $cartService) {}

    public function index(Request $request): JsonResponse
    {
        $cart = $this->cartService->getCartWithItems($request->user());

        return response()->json([
            'items' => $cart->items,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'book_id' => ['required', 'integer', 'exists:books,id'],
            'quantity' => ['nullable', 'integer', 'min:1'],
        ]);

        try {
            $item = $this->cartService->addItem(
                $request->user(),
                (int) $validated['book_id'],
                (int) ($validated['quantity'] ?? 1)
            );

            return response()->json([
                'message' => 'Item ditambahkan ke keranjang.',
                'item' => $item,
            ], Response::HTTP_CREATED);
        } catch (RuntimeException $e) {
            return response()->json(['message' => $e->getMessage()], Response::HTTP_UNPROCESSABLE_ENTITY);
        }
    }

    public function update(Request $request, int $itemId): JsonResponse
    {
        $validated = $request->validate([
            'quantity' => ['required', 'integer', 'min:1'],
        ]);

        try {
            $item = $this->cartService->updateItemQuantity(
                $request->user(),
                $itemId,
                (int) $validated['quantity']
            );

            return response()->json([
                'message' => 'Jumlah item diperbarui.',
                'item' => $item,
            ]);
        } catch (RuntimeException $e) {
            return response()->json(['message' => $e->getMessage()], Response::HTTP_UNPROCESSABLE_ENTITY);
        }
    }

    public function destroy(Request $request, int $itemId): JsonResponse
    {
        $this->cartService->removeItem($request->user(), $itemId);

        return response()->json([
            'message' => 'Item dihapus dari keranjang.',
        ]);
    }

    public function clear(Request $request): JsonResponse
    {
        $this->cartService->clearCart($request->user());

        return response()->json([
            'message' => 'Keranjang dikosongkan.',
        ]);
    }
}
