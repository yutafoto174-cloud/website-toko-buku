<?php

namespace App\Http\Resources;

use App\Services\MediaStorageService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Transformasi model Payment menjadi response JSON untuk API pembayaran.
 */
class PaymentResource extends JsonResource
{
    /**
     * Format data pembayaran termasuk URL bukti transfer (mendukung URL Cloudinary maupun path lokal).
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'order_id' => $this->order_id,
            'payment_method' => $this->payment_method,
            'method' => $this->payment_method,
            'amount' => (float) $this->amount,
            'proof_image' => $this->proof_image,
            'proof_url' => MediaStorageService::resolveUrl($this->proof_image),
            'status' => $this->status,
            'verified_by' => $this->verified_by,
            'verified_at' => $this->verified_at,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
