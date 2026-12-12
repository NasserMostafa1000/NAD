<?php

namespace App\Business\Services;

use App\Business\Exceptions\ApiException;
use App\Business\Support\Time;
use App\Data\Models\Branch;
use App\Data\Models\Device;
use App\Data\Models\DevicePairingCode;
use App\Data\Models\User;
use App\Data\Models\Venue;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class PairingService
{
    /** No 0/O/1/I to avoid reading mistakes. */
    private const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

    public function __construct(private readonly DeviceBootstrapService $bootstrap)
    {
    }

    public static function hashCode(string $code): string
    {
        return hash('sha256', strtoupper($code));
    }

    /**
     * @return array{token: string, device: array, bootstrap: array}
     */
    public function pair(string $code, string $name, string $platform, ?string $model = null, ?string $appVersion = null, ?string $fcmToken = null): array
    {
        $hash = self::hashCode($code);

        [$device, $token] = DB::transaction(function () use ($hash, $name, $platform, $model, $appVersion, $fcmToken) {
            $pairing = DevicePairingCode::query()
                ->where('code_hash', $hash)
                ->whereNull('used_at')
                ->where('expires_at', '>', now())
                ->lockForUpdate()
                ->first();

            $branch = $pairing ? Branch::query()->find($pairing->branch_id) : null;
            if (! $pairing || ! $branch || $branch->status !== 'active') {
                throw ApiException::make('pairing_code_invalid', 'This pairing code is invalid, expired or already used.', 410);
            }

            $device = Device::query()->create([
                'public_id' => (string) Str::ulid(),
                'venue_id' => $branch->venue_id,
                'branch_id' => $branch->id,
                'name' => $name,
                'code' => 'TMP-'.Str::upper(Str::random(10)),
                'platform' => $platform,
                'model' => $model,
                'app_version' => $appVersion,
                'fcm_token' => $fcmToken,
                'status' => 'online',
                'last_seen_at' => now(),
                'paired_at' => now(),
                'paired_by_user_id' => $pairing->created_by_user_id,
            ]);
            $device->forceFill(['code' => sprintf('T-%04d', $device->id)])->save();

            $pairing->forceFill(['used_at' => now(), 'device_id' => $device->id])->save();

            $months = max(1, (int) config('nad.token_ttl_months', 6));

            return [
                $device,
                $device->createToken('device', ['device'], now()->addMonths($months))->plainTextToken,
            ];
        });

        return [
            'token' => $token,
            'device' => $this->bootstrap->presentDevice($device),
            'bootstrap' => $this->bootstrap->bootstrap($device),
        ];
    }

    /**
     * Owner/demo: create a 6-character pairing code for a branch.
     *
     * @return array{code: string, expires_at: string, branch_id: string}
     */
    public function generateCode(
        Venue $venue,
        ?string $branchPublicId,
        ?User $creator,
        ?\DateTimeInterface $expiresAt = null,
    ): array {
        $branches = Branch::query()->where('venue_id', $venue->id)->where('status', 'active');
        $branch = $branchPublicId
            ? (clone $branches)->where('public_id', $branchPublicId)->first()
            : (clone $branches)->orderBy('id')->first();

        if (! $branch) {
            throw ApiException::make('not_found', 'Branch not found.', 404);
        }

        $expiresAt = $expiresAt
            ? \Illuminate\Support\Carbon::instance(\Carbon\Carbon::parse($expiresAt))
            : now()->addMinutes((int) config('nad.pairing_code_ttl_minutes', 10));

        for ($i = 0; $i < 10; $i++) {
            $code = '';
            for ($c = 0; $c < 6; $c++) {
                $code .= self::ALPHABET[random_int(0, strlen(self::ALPHABET) - 1)];
            }
            $hash = self::hashCode($code);

            if (DevicePairingCode::query()->where('code_hash', $hash)->exists()) {
                continue;
            }

            DevicePairingCode::query()->create([
                'branch_id' => $branch->id,
                'code_hash' => $hash,
                'created_by_user_id' => $creator?->id,
                'expires_at' => $expiresAt,
                'created_at' => now(),
            ]);

            return [
                'code' => $code,
                'expires_at' => Time::iso($expiresAt),
                'branch_id' => $branch->public_id,
            ];
        }

        throw ApiException::make('server_error', 'Could not generate a pairing code, try again.', 500);
    }
}
