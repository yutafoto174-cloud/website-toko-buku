<?php

namespace App\Http\Resources;

use App\Services\MediaStorageService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Transformasi model Book menjadi response JSON untuk API katalog dan detail buku.
 */
class BookResource extends JsonResource
{
    /**
     * Format data buku termasuk relasi kategori dan URL cover.
     */
    public function toArray(Request $request): array
    {
        $coverImage = $this->cover_image;

        // Gunakan resolver terpusat agar URL Cloudinary dan path storage lokal lama sama-sama didukung.
        $coverUrl = MediaStorageService::resolveUrl($coverImage);

        return [
            'id' => $this->id,
            'category_id' => $this->category_id,
            'category' => new CategoryResource($this->whenLoaded('category')),
            'title' => $this->title,
            'author' => $this->author,
            'publisher' => $this->publisher,
            'isbn' => $this->isbn,
            'publication_year' => $this->publication_year,
            'price' => (float) $this->price,
            'stock' => $this->stock,
            'description' => $this->description,
            'cover_image' => $coverImage,
            'cover_url' => $coverUrl,
            'is_active' => $this->is_active,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}


//BookResource.php adalah API Resource Laravel yang berfungsi sebagai pembentuk dan penyeragam format JSON untuk data buku sebelum dikirim dari backend ke frontend React