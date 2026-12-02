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
use RuntimeException;
use Symfony\Component\HttpFoundation\Response;

/**
 * Controller untuk informasi metode pembayaran, upload bukti bayar pelanggan, dan verifikasi admin.
 * Terhubung ke rute /api/payments/* & /api/admin/payments*, menggunakan PaymentService.
 */
class PaymentController extends Controller
{
    public function __construct(
        protected PaymentService $paymentService
    ) {}

    /**
     * Mengembalikan daftar metode pembayaran yang tersedia (publik).
     */
    public function methods(): JsonResponse
    {
        return response()->json([
            [
                'id' => 'bca',
                'name' => 'Transfer Bank BCA',
                'account' => '1234567890 a.n. Toko Buku Online',
            ],
            [
                'id' => 'mandiri',
                'name' => 'Transfer Bank Mandiri',
                'account' => '0987654321 a.n. Toko Buku Online',
            ],
            [
                'id' => 'qris',
                'name' => 'QRIS',
                'account' => 'Scan QRIS pada halaman pembayaran',
            ],
        ]);
    }

    /**
     * Mengunggah bukti pembayaran untuk pesanan milik pelanggan yang sedang login.
     */
    public function uploadProof(
        PaymentRequest $request,
        Order $order
    ): JsonResponse {

        // Pastikan hanya pemilik pesanan yang dapat mengunggah bukti bayar
        if ($order->user_id !== $request->user()->id) {
            return response()->json([
                'message' => 'Akses ditolak.',
            ], Response::HTTP_FORBIDDEN);
        }

        $method = $request->input('method')
            ?? $request->input('payment_method');

        try {

            $payment = $this->paymentService->uploadProof(
                $order,
                $method,
                $request->file('proof')
            );

        } catch (RuntimeException $exception) {

            return response()->json([
                'message' => $exception->getMessage(),
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        return response()->json([
            'message' => 'Bukti pembayaran berhasil diunggah.',
            'payment' => new PaymentResource($payment),
        ], Response::HTTP_CREATED);
    }

    /**
     * Menampilkan daftar pembayaran pending yang sudah memiliki bukti transfer untuk diverifikasi admin.
     */
    public function adminIndex(): AnonymousResourceCollection
    {
        $payments = Payment::query()
            ->where('status', 'pending')
            ->whereNotNull('proof_image')
            ->with(['order.user'])
            ->latest()
            ->paginate(20);

        return PaymentResource::collection($payments);
    }

    /**
     * Memverifikasi atau menolak bukti pembayaran pelanggan via PaymentService (admin).
     */
    public function verify(
        Request $request,
        Payment $payment
    ): PaymentResource|JsonResponse {

        $validated = $request->validate([
            'status' => [
                'required',
                'string',
                'in:verified,rejected',
            ],
        ]);

        try {

            $result = $this->paymentService->verifyPayment(
                $payment,
                $request->user(),
                $validated['status']
            );

        } catch (RuntimeException $exception) {

            return response()->json([
                'message' => $exception->getMessage(),
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        return new PaymentResource($result);
    }
}