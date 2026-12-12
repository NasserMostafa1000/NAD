<?php

namespace Tests\Feature;

use Tests\TestCase;

class DemoEndpointTest extends TestCase
{
    public function test_demo_endpoint_returns_configurable_credentials(): void
    {
        $response = $this->getJson('/api/v1/demo');

        $response->assertOk()
            ->assertJsonPath('owner.email', config('nad.demo.owner.email'))
            ->assertJsonPath('owner.password', config('nad.demo.owner.password'))
            ->assertJsonPath('admin.email', config('nad.demo.admin.email'))
            ->assertJsonPath('tablet.pairing_code', config('nad.demo.pairing_code'))
            ->assertJsonPath('staff.pin', config('nad.demo.staff_pin'))
            ->assertJsonStructure([
                'message',
                'owner' => ['name', 'email', 'password'],
                'admin' => ['name', 'email', 'password'],
                'venue' => ['slug', 'name_en', 'name_ar'],
                'staff' => ['pin', 'manager_name', 'barista_name'],
                'tablet' => ['pairing_code'],
                'docs' => ['swagger', 'api_md'],
            ]);
    }

    public function test_demo_endpoint_hidden_when_expose_disabled(): void
    {
        config(['nad.demo.expose' => false]);

        $this->getJson('/api/v1/demo')->assertNotFound();
    }
}
