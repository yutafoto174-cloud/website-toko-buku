<?php

namespace Tests\Feature;

use App\Models\Book;
use App\Models\Category;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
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

    public function test_admin_can_upload_and_update_book_cover_image(): void
    {
        Storage::fake('public');

        $admin = User::factory()->admin()->create();
        $category = Category::query()->create(['name' => 'Desain']);

        $create = $this->actingAs($admin, 'api')->post('/api/books', [
            'category_id' => $category->id,
            'title' => 'Design Systems',
            'author' => 'Alla Kholmatova',
            'price' => 200000,
            'stock' => 5,
            'cover_image' => UploadedFile::fake()->image('cover1.jpg'),
        ], ['Accept' => 'application/json']);

        $create->assertCreated();
        $bookId = $create->json('data.id');
        $firstCover = $create->json('data.cover_image');

        $this->assertNotNull($firstCover);
        $this->assertStringStartsWith('books/', $firstCover);
        Storage::disk('public')->assertExists($firstCover);

        $update = $this->actingAs($admin, 'api')->post("/api/books/{$bookId}", [
            '_method' => 'PUT',
            'category_id' => $category->id,
            'title' => 'Design Systems v2',
            'author' => 'Alla Kholmatova',
            'price' => 220000,
            'stock' => 8,
            'cover_image' => UploadedFile::fake()->image('cover2.png'),
        ], ['Accept' => 'application/json']);

        $update->assertOk();
        $secondCover = $update->json('data.cover_image');

        $this->assertNotEquals($firstCover, $secondCover);
        Storage::disk('public')->assertMissing($firstCover);
        Storage::disk('public')->assertExists($secondCover);

        $this->actingAs($admin, 'api')->deleteJson("/api/books/{$bookId}")->assertOk();
        Storage::disk('public')->assertMissing($secondCover);
    }
}
