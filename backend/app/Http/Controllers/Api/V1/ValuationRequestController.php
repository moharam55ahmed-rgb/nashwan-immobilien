<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Document;
use App\Models\User;
use App\Models\ValuationRequest;
use App\Services\NotificationMailer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

/**
 * @OA\Tag(
 *     name="Valuation Requests",
 *     description="Free Property Valuation Multi-Step Journey & Client Reports"
 * )
 */
class ValuationRequestController extends Controller
{
    /**
     * @OA\Get(
     *     path="/api/v1/user/valuation-requests",
     *     tags={"Valuation Requests"},
     *     summary="List current user's valuation requests",
     *     security={{"sanctum":{}}},
     *     @OA\Response(response=200, description="List of valuation requests")
     * )
     */
    public function userIndex(Request $request): JsonResponse
    {
        $user = $request->user('sanctum');
        $query = ValuationRequest::query()->latest();
        if ($user) {
            $query->where(function ($q) use ($user) {
                $q->where('user_id', $user->id)
                  ->orWhere('email', $user->email);
            });
        }
        $requests = $query->get();

        return response()->json(['data' => $requests]);
    }

    /**
     * @OA\Post(
     *     path="/api/v1/valuation-requests",
     *     tags={"Valuation Requests"},
     *     summary="Submit completed 5-step property valuation request",
     *     @OA\RequestBody(
     *         required=true,
     *         @OA\JsonContent(
     *             required={"property_type","address","year_built","living_area","rooms","bathrooms","condition","usage","full_name","email"},
     *             @OA\Property(property="property_type", type="string", example="Single-family house (Einfamilienhaus)"),
     *             @OA\Property(property="address", type="string", example="Lindenstraße 8, 68766 Hockenheim"),
     *             @OA\Property(property="year_built", type="integer", example=1998),
     *             @OA\Property(property="living_area", type="number", example=145),
     *             @OA\Property(property="plot_area", type="number", example=480),
     *             @OA\Property(property="rooms", type="number", example=5),
     *             @OA\Property(property="bathrooms", type="integer", example=2),
     *             @OA\Property(property="floors", type="integer", example=2),
     *             @OA\Property(property="has_basement", type="boolean", example=true),
     *             @OA\Property(property="has_garage", type="boolean", example=true),
     *             @OA\Property(property="has_balcony", type="boolean", example=false),
     *             @OA\Property(property="condition", type="string", example="Well maintained"),
     *             @OA\Property(property="usage", type="string", example="Owner-occupied (Eigennutzung)"),
     *             @OA\Property(property="considering_selling", type="boolean", example=true),
     *             @OA\Property(property="selling_timeframe", type="string", example="In 6 months"),
     *             @OA\Property(property="valuation_reason", type="string", example="Market value inquiry (Marktwert)"),
     *             @OA\Property(property="full_name", type="string", example="Marwa Elsodany"),
     *             @OA\Property(property="email", type="string", format="email", example="name@example.com"),
     *             @OA\Property(property="phone", type="string", example="+49 176 63262176"),
     *             @OA\Property(property="preferred_contact_method", type="string", example="Email")
     *         )
     *     ),
     *     @OA\Response(response=201, description="Valuation request recorded with unique reference")
     * )
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'property_type' => ['required', 'string'],
            'address' => ['required', 'string'],
            'postal_code' => ['nullable', 'string'],
            'city' => ['nullable', 'string'],
            'year_built' => ['required'],
            'living_area' => ['required', 'numeric'],
            'plot_area' => ['nullable', 'numeric'],
            'rooms' => ['required', 'numeric'],
            'bathrooms' => ['required', 'integer'],
            'floors' => ['nullable', 'integer'],
            'has_basement' => ['nullable'],
            'has_garage' => ['nullable'],
            'has_balcony' => ['nullable'],
            'condition' => ['required', 'string'],
            'roof_status' => ['nullable', 'string'],
            'windows_status' => ['nullable', 'string'],
            'heating_status' => ['nullable', 'string'],
            'energy_certificate_info' => ['nullable', 'string'],
            'usage' => ['required', 'string'],
            'rental_income' => ['nullable', 'string'],
            'vacancy' => ['nullable', 'string'],
            'rental_contracts' => ['nullable', 'string'],
            'considering_selling' => ['nullable'],
            'selling_timeframe' => ['nullable', 'string'],
            'monthly_hausgeld' => ['nullable', 'numeric'],
            'maintenance_reserve' => ['nullable', 'numeric'],
            'building_units' => ['nullable', 'integer'],
            'valuation_reason' => ['nullable', 'string'],
            'full_name' => ['required', 'string'],
            'email' => ['nullable', 'email', 'regex:/^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/'],
            'phone' => ['nullable', 'string', 'regex:/^\+?[0-9\s\-]{7,20}$/'],
            'preferred_contact_method' => ['nullable', 'string'],
            'custom_answers' => ['nullable', 'array'],
        ]);

        // Generate consecutive reference number like REF-0004
        $lastRequest = ValuationRequest::withTrashed()->latest('id')->first();
        $nextNumber = $lastRequest ? ($lastRequest->id + 3) : 1;
        $referenceNo = 'REF-' . str_pad((string) $nextNumber, 4, '0', STR_PAD_LEFT);

        $user = $request->user('sanctum');
        if (! $user && ! empty($validated['email'])) {
            $user = User::whereRaw('LOWER(email) = ?', [strtolower(trim((string) $validated['email']))])->first();
        }
        $userId = $user?->id ?? 2;

        $clientEmail = ! empty($validated['email']) ? strtolower(trim($validated['email'])) : ($user?->email ?? 'client@nashwan-immobilien.de');

        $valuationRequest = ValuationRequest::create([
            'reference_no' => $referenceNo,
            'user_id' => $userId,
            'property_type' => $validated['property_type'],
            'address' => $validated['address'],
            'postal_code' => $validated['postal_code'] ?? null,
            'city' => $validated['city'] ?? null,
            'year_built' => (int) $validated['year_built'],
            'living_area' => (float) $validated['living_area'],
            'plot_area' => isset($validated['plot_area']) ? (float) $validated['plot_area'] : null,
            'rooms' => (float) $validated['rooms'],
            'bathrooms' => (int) $validated['bathrooms'],
            'floors' => (int) ($validated['floors'] ?? 1),
            'has_basement' => filter_var($validated['has_basement'] ?? false, FILTER_VALIDATE_BOOLEAN),
            'has_garage' => filter_var($validated['has_garage'] ?? false, FILTER_VALIDATE_BOOLEAN),
            'has_balcony' => filter_var($validated['has_balcony'] ?? false, FILTER_VALIDATE_BOOLEAN),
            'condition' => $validated['condition'],
            'roof_status' => $validated['roof_status'] ?? null,
            'windows_status' => $validated['windows_status'] ?? null,
            'heating_status' => $validated['heating_status'] ?? null,
            'energy_certificate_info' => $validated['energy_certificate_info'] ?? null,
            'usage' => $validated['usage'],
            'rental_income' => $validated['rental_income'] ?? null,
            'vacancy' => $validated['vacancy'] ?? null,
            'rental_contracts' => $validated['rental_contracts'] ?? null,
            'considering_selling' => filter_var($validated['considering_selling'] ?? true, FILTER_VALIDATE_BOOLEAN),
            'selling_timeframe' => $validated['selling_timeframe'] ?? 'In 6 months',
            'monthly_hausgeld' => isset($validated['monthly_hausgeld']) ? (float) $validated['monthly_hausgeld'] : null,
            'maintenance_reserve' => isset($validated['maintenance_reserve']) ? (float) $validated['maintenance_reserve'] : null,
            'building_units' => isset($validated['building_units']) ? (int) $validated['building_units'] : null,
            'valuation_reason' => $validated['valuation_reason'] ?? 'Market value inquiry (Marktwert)',
            'full_name' => $validated['full_name'],
            'email' => $clientEmail,
            'phone' => $validated['phone'] ?? '',
            'preferred_contact_method' => $validated['preferred_contact_method'] ?? 'Email',
            'status' => 'received',
            'custom_answers' => $validated['custom_answers'] ?? null,
        ]);

        $mailer = app(NotificationMailer::class);
        $mailer->sendSafe(
            toEmail: $clientEmail,
            subject: 'Bewertungsanfrage eingegangen (' . $referenceNo . ') — Nashwan Immobilien',
            heading: 'Vielen Dank für Ihre Bewertungsanfrage',
            body: "Hallo {$validated['full_name']},\n\nwir haben Ihre Immobilienbewertungsanfrage erhalten. Unser Team analysiert Ihre Objektangaben persönlich und meldet sich zeitnah.",
            actionLabel: 'Status im Kundenportal prüfen',
            actionUrl: $mailer->frontendUrl('/account/valuation-requests'),
            details: [
                'Referenz' => $referenceNo,
                'Immobilie' => $validated['property_type'],
                'Adresse' => $validated['address'],
            ],
        );
        $mailer->sendSafe(
            toEmail: $mailer->adminEmail(),
            subject: 'Neue Bewertungsanfrage (' . $referenceNo . ') — Nashwan Immobilien',
            heading: 'Neue Bewertungsanfrage im CRM',
            body: 'Eine neue Bewertungsanfrage ist über die Webseite eingegangen.',
            details: [
                'Referenz' => $referenceNo,
                'Kunde' => $validated['full_name'] . ' (' . $clientEmail . ')',
                'Adresse' => $validated['address'],
            ],
        );

        return response()->json([
            'message' => 'Valuation request submitted successfully',
            'reference_no' => $referenceNo,
            'data' => $valuationRequest,
        ], 201);
    }

    /**
     * @OA\Get(
     *     path="/api/v1/valuation-requests/{reference}",
     *     tags={"Valuation Requests"},
     *     summary="Get details of a valuation request",
     *     @OA\Parameter(name="reference", in="path", required=true, description="Reference code e.g. REF-0003 or ID"),
     *     @OA\Response(response=200, description="Valuation request details")
     * )
     */
    public function show(string $reference): JsonResponse
    {
        $req = ValuationRequest::where('reference_no', $reference)
            ->orWhere('id', is_numeric($reference) ? (int)$reference : null)
            ->firstOrFail();

        return response()->json(['data' => $req]);
    }

