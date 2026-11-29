<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OrderTest extends TestCase
{
    use RefreshDatabase;

    public function test_customer_can_list_own_orders_and_admin_can_update_status(): void
    {
        $customer = User::factory()->create();
        $admin = User::factory()->admin()->create();

        $order = Order::query()->create([
            'user_id' => $customer->id,
            'order_number' => 'ORD-TEST-002',
            'recipient_name' => 'Siti',
            'recipient_phone' => '08123456789',
            'shipping_address' => 'Jl. Sudirman',
            'shipping_city' => 'Bandung',
            'shipping_province' => 'Jawa Barat',
            'shipping_postal_code' => '40111',
            'subtotal' => 50000,
            'shipping_cost' => 0,
            'total_amount' => 50000,
            'order_status' => 'pending',
            'payment_status' => 'pending',
        ]);

        $this->actingAs($customer, 'api')
            ->getJson('/api/orders')
            ->assertOk()
            ->assertJsonFragment(['order_number' => 'ORD-TEST-002']);

        $this->actingAs($admin, 'api')
            ->patchJson("/api/admin/orders/{$order->id}/status", ['status' => 'shipped'])
            ->assertOk()
            ->assertJsonPath('data.order_status', 'shipped');
    }
}
