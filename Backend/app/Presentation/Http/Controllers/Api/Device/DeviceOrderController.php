<?php

namespace App\Presentation\Http\Controllers\Api\Device;

use App\Business\Services\DeviceOrderService;
use App\Business\Services\IdempotencyService;
use App\Data\Models\Device;
use App\Data\Models\Shift;
use App\Http\Controllers\Controller;
use Closure;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class DeviceOrderController extends Controller
{
    public function __construct(
        private readonly DeviceOrderService $orders,
        private readonly IdempotencyService $idempotency,
    ) {
    }

    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'scope' => ['nullable', 'in:active,today'],
            'status' => ['nullable', 'in:waiting,called,completed,cancelled'],
            'q' => ['nullable', 'string', 'max:8'],
        ]);

        return response()->json($this->orders->list($this->device($request), $filters));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'number' => ['nullable', 'string', 'regex:/^[0-9A-Za-z]{1,8}$/'],
            'next' => ['nullable', 'boolean'],
            'occurred_at' => ['nullable', 'date'],
        ]);

        if (empty($data['next']) && empty($data['number'])) {
            throw ValidationException::withMessages(['number' => ['Send either a number or next: true.']]);
        }
        if (! empty($data['next']) && ! empty($data['number'])) {
            throw ValidationException::withMessages(['number' => ['Send either a number or next, not both.']]);
        }

        return $this->idempotent($request, fn () => $this->orders->create($this->device($request), $this->shift($request), $data));
    }

    public function show(Request $request, string $order): JsonResponse
    {
        return response()->json($this->orders->get($this->device($request), $order));
    }

    public function qr(Request $request, string $order): JsonResponse
    {
        return response()->json($this->orders->reissueQr($this->device($request), $this->shift($request), $order));
    }

    public function call(Request $request, string $order): JsonResponse
    {
        $data = $this->actionBody($request);

        return $this->idempotent($request, fn () => [200, $this->orders->call($this->device($request), $this->shift($request), $order, $data)]);
    }

    public function complete(Request $request, string $order): JsonResponse
    {
        $data = $this->actionBody($request);

        return $this->idempotent($request, fn () => [200, $this->orders->complete($this->device($request), $this->shift($request), $order, $data)]);
    }

    public function cancel(Request $request, string $order): JsonResponse
    {
        $data = $this->actionBody($request) + $request->validate([
            'reason' => ['nullable', 'in:wrong_number,customer_left,duplicate,other'],
        ]);

        return $this->idempotent($request, fn () => [200, $this->orders->cancel($this->device($request), $this->shift($request), $order, $data)]);
    }

    public function reopen(Request $request, string $order): JsonResponse
    {
        return $this->idempotent($request, fn () => [200, $this->orders->reopen($this->device($request), $this->shift($request), $order)]);
    }

    public function linkCard(Request $request, string $order): JsonResponse
    {
        $data = $request->validate(['serial' => ['required', 'string', 'max:32']]);

        return response()->json($this->orders->linkCard($this->device($request), $this->shift($request), $order, $data['serial']));
    }

    public function testAlert(Request $request): JsonResponse
    {
        return response()->json($this->orders->testAlert($this->device($request), $this->shift($request)), 201);
    }

    // ------------------------------------------------------------------

    private function actionBody(Request $request): array
    {
        return $request->validate(['occurred_at' => ['nullable', 'date']]);
    }

    /** @param Closure(): array{0:int,1:mixed} $callback */
    private function idempotent(Request $request, Closure $callback): JsonResponse
    {
        [$status, $body, $replayed] = $this->idempotency->run(
            $this->device($request),
            $request->header('Idempotency-Key'),
            $request->path(),
            $callback,
        );

        return response()->json($body, $status, $replayed ? ['Idempotent-Replayed' => 'true'] : []);
    }

    private function device(Request $request): Device
    {
        return $request->attributes->get('device');
    }

    private function shift(Request $request): ?Shift
    {
        return $request->attributes->get('shift');
    }
}
