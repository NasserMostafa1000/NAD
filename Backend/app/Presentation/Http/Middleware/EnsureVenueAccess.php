<?php

namespace App\Presentation\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class EnsureVenueAccess
{
    public function handle(Request $request, Closure $next)
    {
        $user = $request->user();
        if (! $user) {
            abort(401);
        }

        // Tablet (Device) tokens must not reach owner endpoints.
        if (! $user instanceof \App\Data\Models\User) {
            abort(403, 'Owner access required.');
        }

        if ($user->is_platform_admin) {
            return $next($request);
        }

        $venue = $user->venues()->first();
        if (! $venue) {
            abort(403, 'No venue assigned to this account.');
        }

        $request->attributes->set('venue', $venue);

        return $next($request);
    }
}
