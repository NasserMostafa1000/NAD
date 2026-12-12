<?php

use App\Business\Exceptions\ApiError;
use App\Business\Exceptions\ApiException;
use App\Presentation\Http\Middleware\EnsureDeviceAccess;
use App\Presentation\Http\Middleware\EnsureOpenShift;
use App\Presentation\Http\Middleware\EnsurePlatformAdmin;
use App\Presentation\Http\Middleware\EnsureVenueAccess;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Routing\Exceptions\InvalidSignatureException;
use Illuminate\Support\Facades\Route;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Symfony\Component\HttpKernel\Exception\TooManyRequestsHttpException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
        then: function () {
            // Apple Wallet web service + Google/payment webhooks live outside /api (paths fixed by Apple).
            Route::middleware('api')->group(base_path('routes/wallet.php'));
        },
    )
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->alias([
            'venue' => EnsureVenueAccess::class,
            'platform.admin' => EnsurePlatformAdmin::class,
            'device.access' => EnsureDeviceAccess::class,
            'shift.open' => EnsureOpenShift::class,
        ]);

        // API-only backend: never redirect guests to a login route.
        $middleware->redirectGuestsTo(fn () => null);

        $middleware->api(prepend: [
            \Illuminate\Http\Middleware\HandleCors::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        $isApi = fn (Request $request) => $request->is('api/*') || $request->is('wallet/*') || $request->is('webhooks/*');

        $exceptions->shouldRenderJsonWhen(fn (Request $request, Throwable $e) => $isApi($request) || $request->expectsJson());

        // Stable machine codes: { message, code, errors?, meta? }
        $exceptions->render(function (ApiException $e, Request $request) {
            return response()->json($e->payload(), $e->status);
        });

        $exceptions->render(function (AuthenticationException $e, Request $request) use ($isApi) {
            if ($isApi($request)) {
                return ApiError::response('Unauthenticated.', 'unauthenticated', 401);
            }
        });

        $exceptions->render(function (ValidationException $e, Request $request) use ($isApi) {
            if ($isApi($request)) {
                return ApiError::response($e->getMessage(), 'validation_failed', 422, $e->errors());
            }
        });

        $exceptions->render(function (ModelNotFoundException|NotFoundHttpException $e, Request $request) use ($isApi) {
            if ($isApi($request)) {
                return ApiError::response('Not found.', 'not_found', 404);
            }
        });

        $exceptions->render(function (InvalidSignatureException $e, Request $request) use ($isApi) {
            if ($isApi($request)) {
                return ApiError::response('Bad or expired signature.', 'forbidden', 403);
            }
        });

        $exceptions->render(function (TooManyRequestsHttpException $e, Request $request) use ($isApi) {
            if ($isApi($request)) {
                return ApiError::response('Too many requests.', 'rate_limited', 429, null, null, $e->getHeaders());
            }
        });

        // Anything else thrown with abort(): keep the message, add a stable code.
        $exceptions->render(function (HttpExceptionInterface $e, Request $request) use ($isApi) {
            if ($isApi($request)) {
                $code = match ($e->getStatusCode()) {
                    401 => 'unauthenticated',
                    403 => 'forbidden',
                    404 => 'not_found',
                    429 => 'rate_limited',
                    default => 'http_error',
                };

                return ApiError::response($e->getMessage() ?: 'Error.', $code, $e->getStatusCode(), null, null, $e->getHeaders());
            }
        });
    })->create();
