<?php

namespace Tests\Feature;

use App\Models\Book;
use App\Models\Category;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CartTest extends TestCase
{
    use RefreshDatabase;

    public function test_customer_can_add_update_and_remove_cart_item(): void
    {
        $user = User::factory()->create();
        $category = Category::query()->create(['name' => 'Umum']);
        $book = Book::factory()->create(['category_id' => $category->id, 'stock' => 10]);

        $add = $this->actingAs($user, 'api')->postJson('/api/cart', [
            'book_id' => $book->id,
            'quantity' => 2,
        ]);
        $add->assertCreated();
        $itemId = $add->json('item.id');

        $this->actingAs($user, 'api')
            ->putJson("/api/cart/{$itemId}", ['quantity' => 3])
            ->assertOk()
            ->assertJsonPath('item.quantity', 3);

        $this->actingAs($user, 'api')
            ->deleteJson("/api/cart/{$itemId}")
            ->assertOk();
    }
}
