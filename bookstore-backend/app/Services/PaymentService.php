<?php

namespace App\Services;

use App\Models\Notification;
use App\Models\Order;
use App\Models\Payment;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use RuntimeException;

/**
 * Service untuk menangani unggah bukti pembayaran dan verifikasi pembayaran oleh admin.
 * Dipanggil oleh PaymentController; berinteraksi dengan Order, Payment, Notification, dan MediaStorageService.
 */
class PaymentService
{
    public function __construct(protected MediaStorageService $mediaStorage) {}

    /**
     * Menyimpan file bukti transfer via MediaStorageService (local/cloudinary) dan mencatat data Payment.
     */
    public function uploadProof(
        Order $order,
        string $method,
        UploadedFile $proofFile
    ): Payment {

        // Simpan file bukti pembayaran melalui MediaStorageService sesuai MEDIA_STORAGE
        $newPath = $this->mediaStorage->upload(
            $proofFile,
            'payments'
        );

        $oldPath = null;

        try {

            // Gunakan DB::transaction + lockForUpdate pada Order & Payment agar tidak bentrok
            $payment = DB::transaction(function () use (
                $order,
                $method,
                $newPath,
                &$oldPath
            ) {

                $lockedOrder = Order::query()
                    ->lockForUpdate()
                    ->findOrFail($order->id);

                if (
                    $lockedOrder->order_status === 'cancelled' ||
                    $lockedOrder->payment_status === 'paid'
                ) {
                    throw new RuntimeException(
                        'Pesanan ini tidak menerima pembayaran lagi.'
                    );
                }

                $payment = Payment::query()
                    ->where('order_id', $lockedOrder->id)
                    ->lockForUpdate()
                    ->first();

                if ($payment && $payment->status === 'verified') {
                    throw new RuntimeException(
                        'Pembayaran pesanan ini sudah diverifikasi.'
                    );
                }

                $oldPath = $payment?->proof_image;

                if (!$payment) {
                    $payment = new Payment([
                        'order_id' => $lockedOrder->id,
                    ]);
                }

                $payment->fill([
                    'payment_method' => $method,
                    'amount' => $lockedOrder->total_amount,
                    'proof_image' => $newPath,
                    'status' => 'pending',
                    'verified_by' => null,
                    'verified_at' => null,
                ]);

                $payment->save();

                $lockedOrder->update([
                    'payment_status' => 'pending',
                ]);

                return $payment->fresh([
                    'order',
                    'verifier',
                ]);

            }, 3);

        } catch (\Throwable $exception) {

            // Hapus file baru dari storage/Cloudinary jika transaksi DB gagal
            $this->mediaStorage->delete($newPath);

            throw $exception;
        }

        // Menghapus bukti lama setelah penyimpanan baru berhasil.
        if ($oldPath && $oldPath !== $newPath) {
            $this->mediaStorage->delete($oldPath);
        }

        return $payment;
    }

    /**
     * Memverifikasi atau menolak pembayaran, memperbarui status Order, dan mengirim notifikasi.
     */
    public function verifyPayment(
        Payment $payment,
        User $admin,
        string $status
    ): Payment {

        // Kunci Payment dan Order dalam DB::transaction agar status keduanya selalu sinkron
        return DB::transaction(function () use (
            $payment,
            $admin,
            $status
        ) {

            $lockedPayment = Payment::query()
                ->lockForUpdate()
                ->findOrFail($payment->id);

            if ($lockedPayment->status !== 'pending') {
                throw new RuntimeException(
                    'Pembayaran ini sudah diproses sebelumnya.'
                );
            }

            $order = Order::query()
                ->lockForUpdate()
                ->findOrFail($lockedPayment->order_id);

            if ($order->order_status === 'cancelled') {
                throw new RuntimeException(
                    'Pesanan sudah dibatalkan dan tidak dapat diverifikasi.'
                );
            }

            $lockedPayment->update([
                'status' => $status,
                'verified_by' => $admin->id,
                'verified_at' => now(),
            ]);

            if ($status === 'verified') {

                $order->update([
                    'payment_status' => 'paid',
                    'order_status' => 'paid',
                ]);

            } else {

                $order->update([
                    'payment_status' => 'rejected',
                ]);
            }

            Notification::query()->create([
                'user_id' => $order->user_id,
                'title' => 'Status Pembayaran Diperbarui',
                'message' =>
                    "Pembayaran untuk pesanan #{$order->order_number} berstatus: {$status}.",
            ]);

            return $lockedPayment->fresh([
                'order',
                'verifier',
            ]);

        }, 3);
    }
}