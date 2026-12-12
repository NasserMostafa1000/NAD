<?php

namespace App\Business\Services;

use App\Business\Exceptions\ApiException;
use App\Data\Models\Branch;
use App\Data\Models\Order;
use App\Data\Models\Venue;

class DisplayService
{
    public function __construct(
        private readonly BranchClockService $clock,
        private readonly DeviceOrderService $orders,
        private readonly DeviceBootstrapService $bootstrap,
    ) {
    }

    /**
     * Path B customer screen payload for a branch (public, polled).
     */
    public function live(string $branchPublicId): array
    {
        /** @var Branch|null $branch */
        $branch = Branch::query()
            ->with(['venue.settings', 'venue.subscription.plan'])
            ->where('public_id', $branchPublicId)
            ->whereNull('deleted_at')
            ->first();

        if (! $branch || $branch->status !== 'active') {
            throw ApiException::make('not_found', 'Branch not found.', 404);
        }

        /** @var Venue $venue */
        $venue = $branch->venue;
        $branded = (bool) $venue->subscription?->plan?->custom_branding;
        $branding = $this->bootstrap->branding($venue, $branded);
        $today = $this->clock->businessDate($branch);

        // Path B: newest active order by id (stable vs demo seed timestamps).
        $order = Order::query()
            ->where('branch_id', $branch->id)
            ->where('business_date', $today)
            ->whereIn('status', ['waiting', 'called'])
            ->orderByDesc('id')
            ->first();

        if (! $order) {
            return [
                'state' => 'idle',
                'branch_name' => $branch->name_en,
                'branding' => $branding,
                'order' => null,
            ];
        }

        $qr = $this->orders->cachedQr($order);
        if (! $qr) {
            [$qr] = $this->orders->issueToken($order, $branch);
        }

        return [
            'state' => 'showing',
            'branch_name' => $branch->name_en,
            'branding' => $branding,
            'order' => [
                'id' => $order->public_id,
                'number' => $order->number,
                'status' => $order->status,
                'call_count' => (int) $order->call_count,
                'qr' => $qr,
            ],
        ];
    }
}
