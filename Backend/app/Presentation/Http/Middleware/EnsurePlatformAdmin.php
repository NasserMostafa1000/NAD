<?php

namespace App\Presentation\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class EnsurePlatformAdmin
{
    public function handle(Request $request, Closure $next)
    {
        if (! $request->user()?->is_platform_admin) {
            abort(403, 'Platform admin only.');
        }

        return $next($request);
    }
}
