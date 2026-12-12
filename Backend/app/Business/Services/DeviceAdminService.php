<?php

namespace App\Business\Services;

use App\Business\Exceptions\ApiException;
use App\Business\Support\Time;
use App\Data\Models\Device;
use App\Data\Models\Venue;

/**
 * Owner-side management of paired tablets.
 */
class DeviceAdminService
{
    public function list(Venue $venue): array
    {
        return Device::query()
            ->with('branch:id,name_en')
            ->where('venue_id', $venue->id)
            ->orderByRaw('unpaired_at is not null')
            ->orderByDesc('paired_at')
            ->orderByDesc('id')
            ->get()
            ->map(fn (Device $d) => $this->present($d))
            ->values()
            ->all();
    }

    public function unpair(Venue $venue, string $devicePublicId): array
    {
        $device = Device::query()
            ->where('venue_id', $venue->id)
            ->where('public_id', $devicePublicId)
            ->first();

        if (! $device) {
            throw ApiException::make('not_found', 'Device not found.', 404);
        }

        if ($device->unpaired_at === null) {
            $device->forceFill(['unpaired_at' => now(), 'status' => 'offline'])->save();
        }
        $device->tokens()->delete();

        return $this->present($device->fresh('branch'));
    }

    public function present(Device $device): array
    {
        $unpaired = $device->unpaired_at !== null;

        return [
            'id' => $device->public_id,
            'code' => $device->code,
            'name' => $device->name,
            'platform' => $device->platform,
            'status' => $unpaired ? 'offline' : $device->status,
            'branch' => $device->branch?->name_en,
            'branch_name' => $device->branch?->name_en,
            'last_seen_at' => Time::iso($device->last_seen_at),
            'paired_at' => Time::iso($device->paired_at),
            'unpaired_at' => Time::iso($device->unpaired_at),
        ];
    }
}
