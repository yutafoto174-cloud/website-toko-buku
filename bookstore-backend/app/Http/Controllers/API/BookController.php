<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Requests\BookRequest;
use App\Http\Resources\BookResource;
use App\Models\Book;
use App\Services\StockService;
use Cloudinary\Cloudinary;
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
     * Menampilkan daftar buku aktif untuk publik.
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
     * Menampilkan seluruh buku untuk halaman admin.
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
     * Menyusun query dasar buku.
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
     * Membatasi jumlah item per halaman.
     */
    private function perPage(Request $request): int
    {
        return min(
            max($request->integer('limit', 12), 1),
            50
        );
    }

    /**
     * Menampilkan detail satu buku aktif.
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
     * Mengunggah sampul buku ke Cloudinary.
     */
    private function uploadCover($file): string
    {
        $cloudinary = new Cloudinary();

        $result = $cloudinary->uploadApi()->upload(
            $file->getRealPath(),
            [
                'folder' => 'books',
                'resource_type' => 'image',
            ]
        );

        return $result['secure_url'];
    }

    /**
     * Menghapus sampul dari Cloudinary atau storage lokal lama.
     */
    private function deleteCoverImage(?string $coverImage): void
    {
        if (!$coverImage) {
            return;
        }

        // Jika sampul merupakan URL Cloudinary.
        $host = parse_url($coverImage, PHP_URL_HOST);

        if (
            $host &&
            str_contains(strtolower($host), 'cloudinary.com')
        ) {
            $path = parse_url($coverImage, PHP_URL_PATH);

            if (!$path || !str_contains($path, '/upload/')) {
                return;
            }

            $parts = explode('/upload/', $path, 2);

            $publicId = $parts[1] ?? '';

            // Hilangkan versi Cloudinary, misalnya v123456789/.
            $publicId = preg_replace(
                '#^v[0-9]+/#',
                '',
                $publicId
            );

            // Hilangkan ekstensi file.
            $publicId = preg_replace(
                '/\.[^.\/]+$/',
                '',
                $publicId
            );

            if (!$publicId) {
                return;
            }

            $cloudinary = new Cloudinary();

            $cloudinary->uploadApi()->destroy(
                $publicId,
                [
                    'resource_type' => 'image',
                    'type' => 'upload',
                ]
            );

            return;
        }

        // Mendukung gambar lama yang masih berada di storage lokal.
        Storage::disk('public')->delete($coverImage);
    }

    /**
     * Menambahkan buku baru beserta upload cover dan pencatatan stok awal.
     */
    public function store(BookRequest $request): JsonResponse
    {
        $data = $request->validated();

        $initialStock = (int) ($data['stock'] ?? 0);

        unset($data['stock']);

        if ($request->hasFile('cover_image')) {
            $data['cover_image'] = $this->uploadCover(
                $request->file('cover_image')
            );
        }

        // Pembuatan buku dan mutasi stok bersifat atomik.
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
     * Memperbarui data buku dan mengganti cover jika ada file baru.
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

            $data['cover_image'] = $this->uploadCover(
                $request->file('cover_image')
            );

        } else {

            unset($data['cover_image']);
        }

        // Update buku dan penyesuaian stok dalam satu transaksi.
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

        // Hapus cover lama setelah update berhasil.
        if (
            $request->hasFile('cover_image') &&
            $oldCover
        ) {
            $this->deleteCoverImage($oldCover);
        }

        return new BookResource(
            $book->fresh('category')
        );
    }

    /**
     * Menghapus buku jika belum pernah bertransaksi,
     * atau menonaktifkannya jika sudah ada riwayat.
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

        $oldCover = $book->cover_image;

        $book->delete();

        if ($oldCover) {
            $this->deleteCoverImage($oldCover);
        }

        return response()->json([
            'message' => 'Buku berhasil dihapus.',
        ]);
    }
}
