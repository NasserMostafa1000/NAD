<?php

namespace App\Presentation\Http\Controllers\Api\Admin;

use App\Business\Services\AdminDashboardService;
use App\Http\Controllers\Controller;

class AdminController extends Controller
{
    public function __construct(private readonly AdminDashboardService $admin)
    {
    }

    public function overview()
    {
        return response()->json($this->admin->overview());
    }

    public function venues()
    {
        return response()->json(['data' => $this->admin->venues()]);
    }
}
