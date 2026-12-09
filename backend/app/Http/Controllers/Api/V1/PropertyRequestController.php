<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\PropertyRequest;
use App\Models\User;
use App\Services\NotificationMailer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * @OA\Tag(
 *     name="Property Requests (Sell / Rent Out)",
 *     description="Property Owners Requesting to Sell or Rent Out"
 * )
 */
class PropertyRequestController extends Controller
{
    /**
     * @OA\Get(
     *     path="/api/v1/user/property-requests",
     *     tags={"Property Requests (Sell / Rent Out)"},
     *     summary="List current user's sell or rent out property requests",
     *     security={{"sanctum":{}}},
     *     @OA\Response(response=200, description="List of submitted requests with metrics")
     * )
     */
    public function userIndex(Request $request): JsonResponse
    {
        $user = $request->user('sanctum');
        $query = PropertyRequest::query()->latest();
        if ($user) {
            $query->where(function ($q) use ($user) {
                $q->where('user_id', $user->id)
                  ->orWhere('email', $user->email);
            });
        }
        $requests = $query->get();

        $sellCount = $requests->where('request_type', 'Sell')->count();
        $rentCount = $requests->where('request_type', 'Rent Out')->count();

        return response()->json([
            'metrics' => [
                'total' => $requests->count(),
                'sell_requests' => $sellCount,
                'rent_out_requests' => $rentCount,
            ],
            'data' => $requests,
        ]);
    }

