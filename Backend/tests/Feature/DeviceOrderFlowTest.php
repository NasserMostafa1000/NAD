<?php

namespace Tests\Feature;

use App\Data\Models\Staff;
use Tests\TestCase;

class DeviceOrderFlowTest extends TestCase
{
    public function test_pair_shift_create_call_complete_and_customer_order(): void
    {
        $code = config('nad.demo.pairing_code');

        $pair = $this->postJson('/api/v1/device/pair', [
            'code' => $code,
            'name' => 'PHPUnit tablet',
            'platform' => 'android',
            'model' => 'Test',
            'app_version' => '1.0.0-test',
        ]);

        $pair->assertCreated()
            ->assertJsonStructure(['token', 'device', 'bootstrap']);

        $deviceToken = $pair->json('token');

        $this->withToken($deviceToken)
            ->getJson('/api/v1/device/bootstrap')
            ->assertOk()
            ->assertJsonStructure(['device', 'venue', 'branch', 'staff']);

        $staff = Staff::query()
            ->where('name', config('nad.demo.staff_manager_name'))
            ->firstOrFail();

        $this->withToken($deviceToken)
            ->postJson('/api/v1/device/shifts', [
                'staff_id' => (string) $staff->id,
                'pin' => config('nad.demo.staff_pin'),
            ])
            ->assertCreated();

        $create = $this->withToken($deviceToken)
            ->withHeader('Idempotency-Key', (string) \Illuminate\Support\Str::uuid())
            ->postJson('/api/v1/device/orders', ['next' => true]);

        $create->assertCreated()
            ->assertJsonStructure(['id', 'number', 'status', 'qr' => ['url', 'expires_at']]);

        $orderId = $create->json('id');
        $qrUrl = $create->json('qr.url');
        $this->assertNotEmpty($qrUrl);

        $token = basename(parse_url($qrUrl, PHP_URL_PATH) ?: '');

        $this->withToken($deviceToken)
            ->withHeader('Idempotency-Key', (string) \Illuminate\Support\Str::uuid())
            ->postJson("/api/v1/device/orders/{$orderId}/call")
            ->assertOk()
            ->assertJsonPath('status', 'called');

        $this->withToken($deviceToken)
            ->withHeader('Idempotency-Key', (string) \Illuminate\Support\Str::uuid())
            ->postJson("/api/v1/device/orders/{$orderId}/complete")
            ->assertOk()
            ->assertJsonPath('status', 'completed');

        if (strlen($token) === 22) {
            $this->getJson("/api/v1/c/orders/{$token}")
                ->assertOk()
                ->assertJsonStructure(['id', 'number', 'status', 'branding']);
        }

        $this->withToken($deviceToken)
            ->postJson('/api/v1/device/pair', [
                'code' => $code,
                'name' => 'reuse',
                'platform' => 'android',
            ])
            ->assertStatus(410);
    }

    public function test_order_mutations_require_open_shift(): void
    {
        // Fresh pairing code after previous test used it — reseed already ran in setUp.
        $pair = $this->postJson('/api/v1/device/pair', [
            'code' => config('nad.demo.pairing_code'),
            'name' => 'No-shift tablet',
            'platform' => 'android',
        ])->assertCreated();

        $this->withToken($pair->json('token'))
            ->postJson('/api/v1/device/orders', ['next' => true])
            ->assertForbidden()
            ->assertJsonPath('code', 'shift_required');
    }
}
