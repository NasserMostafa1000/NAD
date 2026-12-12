<?php

namespace App\Business\Services;

use App\Data\Models\Branch;
use Illuminate\Support\Carbon;

/**
 * Business-day helpers: a branch's business day rolls at venue_settings.number_reset_time (local time),
 * and the "Next" counter resets to 1 on a new business day (when number_reset_daily is on).
 */
class BranchClockService
{
    public function timezone(Branch $branch): string
    {
        $branch->loadMissing('venue');

        return $branch->timezone ?: ($branch->venue?->timezone ?: config('nad.default_timezone', 'Asia/Dubai'));
    }

    public function businessDate(Branch $branch, ?Carbon $now = null): string
    {
        $branch->loadMissing('venue.settings');
        $local = ($now ?? Carbon::now())->copy()->setTimezone($this->timezone($branch));

        $reset = $branch->venue?->settings?->number_reset_time ?: '00:00:00';
        [$h, $m, $s] = array_map('intval', array_pad(explode(':', (string) $reset), 3, 0));
        $secondsIntoDay = $h * 3600 + $m * 60 + $s;

        return $local->copy()->subSeconds($secondsIntoDay)->toDateString();
    }

    /** Next number the tablet should offer, without modifying anything. */
    public function previewNextNumber(Branch $branch): int
    {
        return $this->needsRoll($branch) && $this->resetsDaily($branch) ? 1 : (int) $branch->next_order_number;
    }

    /** Call on a row locked FOR UPDATE inside a transaction. */
    public function rollIfNeeded(Branch $branch): void
    {
        if (! $this->needsRoll($branch)) {
            return;
        }

        if ($this->resetsDaily($branch)) {
            $branch->next_order_number = 1;
        }
        $branch->current_business_date = $this->businessDate($branch);
        $branch->save();
    }

    private function needsRoll(Branch $branch): bool
    {
        $today = $this->businessDate($branch);
        $current = $branch->current_business_date?->toDateString();

        return $current === null || $today > $current;
    }

    private function resetsDaily(Branch $branch): bool
    {
        $branch->loadMissing('venue.settings');

        return (bool) ($branch->venue?->settings?->number_reset_daily ?? true);
    }
}