    /**
     * @OA\Post(
     *     path="/api/v1/property-requests",
     *     tags={"Property Requests (Sell / Rent Out)"},
     *     summary="Submit sell or rent out property request",
     *     @OA\RequestBody(
     *         required=true,
     *         @OA\JsonContent(
     *             required={"request_type","property_type","address","full_name","email","phone"},
     *             @OA\Property(property="request_type", type="string", enum={"Sell","Rent Out"}, example="Sell"),
     *             @OA\Property(property="property_type", type="string", example="Single-family house"),
     *             @OA\Property(property="address", type="string", example="Lindenstraße 8, 68766 Hockenheim"),
     *             @OA\Property(property="living_area", type="number", example=145),
     *             @OA\Property(property="plot_area", type="number", example=480),
     *             @OA\Property(property="rooms", type="number", example=5),
     *             @OA\Property(property="year_built", type="integer", example=1998),
     *             @OA\Property(property="condition", type="string", example="Well maintained"),
     *             @OA\Property(property="additional_info", type="string", example="Large private garden"),
     *             @OA\Property(property="full_name", type="string", example="Marwa Elsodany"),
     *             @OA\Property(property="email", type="string", format="email", example="name@example.com"),
     *             @OA\Property(property="phone", type="string", example="+49 176 63262176"),
     *             @OA\Property(property="preferred_contact_method", type="string", example="Phone")
     *         )
     *     ),
     *     @OA\Response(response=201, description="Request submitted")
     * )
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'request_type' => ['required', 'string'],
            'property_type' => ['required', 'string'],
            'address' => ['required', 'string'],
            'living_area' => ['nullable', 'numeric'],
            'plot_area' => ['nullable', 'numeric'],
            'rooms' => ['nullable', 'numeric'],
            'year_built' => ['nullable'],
            'condition' => ['nullable', 'string'],
            'additional_info' => ['nullable', 'string'],
            'full_name' => ['required', 'string'],
            'email' => ['nullable', 'email', 'regex:/^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/'],
            'phone' => ['nullable', 'string', 'regex:/^\+?[0-9\s\-]{7,20}$/'],
            'preferred_contact_method' => ['nullable', 'string'],
            'custom_answers' => ['nullable', 'array'],
        ]);

        $normalizedType = str_contains(strtolower($validated['request_type']), 'rent') ? 'Rent Out' : 'Sell';

        $lastRequest = PropertyRequest::withTrashed()->latest('id')->first();
        $nextNumber = $lastRequest ? ($lastRequest->id + 1) : 1;
        $referenceNo = 'PR-' . str_pad((string) $nextNumber, 4, '0', STR_PAD_LEFT);

        $user = $request->user('sanctum');
        if (! $user && ! empty($validated['email'])) {
            $user = User::whereRaw('LOWER(email) = ?', [strtolower(trim((string) $validated['email']))])->first();
        }
        $clientEmail = ! empty($validated['email']) ? strtolower(trim($validated['email'])) : ($user?->email ?? 'client@nashwan-immobilien.de');

        $propertyRequest = PropertyRequest::create([
            'reference_no' => $referenceNo,
            'user_id' => $user?->id ?? 2,
            'request_type' => $normalizedType,
            'property_type' => $validated['property_type'],
            'address' => $validated['address'],
            'living_area' => isset($validated['living_area']) ? (float) $validated['living_area'] : null,
            'plot_area' => isset($validated['plot_area']) ? (float) $validated['plot_area'] : null,
            'rooms' => isset($validated['rooms']) ? (float) $validated['rooms'] : null,
            'year_built' => isset($validated['year_built']) ? (int) $validated['year_built'] : null,
            'condition' => $validated['condition'] ?? 'Well maintained',
            'additional_info' => $validated['additional_info'] ?? null,
            'full_name' => $validated['full_name'],
            'email' => $clientEmail,
            'phone' => ! empty($validated['phone']) ? $validated['phone'] : '+49 176 63262176',
            'preferred_contact_method' => $validated['preferred_contact_method'] ?? 'Email',
            'status' => 'received',
            'latest_update_text' => 'Request received',
            'is_new' => true,
            'custom_answers' => $validated['custom_answers'] ?? null,
        ]);

        $mailer = app(NotificationMailer::class);
        $mailer->sendSafe(
            toEmail: $clientEmail,
            subject: 'Eigentümeranfrage eingegangen (' . $referenceNo . ') — Nashwan Immobilien',
            heading: 'Ihre Immobilienanfrage wurde übermittelt',
            body: "Hallo {$validated['full_name']},\n\nvielen Dank für Ihre Anfrage bei Nashwan Immobilien. Wir melden uns kurzfristig zur Besprechung der nächsten Schritte.",
            actionLabel: 'Anfragen im Portal verfolgen',
            actionUrl: $mailer->frontendUrl('/account/property-requests'),
            details: [
                'Referenz' => $referenceNo,
                'Art' => $normalizedType,
                'Adresse' => $validated['address'],
            ],
        );
        $mailer->sendSafe(
            toEmail: $mailer->adminEmail(),
            subject: 'Neue Eigentümeranfrage (' . $referenceNo . ') — Nashwan Immobilien',
            heading: 'Neue Verkaufs-/Vermietungsanfrage',
            body: 'Eine neue Eigentümeranfrage wurde über die Webseite eingereicht.',
            details: [
                'Referenz' => $referenceNo,
                'Kunde' => $validated['full_name'] . ' (' . $clientEmail . ')',
                'Adresse' => $validated['address'],
            ],
        );

        return response()->json([
            'message' => 'Property request submitted successfully',
            'reference_no' => $referenceNo,
            'data' => $propertyRequest,
        ], 201);
    }

    /**
     * @OA\Get(
     *     path="/api/v1/property-requests/{id}",
     *     tags={"Property Requests (Sell / Rent Out)"},
     *     summary="Get single property request details",
     *     @OA\Parameter(name="id", in="path", required=true),
     *     @OA\Response(response=200, description="Property request details")
     * )
     */
    public function show(string $id): JsonResponse
    {
        $request = PropertyRequest::where('reference_no', $id)
            ->orWhere('id', is_numeric($id) ? (int)$id : null)
            ->firstOrFail();

        return response()->json(['data' => $request]);
    }

    /**
     * Cancel a property request by the client.
     */
    public function cancel(Request $request, string $id): JsonResponse
    {
        $propertyRequest = PropertyRequest::where('reference_no', $id)
            ->orWhere('id', is_numeric($id) ? (int) $id : null)
            ->firstOrFail();

        $user = $request->user('sanctum');
        if ($user) {
            $ownsRequest = ($propertyRequest->user_id !== null && (int) $propertyRequest->user_id === (int) $user->id)
                || ($propertyRequest->email && strcasecmp((string) $propertyRequest->email, (string) $user->email) === 0);
            if (! $ownsRequest) {
                return response()->json(['message' => 'You are not authorized to cancel this property request.'], 403);
            }
        }

        if ($propertyRequest->status === 'cancelled') {
            return response()->json([
                'message' => 'Property request is already cancelled.',
                'data' => $propertyRequest,
            ]);
        }

        if ($propertyRequest->status === 'completed') {
            return response()->json([
                'message' => 'Completed property requests cannot be cancelled.',
            ], 422);
        }

        $propertyRequest->update([
            'status' => 'cancelled',
            'latest_update_text' => 'Cancelled by client',
            'is_new' => false,
        ]);

        return response()->json([
            'message' => 'Property request cancelled successfully.',
            'data' => $propertyRequest->fresh(),
        ]);
    }
}
