<?php

namespace App\Business\Services;

use App\Data\Models\DailyBranchStat;
use App\Data\Models\Order;
use App\Data\Models\Venue;
use Carbon\Carbon;
use Illuminate\Support\Collection;

class OverviewService
{
    public function get(Venue $venue, ?string $date = null): array
    {
        $day = $date ? Carbon::parse($date)->toDateString() : Carbon::today()->toDateString();
        $branchIds = $venue->branches()->pluck('id');

        $stats = DailyBranchStat::query()
            ->where('venue_id', $venue->id)
            ->where('date', $day)
            ->get();

        $ordersToday = Order::query()
            ->where('venue_id', $venue->id)
            ->whereDate('business_date', $day)
            ->get();

        $completed = $ordersToday->where('status', 'completed');
        $cancelled = $ordersToday->where('status', 'cancelled');
        $active = $ordersToday->whereIn('status', ['waiting', 'called']);
        $linked = $ordersToday->whereNotNull('linked_at');
        $calledAgain = $ordersToday->where('call_count', '>', 1);

        $waitSamples = $completed->filter(fn ($o) => $o->first_called_at && $o->created_at);
        $avgWaitSeconds = $waitSamples->avg(fn ($o) => $o->created_at->diffInSeconds($o->first_called_at)) ?? 0;

        $pickupSamples = $completed->filter(fn ($o) => $o->completed_at && $o->last_called_at);
        $avgPickupSeconds = $pickupSamples->avg(fn ($o) => $o->last_called_at->diffInSeconds($o->completed_at)) ?? 0;

        $total = max(1, $ordersToday->count());
        $ios = 0;
        $android = 0;
        // Prefer daily stats aggregates when present
        if ($stats->isNotEmpty()) {
            $ios = (int) $stats->sum('ios_count');
            $android = (int) $stats->sum('android_count');
            $walletCards = (int) $stats->sum('wallet_cards_added');
            $ordersByHour = $this->mergeHourMaps($stats->pluck('orders_by_hour'));
        } else {
            $ios = $ordersToday->filter(
                fn ($o) => $o->customers()->wherePivot('platform', 'ios')->exists()
            )->count();
            $android = $ordersToday->filter(
                fn ($o) => $o->customers()->wherePivotIn('platform', ['android', 'web'])->exists()
            )->count();
            $walletCards = 0;
            $ordersByHour = $this->buildHourMapFromOrders($ordersToday);
        }

        $nonePhone = max(0, $ordersToday->count() - $linked->count());

        return [
            'date' => $day,
            'stats' => [
                ['id' => 'orders', 'label' => 'Orders', 'value' => (string) $ordersToday->count(), 'hint' => 'All branches', 'tone' => 'red', 'icon' => 'bag'],
                ['id' => 'wait', 'label' => 'Avg wait', 'value' => $this->formatDuration((int) $avgWaitSeconds), 'hint' => 'Added → called', 'tone' => 'green', 'icon' => 'timer'],
                ['id' => 'pickup', 'label' => 'Avg pickup', 'value' => $this->formatDuration((int) $avgPickupSeconds), 'hint' => 'Called → collected', 'tone' => 'green', 'icon' => 'cup'],
                ['id' => 'again', 'label' => 'Called again', 'value' => round(($calledAgain->count() / $total) * 100).'%', 'hint' => $calledAgain->count().' orders', 'tone' => 'red', 'icon' => 'refresh'],
                ['id' => 'canceled', 'label' => 'Canceled', 'value' => (string) $cancelled->count(), 'hint' => 'Left at store', 'tone' => 'red', 'icon' => 'x'],
                ['id' => 'phone', 'label' => 'Phone linked', 'value' => round(($linked->count() / $total) * 100).'%', 'hint' => $linked->count().' orders', 'tone' => 'red', 'icon' => 'phone'],
                ['id' => 'wallet', 'label' => 'New Wallet cards', 'value' => (string) ($walletCards ?? 0), 'hint' => round((($walletCards ?? 0) / $total) * 100).'% of orders', 'tone' => 'red', 'icon' => 'card'],
            ],
            'orders_by_hour' => collect($ordersByHour)->map(fn ($value, $hour) => [
                'hour' => $this->formatHourLabel((int) $hour),
                'short' => $this->formatHourShort((int) $hour),
                'value' => (int) $value,
            ])->values(),
            'outcomes' => [
                ['label' => 'Completed', 'value' => (int) round(($completed->count() / $total) * 100), 'tone' => 'brand'],
                ['label' => 'Canceled', 'value' => (int) round(($cancelled->count() / $total) * 100), 'tone' => 'muted'],
                ['label' => 'Still active', 'value' => (int) round(($active->count() / $total) * 100), 'tone' => 'muted'],
            ],
            'phones' => [
                ['id' => 'iphone', 'label' => 'iPhone (App Clip)', 'count' => $ios, 'value' => (int) round(($ios / $total) * 100)],
                ['id' => 'android', 'label' => 'Android (web page)', 'count' => $android ?? 0, 'value' => (int) round((($android ?? 0) / $total) * 100)],
                ['id' => 'none', 'label' => 'No phone linked', 'count' => $nonePhone, 'value' => (int) round(($nonePhone / $total) * 100)],
            ],
            'branch_ids' => $branchIds,
        ];
    }

    private function formatDuration(int $seconds): string
    {
        $m = intdiv(max(0, $seconds), 60);
        $s = max(0, $seconds) % 60;

        return sprintf('%dm %02ds', $m, $s);
    }

    private function formatHourLabel(int $hour): string
    {
        $suffix = $hour >= 12 ? 'PM' : 'AM';
        $h = $hour % 12;
        if ($h === 0) {
            $h = 12;
        }

        return $h.' '.$suffix;
    }

    private function formatHourShort(int $hour): string
    {
        $suffix = $hour >= 12 ? 'p' : 'a';
        $h = $hour % 12;
        if ($h === 0) {
            $h = 12;
        }

        return $h.$suffix;
    }

    private function mergeHourMaps(Collection $maps): array
    {
        $out = [];
        foreach ($maps as $map) {
            foreach (($map ?? []) as $hour => $count) {
                $out[(string) $hour] = ($out[(string) $hour] ?? 0) + (int) $count;
            }
        }
        ksort($out, SORT_NUMERIC);

        return $out;
    }

    private function buildHourMapFromOrders(Collection $orders): array
    {
        $map = [];
        foreach ($orders as $order) {
            $hour = (int) optional($order->created_at)->timezone('Asia/Dubai')->format('G');
            $map[(string) $hour] = ($map[(string) $hour] ?? 0) + 1;
        }
        ksort($map, SORT_NUMERIC);

        return $map;
    }
}
