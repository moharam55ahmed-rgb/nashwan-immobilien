<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Services\NotificationMailer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * @OA\Tag(
 *     name="Appointments",
 *     description="Property Viewing Bookings & Schedules"
 * )
 */
class AppointmentController extends Controller
{
    /**
     * @OA\Get(
     *     path="/api/v1/user/appointments",
     *     tags={"Appointments"},
     *     summary="List client's property viewing appointments with metric summary",
     *     security={{"sanctum":{}}},
     *     @OA\Parameter(name="filter", in="query", required=false, description="Filter: all, upcoming, past"),
     *     @OA\Response(response=200, description="List of appointments with counters")
     * )
     */
    public function userIndex(Request $request): JsonResponse
    {
        $user = $request->user('sanctum');
        $query = Appointment::with('property');
        if ($user) {
            $query->where('user_id', $user->id);
        }

        $filter = $request->get('filter', 'all');
        if ($filter === 'upcoming') {
            $query->whereIn('status', ['upcoming', 'pending_confirmation']);
        } elseif ($filter === 'past') {
            $query->whereIn('status', ['completed', 'cancelled']);
        }

        $appointments = $query->orderBy('appointment_date', 'desc')->get();

        $all = $user ? Appointment::where('user_id', $user->id)->get() : Appointment::all();
        $total = $all->count();
        $upcomingCount = $all->whereIn('status', ['upcoming', 'pending_confirmation'])->count();
        $completedCount = $all->where('status', 'completed')->count();

        $formatted = $appointments->map(function ($item) {
            $prop = $item->property;
            return [
                'id' => $item->booking_reference,
                'ref' => $prop ? ('REF-' . str_pad((string)$prop->id, 4, '0', STR_PAD_LEFT)) : 'REF-0000',
                'title' => $prop?->title ?? 'Property Title',
                'date' => $item->appointment_date ? $item->appointment_date->format('d.m.Y') : 'DD.MM.YYYY',
                'time' => $item->appointment_time ?? '00:00',
                'location' => $item->location,
                'image' => $prop?->images->first()?->url ?? '/images/hero-main.png',
                'status' => $item->status,
                'type' => $item->appointment_type ?? 'Property Viewing',
            ];
        });

        return response()->json([
            'metrics' => [
                'total' => $total,
                'upcoming' => $upcomingCount,
                'completed' => $completedCount,
            ],
            'data' => $formatted,
        ]);
    }

    /**
     * @OA\Post(
     *     path="/api/v1/appointments",
     *     tags={"Appointments"},
     *     summary="Book a viewing appointment for a property",
     *     @OA\RequestBody(
     *         required=true,
     *         @OA\JsonContent(
     *             required={"appointment_date","appointment_time","location"},
     *             @OA\Property(property="property_id", type="integer", example=1),
     *             @OA\Property(property="appointment_date", type="string", format="date", example="2026-12-05"),
     *             @OA\Property(property="appointment_time", type="string", example="14:00"),
     *             @OA\Property(property="location", type="string", example="Lindenstraße 8, 68766 Hockenheim"),
     *             @OA\Property(property="notes", type="string", example="Looking forward to seeing the garden.")
     *         )
     *     ),
     *     @OA\Response(response=201, description="Appointment booked")
     * )
     */
    public function store(Request $request): JsonResponse
    {
        $user = $request->user('sanctum');
        if (! $user) {
            return response()->json([
                'message' => 'Please sign in or create an account before booking an appointment.',
            ], 401);
        }

        $validated = $request->validate([
            'property_id' => ['nullable', 'exists:properties,id'],
            'appointment_type' => ['nullable', 'string', 'max:120'],
            'category' => ['nullable', 'string', 'in:viewing,consultation,internal'],
            'appointment_date' => ['required', 'date'],
            'appointment_time' => ['required', 'string'],
            'duration_minutes' => ['nullable', 'integer', 'min:15', 'max:480'],
            'location' => ['required', 'string'],
            'notes' => ['nullable', 'string'],
        ]);

        $last = Appointment::withTrashed()->latest('id')->first();
        $nextNum = $last ? ($last->id + 1) : 1;
        $bookingRef = 'BK-' . str_pad((string) $nextNum, 4, '0', STR_PAD_LEFT);

        $category = $validated['category'] ?? (str_contains(strtolower((string) ($validated['appointment_type'] ?? '')), 'consult') ? 'consultation' : 'viewing');

        $appointment = Appointment::create([
            'booking_reference' => $bookingRef,
            'user_id' => $user->id,
            'property_id' => $validated['property_id'] ?? null,
            'appointment_type' => $validated['appointment_type'] ?? 'Property Viewing',
            'category' => $category,
            'appointment_date' => $validated['appointment_date'],
            'appointment_time' => $validated['appointment_time'],
            'duration_minutes' => (int) ($validated['duration_minutes'] ?? 60),
            'location' => $validated['location'],
            'status' => 'pending_confirmation',
            'notes' => $validated['notes'] ?? null,
        ]);

        $mailer = app(NotificationMailer::class);
        $mailer->sendSafe(
            toEmail: $user->email,
            subject: 'Terminbestätigung (' . $bookingRef . ') — Nashwan Immobilien',
            heading: 'Ihre Terminanfrage wurde erfasst',
            body: "Hallo {$user->name},\n\nvielen Dank für Ihre Terminbuchung bei Nashwan Immobilien. Wir prüfen den gewünschten Termin und bestätigen ihn in Kürze.",
            actionLabel: 'Termine im Portal ansehen',
            actionUrl: $mailer->frontendUrl('/account/appointments'),
            details: [
                'Referenz' => $bookingRef,
                'Datum' => $validated['appointment_date'] . ' · ' . $validated['appointment_time'],
                'Ort' => $validated['location'],
            ],
        );
        $mailer->sendSafe(
            toEmail: $mailer->adminEmail(),
            subject: 'Neuer Termin (' . $bookingRef . ') — Nashwan Immobilien',
            heading: 'Neue Terminbuchung im CRM',
            body: "Ein Kunde hat einen neuen Termin über das Portal gebucht.",
            details: [
                'Referenz' => $bookingRef,
                'Kunde' => $user->name . ' (' . $user->email . ')',
                'Datum & Uhrzeit' => $validated['appointment_date'] . ' · ' . $validated['appointment_time'],
                'Ort' => $validated['location'],
            ],
        );

        return response()->json([
            'message' => 'Viewing request submitted',
            'booking_reference' => $bookingRef,
            'data' => $appointment,
        ], 201);
    }

    /**
     * @OA\Get(
     *     path="/api/v1/appointments/{id}",
     *     tags={"Appointments"},
     *     summary="Get appointment details",
     *     @OA\Parameter(name="id", in="path", required=true),
     *     @OA\Response(response=200, description="Appointment details")
     * )
     */
    public function show(string $id): JsonResponse
    {
        $appointment = Appointment::with('property')
            ->where('booking_reference', $id)
            ->orWhere('id', is_numeric($id) ? (int)$id : null)
            ->firstOrFail();

        return response()->json(['data' => $appointment]);
    }
}
