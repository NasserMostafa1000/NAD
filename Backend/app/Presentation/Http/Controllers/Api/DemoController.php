<?php

namespace App\Presentation\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

/**
 * Public demo credentials for local frontends.
 *
 * @see GET /api/v1/demo
 */
class DemoController extends Controller
{
    public function show()
    {
        if (! config('nad.demo.expose')) {
            throw new NotFoundHttpException('Demo credentials are disabled.');
        }

        $demo = config('nad.demo');

        return response()->json([
            'message' => 'Change these values in Backend/.env (NAD_DEMO_*), then run: php artisan nad:demo --reseed',
            'owner' => [
                'name' => $demo['owner']['name'],
                'email' => $demo['owner']['email'],
                'password' => $demo['owner']['password'],
            ],
            'admin' => [
                'name' => $demo['admin']['name'],
                'email' => $demo['admin']['email'],
                'password' => $demo['admin']['password'],
            ],
            'venue' => [
                'slug' => $demo['venue']['slug'],
                'name_en' => $demo['venue']['name_en'],
                'name_ar' => $demo['venue']['name_ar'],
                'brand_color' => $demo['venue']['brand_color'],
            ],
            'staff' => [
                'pin' => $demo['staff_pin'],
                'manager_name' => $demo['staff_manager_name'],
                'barista_name' => $demo['staff_barista_name'],
            ],
            'tablet' => [
                'pairing_code' => $demo['pairing_code'],
            ],
            'docs' => [
                'swagger' => url('/docs'),
                'api_md' => 'Backend/docs/API.md',
            ],
        ]);
    }
}
