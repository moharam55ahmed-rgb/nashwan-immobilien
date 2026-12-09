<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\SearchRequest;
use App\Models\User;
use App\Services\NotificationMailer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * @OA\Tag(
 *     name="Search Requests",
 *     description="Buyers and Renters Specifying Dream Property Search Parameters"
 * )
 */
class SearchRequestController extends Controller
{
    /**
     * @OA\Get(
     *     path="/api/v1/user/search-requests",
     *     tags={"Search Requests"},
     *     summary="List user's active search requests",
     *     security={{"sanctum":{}}},
     *     @OA\Response(response=200, description="Active search requests")
     * )
     */
    public function userIndex(Request $request): JsonResponse
    {
        $user = $request->user('sanctum');
        $query = SearchRequest::query()->latest();
        if ($user) {
            $query->where('user_id', $user->id);
        }
        $searches = $query->get();

        return response()->json(['data' => $searches]);
    }

    /**
     * @OA\Post(
     *     path="/api/v1/search-requests",
     *     tags={"Search Requests"},
     *     summary="Submit 5-step property search criteria",
     *     @OA\RequestBody(
     *         required=true,
     *         @OA\JsonContent(
     *             required={"request_type","property_types","preferred_cities","max_budget","min_rooms","min_living_area"},
     *             @OA\Property(property="request_type", type="string", enum={"Rent","Buy"}, example="Buy"),
     *             @OA\Property(property="property_types", type="array", @OA\Items(type="string"), example={"Houses","Apartments"}),
     *             @OA\Property(property="preferred_cities", type="array", @OA\Items(type="string"), example={"Hockenheim","Schwetzingen"}),
     *             @OA\Property(property="search_radius_km", type="integer", example=25),
     *             @OA\Property(property="max_budget", type="number", example=850000),
     *             @OA\Property(property="min_rooms", type="number", example=4),
     *             @OA\Property(property="min_living_area", type="number", example=140),
     *             @OA\Property(property="adults_count", type="integer", example=2),
     *             @OA\Property(property="children_count", type="integer", example=1),
     *             @OA\Property(property="desired_move_in_date", type="string", example="01.02.2027"),
     *             @OA\Property(property="has_pets", type="boolean", example=false),
     *             @OA\Property(property="has_parking", type="boolean", example=true),
     *             @OA\Property(property="has_balcony", type="boolean", example=true),
     *             @OA\Property(property="has_terrace", type="boolean", example=true),
     *             @OA\Property(property="has_elevator", type="boolean", example=false)
     *         )
     *     ),
     *     @OA\Response(response=201, description="Search request created")
     * )
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'request_type' => ['required', 'string'],
            'property_types' => ['required'],
            'preferred_cities' => ['required'],
            'search_radius_km' => ['nullable', 'integer'],
            'max_budget' => ['required', 'numeric'],
            'min_rooms' => ['required', 'numeric'],
            'min_living_area' => ['required', 'numeric'],
            'adults_count' => ['nullable', 'integer'],
            'children_count' => ['nullable', 'integer'],
            'desired_move_in_date' => ['nullable', 'string'],
            'has_pets' => ['nullable'],
            'has_parking' => ['nullable'],
            'has_balcony' => ['nullable'],
            'has_terrace' => ['nullable'],
            'has_elevator' => ['nullable'],
            'household_net_income' => ['nullable', 'numeric'],
            'equity_capital' => ['nullable', 'numeric'],
            'custom_answers' => ['nullable', 'array'],
        ]);

        $last = SearchRequest::withTrashed()->latest('id')->first();
        $nextNum = $last ? ($last->id + 42) : 42;
        $referenceNo = 'SR-' . str_pad((string) $nextNum, 4, '0', STR_PAD_LEFT);

        $propertyTypes = is_array($validated['property_types']) ? $validated['property_types'] : [$validated['property_types']];
        $cities = is_array($validated['preferred_cities']) ? $validated['preferred_cities'] : [$validated['preferred_cities']];

        $user = $request->user('sanctum');
        if (! $user && $request->filled('email')) {
            $user = User::whereRaw('LOWER(email) = ?', [strtolower(trim((string) $request->input('email')))])->first();
        }
        $userId = $user?->id ?? 2;

        $searchRequest = SearchRequest::create([
            'reference_no' => $referenceNo,
            'user_id' => $userId,
            'request_type' => ucfirst(strtolower($validated['request_type'])),
            'property_types' => $propertyTypes,
            'preferred_cities' => $cities,
            'search_radius_km' => (int) ($validated['search_radius_km'] ?? 25),
            'max_budget' => (float) $validated['max_budget'],
            'min_rooms' => (float) $validated['min_rooms'],
            'min_living_area' => (float) $validated['min_living_area'],
            'adults_count' => (int) ($validated['adults_count'] ?? 1),
            'children_count' => (int) ($validated['children_count'] ?? 0),
            'desired_move_in_date' => $validated['desired_move_in_date'] ?? null,
            'has_pets' => filter_var($validated['has_pets'] ?? false, FILTER_VALIDATE_BOOLEAN),
            'has_parking' => filter_var($validated['has_parking'] ?? false, FILTER_VALIDATE_BOOLEAN),
            'has_balcony' => filter_var($validated['has_balcony'] ?? false, FILTER_VALIDATE_BOOLEAN),
            'has_terrace' => filter_var($validated['has_terrace'] ?? false, FILTER_VALIDATE_BOOLEAN),
            'has_elevator' => filter_var($validated['has_elevator'] ?? false, FILTER_VALIDATE_BOOLEAN),
            'household_net_income' => isset($validated['household_net_income']) ? (float) $validated['household_net_income'] : null,
            'equity_capital' => isset($validated['equity_capital']) ? (float) $validated['equity_capital'] : null,
            'status' => 'active',
            'custom_answers' => $validated['custom_answers'] ?? null,
        ]);

        $mailer = app(NotificationMailer::class);
        if ($user?->email) {
            $mailer->sendSafe(
                toEmail: $user->email,
                subject: 'Suchauftrag eingegangen (' . $referenceNo . ') — Nashwan Immobilien',
                heading: 'Ihr Suchauftrag wurde gespeichert',
                body: "Hallo {$user->name},\n\nvielen Dank für Ihren Suchauftrag bei Nashwan Immobilien. Wir informieren Sie, sobald passende Immobilien verfügbar sind.",
                actionLabel: 'Suchaufträge ansehen',
                actionUrl: $mailer->frontendUrl('/account/search-requests'),
                details: [
                    'Referenz' => $referenceNo,
                    'Orte' => implode(', ', $cities),
                    'Max. Budget' => '€ ' . number_format((float) $validated['max_budget'], 0, ',', '.'),
                ],
            );
        }
        $mailer->sendSafe(
            toEmail: $mailer->adminEmail(),
            subject: 'Neuer Suchauftrag (' . $referenceNo . ') — Nashwan Immobilien',
            heading: 'Neuer Suchauftrag im CRM',
            body: 'Ein neuer Suchauftrag wurde über die Webseite übermittelt.',
            details: [
                'Referenz' => $referenceNo,
                'Kunde' => $user ? ($user->name . ' (' . $user->email . ')') : 'Gast',
                'Orte' => implode(', ', $cities),
            ],
        );

        return response()->json([
            'message' => 'Search request submitted successfully',
            'reference_no' => $referenceNo,
            'data' => $searchRequest,
        ], 201);
    }

    /**
     * @OA\Get(
     *     path="/api/v1/search-requests/{reference}",
     *     tags={"Search Requests"},
     *     summary="Get single search request details",
     *     @OA\Parameter(name="reference", in="path", required=true),
     *     @OA\Response(response=200, description="Search request details")
     * )
     */
    public function show(string $reference): JsonResponse
    {
        $search = SearchRequest::where('reference_no', $reference)
            ->orWhere('id', is_numeric($reference) ? (int)$reference : null)
            ->firstOrFail();

        return response()->json(['data' => $search]);
    }
}
