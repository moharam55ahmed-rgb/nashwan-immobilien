<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PropertyExpose;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminExposeController extends Controller
{
    public function index(): JsonResponse
    {
        $exposes = PropertyExpose::with(['user', 'property'])->latest()->get();
        return response()->json(['data' => $exposes]);
    }

    public function unlock(int $id): JsonResponse
    {
        $expose = PropertyExpose::findOrFail($id);
        $expose->update([
            'status' => 'available',
            'unlocked_at' => now(),
        ]);

        return response()->json(['message' => 'Exposé unlocked', 'data' => $expose]);
    }
}
