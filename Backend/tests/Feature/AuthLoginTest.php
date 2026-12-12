<?php

namespace Tests\Feature;

use Tests\TestCase;

class AuthLoginTest extends TestCase
{
    public function test_owner_can_login_with_demo_credentials(): void
    {
        $email = config('nad.demo.owner.email');
        $password = config('nad.demo.owner.password');

        $response = $this->postJson('/api/v1/auth/login', [
            'email' => $email,
            'password' => $password,
        ]);

        $response->assertOk()
            ->assertJsonStructure(['token', 'user' => ['email', 'name', 'is_platform_admin']])
            ->assertJsonPath('user.email', $email)
            ->assertJsonPath('user.is_platform_admin', false);
    }

    public function test_admin_can_login(): void
    {
        $response = $this->postJson('/api/v1/auth/login', [
            'email' => config('nad.demo.admin.email'),
            'password' => config('nad.demo.admin.password'),
        ]);

        $response->assertOk()
            ->assertJsonPath('user.is_platform_admin', true);
    }

    public function test_login_rejects_bad_password(): void
    {
        $response = $this->postJson('/api/v1/auth/login', [
            'email' => config('nad.demo.owner.email'),
            'password' => 'wrong-password',
        ]);

        $response->assertStatus(422);
    }

    public function test_owner_overview_requires_auth(): void
    {
        $this->getJson('/api/v1/owner/overview')->assertUnauthorized();
    }

    public function test_owner_overview_with_token(): void
    {
        $login = $this->postJson('/api/v1/auth/login', [
            'email' => config('nad.demo.owner.email'),
            'password' => config('nad.demo.owner.password'),
        ])->json();

        $this->withToken($login['token'])
            ->getJson('/api/v1/owner/overview')
            ->assertOk()
            ->assertJsonStructure(['stats', 'orders_by_hour', 'outcomes']);
    }
}
