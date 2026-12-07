<?php

use App\Http\Middleware\AdminMiddleware;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

/**
 * Konfigurasi bootstrap utama aplikasi Laravel.
 * Mengatur routing (web, api, console), alias middleware 'admin', dan respons JSON untuk API.
 */
return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->append(\Illuminate\Http\Middleware\HandleCors::class);
        // Daftarkan alias 'admin' -> AdminMiddleware untuk proteksi rute khusus admin
        $middleware->alias([
            'admin' => AdminMiddleware::class,
        ]);

        // Mencegah Laravel mengarahkan pengguna API ke route login web
        $middleware->redirectGuestsTo(null);
    })

    ->withExceptions(function (Exceptions $exceptions): void {
        // Paksa format error menjadi JSON jika request mengarah ke api/* atau meminta JSON
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );
    })->create();
