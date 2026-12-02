<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\Response;

/**
 * Controller untuk melihat dan memperbarui profil serta password pengguna yang sedang login.
 * Terhubung ke rute /api/profile* di routes/api.php dan model User.
 */
class ProfileController extends Controller
{
    /**
     * Mengambil data profil user beserta daftar alamat tersimpan.
     */
    public function show(Request $request): JsonResponse
    {
        return response()->json([
            'user' => $request->user()->load('addresses'),
        ]);
    }

    /**
     * Memperbarui nama, email (unik kecuali milik sendiri), dan nomor telepon user.
     */
    public function update(Request $request): JsonResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'string', 'email', 'max:100', Rule::unique('users', 'email')->ignore($user->id)],
            'phone' => ['nullable', 'string', 'max:20'],
        ]);

        $user->update($validated);

        return response()->json([
            'message' => 'Profil berhasil diperbarui.',
            'user' => $user->fresh(),
        ]);
    }

    /**
     * Mengubah password user setelah memverifikasi password saat ini.
     */
    public function updatePassword(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'current_password' => ['required', 'string'],
            'password' => ['required', 'string', 'min:6', 'confirmed'],
        ]);

        $user = $request->user();
        // Pastikan password lama cocok sebelum menyimpan password baru
        if (! Hash::check($validated['current_password'], $user->password)) {
            return response()->json([
                'message' => 'Password saat ini tidak sesuai.',
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $user->update(['password' => $validated['password']]);

        return response()->json([
            'message' => 'Password berhasil diperbarui.',
        ]);
    }
}
