<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Requests\BookRequest;
use App\Http\Resources\BookResource;
use App\Models\Book;
use App\Services\StockService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\Response;

/**
 * Controller untuk pengelolaan katalog buku (publik dan admin).
 * Terhubung ke rute /api/books* & /api/admin/books, menggunakan StockService dan model Book.
 */
class BookController extends Controller
{
    public function __construct(
        protected StockService $stockService
    ) {}

    /**
     * Menampilkan daftar buku aktif untuk publik dengan filter pencarian, kategori, dan paginasi.
     */
    public function index(
        Request $request
    ): AnonymousResourceCollection {

        return BookResource::collection(
            $this->buildQuery($request, true)
                ->latest()
                ->paginate($this->perPage($request))
        );
    }

    /**
     * Menampilkan seluruh buku (termasuk yang nonaktif) untuk halaman admin.
     */
    public function adminIndex(
        Request $request
    ): AnonymousResourceCollection {

        return BookResource::collection(
            $this->buildQuery($request, false)
                ->latest()
                ->paginate($this->perPage($request))
        );
    }

    /**
     * Menyusun query dasar buku beserta filter status aktif, pencarian judul/penulis, dan kategori.
     */
    private function buildQuery(
        Request $request,
        bool $activeOnly
    ) {
        $query = Book::query()->with('category');

        if ($activeOnly) {
            $query->where('is_active', true);
        }

        if ($request->filled('search')) {

            $search = trim(
                (string) $request->input('search')
            );

            $query->where(
                fn ($builder) => $builder
                    ->where('title', 'like', "%{$search}%")
                    ->orWhere('author', 'like', "%{$search}%")
            );
        }

        if ($request->filled('category_id')) {
            $query->where(
                'category_id',
                $request->integer('category_id')
            );
        }

        return $query;
    }

    /**
     * Membatasi jumlah item per halaman antara 1 sampai 50 (default 12).
     */
    private function perPage(Request $request): int
    {
        return min(
            max($request->integer('limit', 12), 1),
            50
        );
    }

    /**
     * Menampilkan detail satu buku aktif (404 jika buku nonaktif).
     */
    public function show(Book $book): BookResource
    {
        abort_unless(
            $book->is_active,
            Response::HTTP_NOT_FOUND
        );

        return new BookResource(
            $book->load('category')
        );
    }

    /**
     * Menambahkan buku baru beserta upload cover dan pencatatan stok awal via StockService (admin).
     */
    public function store(BookRequest $request): JsonResponse
    {
        $data = $request->validated();

        $initialStock = (int) ($data['stock'] ?? 0);

        unset($data['stock']);

        if ($request->hasFile('cover_image')) {
            // Simpan file gambar sampul ke Storage::disk('public') di folder books/
            $data['cover_image'] = $request
                ->file('cover_image')
                ->store('books', 'public');
        }

        // Gunakan DB::transaction agar pembuatan buku dan mutasi stok awal bersifat atomik
        $book = DB::transaction(function () use (
            $data,
            $initialStock,
            $request
        ) {

            $book = Book::query()->create([
                ...$data,
                'stock' => 0,
            ]);

            if ($initialStock > 0) {

                $this->stockService->adjustStock(
                    $book,
                    $initialStock,
                    $request->user()->id,
                    'Stok awal saat buku dibuat'
                );
            }

            return $book->fresh('category');

        }, 3);

        return (new BookResource($book))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    /**
     * Memperbarui data buku, mengganti cover jika ada file baru, dan menyesuaikan stok bila diubah (admin).
     */
    public function update(
        BookRequest $request,
        Book $book
    ): BookResource {

        $data = $request->validated();

        $newStock = array_key_exists('stock', $data)
            ? (int) $data['stock']
            : null;

        unset($data['stock']);

        $oldCover = $book->cover_image;

        if ($request->hasFile('cover_image')) {
            // Simpan cover baru ke Storage::disk('public') sebelum menghapus cover lama
            $data['cover_image'] = $request
                ->file('cover_image')
                ->store('books', 'public');

        } else {

            unset($data['cover_image']);
        }

        // Jalankan update buku dan penyesuaian stok dalam satu DB::transaction
        DB::transaction(function () use (
            $book,
            $data,
            $newStock,
            $request
        ) {

            $book->update($data);

            if ($newStock !== null) {

                $this->stockService->adjustStock(
                    $book,
                    $newStock,
                    $request->user()->id,
                    'Penyesuaian stok melalui form buku'
                );
            }

        }, 3);

        if (
            $request->hasFile('cover_image') &&
            $oldCover
        ) {
            // Hapus file cover lama dari Storage::disk('public') setelah transaksi sukses
            Storage::disk('public')->delete($oldCover);
        }

        return new BookResource(
            $book->fresh('category')
        );
    }

    /**
     * Menghapus buku jika belum pernah bertransaksi, atau menonaktifkannya jika sudah ada riwayat (admin).
     */
    public function destroy(Book $book): JsonResponse
    {
        // Riwayat transaksi dan stok harus dipertahankan.
        if (
            $book->orderItems()->exists() ||
            $book->stockMovements()->exists()
        ) {

            $book->update([
                'is_active' => false,
            ]);

            return response()->json([
                'message' =>
                    'Buku memiliki riwayat transaksi/stok sehingga dinonaktifkan, bukan dihapus permanen.',

                'book' => new BookResource(
                    $book->fresh('category')
                ),
            ]);
        }

        $book->cartItems()->delete();

        if ($book->cover_image) {
            // Hapus file cover dari Storage::disk('public')
            Storage::disk('public')->delete(
                $book->cover_image
            );
        }

        $book->delete();

        return response()->json([
            'message' => 'Buku berhasil dihapus.',
        ]);
    }
}