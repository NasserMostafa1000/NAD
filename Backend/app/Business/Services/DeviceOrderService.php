<?php

namespace App\Business\Services;

use App\Business\Exceptions\ApiException;
use App\Business\Support\Time;
use App\Data\Models\Branch;
use App\Data\Models\Device;
use App\Data\Models\Order;
use App\Data\Models\OrderEvent;
use App\Data\Models\OrderToken;
use App\Data\Models\Shift;
use Illuminate\Support\Carbon;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class DeviceOrderService
{
    public function __construct(private readonly BranchClockService $clock)
    {
    }

    // ------------------------------------------------------------------ queries

    public function list(Device $device, array $filters): array
    {
        $branch = $device->branch;
        $today = $this->clock->businessDate($branch);
        $scope = $filters['scope'] ?? 'active';

        $query = Order::query()->where('branch_id', $device->branch_id);

        if ($scope === 'today') {
            $query->where('business_date', $today);
        } else {
            $query->whereIn('status', ['waiting', 'called']);
        }

        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (! empty($filters['q'])) {
            $like = addcslashes(strtoupper((string) $filters['q']), '%_\\');
            $query->where('number', 'like', $like.'%');
        }

        $orders = $query->orderByDesc('created_at')->orderByDesc('id')->limit(500)->get();

        $counts = Order::query()
            ->where('branch_id', $device->branch_id)
            ->selectRaw("
                SUM(CASE WHEN status = 'waiting' THEN 1 ELSE 0 END) AS waiting,
                SUM(CASE WHEN status = 'called' THEN 1 ELSE 0 END) AS called,
                SUM(CASE WHEN status = 'completed' AND business_date = ? THEN 1 ELSE 0 END) AS completed_today,
                SUM(CASE WHEN status = 'cancelled' AND business_date = ? THEN 1 ELSE 0 END) AS cancelled_today
            ", [$today, $today])
            ->first();

        return [
            'data' => $this->presentMany($orders),
            'counts' => [
                'waiting' => (int) ($counts->waiting ?? 0),
                'called' => (int) ($counts->called ?? 0),
                'completed_today' => (int) ($counts->completed_today ?? 0),
                'cancelled_today' => (int) ($counts->cancelled_today ?? 0),
            ],
        ];
    }

    public function get(Device $device, string $publicId): array
    {
        $order = $this->find($device, $publicId);
        $order->load(['events.staff']);

        return $this->present($order) + [
            'events' => $order->events->sortBy('occurred_at')->values()->map(fn (OrderEvent $e) => [
                'type' => $e->type,
                'occurred_at' => Time::iso($e->occurred_at),
                'staff' => $e->staff?->name,
                'meta' => $e->meta ?: null,
            ])->all(),
        ];
    }

    // ---------------------------------------------------------------- mutations

    /**
     * @return array{0:int,1:array} [http status, body]
     */
    public function create(Device $device, ?Shift $shift, array $data): array
    {
        $occurredAt = $this->occurredAt($data['occurred_at'] ?? null);
        $useNext = ! empty($data['next']);

        return DB::transaction(function () use ($device, $shift, $data, $occurredAt, $useNext) {
            /** @var Branch $branch */
            $branch = Branch::query()->lockForUpdate()->findOrFail($device->branch_id);
            $this->clock->rollIfNeeded($branch);
            $date = $this->clock->businessDate($branch);

            if ($useNext) {
                $n = (int) $branch->next_order_number;
                while ($this->numberExists($branch->id, $date, (string) $n)) {
                    $n++;
                }
                $number = (string) $n;
                $branch->next_order_number = $n + 1;
                $branch->save();
                $source = 'next';
            } else {
                $number = strtoupper((string) $data['number']);
                $source = 'typed';

                $existing = Order::query()
                    ->where('branch_id', $branch->id)
                    ->where('business_date', $date)
                    ->where('number', $number)
                    ->first();

                if ($existing && in_array($existing->status, ['waiting', 'called'], true)) {
                    [$qr] = $this->issueToken($existing, $branch);
                    $this->event($existing, 'qr_shown', $device, $shift);

                    return [200, $this->present($existing) + ['qr' => $qr]];
                }

                if ($existing) {
                    throw ApiException::make(
                        'order_number_used',
                        'This number was already used today.',
                        409,
                        ['order' => $this->present($existing)],
                    );
                }
            }

            $order = $this->insertOrder($device, $branch, $shift, $number, $source, $date, $occurredAt);
            [$qr] = $this->issueToken($order, $branch);

            return [201, $this->present($order) + ['qr' => $qr]];
        });
    }

    public function reissueQr(Device $device, ?Shift $shift, string $publicId): array
    {
        $order = $this->find($device, $publicId);

        if (! in_array($order->status, ['waiting', 'called'], true)) {
            throw $this->invalidTransition($order);
        }

        // Plain tokens are never stored, so a fresh token is issued each time;
        // earlier tokens stay valid until they expire (phones may already have scanned them).
        [$qr] = $this->issueToken($order, $device->branch);
        $this->event($order, 'qr_shown', $device, $shift);

        return $this->present($order) + ['qr' => $qr];
    }

    public function call(Device $device, ?Shift $shift, string $publicId, array $data): array
    {
        return $this->transition($device, $publicId, function (Order $order) use ($device, $shift, $data) {
            if (! in_array($order->status, ['waiting', 'called'], true)) {
                throw $this->invalidTransition($order);
            }

            $at = $this->occurredAt($data['occurred_at'] ?? null);
            $again = (int) $order->call_count > 0;

            $order->status = 'called';
            $order->call_count = (int) $order->call_count + 1;
            $order->first_called_at ??= $at;
            $order->last_called_at = $at;
            $this->touch($order);

            $this->event($order, $again ? 'called_again' : 'called', $device, $shift, null, $at);

            // Stub: real APNs / Web Push / Live Activity / Wallet delivery is queued here later.
            Log::info('nad.push.stub: ready alert', ['order' => $order->public_id, 'call_count' => $order->call_count]);
        });
    }

    public function complete(Device $device, ?Shift $shift, string $publicId, array $data): array
    {
        return $this->transition($device, $publicId, function (Order $order) use ($device, $shift, $data) {
            if (! in_array($order->status, ['waiting', 'called'], true)) {
                throw $this->invalidTransition($order);
            }

            $at = $this->occurredAt($data['occurred_at'] ?? null);
            $order->status = 'completed';
            $order->completed_at = $at;
            $order->completed_by_staff_id = $shift?->staff_id;
            $order->auto_completed = false;
            $this->touch($order);

            $this->event($order, 'completed', $device, $shift, null, $at);
        });
    }

    public function cancel(Device $device, ?Shift $shift, string $publicId, array $data): array
    {
        return $this->transition($device, $publicId, function (Order $order) use ($device, $shift, $data) {
            if (! in_array($order->status, ['waiting', 'called'], true)) {
                throw $this->invalidTransition($order);
            }

            $at = $this->occurredAt($data['occurred_at'] ?? null);
            $reason = $data['reason'] ?? null;

            $order->status = 'cancelled';
            $order->cancelled_at = $at;
            $order->cancel_reason = $reason;
            $order->cancelled_by_staff_id = $shift?->staff_id;
            $this->touch($order);

            $this->event($order, 'cancelled', $device, $shift, $reason ? ['reason' => $reason] : null, $at);
        });
    }

    public function reopen(Device $device, ?Shift $shift, string $publicId): array
    {
        $role = $shift?->staff?->role;
        if ($role !== 'shift_manager') {
            throw ApiException::make('role_required', 'Only a shift manager can reopen an order.', 403);
        }

        return $this->transition($device, $publicId, function (Order $order) use ($device, $shift) {
            if (! in_array($order->status, ['completed', 'cancelled'], true)) {
                throw $this->invalidTransition($order);
            }

            $from = $order->status;
            $order->status = $order->first_called_at ? 'called' : 'waiting';
            $order->completed_at = null;
            $order->completed_by_staff_id = null;
            $order->auto_completed = false;
            $order->cancelled_at = null;
            $order->cancel_reason = null;
            $order->cancelled_by_staff_id = null;
            $this->touch($order);

            $this->event($order, 'reopened', $device, $shift, ['from' => $from]);
        });
    }

    /** Barista scanned a Wallet card QR: link that customer to the order. */
    public function linkCard(Device $device, ?Shift $shift, string $publicId, string $serial): array
    {
        return $this->transition($device, $publicId, function (Order $order) use ($device, $shift, $serial) {
            $pass = DB::table('wallet_passes')->where('serial', strtoupper(trim($serial)))->first();
            if (! $pass) {
                throw ApiException::make('not_found', 'Wallet card not found.', 404);
            }

            $alreadyLinked = DB::table('order_customer')
                ->where('order_id', $order->id)->where('customer_id', $pass->customer_id)->exists();

            if (! $alreadyLinked) {
                if (DB::table('order_customer')->where('order_id', $order->id)->count() >= 3) {
                    throw ApiException::make('order_link_limit', 'This order already has 3 phones linked.', 409);
                }

                DB::table('order_customer')->insert([
                    'order_id' => $order->id,
                    'customer_id' => $pass->customer_id,
                    'platform' => $pass->platform === 'apple' ? 'ios' : 'android',
                    'linked_at' => now(),
                ]);
                $order->linked_at ??= now();
                $this->touch($order);
                $this->event($order, 'linked', $device, $shift, ['detail' => 'wallet card'], null, (int) $pass->customer_id);
            }
        });
    }

    /** Test order + QR so staff can check a phone. Not counted in the "Next" counter. */
    public function testAlert(Device $device, ?Shift $shift): array
    {
        return DB::transaction(function () use ($device, $shift) {
            $branch = Branch::query()->lockForUpdate()->findOrFail($device->branch_id);
            $date = $this->clock->businessDate($branch);

            do {
                $number = 'T'.random_int(1000, 9999);
            } while ($this->numberExists($branch->id, $date, $number));

            $order = $this->insertOrder($device, $branch, $shift, $number, 'typed', $date, now(), ['test' => true]);
            [$qr] = $this->issueToken($order, $branch);

            return $this->present($order) + ['qr' => $qr];
        });
    }

    // ------------------------------------------------------------------ helpers

    public function present(Order $order): array
    {
        return $this->presentMany(new Collection([$order]))[0];
    }

    /** @return array<int, array> */
    public function presentMany(Collection $orders): array
    {
        $orders->load(['customers', 'createdByStaff']);

        $customerIds = $orders->flatMap(fn (Order $o) => $o->customers->pluck('id'))->unique()->values()->all();
        $withCard = [];
        if ($customerIds) {
            $withCard = DB::table('wallet_passes')
                ->whereIn('customer_id', $customerIds)
                ->whereNull('removed_at')
                ->pluck('customer_id')
                ->flip()
                ->all();
        }

        return $orders->map(function (Order $o) use ($withCard) {
            return [
                'id' => $o->public_id,
                'number' => (string) $o->number,
                'status' => $o->status,
                'source' => $o->source,
                'business_date' => $o->business_date?->toDateString(),
                'call_count' => (int) $o->call_count,
                'linked' => $o->linked_at !== null || $o->customers->isNotEmpty(),
                'linked_platforms' => $o->customers->pluck('pivot.platform')->unique()->values()->all(),
                'has_wallet_card' => $o->customers->contains(fn ($c) => isset($withCard[$c->id])),
                'created_at' => Time::iso($o->created_at),
                'first_called_at' => Time::iso($o->first_called_at),
                'last_called_at' => Time::iso($o->last_called_at),
                'completed_at' => Time::iso($o->completed_at),
                'cancelled_at' => Time::iso($o->cancelled_at),
                'cancel_reason' => $o->cancel_reason,
                'auto_completed' => (bool) $o->auto_completed,
                'created_by' => $o->createdByStaff?->name,
            ];
        })->values()->all();
    }

    private function find(Device $device, string $publicId, bool $lock = false): Order
    {
        $query = Order::query()->where('branch_id', $device->branch_id)->where('public_id', $publicId);
        if ($lock) {
            $query->lockForUpdate();
        }

        $order = $query->first();
        if (! $order) {
            throw ApiException::make('not_found', 'Order not found.', 404);
        }

        return $order;
    }

    /** Lock the order, apply a mutation, return the fresh presentation. */
    private function transition(Device $device, string $publicId, \Closure $mutate): array
    {
        return DB::transaction(function () use ($device, $publicId, $mutate) {
            $order = $this->find($device, $publicId, true);
            $mutate($order);

            return $this->present($order->fresh());
        });
    }

    private function insertOrder(Device $device, Branch $branch, ?Shift $shift, string $number, string $source, string $date, Carbon $at, ?array $eventMeta = null): Order
    {
        $now = now();
        $order = Order::query()->create([
            'public_id' => (string) Str::ulid(),
            'venue_id' => $branch->venue_id,
            'branch_id' => $branch->id,
            'business_date' => $date,
            'number' => $number,
            'status' => 'waiting',
            'source' => $source,
            'call_count' => 0,
            'created_by_staff_id' => $shift?->staff_id,
            'device_id' => $device->id,
            'auto_completed' => false,
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        $this->event($order, 'created', $device, $shift, $eventMeta, $at);

        return $order;
    }

    /**
     * Issue a customer QR token. Also caches the plaintext for the Path B display screen
     * (hashes only are stored in DB).
     *
     * @return array{0: array{url:string,expires_at:string}, 1: OrderToken}
     */
    public function issueToken(Order $order, Branch $branch): array
    {
        $branch->loadMissing('venue.settings');
        $ttl = (int) ($branch->venue?->settings?->qr_ttl_minutes ?? 240);
        $plain = Str::random(22); // base62 (a-zA-Z0-9)

        $token = OrderToken::query()->create([
            'order_id' => $order->id,
            'token_hash' => hash('sha256', $plain),
            'expires_at' => now()->addMinutes($ttl),
            'created_at' => now(),
        ]);

        $qr = [
            'url' => rtrim((string) config('app.url'), '/').'/o/'.$plain,
            'expires_at' => Time::iso($token->expires_at),
        ];

        Cache::put('nad.order_qr.'.$order->public_id, $qr + ['plain' => $plain], now()->addMinutes($ttl));

        return [$qr, $token];
    }

    /** @return array{url:string,expires_at:string}|null */
    public function cachedQr(Order $order): ?array
    {
        $cached = Cache::get('nad.order_qr.'.$order->public_id);
        if (! is_array($cached) || empty($cached['url'])) {
            return null;
        }

        return [
            'url' => (string) $cached['url'],
            'expires_at' => (string) ($cached['expires_at'] ?? ''),
        ];
    }

    private function event(Order $order, string $type, Device $device, ?Shift $shift, ?array $meta = null, ?Carbon $at = null, ?int $customerId = null): void
    {
        OrderEvent::query()->create([
            'order_id' => $order->id,
            'type' => $type,
            'staff_id' => $shift?->staff_id,
            'device_id' => $device->id,
            'customer_id' => $customerId,
            'meta' => $meta,
            'occurred_at' => $at ?? now(),
            'created_at' => now(),
        ]);
    }

    private function touch(Order $order): void
    {
        $order->updated_at = now();
        $order->save();
    }

    private function numberExists(int $branchId, string $date, string $number): bool
    {
        return Order::query()
            ->where('branch_id', $branchId)
            ->where('business_date', $date)
            ->where('number', $number)
            ->exists();
    }

    private function occurredAt(?string $value): Carbon
    {
        if (! $value) {
            return now();
        }

        try {
            $at = Carbon::parse($value);
        } catch (\Throwable) {
            return now();
        }

        // Never in the future (clock skew on the tablet).
        return $at->isFuture() ? now() : $at;
    }

    private function invalidTransition(Order $order): ApiException
    {
        return ApiException::make(
            'invalid_transition',
            "This action is not allowed while the order is {$order->status}.",
            409,
            ['status' => $order->status],
        );
    }
}
