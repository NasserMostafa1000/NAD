<?php

return [
    // Pairing codes live this long (minutes) when created through the owner API.
    'pairing_code_ttl_minutes' => (int) env('NAD_PAIRING_CODE_TTL_MINUTES', 10),

    // PIN lock: failed attempts before lock, and lock duration (minutes).
    'pin_max_attempts' => (int) env('NAD_PIN_MAX_ATTEMPTS', 5),
    'pin_lock_minutes' => (int) env('NAD_PIN_LOCK_MINUTES', 5),

    'default_timezone' => 'Asia/Dubai',

    // Sanctum API tokens (owner / admin / device) expire after this many months.
    'token_ttl_months' => (int) env('NAD_TOKEN_TTL_MONTHS', 6),

    // Public values the customer page needs (FCM / APNs / Wallet signing are stubbed).
    'vapid_public_key' => env('NAD_VAPID_PUBLIC_KEY', ''),

    'reverb' => [
        'key' => env('REVERB_APP_KEY', ''),
        'host' => env('REVERB_HOST', parse_url((string) env('APP_URL', 'http://127.0.0.1:8000'), PHP_URL_HOST) ?: '127.0.0.1'),
        'port' => (int) env('REVERB_PORT', 8080),
        'scheme' => env('REVERB_SCHEME', 'http'),
        'auth_endpoint' => '/api/v1/c/broadcasting/auth',
    ],

    /*
    |--------------------------------------------------------------------------
    | Demo seed data (change via .env, then: php artisan nad:demo --reseed)
    |--------------------------------------------------------------------------
    */
    'demo' => [
        // Expose credentials on GET /api/v1/demo (local/testing only by default).
        'expose' => filter_var(
            env('NAD_DEMO_EXPOSE', env('APP_ENV', 'production') !== 'production'),
            FILTER_VALIDATE_BOOL
        ),

        'owner' => [
            'name' => env('NAD_DEMO_OWNER_NAME', 'Sara Ahmed'),
            'email' => env('NAD_DEMO_OWNER_EMAIL', 'sara@cafenad.test'),
            'password' => env('NAD_DEMO_OWNER_PASSWORD', 'password'),
        ],

        'admin' => [
            'name' => env('NAD_DEMO_ADMIN_NAME', 'NAD Admin'),
            'email' => env('NAD_DEMO_ADMIN_EMAIL', 'admin@nad.test'),
            'password' => env('NAD_DEMO_ADMIN_PASSWORD', 'password'),
        ],

        'venue' => [
            'slug' => env('NAD_DEMO_VENUE_SLUG', 'cafe-nad'),
            'name_en' => env('NAD_DEMO_VENUE_NAME_EN', 'Café NAD'),
            'name_ar' => env('NAD_DEMO_VENUE_NAME_AR', 'مقهى ناد'),
            'brand_color' => env('NAD_DEMO_VENUE_COLOR', '#6B3A22'),
        ],

        'branch_main' => env('NAD_DEMO_BRANCH_MAIN', 'Main Branch'),
        'branch_downtown' => env('NAD_DEMO_BRANCH_DOWNTOWN', 'Downtown Branch'),

        'staff_pin' => env('NAD_DEMO_STAFF_PIN', '1234'),
        'staff_manager_name' => env('NAD_DEMO_STAFF_MANAGER_NAME', 'Omar'),
        'staff_barista_name' => env('NAD_DEMO_STAFF_BARISTA_NAME', 'Sara'),

        'pairing_code' => strtoupper((string) env('NAD_DEMO_PAIRING_CODE', '4F7K29')),
    ],
];
