<?php

namespace Tests\Feature;

use Tests\TestCase;

class ExampleTest extends TestCase
{
    public function test_health_endpoint_is_up(): void
    {
        $this->get('/up')->assertOk();
    }

    public function test_swagger_docs_page_is_available(): void
    {
        $this->get('/docs')->assertOk();
    }
}
