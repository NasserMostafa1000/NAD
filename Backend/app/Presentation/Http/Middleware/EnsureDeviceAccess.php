<?php

namespace App\Presentation\Http\Middleware;

use App\Business\Exceptions\ApiError;
use App\Data\Models\Device;
use Closure;
use Illuminate\Http\Request;

/**
 * Use after auth:sanctum. The authenticated principal must be a paired Device on an active branch.
 */
class EnsureDeviceAccess
{
    public function handle(Request $request, Closure $next)
    {
        $device = $request->user();

        if (! $device instanceof Device || ! $device->tokenCan('device')) {
            return ApiError::response('Unauthenticated.', 'unauthenticated', 401);
        }

        if ($device->unpaired_at !== null) {
            return ApiError::response('This tablet has been unpaired.', 'device_unpaired', 403);
        }

        $device->loadMissing('branch', 'venue');
        if (! $device->branch || $device->branch->status !== 'active' || $device->branch->trashed()) {
            return ApiError::response('This branch is not active.', 'subscription_inactive', 403);
        }

        $request->attributes->set('device', $device);

        return $next($request);
    }
}
