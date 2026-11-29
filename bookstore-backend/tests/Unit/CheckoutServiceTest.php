<?php

namespace Tests\Unit;

use App\Models\Book;
use App\Models\Category;
use App\Models\User;
use App\Services\CartService;
use App\Services\CheckoutService;
use App\Services\StockService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use RuntimeException;
use Tests\TestCase;

class CheckoutServiceTest extends TestCase
{
    use RefreshDatabase;

    public function test_checkout_throws_when_cart_is_empty(): void
    {
        $user = User::factory()->create();
        $service = new CheckoutService(new StockService(), new CartService());

        $this->expectException(RuntimeException::class);

        $service->checkout($user, [
            'recipient_name' => 'Test',
            'phone' => '08123',
            'street' => 'Jl. A',
            'city' => 'Jakarta',
            'postal_code' => '10110',
        ]);
    }

    public function test_checkout_creates_order_and_clears_cart(): void
    {
        $user = User::factory()->create();
        $category = Category::query()->create(['name' => 'Teknologi']);
        $book = Book::factory()->create(['category_id' => $category->id, 'price' => 75000, 'stock' => 10]);

        $cartService = new CartService();
        $cartService->addItem($user, $book->id, 2);

        $checkoutService = new CheckoutService(new StockService(), $cartService);
        $order = $checkoutService->checkout($user, [
            'recipient_name' => 'Budi',
            'phone' => '08123456789',
            'street' => 'Jl. Kebon Jeruk',
            'city' => 'Jakarta',
            'postal_code' => '11530',
        ]);

        $this->assertEquals(150000, (float) $order->total_amount);
        $this->assertEquals(8, $book->fresh()->stock);
        $this->assertCount(0, $cartService->getCartWithItems($user)->items);
    }
}
