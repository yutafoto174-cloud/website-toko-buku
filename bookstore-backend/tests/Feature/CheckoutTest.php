<?php

namespace Tests\Feature;

use App\Models\Book;
use App\Models\Category;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CheckoutTest extends TestCase
{
    use RefreshDatabase;

    public function test_customer_can_checkout_cart_items(): void
    {
        $user = User::factory()->create();
        $category = Category::query()->create(['name' => 'Bisnis']);
        $book = Book::factory()->create(['category_id' => $category->id, 'price' => 100000, 'stock' => 5]);

        $this->actingAs($user, 'api')->postJson('/api/cart', [
            'book_id' => $book->id,
            'quantity' => 2,
        ])->assertCreated();

        $response = $this->actingAs($user, 'api')->postJson('/api/checkout', [
            'recipient_name' => 'Andi',
            'phone' => '08123456789',
            'street' => 'Jl. Merdeka No. 1',
            'city' => 'Jakarta',
            'postal_code' => '10110',
        ]);

        $response->assertCreated()->assertJsonPath('order.total_amount', 200000);
        $this->assertEquals(3, $book->fresh()->stock);
    }
}
