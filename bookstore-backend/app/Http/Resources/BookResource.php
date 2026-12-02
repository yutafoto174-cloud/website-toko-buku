<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Transformasi model Book menjadi response JSON untuk API katalog dan detail buku.
 */
class BookResource extends JsonResource
{
    /**
     * Format data buku termasuk relasi kategori dan URL cover dari storage publik.
     */
    public function toArray(Request $request): array
    {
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
            'cover_image' => $this->cover_image,
            'cover_url' => $this->cover_image ? asset('storage/'.$this->cover_image) : null,
            'is_active' => $this->is_active,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
