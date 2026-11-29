<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_register_and_login(): void
    {
        $registerResponse = $this->postJson('/api/auth/register', [
            'name' => 'Budi Santoso',
            'email' => 'budi@example.com',
            'password' => 'secret123',
            'password_confirmation' => 'secret123',
        ]);

        $registerResponse->assertCreated()->assertJsonStructure(['token', 'user']);

        $loginResponse = $this->postJson('/api/auth/login', [
            'email' => 'budi@example.com',
            'password' => 'secret123',
        ]);

        $loginResponse->assertOk()->assertJsonStructure(['token', 'user']);
    }

    public function test_authenticated_user_can_fetch_profile_and_logout(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user, 'api')
            ->getJson('/api/auth/me')
            ->assertOk()
            ->assertJsonPath('user.email', $user->email);

        $this->actingAs($user, 'api')
            ->postJson('/api/auth/logout')
            ->assertOk();
    }
}
