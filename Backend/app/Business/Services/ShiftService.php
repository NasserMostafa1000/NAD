<?php

namespace App\Business\Services;

use App\Business\Exceptions\ApiException;
use App\Business\Support\Time;
use App\Data\Models\Device;
use App\Data\Models\Shift;
use App\Data\Models\Staff;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class ShiftService
{
    /** @return array<int, array> */
    public function listStaff(Device $device): array
    {
        return Staff::query()
            ->where('venue_id', $device->venue_id)
            ->where('is_active', true)
            ->where(fn (Builder $q) => $q
                ->where('all_branches', true)
                ->orWhereHas('branches', fn (Builder $b) => $b->where('branches.id', $device->branch_id)))
            ->orderBy('name')
            ->get()
            ->map(fn (Staff $s) => $this->presentStaff($s))
            ->values()
            ->all();
    }

    public function currentShift(Device $device): ?Shift
    {
        return Shift::query()
            ->where('device_id', $device->id)
            ->whereNull('ended_at')
            ->latest('started_at')
            ->latest('id')
            ->first();
    }

    public function startShift(Device $device, string $staffApiId, string $pin): array
    {
        $staffId = Staff::idFromApi($staffApiId);
        $staff = $staffId === null ? null : Staff::query()
            ->where('id', $staffId)
            ->where('venue_id', $device->venue_id)
            ->where('is_active', true)
            ->where(fn (Builder $q) => $q
                ->where('all_branches', true)
                ->orWhereHas('branches', fn (Builder $b) => $b->where('branches.id', $device->branch_id)))
            ->first();

        if (! $staff) {
            throw ApiException::make('not_found', 'Staff member not found at this branch.', 404);
        }

        if ($staff->locked_until && $staff->locked_until->isFuture()) {
            throw $this->locked($staff);
        }

        if (! Hash::check($pin, $staff->pin_hash)) {
            $maxAttempts = (int) config('nad.pin_max_attempts', 5);
            $staff->failed_pin_attempts = (int) $staff->failed_pin_attempts + 1;

            if ($staff->failed_pin_attempts >= $maxAttempts) {
                $staff->failed_pin_attempts = 0;
                $staff->locked_until = now()->addMinutes((int) config('nad.pin_lock_minutes', 5));
                $staff->save();

                throw $this->locked($staff);
            }

            $staff->save();

            throw ApiException::make('pin_invalid', 'Wrong PIN.', 422, [
                'attempts_left' => $maxAttempts - $staff->failed_pin_attempts,
            ]);
        }

        $shift = DB::transaction(function () use ($device, $staff) {
            $staff->forceFill([
                'failed_pin_attempts' => 0,
                'locked_until' => null,
                'last_active_at' => now(),
            ])->save();

            Shift::query()->where('device_id', $device->id)->whereNull('ended_at')->update(['ended_at' => now()]);

            return Shift::query()->create([
                'device_id' => $device->id,
                'staff_id' => $staff->id,
                'branch_id' => $device->branch_id,
                'started_at' => now(),
            ]);
        });

        return $this->presentShift($shift->setRelation('staff', $staff));
    }

    public function endShift(Device $device): void
    {
        Shift::query()->where('device_id', $device->id)->whereNull('ended_at')->update(['ended_at' => now()]);
    }

    public function presentStaff(Staff $staff): array
    {
        return [
            'id' => $staff->apiId(),
            'name' => $staff->name,
            'initial' => mb_strtoupper(mb_substr($staff->name, 0, 1)),
            'role' => $staff->role,
            'locked_until' => $staff->locked_until && $staff->locked_until->isFuture() ? Time::iso($staff->locked_until) : null,
        ];
    }

    public function presentShift(?Shift $shift): ?array
    {
        if (! $shift) {
            return null;
        }
        $shift->loadMissing('staff');

        return [
            'id' => (string) $shift->id,
            'staff' => $this->presentStaff($shift->staff),
            'started_at' => Time::iso($shift->started_at),
        ];
    }

    private function locked(Staff $staff): ApiException
    {
        return ApiException::make('staff_locked', 'Too many wrong PINs. Try again later.', 423, [
            'locked_until' => Time::iso($staff->locked_until),
        ]);
    }
}
