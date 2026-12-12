<?php

namespace App\Presentation\Http\Controllers\Api\Customer;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Log;

/**
 * Apple Wallet web service + webhooks. Accept-only stubs until pass signing / gateways are wired.
 */
class WalletStubController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        Log::info('nad.wallet.stub: apple register', ['serial' => $request->route('serialNumber')]);

        return response()->json(null, 201);
    }

    public function unregister(Request $request): JsonResponse
    {
        Log::info('nad.wallet.stub: apple unregister', ['serial' => $request->route('serialNumber')]);

        return response()->json(null, 200);
    }

    public function updatedPasses(): Response
    {
        return response()->noContent(); // 204: nothing updated
    }

    public function latestPass(): JsonResponse
    {
        return response()->json(['message' => 'Apple pass signing is not configured yet.', 'code' => 'not_implemented'], 501);
    }

    public function log(Request $request): JsonResponse
    {
        Log::info('nad.wallet.stub: apple log', ['logs' => $request->input('logs', [])]);

        return response()->json(null, 200);
    }

    public function googleCallback(Request $request): JsonResponse
    {
        Log::info('nad.wallet.stub: google callback');

        return response()->json(['accepted' => true]);
    }

    public function paymentWebhook(Request $request, string $gateway): JsonResponse
    {
        Log::info('nad.webhook.stub: payment', ['gateway' => $gateway]);

        return response()->json(['accepted' => true]);
    }
}
