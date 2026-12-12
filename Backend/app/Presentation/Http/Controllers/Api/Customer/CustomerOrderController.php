<?php

namespace App\Presentation\Http\Controllers\Api\Customer;

use App\Business\Services\CustomerOrderService;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CustomerOrderController extends Controller
{
    public function __construct(private readonly CustomerOrderService $customers)
    {
    }

    public function config(): JsonResponse
    {
        return response()->json($this->customers->config());
    }

    public function show(Request $request, string $token): JsonResponse
    {
        return response()->json($this->customers->getOrder(
            $token,
            $request->header('X-Customer-Key'),
            $request->getPreferredLanguage(['en', 'ar']),
        ));
    }

    public function link(Request $request, string $token): JsonResponse
    {
        $data = $request->validate([
            'platform' => ['required', 'in:ios,android,web'],
            'locale' => ['nullable', 'in:en,ar'],
        ]);

        return response()->json($this->customers->linkPhone(
            $token,
            $data['platform'],
            $data['locale'] ?? null,
            $request->header('X-Customer-Key'),
        ));
    }

    public function pushTargets(Request $request, string $token): JsonResponse
    {
        $channel = $request->input('channel');

        $rules = ['channel' => ['required', Rule::in(['apns', 'live_activity', 'web_push'])]];
        if ($channel === 'web_push') {
            $rules += [
                'endpoint' => ['required', 'url', 'max:1024'],
                'keys' => ['required', 'array'],
                'keys.p256dh' => ['required', 'string', 'max:255'],
                'keys.auth' => ['required', 'string', 'max:255'],
            ];
        } else {
            $rules += [
                'token' => ['required', 'string', 'max:255'],
                'environment' => ['required', 'in:sandbox,production'],
            ];
        }

        $data = $request->validate($rules);
        $this->customers->addPushTarget($token, $request->header('X-Customer-Key'), $data);

        return response()->json(['saved' => true], 201);
    }

    public function wallet(Request $request, string $token): JsonResponse
    {
        $data = $request->validate(['platform' => ['required', 'in:apple,google']]);

        return response()->json($this->customers->getWalletCard($token, $request->header('X-Customer-Key'), $data['platform']));
    }

    public function broadcastingAuth(Request $request): JsonResponse
    {
        $data = $request->validate([
            'socket_id' => ['required', 'string'],
            'channel_name' => ['required', 'string'],
        ]);

        return response()->json($this->customers->authorizeChannel(
            (string) $request->header('X-Order-Token'),
            $data['channel_name'],
            $data['socket_id'],
        ));
    }

    /** Stub: Apple pass signing is not implemented. */
    public function pkpass(string $serial): JsonResponse
    {
        return response()->json([
            'message' => 'Apple pass signing is not configured yet.',
            'code' => 'not_implemented',
        ], 501);
    }
}
