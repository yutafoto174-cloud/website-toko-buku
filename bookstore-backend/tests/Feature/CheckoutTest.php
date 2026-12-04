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

    public function test_customer_can_selective_checkout_and_keep_unselected_items(): void
    {
        $user = User::factory()->create();
        $category = Category::query()->create(['name' => 'Pengembangan Diri']);

        $book1 = Book::factory()->create(['category_id' => $category->id, 'price' => 85000, 'stock' => 5]);
        $book2 = Book::factory()->create(['category_id' => $category->id, 'price' => 120000, 'stock' => 5]);
        $book3 = Book::factory()->create(['category_id' => $category->id, 'price' => 75000, 'stock' => 5]);

        $item1 = $this->actingAs($user, 'api')->postJson('/api/cart', ['book_id' => $book1->id, 'quantity' => 1])->json('item.id');
        $item2 = $this->actingAs($user, 'api')->postJson('/api/cart', ['book_id' => $book2->id, 'quantity' => 1])->json('item.id');
        $item3 = $this->actingAs($user, 'api')->postJson('/api/cart', ['book_id' => $book3->id, 'quantity' => 2])->json('item.id');

        $response = $this->actingAs($user, 'api')->postJson('/api/checkout', [
            'cart_item_ids' => [$item1, $item3],
            'recipient_name' => 'Siti',
            'phone' => '08123456789',
            'street' => 'Jl. Sudirman No. 10',
            'city' => 'Bandung',
            'postal_code' => '40111',
        ]);

        // 85.000 * 1 + 75.000 * 2 = 235.000
        $response->assertCreated()->assertJsonPath('order.total_amount', 235000);
        $this->assertEquals(4, $book1->fresh()->stock);
        $this->assertEquals(5, $book2->fresh()->stock);
        $this->assertEquals(3, $book3->fresh()->stock);

        // Hanya item2 (Atomic Habits) yang tersisa di keranjang
        $cartResponse = $this->actingAs($user, 'api')->getJson('/api/cart')->assertOk();
        $cartResponse->assertJsonCount(1, 'items');
        $cartResponse->assertJsonPath('items.0.id', $item2);
    }

    public function test_customer_cannot_checkout_cart_item_belonging_to_another_user(): void
    {
        $owner = User::factory()->create();
        $attacker = User::factory()->create();
        $category = Category::query()->create(['name' => 'Fiksi']);
        $book = Book::factory()->create(['category_id' => $category->id, 'price' => 50000, 'stock' => 5]);

        $ownerItemId = $this->actingAs($owner, 'api')->postJson('/api/cart', ['book_id' => $book->id, 'quantity' => 1])->json('item.id');
        $this->actingAs($attacker, 'api')->postJson('/api/cart', ['book_id' => $book->id, 'quantity' => 1])->assertCreated();

        $this->actingAs($attacker, 'api')->postJson('/api/checkout', [
            'cart_item_ids' => [$ownerItemId],
            'recipient_name' => 'Attacker',
            'phone' => '08123456789',
            'street' => 'Jl. Test',
            'city' => 'Jakarta',
            'postal_code' => '10110',
        ])->assertUnprocessable();
    }
}
