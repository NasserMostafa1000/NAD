<?php

namespace Tests\Feature;

use App\Data\Models\Branch;
use App\Data\Models\Staff;
use Tests\TestCase;

class DisplayAndCustomerWebTest extends TestCase
{
    public function test_customer_order_page_and_display_live(): void
    {
        $pair = $this->postJson('/api/v1/device/pair', [
            'code' => config('nad.demo.pairing_code'),
            'name' => 'Display test tablet',
            'platform' => 'android',
        ])->assertCreated();

        $token = $pair->json('token');
        $staff = Staff::query()->where('name', config('nad.demo.staff_manager_name'))->firstOrFail();

        $this->withToken($token)
            ->postJson('/api/v1/device/shifts', [
                'staff_id' => (string) $staff->id,
                'pin' => config('nad.demo.staff_pin'),
            ])
            ->assertCreated();

        $order = $this->withToken($token)
            ->withHeader('Idempotency-Key', (string) \Illuminate\Support\Str::uuid())
            ->postJson('/api/v1/device/orders', ['next' => true])
            ->assertCreated()
            ->json();

        $qrUrl = $order['qr']['url'];
        $plain = basename(parse_url($qrUrl, PHP_URL_PATH));

        $this->get('/o/'.$plain)->assertOk()->assertSee('NAD Order', false);

        $branch = Branch::query()->where('name_en', config('nad.demo.branch_main'))->firstOrFail();

        $this->get('/screen/'.$branch->public_id)->assertOk()->assertSee('Customer Screen', false);

        $this->getJson('/api/v1/display/'.$branch->public_id.'/live')
            ->assertOk()
            ->assertJsonPath('state', 'showing')
            ->assertJsonPath('order.number', $order['number'])
            ->assertJsonStructure(['order' => ['qr' => ['url']]]);
    }
}
