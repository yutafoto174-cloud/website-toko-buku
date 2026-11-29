<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Services\OrderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Symfony\Component\HttpFoundation\Response;

class OrderController extends Controller
{
    public function __construct(protected OrderService $orderService) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        return OrderResource::collection($this->orderService->getCustomerOrders($request->user()));
    }

    public function adminIndex(): AnonymousResourceCollection
    {
        return OrderResource::collection($this->orderService->getAllOrders());
    }

    public function show(Request $request, Order $order): OrderResource|JsonResponse
    {
        $user = $request->user();
        if (! $user->isAdmin() && $order->user_id !== $user->id) {
            return response()->json(['message' => 'Akses ditolak.'], Response::HTTP_FORBIDDEN);
        }

        return new OrderResource($order->load(['items.book', 'payment', 'user']));
    }

    public function updateStatus(Request $request, Order $order): OrderResource
    {
        $validated = $request->validate([
            'status' => ['required', 'string', 'in:pending,paid,shipped,completed,cancelled'],
        ]);

        return new OrderResource($this->orderService->updateStatus($order, $validated['status']));
    }
}
