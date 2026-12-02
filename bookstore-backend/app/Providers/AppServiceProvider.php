<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        //
    }
}
//app provider ini adalah tempat kita bisa mendaftarkan layanan atau melakukan konfigurasi tambahan untuk aplikasi Laravel kita. Misalnya, kita bisa menambahkan binding ke container, mengatur format tanggal global, atau menambahkan macro ke koleksi.
