<?php

namespace App\Business\Services;

use App\Data\Models\Order;
use App\Data\Models\Venue;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class OrderHistoryService
{
    public function list(Venue $venue, array $filters = []): LengthAwarePaginator
    {
        $query = Order::query()
            ->with(['branch', 'events.staff', 'createdByStaff', 'customers'])
            ->where('venue_id', $venue->id)
            ->orderByDesc('created_at');

        if (! empty($filters['from'])) {
            $query->whereDate('business_date', '>=', $filters['from']);
        }
        if (! empty($filters['to'])) {
            $query->whereDate('business_date', '<=', $filters['to']);
        }
        if (! empty($filters['branch_id'])) {
            $query->whereHas('branch', fn ($q) => $q->where('public_id', $filters['branch_id']));
        }
        if (! empty($filters['status']) && $filters['status'] !== 'All') {
            $status = strtolower($filters['status']);
            if ($status === 'canceled') {
                $status = 'cancelled';
            }
            $query->where('status', $status);
        }
        if (! empty($filters['order_query'])) {
            $q = strtoupper(ltrim($filters['order_query'], '#'));
            $query->where('number', 'like', "%{$q}%");
        }
        if (($filters['phone'] ?? 'Any') === 'Linked') {
            $query->whereNotNull('linked_at');
        } elseif (($filters['phone'] ?? 'Any') === 'Not linked') {
            $query->whereNull('linked_at');
        }

        return $query->paginate((int) ($filters['per_page'] ?? 25));
    }

    public function transform(Order $order): array
    {
        $wait = null;
        $pickup = null;
        if ($order->first_called_at && $order->created_at) {
            $wait = $order->created_at->diffInSeconds($order->first_called_at);
        }
        if ($order->completed_at && $order->last_called_at) {
            $pickup = $order->last_called_at->diffInSeconds($order->completed_at);
        }

        $statusMap = [
            'completed' => 'Completed',
            'called' => 'Called',
            'cancelled' => 'Canceled',
            'waiting' => 'Called',
        ];

        return [
            'id' => $order->number,
            'public_id' => $order->public_id,
            'date' => optional($order->business_date)->format('j M'),
            'full_date' => optional($order->business_date)->format('D, j M Y'),
            'wait' => $wait !== null ? intdiv($wait, 60).'m' : '—',
            'pickup' => $pickup !== null ? intdiv($pickup, 60).'m' : '—',
            'wait_full' => $wait !== null ? sprintf('%dm %02ds', intdiv($wait, 60), $wait % 60) : '—',
            'pickup_full' => $pickup !== null ? sprintf('%dm %02ds', intdiv($pickup, 60), $pickup % 60) : '—',
            'calls' => (int) $order->call_count,
            'status' => $statusMap[$order->status] ?? ucfirst($order->status),
            'branch' => $order->branch?->name_en ?? 'Branch',
            'added_by' => $order->createdByStaff?->name ?? 'Staff',
            'phone_linked' => (bool) $order->linked_at,
            'note' => $order->call_count >= 2 && ! $order->linked_at
                ? 'No phone was linked, so the barista called it out twice.'
                : null,
            'timeline' => $order->events->sortBy('occurred_at')->values()->map(function ($event) {
                $tone = match ($event->type) {
                    'created' => 'dark',
                    'called', 'called_again' => 'amber',
                    'completed', 'auto_completed' => 'green',
                    'cancelled' => 'red',
                    default => 'muted',
                };
                $label = match ($event->type) {
                    'created' => 'Added',
                    'qr_shown' => 'QR shown',
                    'linked' => 'Phone linked',
                    'called' => 'Called',
                    'called_again' => 'Called again',
                    'completed' => 'Completed',
                    'auto_completed' => 'Completed',
                    'cancelled' => 'Canceled',
                    'reopened' => 'Reopened',
                    default => ucfirst(str_replace('_', ' ', $event->type)),
                };

                return [
                    'id' => (string) $event->id,
                    'label' => $label,
                    'time' => optional($event->occurred_at)->format('H:i:s'),
                    'detail' => $event->staff?->name ? 'by '.$event->staff->name : ($event->meta['detail'] ?? ''),
                    'tone' => $tone,
                ];
            })->all(),
        ];
    }
}
