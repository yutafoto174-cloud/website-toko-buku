<?php

namespace Database\Seeders;

use App\Models\Book;
use App\Models\Category;
use Illuminate\Database\Seeder;

/**
 * Seeder data buku contoh untuk katalog awal. untuk mengisi data awal ke database secara otomatis.
 */
class BookSeeder extends Seeder
{
    /**
     * Tambahkan buku contoh dan hubungkan dengan kategori terkait.
     */
    public function run(): void
    {
        $tech = Category::query()->where('name', 'Teknologi')->first();
        $fiction = Category::query()->where('name', 'Fiksi')->first();
        $business = Category::query()->where('name', 'Bisnis & Ekonomi')->first();

        $books = [
            [
                'category_id' => $tech?->id ?? 1,
                'title' => 'Clean Code',
                'author' => 'Robert C. Martin',
                'publisher' => 'Prentice Hall',
                'price' => 185000,
                'stock' => 25,
                'description' => 'Panduan menulis kode yang bersih, terstruktur, dan mudah dipelihara.',
            ],
            [
                'category_id' => $fiction?->id ?? 1,
                'title' => 'Laskar Pelangi',
                'author' => 'Andrea Hirata',
                'publisher' => 'Bentang Pustaka',
                'price' => 95000,
                'stock' => 40,
                'description' => 'Kisah inspiratif perjuangan anak-anak di Belitung.',
            ],
            [
                'category_id' => $business?->id ?? 1,
                'title' => 'Atomic Habits',
                'author' => 'James Clear',
                'publisher' => 'Gramedia Pustaka Utama',
                'price' => 115000,
                'stock' => 30,
                'description' => 'Cara mudah dan terbukti membangun kebiasaan baik.',
            ],
        ];

        foreach ($books as $book) {
            Book::query()->firstOrCreate(['title' => $book['title']], $book);
        }
    }
}
