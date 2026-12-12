<?php

namespace App\Presentation\Http\Controllers\Api\Display;

use App\Business\Services\DisplayService;
use App\Http\Controllers\Controller;

class DisplayController extends Controller
{
    public function __construct(private readonly DisplayService $display)
    {
    }

    public function live(string $branch)
    {
        return response()->json($this->display->live($branch));
    }
}
