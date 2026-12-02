<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Menambahkan index komposit pada tabel books, orders, dan payments
 * untuk mempercepat query filter katalog, dashboard, dan laporan penjualan.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('books', function (Blueprint $table) {
            $table->index(['is_active', 'created_at'], 'books_active_created_idx');
            $table->index(['is_active', 'category_id'], 'books_active_category_idx');
        });

        Schema::table('orders', function (Blueprint $table) {
            $table->index(['user_id', 'payment_status'], 'orders_user_payment_idx');
            $table->index(['payment_status', 'order_status', 'created_at'], 'orders_sales_report_idx');
        });

        Schema::table('payments', function (Blueprint $table) {
            $table->index(['status', 'created_at'], 'payments_status_created_idx');
        });
    }

    public function down(): void
    {
        Schema::table('books', function (Blueprint $table) {
            $table->dropIndex('books_active_created_idx');
            $table->dropIndex('books_active_category_idx');
        });

        Schema::table('orders', function (Blueprint $table) {
            $table->dropIndex('orders_user_payment_idx');
            $table->dropIndex('orders_sales_report_idx');
        });

        Schema::table('payments', function (Blueprint $table) {
            $table->dropIndex('payments_status_created_idx');
        });
    }
};
