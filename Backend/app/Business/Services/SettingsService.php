<?php

namespace App\Business\Services;

use App\Data\Models\Venue;
use App\Data\Models\VenueSetting;

class SettingsService
{
    public function get(Venue $venue): array
    {
        $s = $venue->settings ?? new VenueSetting(['venue_id' => $venue->id]);

        return [
            'qr_expiry' => $this->minutesToLabel((int) ($s->qr_ttl_minutes ?: 240)),
            'order_restart' => ($s->number_reset_daily ?? true)
                ? 'Every day at '.substr((string) ($s->number_reset_time ?? '04:00:00'), 0, 5).' AM'
                : 'Never',
            'call_again' => ((int) ($s->call_again_reminder_seconds ?: 120) / 60).' minutes',
            'auto_complete' => $s->auto_complete_minutes === null
                ? 'Never'
                : ((int) $s->auto_complete_minutes).' minutes',
            'ready_sound' => ucfirst((string) ($s->ready_sound ?: 'chime')),
            'screen_language' => match ($s->customer_locale_mode ?? 'auto') {
                'ar' => 'Arabic',
                'en' => 'English',
                default => 'Follow the phone (Arabic / English)',
            },
            'offer_wallet' => (bool) ($s->offer_wallet ?? true),
            'notify_tablet_offline' => (bool) ($s->notify_tablet_offline ?? true),
            'notify_daily_summary' => (bool) ($s->notify_daily_summary ?? true),
            'notify_long_wait' => $s->notify_wait_above_minutes !== null,
        ];
    }

    public function update(Venue $venue, array $data): array
    {
        $settings = $venue->settings()->firstOrCreate(['venue_id' => $venue->id]);

        $payload = [];
        if (isset($data['qr_expiry'])) {
            $payload['qr_ttl_minutes'] = $this->labelToMinutes($data['qr_expiry']);
        }
        if (isset($data['call_again'])) {
            $payload['call_again_reminder_seconds'] = ((int) filter_var($data['call_again'], FILTER_SANITIZE_NUMBER_INT)) * 60;
        }
        if (isset($data['auto_complete'])) {
            $payload['auto_complete_minutes'] = $data['auto_complete'] === 'Never'
                ? null
                : (int) filter_var($data['auto_complete'], FILTER_SANITIZE_NUMBER_INT);
        }
        if (isset($data['ready_sound'])) {
            $payload['ready_sound'] = strtolower($data['ready_sound']);
        }
        if (isset($data['screen_language'])) {
            $payload['customer_locale_mode'] = match ($data['screen_language']) {
                'Arabic' => 'ar',
                'English' => 'en',
                default => 'auto',
            };
        }
        foreach (['offer_wallet', 'notify_tablet_offline', 'notify_daily_summary'] as $boolKey) {
            if (array_key_exists($boolKey, $data)) {
                $payload[$boolKey] = (bool) $data[$boolKey];
            }
        }
        if (array_key_exists('notify_long_wait', $data)) {
            $payload['notify_wait_above_minutes'] = $data['notify_long_wait'] ? 10 : null;
        }

        $settings->fill($payload)->save();

        return $this->get($venue->fresh('settings'));
    }

    private function minutesToLabel(int $minutes): string
    {
        return match ($minutes) {
            60 => '1 hour',
            120 => '2 hours',
            480 => '8 hours',
            720 => '12 hours',
            1440 => '24 hours',
            default => '4 hours',
        };
    }

    private function labelToMinutes(string $label): int
    {
        return match ($label) {
            '1 hour' => 60,
            '2 hours' => 120,
            '8 hours' => 480,
            '12 hours' => 720,
            '24 hours' => 1440,
            default => 240,
        };
    }
}
