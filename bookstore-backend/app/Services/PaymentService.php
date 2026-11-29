<?php

namespace App\Services;

use App\Models\Notification;
use App\Models\Order;
use App\Models\Payment;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;

class PaymentService
{
    public function uploadProof(Order $order, string $method, UploadedFile $proofFile): Payment
    {
        $path = $proofFile->store('payments', 'public');

        $payment = Payment::query()->updateOrCreate(
            ['order_id' => $order->id],
            [
                'payment_method' => $method,
                'amount' => $order->total_amount,
                'proof_image' => $path,
                'status' => 'pending',
                'verified_by' => null,
                'verified_at' => null,
            ]
        );

        $order->update(['payment_status' => 'pending']);

        return $payment->fresh('order');
    }

    public function verifyPayment(Payment $payment, User $admin, string $status): Payment
    {
        return DB::transaction(function () use ($payment, $admin, $status) {
            $payment->update([
                'status' => $status,
                'verified_by' => $admin->id,
                'verified_at' => now(),
            ]);

            $order = $payment->order;
            if ($order) {
                if ($status === 'verified') {
                    $order->update([
                        'payment_status' => 'paid',
                        'order_status' => $order->order_status === 'pending' ? 'paid' : $order->order_status,
                    ]);
                } elseif ($status === 'rejected') {
                    $order->update(['payment_status' => 'rejected']);
                }

                Notification::query()->create([
                    'user_id' => $order->user_id,
                    'title' => 'Status Pembayaran Diperbarui',
                    'message' => "Pembayaran untuk pesanan #{$order->order_number} berstatus: {$status}.",
                ]);
            }

            return $payment->fresh(['order', 'verifier']);
        });
    }
}
