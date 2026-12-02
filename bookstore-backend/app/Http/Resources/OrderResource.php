<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Transformasi model Order menjadi response JSON untuk API pesanan pelanggan & admin.
 */
class OrderResource extends JsonResource
{
    /**
     * Format data pesanan beserta relasi user, items, dan payment jika dimuat.
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'order_number' => $this->order_number,
            'user_id' => $this->user_id,
            'user' => $this->whenLoaded('user'),
            'recipient_name' => $this->recipient_name,
            'recipient_phone' => $this->recipient_phone,
            'shipping_address' => $this->shipping_address,
            'shipping_city' => $this->shipping_city,
            'shipping_province' => $this->shipping_province,
            'shipping_postal_code' => $this->shipping_postal_code,
            'subtotal' => (float) $this->subtotal,
            'shipping_cost' => (float) $this->shipping_cost,
            'total_amount' => (float) $this->total_amount,
            'total_price' => (float) $this->total_amount,
            'order_status' => $this->order_status,
            'status' => $this->order_status,
            'payment_status' => $this->payment_status,
            'notes' => $this->notes,
            'items' => $this->whenLoaded('items'),
            'payment' => new PaymentResource($this->whenLoaded('payment')),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
