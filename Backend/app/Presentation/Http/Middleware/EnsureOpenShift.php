<?php

namespace App\Presentation\Http\Middleware;

use App\Business\Exceptions\ApiError;
use App\Business\Services\ShiftService;
use App\Data\Models\Device;
use Closure;
use Illuminate\Http\Request;

/**
 * Use after EnsureDeviceAccess. Order mutations need a staff shift open on this tablet.
 */
class EnsureOpenShift
{
    public function __construct(private readonly ShiftService $shifts)
    {
    }

    public function handle(Request $request, Closure $next)
    {
        /** @var Device $device */
        $device = $request->attributes->get('device') ?? $request->user();

        $shift = $this->shifts->currentShift($device);
        if (! $shift) {
            return ApiError::response('Start a shift before doing this.', 'shift_required', 403);
        }

        $shift->loadMissing('staff');
        $request->attributes->set('shift', $shift);

        return $next($request);
    }
}