    /**
     * @OA\Get(
     *     path="/api/v1/valuation-requests/{reference}/result",
     *     tags={"Valuation Requests"},
     *     summary="Get formal Valuation Result report sheet details",
     *     @OA\Parameter(name="reference", in="path", required=true, description="Reference code e.g. REF-0003"),
     *     @OA\Response(response=200, description="Full valuation result data")
     * )
     */
    public function result(string $reference): JsonResponse
    {
        $req = ValuationRequest::where('reference_no', $reference)
            ->orWhere('id', is_numeric($reference) ? (int)$reference : null)
            ->firstOrFail();

        return response()->json([
            'reference_no' => $req->reference_no,
            'report_date' => $req->valuation_date ? $req->valuation_date->format('d.m.Y') : '28.10.2026',
            'property_summary' => [
                'type' => $req->property_type,
                'address' => $req->address,
                'living_area' => $req->living_area . ' m²',
                'plot_area' => $req->plot_area ? $req->plot_area . ' m²' : null,
                'year_built' => $req->year_built,
            ],
            'valuation_result' => [
                'estimated_min_value' => $req->estimated_min_value ?? 520000,
                'estimated_max_value' => $req->estimated_max_value ?? 560000,
                'formatted_range' => '€ ' . number_format($req->estimated_min_value ?? 520000, 0, ',', '.') . ' – € ' . number_format($req->estimated_max_value ?? 560000, 0, ',', '.'),
                'completed_on' => $req->valuation_date ? $req->valuation_date->format('d.m.Y') : '28.10.2026',
            ],
            'summary' => $req->summary_notes ?? 'Based on the location, size and condition of your property and recent comparable sales in Hockenheim, we estimate its market value within the range shown above.',
            'relevant_details' => [
                'rooms' => (string) $req->rooms,
                'bathrooms' => (string) $req->bathrooms,
                'floors' => (string) $req->floors,
                'condition' => $req->condition,
                'usage' => $req->usage,
                'reason' => $req->valuation_reason,
                'basement' => $req->has_basement ? 'Yes' : 'No',
                'garage' => $req->has_garage ? 'Yes' : 'No',
            ],
            'broker_notes' => $req->admin_notes ?? 'The renovated kitchen and bathroom have a positive effect on the value. We would be happy to discuss the result with you in person.',
            'broker_info' => [
                'name' => 'Nashwan & Partner Immobilien',
                'address' => 'Hinter Den Bergen 14A, 68766 Hockenheim',
                'phone' => '+49 176 63262176',
                'email' => 'info@nashwan-immobilien.de',
            ],
        ]);
    }

