<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ValuationRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminValuationController extends Controller
{
    public function index(): JsonResponse
    {
        $requests = ValuationRequest::with('user')->latest()->get();
        return response()->json(['data' => $requests]);
    }

    public function show(string $id): JsonResponse
    {
        $req = ValuationRequest::with('user')
            ->where('id', is_numeric($id) ? (int)$id : null)
            ->orWhere('reference_no', $id)
            ->firstOrFail();

        return response()->json(['data' => $req]);
    }

    public function updateResult(Request $request, string $id): JsonResponse
    {
        $req = ValuationRequest::where('id', is_numeric($id) ? (int)$id : null)
            ->orWhere('reference_no', $id)
            ->firstOrFail();

        $validated = $request->validate([
            'estimated_min_value' => ['required', 'numeric'],
            'estimated_max_value' => ['required', 'numeric'],
            'summary_notes' => ['nullable', 'string'],
            'admin_notes' => ['nullable', 'string'],
            'status' => ['required', 'string'], // result_available, in_review, closed
        ]);

        $req->update([
            'estimated_min_value' => $validated['estimated_min_value'],
            'estimated_max_value' => $validated['estimated_max_value'],
            'summary_notes' => $validated['summary_notes'] ?? $req->summary_notes,
            'admin_notes' => $validated['admin_notes'] ?? $req->admin_notes,
            'status' => $validated['status'],
            'valuation_date' => now(),
        ]);

        return response()->json([
            'message' => 'Valuation result updated successfully',
            'data' => $req,
        ]);
    }
}
