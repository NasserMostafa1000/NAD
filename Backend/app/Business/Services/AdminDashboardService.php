<?php

namespace App\Business\Services;

use App\Data\Models\Device;
use App\Data\Models\Order;
use App\Data\Models\Plan;
use App\Data\Models\Subscription;
use App\Data\Models\Venue;
use Illuminate\Support\Facades\DB;

class AdminDashboardService
{
    public function overview(): array
    {
        return [
            'stats' => [
                'active_venues' => Venue::query()->where('status', 'active')->count(),
                'branches' => DB::table('branches')->whereNull('deleted_at')->count(),
                'tablets_online' => Device::query()->where('status', 'online')->whereNull('unpaired_at')->count(),
                'orders_today' => Order::query()->whereDate('business_date', today())->count(),
                'phones_linked_today' => Order::query()->whereDate('business_date', today())->whereNotNull('linked_at')->count(),
                'wallet_cards' => DB::table('wallet_passes')->count(),
            ],
            'venues_by_plan' => Plan::query()->withCount([
                'subscriptions as active_subscriptions_count' => fn ($q) => $q->whereIn('status', ['trial', 'active', 'past_due']),
            ])->get()->map(fn (Plan $p) => [
                'plan' => $p->name_en,
                'count' => $p->active_subscriptions_count,
            ]),
            'renewals_30_days' => Subscription::query()
                ->with(['venue', 'plan'])
                ->whereBetween('ends_on', [today(), today()->addDays(30)])
                ->whereIn('status', ['active', 'trial'])
                ->limit(20)
                ->get()
                ->map(fn ($s) => [
                    'venue' => $s->venue?->name_en,
                    'plan' => $s->plan?->name_en,
                    'ends_on' => optional($s->ends_on)->toDateString(),
                ]),
            'offline_tablets' => Device::query()
                ->with(['venue', 'branch'])
                ->where('status', 'offline')
                ->whereNull('unpaired_at')
                ->limit(20)
                ->get()
                ->map(fn ($d) => [
                    'code' => $d->code,
                    'venue' => $d->venue?->name_en,
                    'branch' => $d->branch?->name_en,
                    'last_seen_at' => optional($d->last_seen_at)?->toIso8601String(),
                ]),
        ];
    }

    public function venues(): array
    {
        return Venue::query()
            ->with(['subscription.plan'])
            ->orderByDesc('id')
            ->get()
            ->map(fn (Venue $v) => [
                'id' => $v->public_id,
                'name' => $v->name_en,
                'slug' => $v->slug,
                'status' => $v->status,
                'plan' => $v->subscription?->plan?->name_en,
                'branches' => $v->branches()->count(),
            ])->all();
    }
}
