<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\ContactInquiry;
use App\Models\Property;
use App\Models\PropertyExpose;
use App\Models\PropertyRequest;
use App\Models\User;
use App\Models\ValuationRequest;
use Illuminate\Http\JsonResponse;

class AdminDashboardController extends Controller
{
    public function stats(): JsonResponse
    {
        return response()->json([
            'stats' => [
                'total_users' => User::count(),
                'total_properties' => Property::count(),
                'active_properties' => Property::where('status', 'active')->count(),
                'valuation_requests' => ValuationRequest::count(),
                'pending_valuations' => ValuationRequest::where('status', 'received')->orWhere('status', 'in_review')->count(),
                'property_requests' => PropertyRequest::count(),
                'appointments_upcoming' => Appointment::where('status', 'upcoming')->orWhere('status', 'pending_confirmation')->count(),
                'exposes_pending' => PropertyExpose::where('status', 'signature_pending')->count(),
                'inquiries_new' => ContactInquiry::where('status', 'new')->count(),
            ],
            'recent_valuations' => ValuationRequest::latest()->take(5)->get(),
            'recent_property_requests' => PropertyRequest::latest()->take(5)->get(),
            'upcoming_appointments' => Appointment::with(['user', 'property'])->whereIn('status', ['upcoming', 'pending_confirmation'])->take(5)->get(),
        ]);
    }
}
