<?php

namespace App\Business\Services;

use App\Data\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthService
{
    public function login(string $email, string $password, bool $remember = false): array
    {
        $user = User::query()->where('email', $email)->first();

        if (! $user || ! Hash::check($password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Invalid email or password.'],
            ]);
        }

        $user->forceFill(['last_login_at' => now()])->save();

        $tokenName = $remember ? 'dashboard-remember' : 'dashboard';
        $months = max(1, (int) config('nad.token_ttl_months', 6));
        $token = $user->createToken(
            $tokenName,
            ['dashboard'],
            now()->addMonths($months)
        )->plainTextToken;

        $venue = $user->venues()->with(['settings', 'subscription.plan'])->first();

        return [
            'token' => $token,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'locale' => $user->locale,
                'is_platform_admin' => (bool) $user->is_platform_admin,
                'role' => $user->is_platform_admin
                    ? 'admin'
                    : ($venue?->pivot?->role ?? 'owner'),
            ],
            'venue' => $venue ? [
                'id' => $venue->public_id,
                'slug' => $venue->slug,
                'name_en' => $venue->name_en,
                'name_ar' => $venue->name_ar,
                'brand_color' => $venue->brand_color,
                'status' => $venue->status,
                'show_powered_by' => (bool) $venue->show_powered_by,
            ] : null,
        ];
    }

    public function logout(User $user): void
    {
        $user->currentAccessToken()?->delete();
    }
}
