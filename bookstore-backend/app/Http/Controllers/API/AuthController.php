<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

/**
 * Controller untuk autentikasi pengguna (register, login, logout, dan profil aktif).
 * Terhubung ke rute /api/auth/* di routes/api.php dan model User.
 */
class AuthController extends Controller
{
    /**
     * Mendaftarkan akun pelanggan baru dan langsung mengembalikan token API.
     */
    public function register(RegisterRequest $request): JsonResponse
    {
        $plainToken = Str::random(60);

        $user = User::query()->create([
            'name' => $request->string('name'),
            'email' => $request->string('email'),
            'password' => $request->string('password'),
            'phone' => $request->input('phone'),
            'role' => 'customer',
            // Simpan hash sha256 di DB agar token asli tidak terekspos jika DB bocor
            'api_token' => hash('sha256', $plainToken),
        ]);

        return response()->json([
            'message' => 'Registrasi berhasil.',
            'token' => $plainToken,
            'user' => $user,
        ], Response::HTTP_CREATED);
    }

    /**
     * Memverifikasi kredensial email & password, lalu menerbitkan token API baru.
     */
    public function login(LoginRequest $request): JsonResponse
    {
        $user = User::query()->where('email', $request->string('email'))->first();

        if (! $user || ! Hash::check($request->string('password'), $user->password)) {
            return response()->json([
                'message' => 'Email atau password salah.',
            ], Response::HTTP_UNAUTHORIZED);
        }

        $plainToken = Str::random(60);
        // Perbarui api_token dengan hash sha256 dari token acak terbaru
        $user->update(['api_token' => hash('sha256', $plainToken)]);

        return response()->json([
            'message' => 'Login berhasil.',
            'token' => $plainToken,
            'user' => $user,
        ]);
    }

    /**
     * Menghapus api_token user saat ini sehingga sesi token tidak berlaku lagi.
     */
    public function logout(Request $request): JsonResponse
    {
        $user = $request->user();
        if ($user) {
            $user->update(['api_token' => null]);
        }

        return response()->json([
            'message' => 'Logout berhasil.',
        ]);
    }

    /**
     * Mengembalikan data user yang sedang terautentikasi via token.
     */
    public function me(Request $request): JsonResponse
    {
        return response()->json([
            'user' => $request->user(),
        ]);
    }
}
