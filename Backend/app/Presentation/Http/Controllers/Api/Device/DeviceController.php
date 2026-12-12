<?php

namespace App\Presentation\Http\Controllers\Api\Device;

use App\Business\Services\DeviceBootstrapService;
use App\Business\Services\PairingService;
use App\Business\Services\ShiftService;
use App\Data\Models\Device;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DeviceController extends Controller
{
    public function __construct(
        private readonly PairingService $pairing,
        private readonly DeviceBootstrapService $bootstrap,
        private readonly ShiftService $shifts,
    ) {
    }

    public function pair(Request $request): JsonResponse
    {
        $data = $request->validate([
            'code' => ['required', 'string', 'size:6'],
            'name' => ['required', 'string', 'max:80'],
            'platform' => ['required', 'in:android,ipados'],
            'model' => ['nullable', 'string', 'max:80'],
            'app_version' => ['nullable', 'string', 'max:20'],
            'fcm_token' => ['nullable', 'string', 'max:255'],
        ]);

        return response()->json($this->pairing->pair(
            $data['code'],
            $data['name'],
            $data['platform'],
            $data['model'] ?? null,
            $data['app_version'] ?? null,
            $data['fcm_token'] ?? null,
        ), 201);
    }

    public function bootstrap(Request $request): JsonResponse
    {
        return response()->json($this->bootstrap->bootstrap($this->device($request)));
    }

    public function heartbeat(Request $request): JsonResponse
    {
        $data = $request->validate([
            'app_version' => ['nullable', 'string', 'max:20'],
            'battery' => ['nullable', 'integer', 'between:0,100'],
        ]);

        return response()->json($this->bootstrap->heartbeat($this->device($request), $data));
    }

    public function updateFcmToken(Request $request): JsonResponse
    {
        $data = $request->validate(['fcm_token' => ['required', 'string', 'max:255']]);
        $this->bootstrap->updateFcmToken($this->device($request), $data['fcm_token']);

        return response()->json(null, 204);
    }

    public function staff(Request $request): JsonResponse
    {
        return response()->json(['data' => $this->shifts->listStaff($this->device($request))]);
    }

    public function startShift(Request $request): JsonResponse
    {
        $data = $request->validate([
            'staff_id' => ['required', 'string', 'max:40'],
            'pin' => ['required', 'string', 'regex:/^[0-9]{4}$/'],
        ]);

        return response()->json($this->shifts->startShift($this->device($request), $data['staff_id'], $data['pin']), 201);
    }

    public function endShift(Request $request): JsonResponse
    {
        $this->shifts->endShift($this->device($request));

        return response()->json(null, 204);
    }

    private function device(Request $request): Device
    {
        return $request->attributes->get('device');
    }
}
