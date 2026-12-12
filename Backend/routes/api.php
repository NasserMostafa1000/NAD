<?php

use App\Presentation\Http\Controllers\Api\Admin\AdminController;
use App\Presentation\Http\Controllers\Api\Auth\AuthController;
use App\Presentation\Http\Controllers\Api\Customer\CustomerOrderController;
use App\Presentation\Http\Controllers\Api\DemoController;
use App\Presentation\Http\Controllers\Api\Device\DeviceController;
use App\Presentation\Http\Controllers\Api\Device\DeviceOrderController;
use App\Presentation\Http\Controllers\Api\Display\DisplayController;
use App\Presentation\Http\Controllers\Api\Owner\OwnerDashboardController;
use App\Presentation\Http\Middleware\EnsureDeviceAccess;
use App\Presentation\Http\Middleware\EnsureOpenShift;
use App\Presentation\Http\Middleware\EnsurePlatformAdmin;
use App\Presentation\Http\Middleware\EnsureVenueAccess;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    /**
     * Demo credentials for local frontends (disabled when NAD_DEMO_EXPOSE=false).
     * Change values in .env (NAD_DEMO_*) then: php artisan nad:demo --reseed
     */
    Route::get('/demo', [DemoController::class, 'show']);

    Route::post('/auth/login', [AuthController::class, 'login']);

    // ---------------------------------------------------------------- device (tablet)
    Route::post('/device/pair', [DeviceController::class, 'pair'])->middleware('throttle:20,1');

    Route::prefix('device')->middleware(['auth:sanctum', EnsureDeviceAccess::class])->group(function () {
        Route::get('/bootstrap', [DeviceController::class, 'bootstrap']);
        Route::post('/heartbeat', [DeviceController::class, 'heartbeat']);
        Route::put('/fcm-token', [DeviceController::class, 'updateFcmToken']);
        Route::get('/staff', [DeviceController::class, 'staff']);

        Route::post('/shifts', [DeviceController::class, 'startShift']);
        Route::delete('/shifts/current', [DeviceController::class, 'endShift']);

        Route::get('/orders', [DeviceOrderController::class, 'index']);
        Route::get('/orders/{order}', [DeviceOrderController::class, 'show']);
        Route::post('/orders/{order}/qr', [DeviceOrderController::class, 'qr']);
        Route::post('/orders/{order}/link-card', [DeviceOrderController::class, 'linkCard']);

        // Order mutations need an open shift on this tablet.
        Route::middleware(EnsureOpenShift::class)->group(function () {
            Route::post('/orders', [DeviceOrderController::class, 'store']);
            Route::post('/orders/{order}/call', [DeviceOrderController::class, 'call']);
            Route::post('/orders/{order}/complete', [DeviceOrderController::class, 'complete']);
            Route::post('/orders/{order}/cancel', [DeviceOrderController::class, 'cancel']);
            Route::post('/orders/{order}/reopen', [DeviceOrderController::class, 'reopen']);
            Route::post('/test-alert', [DeviceOrderController::class, 'testAlert']);
        });
    });

    // ---------------------------------------------------------------- Path B customer screen (public poll)
    Route::get('/display/{branch}/live', [DisplayController::class, 'live'])
        ->middleware('throttle:180,1')
        ->where('branch', '[0-9A-Za-z]{26}');

    // ---------------------------------------------------------------- customer (public)
    Route::prefix('c')->middleware('throttle:120,1')->group(function () {
        Route::get('/config', [CustomerOrderController::class, 'config']);
        Route::get('/orders/{token}', [CustomerOrderController::class, 'show']);
        Route::post('/orders/{token}/link', [CustomerOrderController::class, 'link']);
        Route::post('/orders/{token}/push-targets', [CustomerOrderController::class, 'pushTargets']);
        Route::post('/orders/{token}/wallet', [CustomerOrderController::class, 'wallet']);
        Route::post('/broadcasting/auth', [CustomerOrderController::class, 'broadcastingAuth']);
        Route::get('/wallet/apple/{serial}.pkpass', [CustomerOrderController::class, 'pkpass'])
            ->middleware('signed')
            ->name('customer.wallet.pkpass');
    });

    // ---------------------------------------------------------------- owner / admin
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::post('/auth/logout', [AuthController::class, 'logout']);

        Route::middleware(EnsureVenueAccess::class)->prefix('owner')->group(function () {
            Route::get('/overview', [OwnerDashboardController::class, 'overview']);
            Route::get('/orders', [OwnerDashboardController::class, 'orderHistory']);
            Route::get('/branches', [OwnerDashboardController::class, 'branches']);
            Route::post('/branches', [OwnerDashboardController::class, 'storeBranch']);
            Route::post('/pairing-codes', [OwnerDashboardController::class, 'storePairingCode']);
            Route::get('/staff', [OwnerDashboardController::class, 'staff']);
            Route::post('/staff', [OwnerDashboardController::class, 'storeStaff']);
            Route::put('/staff/{staff}', [OwnerDashboardController::class, 'updateStaff']);
            Route::delete('/staff/{staff}', [OwnerDashboardController::class, 'destroyStaff']);
            Route::get('/devices', [OwnerDashboardController::class, 'devices']);
            Route::post('/devices/{device}/unpair', [OwnerDashboardController::class, 'unpairDevice']);
            Route::get('/settings', [OwnerDashboardController::class, 'settings']);
            Route::put('/settings', [OwnerDashboardController::class, 'updateSettings']);
            Route::get('/branding', [OwnerDashboardController::class, 'branding']);
            Route::put('/branding', [OwnerDashboardController::class, 'updateBranding']);
            Route::post('/branding/logo', [OwnerDashboardController::class, 'uploadLogo']);
            Route::get('/wallet', [OwnerDashboardController::class, 'wallet']);
            Route::put('/wallet', [OwnerDashboardController::class, 'updateWallet']);
            Route::get('/subscription', [OwnerDashboardController::class, 'subscription']);
        });

        Route::middleware(EnsurePlatformAdmin::class)->prefix('admin')->group(function () {
            Route::get('/overview', [AdminController::class, 'overview']);
            Route::get('/venues', [AdminController::class, 'venues']);
        });
    });
});
