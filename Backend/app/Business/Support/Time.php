<?php

namespace App\Business\Support;

use Carbon\CarbonInterface;
use Illuminate\Support\Carbon;

class Time
{
    /** ISO-8601 UTC, e.g. 2026-11-22T08:21:04Z */
    public static function iso(CarbonInterface|string|null $value): ?string
    {
        if ($value === null) {
            return null;
        }

        $date = $value instanceof CarbonInterface ? Carbon::instance($value) : Carbon::parse($value);

        return $date->copy()->setTimezone('UTC')->format('Y-m-d\TH:i:s\Z');
    }
}
