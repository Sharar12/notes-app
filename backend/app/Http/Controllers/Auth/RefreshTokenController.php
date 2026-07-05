<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class RefreshTokenController extends Controller
{
    public function store(Request $request)
    {
        return response()->json([
            'message' => 'Refresh not needed',
        ]);
    }
}
