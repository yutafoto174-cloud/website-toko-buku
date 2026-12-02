<?php

namespace Database\Factories;

use App\Models\Book;
use App\Models\Category;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * Factory untuk menghasilkan data dummy model Book saat testing/seeding.
 *
 * @extends Factory<Book>
 */
class BookFactory extends Factory
{
    /**
     * Definisi atribut default buku dummy (otomatis buat kategori 'Umum' jika kosong).
     */
    public function definition(): array
    {
        return [
            'category_id' => Category::query()->inRandomOrder()->value('id') ?? Category::query()->create(['name' => 'Umum'])->id,
            'title' => fake()->sentence(3),
            'author' => fake()->name(),
            'publisher' => fake()->company(),
            'isbn' => fake()->isbn13(),
            'publication_year' => fake()->numberBetween(2015, 2026),
            'price' => fake()->numberBetween(45000, 250000),
            'stock' => fake()->numberBetween(5, 50),
            'description' => fake()->paragraph(),
            'is_active' => true,
        ];
    }
}
