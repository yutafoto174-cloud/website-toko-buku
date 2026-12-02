<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

/**
 * Seeder daftar kategori buku awal.
 */
class CategorySeeder extends Seeder
{
    /**
     * Tambahkan kategori default jika belum ada di database.
     */
    public function run(): void
    {
        $categories = [
            ['name' => 'Fiksi', 'description' => 'Novel dan cerita fiksi'],
            ['name' => 'Teknologi', 'description' => 'Pemrograman, AI, dan rekayasa perangkat lunak'],
            ['name' => 'Bisnis & Ekonomi', 'description' => 'Manajemen, keuangan, dan kewirausahaan'],
            ['name' => 'Pendidikan', 'description' => 'Buku pelajaran dan referensi akademik'],
        ];

        foreach ($categories as $category) {
            Category::query()->firstOrCreate(['name' => $category['name']], $category);
        }
    }
}
