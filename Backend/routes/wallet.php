<?php

use App\Presentation\Http\Controllers\Api\Customer\WalletStubController;
use Illuminate\Support\Facades\Route;

// Apple Wallet web service (webServiceURL = https://{APP_DOMAIN}/wallet/apple). Accept-only stubs.
Route::prefix('wallet/apple/v1')->group(function () {
    Route::post('/devices/{deviceLibraryIdentifier}/registrations/{passTypeIdentifier}/{serialNumber}', [WalletStubController::class, 'register']);
    Route::delete('/devices/{deviceLibraryIdentifier}/registrations/{passTypeIdentifier}/{serialNumber}', [WalletStubController::class, 'unregister']);
    Route::get('/devices/{deviceLibraryIdentifier}/registrations/{passTypeIdentifier}', [WalletStubController::class, 'updatedPasses']);
    Route::get('/passes/{passTypeIdentifier}/{serialNumber}', [WalletStubController::class, 'latestPass']);
    Route::post('/log', [WalletStubController::class, 'log']);
});

Route::post('/wallet/google/callback', [WalletStubController::class, 'googleCallback']);
Route::post('/webhooks/payments/{gateway}', [WalletStubController::class, 'paymentWebhook'])
    ->whereIn('gateway', ['tap', 'paytabs', 'stripe']);
