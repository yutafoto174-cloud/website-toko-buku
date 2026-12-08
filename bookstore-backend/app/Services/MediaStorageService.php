<?php

namespace App\Services;

use Cloudinary\Cloudinary;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use RuntimeException;
use Throwable;

/**
 * Service terpusat untuk mengelola upload, penghapusan, dan resolusi URL gambar aplikasi.
 * Mendukung penyimpanan 'local' (Laravel public storage) dan 'cloudinary' berdasarkan MEDIA_STORAGE.
 */
class MediaStorageService
{
    /**
     * Mengunggah file gambar ke folder tujuan sesuai driver aktif ('local' atau 'cloudinary').
     *
     * @throws RuntimeException Jika driver MEDIA_STORAGE tidak valid atau proses upload gagal.
     */
    public function upload(UploadedFile $file, string $folder): string
    {
        $cleanFolder = $this->sanitizeFolder($folder);
        $driver = $this->resolveDriver();

        if ($driver === 'local') {
            $path = $file->store($cleanFolder, 'public');

            if (! is_string($path) || $path === '') {
                throw new RuntimeException('Gagal menyimpan file gambar ke storage lokal.');
            }

            return $path;
        }

        // Upload ke Cloudinary menggunakan konfigurasi CLOUDINARY_URL dari environment
        try {
            $cloudinary = new Cloudinary();
            $result = $cloudinary->uploadApi()->upload(
                $file->getRealPath(),
                [
                    'folder' => $cleanFolder,
                    'resource_type' => 'image',
                ]
            );

            $secureUrl = $result['secure_url'] ?? null;

            if (! is_string($secureUrl) || $secureUrl === '') {
                throw new RuntimeException('Cloudinary tidak mengembalikan URL gambar yang valid.');
            }

            return $secureUrl;
        } catch (Throwable $exception) {
            Log::error('Gagal mengunggah gambar ke Cloudinary', [
                'folder' => $cleanFolder,
                'message' => $exception->getMessage(),
            ]);

            throw new RuntimeException('Gagal mengunggah gambar ke Cloudinary: '.$exception->getMessage(), 0, $exception);
        }
    }

    /**
     * Menghapus file gambar lama dari Cloudinary atau storage lokal secara aman.
     * URL eksternal non-Cloudinary tidak akan dihapus; kegagalan hapus dicatat ke log tanpa merusak transaksi.
     */
    public function delete(?string $pathOrUrl): void
    {
        if (! $pathOrUrl) {
            return;
        }

        if ($this->isExternalUrl($pathOrUrl)) {
            if ($this->isCloudinaryUrl($pathOrUrl)) {
                $this->deleteFromCloudinary($pathOrUrl);
            }

            return;
        }

        // Hapus path relatif dari disk 'public' (kompatibel untuk gambar lama maupun upload lokal)
        try {
            Storage::disk('public')->delete(ltrim($pathOrUrl, '/'));
        } catch (Throwable $exception) {
            Log::warning('Gagal menghapus file gambar lokal', [
                'path' => $pathOrUrl,
                'message' => $exception->getMessage(),
            ]);
        }
    }

    /**
     * Menghasilkan URL publik yang siap ditampilkan frontend, baik dari URL Cloudinary maupun path lokal.
     */
    public static function resolveUrl(?string $pathOrUrl): ?string
    {
        if (! $pathOrUrl) {
            return null;
        }

        if (str_starts_with($pathOrUrl, 'https://') || str_starts_with($pathOrUrl, 'http://')) {
            return $pathOrUrl;
        }

        return asset('storage/'.ltrim($pathOrUrl, '/'));
    }

    /**
     * Memastikan driver penyimpanan bernilai 'local' atau 'cloudinary'.
     */
    private function resolveDriver(): string
    {
        $driver = strtolower(trim((string) config('services.media.storage', 'local')));

        if (! in_array($driver, ['local', 'cloudinary'], true)) {
            throw new RuntimeException(
                "Nilai MEDIA_STORAGE '{$driver}' tidak valid. Gunakan 'local' atau 'cloudinary'."
            );
        }

        return $driver;
    }

    /**
     * Membersihkan nama folder agar aman dari path traversal.
     */
    private function sanitizeFolder(string $folder): string
    {
        $clean = trim($folder, "/\\ ");

        if ($clean === '' || ! preg_match('/^[a-zA-Z0-9_-]+$/', $clean)) {
            throw new RuntimeException('Nama folder penyimpanan media tidak valid.');
        }

        return $clean;
    }

    private function isExternalUrl(string $value): bool
    {
        return str_starts_with($value, 'https://') || str_starts_with($value, 'http://');
    }

    private function isCloudinaryUrl(string $url): bool
    {
        $host = parse_url($url, PHP_URL_HOST);

        return is_string($host) && str_contains(strtolower($host), 'cloudinary.com');
    }

    /**
     * Mengekstrak public_id dari URL Cloudinary dan menghapus asetnya.
     */
    private function deleteFromCloudinary(string $url): void
    {
        $path = parse_url($url, PHP_URL_PATH);

        if (! $path || ! str_contains($path, '/upload/')) {
            return;
        }

        $parts = explode('/upload/', $path, 2);
        $publicId = $parts[1] ?? '';

        // Hilangkan versi Cloudinary (misal v1733551234/) dan ekstensi file
        $publicId = preg_replace('#^v[0-9]+/#', '', $publicId);
        $publicId = preg_replace('/\.[^.\/]+$/', '', (string) $publicId);

        if (! $publicId) {
            return;
        }

        try {
            $cloudinary = new Cloudinary();
            $cloudinary->uploadApi()->destroy(
                $publicId,
                [
                    'resource_type' => 'image',
                    'type' => 'upload',
                ]
            );
        } catch (Throwable $exception) {
            Log::warning('Gagal menghapus gambar di Cloudinary', [
                'public_id' => $publicId,
                'message' => $exception->getMessage(),
            ]);
        }
    }
}
