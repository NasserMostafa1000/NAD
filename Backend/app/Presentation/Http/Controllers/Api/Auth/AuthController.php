<?php

namespace App\Presentation\Http\Controllers\Api\Auth;

use App\Business\Services\AuthService;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class AuthController extends Controller
{
    public function __construct(private readonly AuthService $auth)
    {
    }

    public function login(Request $request)
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
            'remember' => ['sometimes', 'boolean'],
        ]);

        return response()->json(
            $this->auth->login($data['email'], $data['password'], (bool) ($data['remember'] ?? false))
        );
    }

    public function me(Request $request)
    {
        $user = $request->user();
        $venue = $user->venues()->first();

        return response()->json([
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'locale' => $user->locale,
                'is_platform_admin' => (bool) $user->is_platform_admin,
                'role' => $user->is_platform_admin ? 'admin' : ($venue?->pivot?->role ?? 'owner'),
            ],
            'venue' => $venue ? [
                'id' => $venue->public_id,
                'slug' => $venue->slug,
                'name_en' => $venue->name_en,
                'name_ar' => $venue->name_ar,
            ] : null,
        ]);
    }

    public function logout(Request $request)
    {
        $this->auth->logout($request->user());

        return response()->json(['ok' => true]);
    }
}
