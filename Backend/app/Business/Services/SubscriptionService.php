<?php

namespace App\Business\Services;

use App\Data\Models\Plan;
use App\Data\Models\Venue;

class SubscriptionService
{
    public function get(Venue $venue): array
    {
        $subscription = $venue->subscription()->with(['plan', 'pendingPlan'])->first();
        $plans = Plan::query()->where('is_active', true)->orderBy('sort')->get();
        $invoices = $venue->invoices()->orderByDesc('id')->limit(20)->get();

        return [
            'plans' => $plans->map(fn (Plan $plan) => [
                'id' => $plan->code,
                'name' => $plan->name_en,
                'price' => 'AED '.number_format((float) $plan->price_per_branch_year, 0),
                'unit' => '/ branch / year',
                'current' => $subscription?->plan_id === $plan->id,
                'features' => $plan->code === 'basic'
                    ? [
                        'Unlimited orders and alerts',
                        'Customer screen with NAD logo',
                        'Wallet card in NAD design',
                        'Dashboard and order history',
                    ]
                    : [
                        'Everything in Basic',
                        'Your logo, name and colour on customer screens',
                        'Wallet card in your brand',
                        'Custom welcome message',
                    ],
                'cta' => $subscription?->plan_id === $plan->id ? 'Add a Branch' : 'Switch at renewal',
                'cta_tone' => $subscription?->plan_id === $plan->id ? 'primary' : 'outline',
            ])->values(),
            'invoices' => $invoices->map(fn ($invoice) => [
                'id' => $invoice->number,
                'date' => optional($invoice->issued_at ?? $invoice->period_start)->format('j M Y'),
                'plan' => $subscription?->plan?->name_en ?? 'Branded',
                'branches' => (int) $invoice->branches,
                'amount' => 'AED '.number_format((float) $invoice->total, 0),
                'status' => ucfirst($invoice->status === 'paid' ? 'Paid' : $invoice->status),
            ])->values(),
            'payment' => [
                'label' => 'Card ending •••• 4242',
                'hint' => 'charged yearly',
            ],
            'subscription' => [
                'status' => $subscription?->status,
                'branches_allowed' => $subscription?->branches_allowed,
                'ends_on' => optional($subscription?->ends_on)->toDateString(),
            ],
        ];
    }
}
