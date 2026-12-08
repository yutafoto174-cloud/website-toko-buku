<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Services\AIRecommendationService;
use App\Services\MediaStorageService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Throwable;

/**
 * Controller untuk endpoint rekomendasi buku berbasis Gemini AI (POST /api/ai/recommendations).
 * Mengambil katalog buku aktif dari database lalu mendelegasikan analisis ke AIRecommendationService.
 */
class AIRecommendationController extends Controller
{
    protected AIRecommendationService $aiService;

    /**
     * Menyuntikkan AIRecommendationService untuk berkomunikasi dengan Gemini API.
     */
    public function __construct(AIRecommendationService $aiService)
    {
        $this->aiService = $aiService;
    }

    /**
     * Memberikan rekomendasi buku berdasarkan kebutuhan pelanggan.
     */
    public function recommend(Request $request)
    {
        $validated = $request->validate([
            'prompt' => ['required', 'string', 'min:5', 'max:1000'],
        ]);

        // Ambil rata-rata rating dan jumlah ulasan setiap buku.
        $reviewStats = DB::table('reviews')
            ->select(
                'book_id',
                DB::raw('AVG(rating) as average_rating'),
                DB::raw('COUNT(*) as review_count')
            )
            ->groupBy('book_id');

        // Ambil katalog buku aktif yang masih memiliki stok.
        $books = DB::table('books as b')
            ->leftJoin('categories as c', 'b.category_id', '=', 'c.id')
            ->leftJoinSub($reviewStats, 'r', function ($join) {
                $join->on('b.id', '=', 'r.book_id');
            })
            ->where('b.is_active', true)
            ->where('b.stock', '>', 0)
            ->select(
                'b.id',
                'b.title',
                'b.author',
                'b.publisher',
                'b.publication_year',
                'b.price',
                'b.stock',
                'b.description',
                'b.cover_image',
                'c.name as category_name',
                'c.description as category_description',
                'r.average_rating',
                'r.review_count'
            )
            ->get();

        if ($books->isEmpty()) {
            return response()->json([
                'success' => true,
                'message' => 'Belum ada buku tersedia untuk direkomendasikan.',
                'data' => [],
            ]);
        }

        // Siapkan katalog yang akan diberikan kepada Gemini.
        $catalog = $books->map(function ($book) {
            return [
                'book_id' => (int) $book->id,
                'title' => $book->title,
                'author' => $book->author,
                'publisher' => $book->publisher,
                'publication_year' => $book->publication_year,
                'category' => $book->category_name,
                'category_description' => $book->category_description,
                'description' => $book->description,
                'price' => $book->price,
                'stock' => (int) $book->stock,
                'average_rating' => $book->average_rating !== null
                    ? round((float) $book->average_rating, 1)
                    : null,
                'review_count' => (int) ($book->review_count ?? 0),
            ];
        })->values()->all();

        try {
            // Minta Gemini menganalisis kebutuhan pelanggan.
            $aiResult = $this->aiService->recommend(
                $validated['prompt'],
                $catalog
            );

            // Buat daftar ID buku yang benar-benar ada di katalog.
            $availableBooks = $books->keyBy('id');

            // Validasi setiap hasil rekomendasi Gemini.
            $recommendations = collect($aiResult['recommendations'])
                ->filter(function ($item) use ($availableBooks) {
                    return is_array($item)
                        && isset($item['book_id'])
                        && is_numeric($item['book_id'])
                        && $availableBooks->has((int) $item['book_id'])
                        && isset($item['reason'])
                        && is_string($item['reason']);
                })
                ->unique('book_id')
                ->take(5)
                ->map(function ($item) use ($availableBooks) {
                    $book = $availableBooks->get((int) $item['book_id']);

                    return [
                        'id' => (int) $book->id,
                        'title' => $book->title,
                        'author' => $book->author,
                        'publisher' => $book->publisher,
                        'publication_year' => $book->publication_year,
                        'category' => $book->category_name,
                        'description' => $book->description,
                        'price' => $book->price,
                        'stock' => (int) $book->stock,
                        'cover_image' => $book->cover_image,
                        // Bentuk URL gambar yang mendukung Cloudinary maupun path storage lokal
                        'cover_url' => MediaStorageService::resolveUrl($book->cover_image),
                        'average_rating' => $book->average_rating !== null
                            ? round((float) $book->average_rating, 1)
                            : null,
                        'review_count' => (int) ($book->review_count ?? 0),
                        'reason' => $item['reason'],
                    ];
                })
                ->values();

            return response()->json([
                'success' => true,
                'message' => $recommendations->isEmpty()
                    ? 'Belum ditemukan buku yang sesuai dengan kebutuhanmu.'
                    : 'Rekomendasi buku berhasil dibuat.',
                'data' => $recommendations,
            ]);

        } catch (Throwable $e) {
            Log::error('AI Book Recommendation Error', [
                'message' => $e->getMessage(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan saat membuat rekomendasi buku. Silakan coba kembali.',
            ], 500);
        }
    }
}
