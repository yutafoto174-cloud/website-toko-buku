<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Resources\BookResource;
use App\Models\Book;
use App\Services\StockService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use InvalidArgumentException;
use Symfony\Component\HttpFoundation\Response;

/**
 * Controller untuk penyesuaian stok buku secara langsung oleh admin.
 * Terhubung ke PATCH /api/books/{book}/stock dan mendelegasikan mutasi stok ke StockService.
 */
class StockController extends Controller
{
    public function __construct(protected StockService $stockService) {}

    /**
     * Menyesuaikan jumlah stok absolut buku dan mencatat riwayat mutasi stok (admin).
     */
    public function update(Request $request, Book $book): BookResource|JsonResponse
    {
        $validated = $request->validate([
            'stock' => ['required', 'integer', 'min:0'],
            'description' => ['nullable', 'string'],
        ]);

        try {
            $updated = $this->stockService->adjustStock(
                $book,
                (int) $validated['stock'],
                $request->user()?->id,
                $validated['description'] ?? 'Penyesuaian stok oleh admin'
            );

            return new BookResource($updated->load('category'));
        } catch (InvalidArgumentException $e) {
            return response()->json(['message' => $e->getMessage()], Response::HTTP_UNPROCESSABLE_ENTITY);
        }
    }
}
