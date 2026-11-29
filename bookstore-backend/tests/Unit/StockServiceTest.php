<?php

namespace Tests\Unit;

use App\Models\Book;
use App\Models\Category;
use App\Services\StockService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use RuntimeException;
use Tests\TestCase;

class StockServiceTest extends TestCase
{
    use RefreshDatabase;

    public function test_decrease_and_increase_stock_records_movement(): void
    {
        $category = Category::query()->create(['name' => 'Fiksi']);
        $book = Book::factory()->create(['category_id' => $category->id, 'stock' => 10]);

        $service = new StockService();
        $updated = $service->decreaseStock($book, 4, null, 'Test sale');
        $this->assertEquals(6, $updated->stock);

        $restored = $service->increaseStock($updated, 2, null, 'Test restock');
        $this->assertEquals(8, $restored->stock);
        $this->assertDatabaseCount('stock_movements', 2);
    }

    public function test_decrease_stock_throws_when_insufficient(): void
    {
        $category = Category::query()->create(['name' => 'Fiksi']);
        $book = Book::factory()->create(['category_id' => $category->id, 'stock' => 2]);

        $this->expectException(RuntimeException::class);

        (new StockService())->decreaseStock($book, 5);
    }
}
