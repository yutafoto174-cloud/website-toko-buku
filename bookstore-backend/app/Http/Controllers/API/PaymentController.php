<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Requests\PaymentRequest;
use App\Http\Resources\PaymentResource;
use App\Models\Order;
use App\Models\Payment;
use App\Services\PaymentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Symfony\Component\HttpFoundation\Response;

class PaymentController extends Controller
{
    public function __construct(protected PaymentService $paymentService) {}

    public function methods(): JsonResponse
    {
        return response()->json([
            ['id' => 'bca', 'name' => 'Transfer Bank BCA', 'account' => '1234567890 a.n. Toko Buku Online'],
            ['id' => 'mandiri', 'name' => 'Transfer Bank Mandiri', 'account' => '0987654321 a.n. Toko Buku Online'],
            ['id' => 'qris', 'name' => 'QRIS', 'account' => 'Scan QRIS pada halaman pembayaran'],
        ]);
    }

    public function uploadProof(PaymentRequest $request, Order $order): JsonResponse
    {
        if ($order->user_id !== $request->user()->id && ! $request->user()->isAdmin()) {
            return response()->json(['message' => 'Akses ditolak.'], Response::HTTP_FORBIDDEN);
        }

        $method = $request->input('method') ?? $request->input('payment_method');
        $payment = $this->paymentService->uploadProof($order, $method, $request->file('proof'));

        return response()->json([
            'message' => 'Bukti pembayaran berhasil diunggah.',
            'payment' => new PaymentResource($payment),
        ], Response::HTTP_CREATED);
    }

    public function adminIndex(): AnonymousResourceCollection
    {
        $payments = Payment::query()
            ->with(['order.user'])
            ->latest()
            ->paginate(20);

        return PaymentResource::collection($payments);
    }

    public function verify(Request $request, Payment $payment): PaymentResource
    {
        $validated = $request->validate([
            'status' => ['required', 'string', 'in:verified,rejected'],
        ]);

        return new PaymentResource(
            $this->paymentService->verifyPayment($payment, $request->user(), $validated['status'])
        );
    }
}
