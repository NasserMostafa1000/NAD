<?php

namespace App\Business\Services;

use App\Business\Support\Time;
use App\Data\Models\Device;

class DeviceBootstrapService
{
    public function __construct(
        private readonly ShiftService $shifts,
        private readonly BranchClockService $clock,
    ) {
    }

    public function presentDevice(Device $device): array
    {
        $device->loadMissing('branch');

        return [
            'id' => $device->public_id,
            'code' => $device->code,
            'name' => $device->name,
            'platform' => $device->platform,
            'branch_id' => $device->branch->public_id,
        ];
    }

    public function settingsVersion(Device $device): int
    {
        $device->loadMissing('venue.settings');
        $settings = $device->venue->settings;

        return (int) ($settings?->updated_at?->timestamp ?? 1);
    }

    public function bootstrap(Device $device): array
    {
        $device->loadMissing(['venue.settings', 'venue.subscription.plan', 'branch']);
        $venue = $device->venue;
        $branch = $device->branch;
        $settings = $venue->settings;
        $plan = $venue->subscription?->plan;
        $branded = (bool) ($plan?->custom_branding);

        return [
            'server_time' => Time::iso(now()),
            'device' => $this->presentDevice($device),
            'venue' => [
                'id' => $venue->public_id,
                'name' => $venue->name_en,
                'name_ar' => $venue->name_ar,
                'plan' => $plan?->code === 'branded' ? 'branded' : 'basic',
            ],
            'branch' => [
                'id' => $branch->public_id,
                'name' => $branch->name_en,
                'name_ar' => $branch->name_ar,
                'timezone' => $this->clock->timezone($branch),
                'business_date' => $this->clock->businessDate($branch),
                'next_number' => (string) $this->clock->previewNextNumber($branch),
            ],
            'branding' => $this->branding($venue, $branded),
            'settings' => [
                'version' => $this->settingsVersion($device),
                'qr_ttl_minutes' => (int) ($settings?->qr_ttl_minutes ?? 240),
                'call_again_reminder_seconds' => (int) ($settings?->call_again_reminder_seconds ?? 120),
                'auto_complete_minutes' => $settings?->auto_complete_minutes !== null ? (int) $settings->auto_complete_minutes : null,
                'ready_sound' => $settings?->ready_sound ?? 'chime',
            ],
            'staff' => $this->shifts->listStaff($device),
            'current_shift' => $this->shifts->presentShift($this->shifts->currentShift($device)),
            'reverb' => config('nad.reverb'),
        ];
    }

    public function branding(\App\Data\Models\Venue $venue, bool $branded): array
    {
        if ($branded) {
            return [
                'mode' => 'venue',
                'name' => $venue->name_en,
                'name_ar' => $venue->name_ar,
                'logo_url' => $venue->logo_path ? url('storage/'.$venue->logo_path) : null,
                'color' => $venue->brand_color ?: '#0B1414',
                'show_powered_by' => (bool) $venue->show_powered_by,
            ];
        }

        return [
            'mode' => 'nad',
            'name' => 'NAD',
            'name_ar' => null,
            'logo_url' => null,
            'color' => '#0B1414',
            'show_powered_by' => true,
        ];
    }

    public function heartbeat(Device $device, array $data): array
    {
        $device->forceFill([
            'status' => 'online',
            'last_seen_at' => now(),
            'app_version' => $data['app_version'] ?? $device->app_version,
        ])->save();

        if (isset($data['battery'])) {
            cache()->put('device:'.$device->id.':battery', (int) $data['battery'], now()->addMinutes(5));
        }

        return [
            'server_time' => Time::iso(now()),
            'settings_version' => $this->settingsVersion($device),
        ];
    }

    public function updateFcmToken(Device $device, string $token): void
    {
        $device->forceFill(['fcm_token' => $token])->save();
    }
}
