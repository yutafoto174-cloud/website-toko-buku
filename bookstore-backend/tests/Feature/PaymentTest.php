<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\Payment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PaymentTest extends TestCase
{
    use RefreshDatabase;

    public function test_customer_can_upload_proof_and_admin_can_verify(): void
    {
        Storage::fake('public');

        $customer = User::factory()->create();
        $admin = User::factory()->admin()->create();

        $order = Order::query()->create([
            'user_id' => $customer->id,
            'order_number' => 'ORD-TEST-001',
            'recipient_name' => 'Andi',
            'recipient_phone' => '08123456789',
            'shipping_address' => 'Jl. Merdeka',
            'shipping_city' => 'Jakarta',
            'shipping_province' => 'DKI Jakarta',
            'shipping_postal_code' => '10110',
            'subtotal' => 100000,
            'shipping_cost' => 0,
            'total_amount' => 100000,
            'order_status' => 'pending',
            'payment_status' => 'pending',
        ]);

        $upload = $this->actingAs($customer, 'api')->postJson("/api/payments/{$order->id}/proof", [
            'method' => 'bca',
            'proof' => UploadedFile::fake()->image('proof.jpg'),
        ]);

        $upload->assertCreated();
        $paymentId = $upload->json('payment.id');

        $this->actingAs($admin, 'api')
            ->patchJson("/api/admin/payments/{$paymentId}/verify", ['status' => 'verified'])
            ->assertOk()
            ->assertJsonPath('data.status', 'verified');

        $this->assertEquals('paid', $order->fresh()->payment_status);
        $this->assertNotNull(Payment::query()->find($paymentId)->verified_at);
    }
}
