<?php

namespace Tests\Unit;

use PHPUnit\Framework\TestCase;

class DemoConfigTest extends TestCase
{
    public function test_demo_env_keys_are_documented_in_example(): void
    {
        $example = file_get_contents(dirname(__DIR__, 2).'/.env.example');

        $this->assertStringContainsString('NAD_DEMO_OWNER_EMAIL', $example);
        $this->assertStringContainsString('NAD_DEMO_OWNER_PASSWORD', $example);
        $this->assertStringContainsString('NAD_DEMO_PAIRING_CODE', $example);
        $this->assertStringContainsString('NAD_DEMO_STAFF_PIN', $example);
        $this->assertStringContainsString('nad:demo --reseed', $example);
    }

    public function test_api_md_documents_demo_and_device_routes(): void
    {
        $md = file_get_contents(dirname(__DIR__, 2).'/../info/API.md');

        $this->assertStringContainsString('/demo', $md);
        $this->assertStringContainsString('/device/pair', $md);
        $this->assertStringContainsString('/owner/overview', $md);
        $this->assertStringContainsString('composer test', $md);
    }
}
