<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        User::query()->updateOrCreate(
            ['email' => 'admin@tokobuku.test'],
            [
                'name' => 'Admin Toko Buku',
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
