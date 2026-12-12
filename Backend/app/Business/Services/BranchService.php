<?php

namespace App\Business\Services;

use App\Data\Models\Branch;
use App\Data\Models\Venue;
use Illuminate\Support\Str;

class BranchService
{
    public function list(Venue $venue): array
    {
        $subscription = $venue->subscription()->with('plan')->first();

        $branches = $venue->branches()->orderBy('id')->get();

        return [
            'summary' => [
                'plan_name' => ($subscription?->plan?->name_en ?? 'Branded').' Plan',
                'plan_price' => 'AED '.number_format((float) ($subscription?->plan?->price_per_branch_year ?? 2900), 0),
                'plan_unit' => '/branch /year',
                'active_branches' => $branches->where('status', 'active')->count(),
                'next_renewal' => optional($subscription?->ends_on)->format('M j, Y'),
                'price_per_branch' => (float) ($subscription?->plan?->price_per_branch_year ?? 2400),
                'branches_allowed' => (int) ($subscription?->branches_allowed ?? 1),
            ],
            'branches' => $branches->map(fn (Branch $b) => [
                'id' => $b->public_id,
                'name' => $b->name_en,
                'location' => trim(($b->city ?? '').', UAE', ', '),
                'subscription' => $subscription?->plan?->name_en ?? 'Branded',
                'code' => '#'.strtoupper(substr($b->public_id, -5)),
                'renews_on' => optional($subscription?->ends_on)->format('M j, Y'),
                'status' => $b->status,
            ])->values(),
        ];
    }

    public function create(Venue $venue, array $data): Branch
    {
        $subscription = $venue->subscription;
        $activeCount = $venue->branches()->where('status', 'active')->count();
        if ($subscription && $activeCount >= $subscription->branches_allowed) {
            abort(422, 'Branch limit reached for current subscription.');
        }

        return $venue->branches()->create([
            'public_id' => (string) Str::ulid(),
            'name_en' => $data['name'],
            'name_ar' => $data['name_ar'] ?? null,
            'address' => $data['location'] ?? null,
            'city' => $data['city'] ?? 'Dubai',
            'status' => 'active',
            'next_order_number' => 1,
            'current_business_date' => now('Asia/Dubai')->toDateString(),
        ]);
    }
}
