<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Middleware untuk membatasi akses endpoint hanya bagi user dengan role admin.
 * Didaftarkan dengan alias 'admin' di bootstrap/app.php dan dipakai di routes/api.php.
 */
class AdminMiddleware
{
    /**
     * Memeriksa apakah user sudah login dan memiliki hak akses admin.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        // Tolak dengan 403 Forbidden jika bukan admin
        if (! $user || ! $user->isAdmin()) {
            return response()->json([
                'message' => 'Akses ditolak. Hanya admin yang diizinkan.',
            ], Response::HTTP_FORBIDDEN);
        }

        return $next($request);
    }
}
