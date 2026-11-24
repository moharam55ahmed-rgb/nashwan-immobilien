<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\PropertyExpose;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminAppointmentController extends Controller
{
    public function index(): JsonResponse
    {
        $appointments = Appointment::with(['user', 'property'])->latest('appointment_date')->get();
        return response()->json(['data' => $appointments]);
    }

    public function updateStatus(Request $request, int $id): JsonResponse
    {
        $appointment = Appointment::findOrFail($id);
        $validated = $request->validate([
            'status' => ['required', 'in:upcoming,pending_confirmation,completed,cancelled'],
            'cancellation_reason' => ['nullable', 'string'],
        ]);

        $appointment->update($validated);

        return response()->json(['message' => 'Appointment status updated', 'data' => $appointment]);
    }
}
