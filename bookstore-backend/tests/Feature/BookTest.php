<?php

namespace Tests\Feature;

use App\Models\Book;
use App\Models\Category;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BookTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_can_list_and_view_books(): void
    {
        $category = Category::query()->create(['name' => 'Fiksi']);
        $book = Book::factory()->create(['category_id' => $category->id]);

        $this->getJson('/api/books')->assertOk()->assertJsonFragment(['title' => $book->title]);
        $this->getJson("/api/books/{$book->id}")->assertOk()->assertJsonPath('data.id', $book->id);
    }

    public function test_admin_can_create_update_and_delete_book(): void
    {
        $admin = User::factory()->admin()->create();
        $category = Category::query()->create(['name' => 'Teknologi']);

        $create = $this->actingAs($admin, 'api')->postJson('/api/books', [
            'category_id' => $category->id,
            'title' => 'Laravel Handbook',
            'author' => 'Taylor',
            'price' => 150000,
            'stock' => 10,
        ]);

        $create->assertCreated();
        $bookId = $create->json('data.id');

        $this->actingAs($admin, 'api')
            ->putJson("/api/books/{$bookId}", [
                'category_id' => $category->id,
                'title' => 'Laravel Handbook v2',
                'author' => 'Taylor',
                'price' => 175000,
                'stock' => 15,
            ])
            ->assertOk()
            ->assertJsonPath('data.title', 'Laravel Handbook v2');

        $this->actingAs($admin, 'api')->deleteJson("/api/books/{$bookId}")->assertOk();
    }
}
