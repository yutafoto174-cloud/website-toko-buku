<?php

use App\Http\Controllers\API\AuthController;
use App\Http\Controllers\API\BookController;
use App\Http\Controllers\API\CartController;
use App\Http\Controllers\API\CategoryController;
use App\Http\Controllers\API\CheckoutController;
use App\Http\Controllers\API\DashboardController;
use App\Http\Controllers\API\OrderController;
use App\Http\Controllers\API\PaymentController;
use App\Http\Controllers\API\ProfileController;
use App\Http\Controllers\API\StockController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\API\AIRecommendationController;


/**
 * Definisi seluruh endpoint REST API (/api/*) dengan 3 tingkat akses: 30 endpoint
 * 1. Publik (katalog, metode bayar, login/register)
 * 2. Pelanggan terautentikasi (middleware 'auth:api': profil, keranjang, checkout, pesanan, pembayaran)
 * 3. Admin (middleware 'auth:api' + 'admin': kelola buku, kategori, stok, pesanan, pembayaran, laporan)
 */
// tanpa routes, backend tidak tahu permintaan dari frontend harus dikirim ke Controller yang mana.
// Rute Autentikasi Publik
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
});

// Rute Katalog Publik
Route::get('/books', [BookController::class, 'index']);
Route::get('/books/{book}', [BookController::class, 'show']);
Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/categories/{category}', [CategoryController::class, 'show']);
Route::get('/payments/methods', [PaymentController::class, 'methods']);

// AI Recommendation dibuka untuk publik agar bisa langsung digunakan dari halaman Beranda
Route::post('/ai/recommendations', [AIRecommendationController::class, 'recommend']);

// Rute Terautentikasi (Pelanggan & Admin)
Route::middleware('auth:api')->group(function () {
    Route::prefix('auth')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/me', [AuthController::class, 'me']);
    });

    // Profil pengguna
    Route::get('/profile', [ProfileController::class, 'show']);
    Route::put('/profile', [ProfileController::class, 'update']);
    Route::put('/profile/password', [ProfileController::class, 'updatePassword']);

    // Dashboard pelanggan
    Route::get('/customer/dashboard', [DashboardController::class, 'customer']);

    // Keranjang belanja
    Route::get('/cart', [CartController::class, 'index']);
    Route::post('/cart', [CartController::class, 'store']);
    Route::put('/cart/{itemId}', [CartController::class, 'update']);
    Route::delete('/cart/{itemId}', [CartController::class, 'destroy']);
    Route::delete('/cart', [CartController::class, 'clear']);

    // Checkout & Pesanan pelanggan
    Route::post('/checkout', [CheckoutController::class, 'store']);
    Route::get('/orders', [OrderController::class, 'index']);
    Route::get('/orders/{order}', [OrderController::class, 'show']);

    // Upload bukti pembayaran
    Route::post('/payments/{order}/proof', [PaymentController::class, 'uploadProof']);

    // Rute Khusus Admin (dibatasi oleh AdminMiddleware)
    Route::middleware('admin')->group(function () {
        Route::post('/books', [BookController::class, 'store']);
        Route::put('/books/{book}', [BookController::class, 'update']);
        Route::delete('/books/{book}', [BookController::class, 'destroy']);
        Route::patch('/books/{book}/stock', [StockController::class, 'update']);

        Route::post('/categories', [CategoryController::class, 'store']);
        Route::put('/categories/{category}', [CategoryController::class, 'update']);
        Route::delete('/categories/{category}', [CategoryController::class, 'destroy']);

        Route::prefix('admin')->group(function () {
            Route::get('/books', [BookController::class, 'adminIndex']);
            Route::get('/dashboard', [DashboardController::class, 'admin']);
            Route::get('/reports/sales', [DashboardController::class, 'salesReport']);
            Route::get('/orders', [OrderController::class, 'adminIndex']);
            Route::patch('/orders/{order}/status', [OrderController::class, 'updateStatus']);
            Route::get('/payments', [PaymentController::class, 'adminIndex']);
            Route::patch('/payments/{payment}/verify', [PaymentController::class, 'verify']);
        });
    });
});
