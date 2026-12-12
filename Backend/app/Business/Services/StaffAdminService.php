<?php

namespace App\Business\Services;

use App\Business\Exceptions\ApiException;
use App\Business\Support\Time;
use App\Data\Models\Branch;
use App\Data\Models\Staff;
use App\Data\Models\Venue;
use Illuminate\Support\Facades\Hash;

/**
 * Owner-side management of tablet staff (baristas / shift managers).
 */
class StaffAdminService
{
    public function list(Venue $venue): array
    {
        return Staff::query()
            ->where('venue_id', $venue->id)
            ->orderByDesc('is_active')
            ->orderBy('name')
            ->orderBy('id')
            ->get()
            ->map(fn (Staff $s) => $this->present($s))
            ->values()
            ->all();
    }

    /**
     * @param  array{name: string, role: string, pin: string, all_branches?: bool, branch_ids?: array<int, string>}  $data
     */
    public function create(Venue $venue, array $data): array
    {
        $allBranches = (bool) ($data['all_branches'] ?? true);

        $staff = Staff::query()->create([
            'venue_id' => $venue->id,
            'name' => trim($data['name']),
            'role' => $data['role'],
            'pin_hash' => Hash::make((string) $data['pin']),
            'all_branches' => $allBranches,
            'is_active' => true,
            'failed_pin_attempts' => 0,
            'locked_until' => null,
        ]);

        $this->syncBranches($venue, $staff, $allBranches, $data['branch_ids'] ?? null);

        return $this->present($staff->fresh());
    }

    /**
     * @param  array{name?: string, role?: string, pin?: string|null, is_active?: bool, all_branches?: bool, branch_ids?: array<int, string>}  $data
     */
    public function update(Venue $venue, string $staffId, array $data): array
    {
        $staff = $this->find($venue, $staffId);

        if (array_key_exists('name', $data)) {
            $staff->name = trim($data['name']);
        }
        if (array_key_exists('role', $data)) {
            $staff->role = $data['role'];
        }
        if (! empty($data['pin'])) {
            $staff->pin_hash = Hash::make((string) $data['pin']);
            $staff->failed_pin_attempts = 0;
            $staff->locked_until = null;
        }
        if (array_key_exists('is_active', $data)) {
            $staff->is_active = (bool) $data['is_active'];
        }
        if (array_key_exists('all_branches', $data)) {
            $staff->all_branches = (bool) $data['all_branches'];
        }

        $staff->save();

        if (array_key_exists('all_branches', $data) || array_key_exists('branch_ids', $data)) {
            $this->syncBranches($venue, $staff, (bool) $staff->all_branches, $data['branch_ids'] ?? null);
        }

        return $this->present($staff->fresh());
    }

    /** Soft-delete: staff disappears from lists and can no longer start shifts. */
    public function delete(Venue $venue, string $staffId): void
    {
        $staff = $this->find($venue, $staffId);
        $staff->forceFill(['is_active' => false])->save();
        $staff->delete();
    }

    public function present(Staff $staff): array
    {
        return [
            'id' => $staff->apiId(),
            'name' => $staff->name,
            'role' => $staff->role,
            'is_active' => (bool) $staff->is_active,
            'all_branches' => (bool) $staff->all_branches,
            'locked_until' => $staff->locked_until && $staff->locked_until->isFuture()
                ? Time::iso($staff->locked_until)
                : null,
        ];
    }

    private function find(Venue $venue, string $staffId): Staff
    {
        $id = Staff::idFromApi($staffId);
        $staff = $id === null ? null : Staff::query()
            ->where('venue_id', $venue->id)
            ->where('id', $id)
            ->first();

        if (! $staff) {
            throw ApiException::make('not_found', 'Staff member not found.', 404);
        }

        return $staff;
    }

    /** @param  array<int, string>|null  $branchPublicIds */
    private function syncBranches(Venue $venue, Staff $staff, bool $allBranches, ?array $branchPublicIds): void
    {
        if ($allBranches) {
            $staff->branches()->sync([]);

            return;
        }

        if ($branchPublicIds === null) {
            return;
        }

        $ids = Branch::query()
            ->where('venue_id', $venue->id)
            ->whereIn('public_id', $branchPublicIds)
            ->pluck('id')
            ->all();

        $staff->branches()->sync($ids);
    }
}
