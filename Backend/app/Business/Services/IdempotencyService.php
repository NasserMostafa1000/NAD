<?php

namespace App\Business\Services;

use App\Data\Models\Device;
use Closure;
use Illuminate\Support\Facades\Cache;

/**
 * Idempotency-Key support for device write calls: a repeated key within 24 h on the same
 * device + path returns the first (successful) response. Errors are not cached.
 */
class IdempotencyService
{
    private const TTL_HOURS = 24;

    /**
     * @param  Closure(): array{0:int,1:mixed}  $callback  returns [status, body]
     * @return array{0:int,1:mixed,2:bool} [status, body, replayed]
     */
    public function run(Device $device, ?string $key, string $path, Closure $callback): array
    {
        if ($key === null || $key === '') {
            [$status, $body] = $callback();

            return [$status, $body, false];
        }

        $cacheKey = 'idem:'.$device->id.':'.sha1($key.'|'.$path);
        $lock = Cache::lock($cacheKey.':lock', 15);

        try {
            $lock->block(10);
        } catch (\Throwable) {
            // Could not get the lock; fall through and rely on the cache check.
        }

        try {
            $hit = Cache::get($cacheKey);
            if (is_array($hit)) {
                return [$hit['status'], $hit['body'], true];
            }

            [$status, $body] = $callback();
            Cache::put($cacheKey, ['status' => $status, 'body' => $body], now()->addHours(self::TTL_HOURS));

            return [$status, $body, false];
        } finally {
            optional($lock)->release();
        }
    }
}
