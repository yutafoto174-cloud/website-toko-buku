<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

/**
 * Seeder akun awal (1 admin dan 1 pelanggan contoh).
 */
class UserSeeder extends Seeder
{
    /**
     * Buat atau perbarui akun admin dan pelanggan default berdasarkan email.
     */
    public function run(): void
    {
        User::query()->updateOrCreate(
            ['email' => 'admin@tokobuku.test'],
            [
                'name' => 'Admin PustakaKu',
                'password' => 'password',
                'phone' => '081234567890',
                'role' => 'admin',
            ]
        );

        User::query()->updateOrCreate(
            ['email' => 'customer@tokobuku.test'],
            [
                'name' => 'Pelanggan Contoh',
                'password' => 'password',
                'phone' => '081298765432',
                'role' => 'customer',
            ]
        );
    }
}
