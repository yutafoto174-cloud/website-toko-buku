<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

/**
 * Seeder utama untuk mengisi data awal database secara berurutan.
 */
class DatabaseSeeder extends Seeder
{
    /**
     * Jalankan seeder user, kategori, dan buku.
     */
    public function run(): void
    {
        $this->call([
            UserSeeder::class,
            CategorySeeder::class,
            BookSeeder::class,
        ]);
    }
}

//seeders/DatabaseSeeder.php adalah seeder utama Laravel yang memanggil seeder lain (UserSeeder, CategorySeeder, BookSeeder) untuk mengisi data awal database secara berurutan.