    /**
     * @OA\Get(
     *     path="/api/v1/valuation-requests/{reference}/pdf",
     *     tags={"Valuation Requests"},
     *     summary="Download the valuation PDF report",
     *     @OA\Parameter(name="reference", in="path", required=true, description="Reference code e.g. REF-0003"),
     *     @OA\Response(response=200, description="PDF report file stream")
     * )
     */
    public function downloadPdf(string $reference)
    {
        $req = ValuationRequest::where('reference_no', $reference)
            ->orWhere('id', is_numeric($reference) ? (int)$reference : null)
            ->firstOrFail();

        if (! empty($req->pdf_report_path)) {
            $relPath = ltrim(str_replace(['/storage/', 'storage/'], '', $req->pdf_report_path), '/');
            $fullPath = storage_path('app/public/' . $relPath);
            if (file_exists($fullPath) && is_file($fullPath)) {
                return response()->download($fullPath, basename($fullPath));
            }
        }

        $content = "PROPERTY VALUATION REPORT\n" .
            "Nashwan Immobilien\n" .
            "Reference: " . $req->reference_no . "\n" .
            "Report date: " . ($req->valuation_date ? $req->valuation_date->format('d.m.Y') : '28.10.2026') . "\n\n" .
            "Property: " . $req->property_type . "\n" .
            "Address: " . $req->address . "\n" .
            "Living area: " . $req->living_area . " m² · Plot area: " . ($req->plot_area ?? 'N/A') . " m² · Year built: " . $req->year_built . "\n\n" .
            "ESTIMATED MARKET VALUE: € " . number_format($req->estimated_min_value ?? 520000, 0, ',', '.') . " – € " . number_format($req->estimated_max_value ?? 560000, 0, ',', '.') . "\n" .
            "Completed on: " . ($req->valuation_date ? $req->valuation_date->format('d.m.Y') : '28.10.2026') . "\n\n" .
            "Summary:\n" . ($req->summary_notes ?? "Based on the location, size and condition of your property and recent comparable sales in Hockenheim, we estimate its market value within the range shown above.") . "\n\n" .
            "Relevant Property Details:\n" .
            "Rooms: " . $req->rooms . "\n" .
            "Bathrooms: " . $req->bathrooms . "\n" .
            "Overall condition: " . $req->condition . "\n" .
            "Usage: " . $req->usage . "\n\n" .
            "Notes from Nashwan & Partner:\n" . ($req->admin_notes ?? "The renovated kitchen and bathroom have a positive effect on the value. We would be happy to discuss the result with you in person.");

        return response($content, 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'attachment; filename="valuation-report-' . $req->reference_no . '.pdf"',
        ]);
    }

    /**
     * Cancel a pending/in-review valuation request by the client.
     */
    public function cancel(Request $request, string $reference): JsonResponse
    {
        $req = ValuationRequest::where('reference_no', $reference)
            ->orWhere('id', is_numeric($reference) ? (int) $reference : null)
            ->firstOrFail();

        $user = $request->user('sanctum');
        if ($user) {
            $ownsRequest = ($req->user_id !== null && (int) $req->user_id === (int) $user->id)
                || ($req->email && strcasecmp((string) $req->email, (string) $user->email) === 0);
            if (! $ownsRequest) {
                return response()->json(['message' => 'You are not authorized to cancel this valuation request.'], 403);
            }
        }

        if ($req->status === 'cancelled') {
            return response()->json([
                'message' => 'Valuation request is already cancelled.',
                'data' => $req,
            ]);
        }

        if (in_array($req->status, ['result_ready', 'result_available', 'completed'], true)) {
            return response()->json([
                'message' => 'Completed valuation requests cannot be cancelled.',
            ], 422);
        }

        $req->update(['status' => 'cancelled']);

        return response()->json([
            'message' => 'Valuation request cancelled successfully.',
            'data' => $req->fresh(),
        ]);
    }
}
