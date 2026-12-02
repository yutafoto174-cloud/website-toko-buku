<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Requests\CategoryRequest;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Symfony\Component\HttpFoundation\Response;

/**
 * Controller untuk pengelolaan kategori buku (publik untuk baca, admin untuk CRUD).
 * Terhubung ke rute /api/categories* di routes/api.php dan model Category.
 */
class CategoryController extends Controller
{
    /**
     * Menampilkan semua kategori diurutkan berdasarkan nama (publik).
     */
    public function index(): AnonymousResourceCollection
    {
        return CategoryResource::collection(
            Category::query()
                ->orderBy('name')
                ->get()
        );
    }

    /**
     * Menampilkan detail satu kategori berdasarkan model binding (publik).
     */
    public function show(
        Category $category
    ): CategoryResource {

        return new CategoryResource($category);
    }

    /**
     * Membuat kategori buku baru (khusus admin).
     */
    public function store(
        CategoryRequest $request
    ): JsonResponse {

        $category = Category::query()->create(
            $request->validated()
        );

        return (new CategoryResource($category))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    /**
     * Memperbarui nama/slug kategori yang sudah ada (khusus admin).
     */
    public function update(
        CategoryRequest $request,
        Category $category
    ): CategoryResource {

        $category->update($request->validated());

        return new CategoryResource(
            $category->fresh()
        );
    }

    /**
     * Menghapus kategori jika tidak memiliki relasi buku (khusus admin).
     */
    public function destroy(
        Category $category
    ): JsonResponse {

        // Tolak penghapusan dengan 409 Conflict jika masih ada buku di kategori ini
        if ($category->books()->exists()) {

            return response()->json([
                'message' =>
                    'Kategori tidak dapat dihapus karena masih digunakan oleh buku. Pindahkan buku ke kategori lain terlebih dahulu.',
            ], Response::HTTP_CONFLICT);
        }

        $category->delete();

        return response()->json([
            'message' => 'Kategori berhasil dihapus.',
        ]);
    }
}