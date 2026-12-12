<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/o/{token}', function (string $token) {
    return view('customer.order', ['token' => $token]);
})->where('token', '[0-9A-Za-z]{22}');

Route::get('/screen/{branch}', function (string $branch) {
    return view('customer.screen', ['branch' => $branch]);
})->where('branch', '[0-9A-Za-z]{26}');

Route::get('/docs', function () {
    return view('swagger');
});

Route::get('/docs/openapi.yaml', function () {
    $path = base_path('docs/openapi.yaml');
    abort_unless(is_file($path), 404);

    return response(file_get_contents($path), 200, [
        'Content-Type' => 'application/yaml; charset=UTF-8',
        'Access-Control-Allow-Origin' => '*',
        'Access-Control-Allow-Methods' => 'GET, OPTIONS',
        'Access-Control-Allow-Headers' => '*',
        'Cache-Control' => 'no-store, no-cache, must-revalidate',
    ]);
});
