<?php

namespace App\Presentation\Http\Controllers\Api\Owner;

use App\Business\Services\BranchService;
use App\Business\Services\BrandingService;
use App\Business\Services\DeviceAdminService;
use App\Business\Services\OrderHistoryService;
use App\Business\Services\OverviewService;
use App\Business\Services\PairingService;
use App\Business\Services\SettingsService;
use App\Business\Services\StaffAdminService;
use App\Business\Services\SubscriptionService;
use App\Business\Services\WalletService;
use App\Data\Models\Venue;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class OwnerDashboardController extends Controller
{
    public function __construct(
        private readonly OverviewService $overview,
        private readonly OrderHistoryService $orders,
        private readonly BranchService $branches,
        private readonly SettingsService $settings,
        private readonly BrandingService $branding,
        private readonly WalletService $wallet,
        private readonly SubscriptionService $subscription,
        private readonly StaffAdminService $staff,
        private readonly DeviceAdminService $devices,
    ) {
    }

    private function venue(Request $request): Venue
    {
        /** @var Venue $venue */
        $venue = $request->attributes->get('venue') ?? $request->user()->venues()->firstOrFail();

        return $venue;
    }

    public function overview(Request $request)
    {
        return response()->json($this->overview->get($this->venue($request), $request->query('date')));
    }

    public function orderHistory(Request $request)
    {
        $paginator = $this->orders->list($this->venue($request), $request->all());

        return response()->json([
            'data' => collect($paginator->items())->map(fn ($order) => $this->orders->transform($order))->values(),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'total' => $paginator->total(),
            ],
        ]);
    }

    public function branches(Request $request)
    {
        return response()->json($this->branches->list($this->venue($request)));
    }

    public function storeBranch(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'location' => ['nullable', 'string', 'max:255'],
            'city' => ['nullable', 'string', 'max:80'],
            'code' => ['nullable', 'string', 'max:32'],
        ]);

        $branch = $this->branches->create($this->venue($request), $data);

        return response()->json(['id' => $branch->public_id, 'name' => $branch->name_en], 201);
    }

    public function storePairingCode(Request $request, PairingService $pairing)
    {
        $data = $request->validate([
            'branch_id' => ['nullable', 'string', 'size:26'],
        ]);

        return response()->json(
            $pairing->generateCode($this->venue($request), $data['branch_id'] ?? null, $request->user()),
            201
        );
    }

    public function settings(Request $request)
    {
        return response()->json($this->settings->get($this->venue($request)));
    }

    public function updateSettings(Request $request)
    {
        return response()->json($this->settings->update($this->venue($request), $request->all()));
    }

    public function branding(Request $request)
    {
        return response()->json($this->branding->get($this->venue($request)));
    }

    public function updateBranding(Request $request)
    {
        $data = $request->validate([
            'cafe_name' => ['sometimes', 'string', 'max:120'],
            'arabic_name' => ['nullable', 'string', 'max:120'],
            'brand_color' => ['sometimes', 'string', 'max:7'],
            'show_powered_by' => ['sometimes', 'boolean'],
        ]);

        return response()->json($this->branding->update($this->venue($request), $data));
    }

    public function staff(Request $request)
    {
        return response()->json(['data' => $this->staff->list($this->venue($request))]);
    }

    public function storeStaff(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'role' => ['required', 'in:barista,shift_manager'],
            'pin' => ['required', 'string', 'regex:/^[0-9]{4}$/'],
            'all_branches' => ['sometimes', 'boolean'],
            'branch_ids' => ['sometimes', 'array'],
            'branch_ids.*' => ['string', 'size:26'],
        ]);

        return response()->json($this->staff->create($this->venue($request), $data), 201);
    }

    public function updateStaff(Request $request, string $staff)
    {
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:120'],
            'role' => ['sometimes', 'in:barista,shift_manager'],
            'pin' => ['nullable', 'string', 'regex:/^[0-9]{4}$/'],
            'is_active' => ['sometimes', 'boolean'],
            'all_branches' => ['sometimes', 'boolean'],
            'branch_ids' => ['sometimes', 'array'],
            'branch_ids.*' => ['string', 'size:26'],
        ]);

        return response()->json($this->staff->update($this->venue($request), $staff, $data));
    }

    public function destroyStaff(Request $request, string $staff)
    {
        $this->staff->delete($this->venue($request), $staff);

        return response()->json(null, 204);
    }

    public function devices(Request $request)
    {
        return response()->json(['data' => $this->devices->list($this->venue($request))]);
    }

    public function unpairDevice(Request $request, string $device)
    {
        return response()->json($this->devices->unpair($this->venue($request), $device));
    }

    public function uploadLogo(Request $request)
    {
        $request->validate([
            'logo' => ['required', 'file', 'mimes:png,jpg,jpeg,webp,svg', 'max:2048'],
        ]);

        return response()->json($this->branding->uploadLogo($this->venue($request), $request->file('logo')));
    }

    public function wallet(Request $request)
    {
        return response()->json($this->wallet->get($this->venue($request)));
    }

    public function updateWallet(Request $request)
    {
        return response()->json($this->wallet->update($this->venue($request), $request->all()));
    }

    public function subscription(Request $request)
    {
        return response()->json($this->subscription->get($this->venue($request)));
    }
}
