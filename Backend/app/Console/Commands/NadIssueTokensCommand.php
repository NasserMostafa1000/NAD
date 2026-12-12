<?php

namespace App\Console\Commands;

use App\Business\Services\DeviceOrderService;
use App\Business\Services\PairingService;
use App\Data\Models\Branch;
use App\Data\Models\Device;
use App\Data\Models\Order;
use App\Data\Models\Shift;
use App\Data\Models\Staff;
use App\Data\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Laravel\Sanctum\PersonalAccessToken;

class NadIssueTokensCommand extends Command
{
    protected $signature = 'nad:tokens
                            {--months= : Override NAD_TOKEN_TTL_MONTHS}
                            {--path= : Output markdown path (default: ../info/TOKENS.md)}';

    protected $description = 'Issue long-lived owner/admin/device tokens and write a frontend handoff file';

    public function handle(PairingService $pairing, DeviceOrderService $orders): int
    {
        $months = max(1, (int) ($this->option('months') ?: config('nad.token_ttl_months', 6)));
        $expiresAt = now()->addMonths($months);

        $demo = config('nad.demo');
        $ownerEmail = (string) $demo['owner']['email'];
        $adminEmail = (string) $demo['admin']['email'];
        $ownerPassword = (string) $demo['owner']['password'];
        $adminPassword = (string) $demo['admin']['password'];
        $staffPin = (string) $demo['staff_pin'];

        $owner = User::query()->where('email', $ownerEmail)->first();
        $admin = User::query()->where('email', $adminEmail)->first();

        if (! $owner || ! $admin) {
            $this->error('Demo users missing. Run: php artisan nad:demo --reseed');

            return self::FAILURE;
        }

        PersonalAccessToken::query()
            ->whereIn('name', ['demo-owner', 'demo-admin', 'demo-device'])
            ->delete();

        $ownerToken = $owner->createToken('demo-owner', ['dashboard'], $expiresAt)->plainTextToken;
        $adminToken = $admin->createToken('demo-admin', ['dashboard'], $expiresAt)->plainTextToken;

        $venue = $owner->venues()->first();
        if (! $venue) {
            $this->error('Owner has no venue. Run: php artisan nad:demo --reseed');

            return self::FAILURE;
        }

        // Device token (already paired + shift open)
        $usedPairing = $pairing->generateCode($venue, null, $owner);
        $pair = $pairing->pair(
            $usedPairing['code'],
            'Shared demo tablet',
            'android',
            'Demo',
            '1.0.0-demo',
            null,
        );
        $deviceToken = $pair['token'];

        $device = Device::query()->where('public_id', $pair['device']['id'] ?? null)->first()
            ?? Device::query()->orderByDesc('id')->first();

        if ($device) {
            $pat = $device->tokens()->latest('id')->first();
            if ($pat && $pat->expires_at === null) {
                $pat->forceFill(['expires_at' => $expiresAt])->save();
            }
        }

        $staff = Staff::query()
            ->where('venue_id', $venue->id)
            ->where('name', $demo['staff_manager_name'])
            ->first();

        $shiftNote = 'No staff found — start a shift with PIN '.$staffPin;
        if ($staff && $device && Hash::check($staffPin, $staff->pin_hash)) {
            Shift::query()
                ->where('device_id', $device->id)
                ->whereNull('ended_at')
                ->update(['ended_at' => now()]);

            Shift::query()->create([
                'device_id' => $device->id,
                'staff_id' => $staff->id,
                'branch_id' => $device->branch_id,
                'started_at' => now(),
            ]);
            $shiftNote = 'Shift open for '.$staff->name.' (PIN '.$staffPin.')';
        }

        // Extra unused pairing code (same TTL as tokens) so frontend can re-pair alone
        $freshPairing = $pairing->generateCode($venue, null, $owner, $expiresAt);

        $base = rtrim((string) config('app.url'), '/');
        $apiBase = $base.'/api/v1';
        $swagger = $base.'/docs';

        // Sample live orders + customer QR plaintext (hashes only are stored in DB)
        $sampleOrdersMd = "_No sample orders created (device/shift missing)._";
        $shift = $device
            ? Shift::query()->where('device_id', $device->id)->whereNull('ended_at')->latest('id')->first()
            : null;

        if ($device && $shift) {
            [, $waitingPayload] = $orders->create($device, $shift, ['next' => true]);
            [, $calledPayload] = $orders->create($device, $shift, ['next' => true]);
            $orders->call($device, $shift, $calledPayload['id'], []);

            $wQr = $waitingPayload['qr']['url'] ?? '';
            $cQr = $calledPayload['qr']['url'] ?? '';
            // Reissue after call so QR is fresh/known
            $calledFresh = $orders->reissueQr($device, $shift, $calledPayload['id']);
            $cQr = $calledFresh['qr']['url'] ?? $cQr;
            $cPlain = Str::after($cQr, '/o/');
            $wPlain = Str::after($wQr, '/o/');

            $sampleOrdersMd = <<<ORD
### Waiting order (ready to call)

| | |
|---|---|
| number | `{$waitingPayload['number']}` |
| public_id | `{$waitingPayload['id']}` |
| status | `waiting` |
| customer page | `{$wQr}` |
| customer API | `{$apiBase}/c/orders/{$wPlain}` |
| device API | `{$apiBase}/device/orders/{$waitingPayload['id']}` |

### Called order (already rang)

| | |
|---|---|
| number | `{$calledPayload['number']}` |
| public_id | `{$calledPayload['id']}` |
| status | `called` |
| customer page | `{$cQr}` |
| customer API | `{$apiBase}/c/orders/{$cPlain}` |
| device API | `{$apiBase}/device/orders/{$calledPayload['id']}` |

### Order API cheat-sheet

| Who | Method | Path |
|-----|--------|------|
| Owner | GET | `{$apiBase}/owner/orders` |
| Device | GET | `{$apiBase}/device/orders?scope=active` |
| Device | POST | `{$apiBase}/device/orders` body `{"next":true}` + header `Idempotency-Key: <uuid>` |
| Device | POST | `{$apiBase}/device/orders/{public_id}/call` |
| Device | POST | `{$apiBase}/device/orders/{public_id}/complete` |
| Device | POST | `{$apiBase}/device/orders/{public_id}/cancel` |
| Customer | GET | `{$apiBase}/c/orders/{qr_token}` (no auth) |
| Display | GET | `{$apiBase}/display/{branch_public_id}/live` (no auth) |

```http
GET {$apiBase}/owner/orders
Authorization: Bearer {$ownerToken}

GET {$apiBase}/device/orders?scope=active
Authorization: Bearer {$deviceToken}

GET {$apiBase}/c/orders/{$wPlain}
```
ORD;
        }

        $branches = Branch::query()
            ->where('venue_id', $venue->id)
            ->orderBy('id')
            ->get(['public_id', 'name_en', 'name_ar']);

        $issuedAt = now()->toIso8601String();
        $expiresIso = $expiresAt->toIso8601String();
        $expiresHuman = $expiresAt
            ->timezone(config('nad.default_timezone', 'Asia/Dubai'))
            ->format('Y-m-d H:i T');

        $branchLines = $branches->map(function (Branch $b) use ($base) {
            return '| '.$b->name_en.' | `'.$b->public_id.'` | `'.$base.'/screen/'.$b->public_id.'` |';
        })->implode("\n");

        $deviceId = $device?->public_id ?? ($pair['device']['id'] ?? 'unknown');
        $deviceCode = $device?->code ?? '';
        $venuePublic = $venue->public_id;
        $venueSlug = $venue->slug;
        $ownerName = (string) $demo['owner']['name'];
        $adminName = (string) $demo['admin']['name'];
        $staffManager = (string) $demo['staff_manager_name'];
        $staffBarista = (string) $demo['staff_barista_name'];
        $freshCode = $freshPairing['code'];
        $freshExpires = $freshPairing['expires_at'];
        $usedCode = $usedPairing['code'];

        $md = <<<MD
# NAD — Frontend Tokens Pack

Send this file alone to frontend. Everything needed to call the API without asking backend.

| | |
|---|---|
| Issued (UTC) | `{$issuedAt}` |
| Expires (UTC) | `{$expiresIso}` |
| Expires (Dubai) | **{$expiresHuman}** |
| TTL | **{$months} months** |

---

## 1) Base URLs

| Use | Value |
|-----|-------|
| API base | `{$apiBase}` |
| App root | `{$base}` |
| Swagger | `{$swagger}` |
| Demo dump (no auth) | `{$apiBase}/demo` |

Header on every protected request:

```http
Authorization: Bearer <token>
Accept: application/json
Content-Type: application/json
```

---

## 2) Tokens (copy-paste)

### Owner — Dashboard / `/api/v1/owner/*` + `/api/v1/auth/*`

```text
{$ownerToken}
```

Dashboard localStorage key: `nad_token`

```js
localStorage.setItem('nad_token', '{$ownerToken}')
```

### Admin — Platform `/api/v1/admin/*`

```text
{$adminToken}
```

```js
localStorage.setItem('nad_token', '{$adminToken}')
```

### Device / Barista — `/api/v1/device/*`

```text
{$deviceToken}
```

Barista localStorage key: `nad_device_token`  
{$shiftNote}  
Device id: `{$deviceId}` · code: `{$deviceCode}`

```js
localStorage.setItem('nad_device_token', '{$deviceToken}')
```

---

## 3) Login credentials (if you prefer login over pasting tokens)

| Role | Email | Password |
|------|-------|----------|
| Owner | `{$ownerEmail}` | `{$ownerPassword}` |
| Admin | `{$adminEmail}` | `{$adminPassword}` |

```http
POST {$apiBase}/auth/login
{"email":"{$ownerEmail}","password":"{$ownerPassword}","remember":true}
```

Response includes a new `token` (also valid {$months} months).

---

## 4) Barista / tablet extras

| Item | Value |
|------|-------|
| Staff PIN (Omar / Sara) | `{$staffPin}` |
| Manager name | {$staffManager} |
| Barista name | {$staffBarista} |
| **Fresh pairing code** (unused — re-pair anytime) | `{$freshCode}` |
| Fresh code expires | `{$freshExpires}` |
| Pairing code already used for device token above | `{$usedCode}` (do not reuse) |

```http
POST {$apiBase}/device/pair
{"code":"{$freshCode}","name":"Dev tablet","platform":"web"}
```

---

## 5) Venue / branches / customer screen

| | |
|---|---|
| Venue public id | `{$venuePublic}` |
| Venue slug | `{$venueSlug}` |
| Owner display name | {$ownerName} |
| Admin display name | {$adminName} |

| Branch | public_id | Customer screen URL |
|--------|-----------|---------------------|
{$branchLines}

Customer order page pattern: `{$base}/o/{order_token}`

---

## 6) Sample orders (live now)

{$sampleOrdersMd}

---

## 7) Vite env (optional)

**NAD Dashboard** `.env.development`:

```env
VITE_API_URL={$apiBase}
VITE_DEMO_OWNER_NAME={$ownerName}
VITE_DEMO_OWNER_EMAIL={$ownerEmail}
VITE_DEMO_OWNER_PASSWORD={$ownerPassword}
VITE_DEMO_ADMIN_NAME={$adminName}
VITE_DEMO_ADMIN_EMAIL={$adminEmail}
VITE_DEMO_ADMIN_PASSWORD={$adminPassword}
```

**NAD Barista** `.env.development`:

```env
VITE_API_URL={$apiBase}
VITE_DEMO_PAIRING_CODE={$freshCode}
VITE_DEMO_STAFF_PIN={$staffPin}
```

---

## 8) Quick smoke checks

```http
GET {$apiBase}/owner/overview
Authorization: Bearer {$ownerToken}

GET {$apiBase}/admin/overview
Authorization: Bearer {$adminToken}

GET {$apiBase}/device/bootstrap
Authorization: Bearer {$deviceToken}
```
MD;

        $path = $this->option('path')
            ?: dirname(base_path()).DIRECTORY_SEPARATOR.'info'.DIRECTORY_SEPARATOR.'TOKENS.md';

        file_put_contents($path, $md);
        $this->info("Wrote {$path}");
        $this->line("Expires: {$expiresHuman} ({$months} months)");
        $this->line("Fresh pairing code: {$freshCode}");

        return self::SUCCESS;
    }
}
