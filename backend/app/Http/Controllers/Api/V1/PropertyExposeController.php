<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\PropertyExpose;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * @OA\Tag(
 *     name="Property Exposés",
 *     description="User Exposé Access, Digital Signature & Secure Downloads"
 * )
 */
class PropertyExposeController extends Controller
{
    /**
     * @OA\Get(
     *     path="/api/v1/user/exposes",
     *     tags={"Property Exposés"},
     *     summary="List client property exposés with access metrics",
     *     security={{"sanctum":{}}},
     *     @OA\Parameter(name="status", in="query", required=false, description="Filter: locked, signature_pending, available"),
     *     @OA\Parameter(name="search", in="query", required=false),
     *     @OA\Response(response=200, description="List of exposés with metrics")
     * )
     */
    public function userIndex(Request $request): JsonResponse
    {
        $user = $request->user();
        $query = PropertyExpose::with(['property.images'])->where('user_id', $user->id);

        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        $exposes = $query->latest('id')->get();

        // Calculate 3 Metrics from Figma Image 6 & 9
        $allUserExposes = PropertyExpose::where('user_id', $user->id)->get();
        $total = $allUserExposes->count();
        $pending = $allUserExposes->where('status', 'signature_pending')->count();
        $available = $allUserExposes->where('status', 'available')->count();

        $formatted = $exposes->map(function ($item) {
            $prop = $item->property;
            $primaryImg = $prop?->images->first()?->url ?? '/images/hero-main.png';

            return [
                'id' => (string) $item->id,
                'ref' => $item->reference_no,
                'title' => $prop?->title ?? 'Property Title',
                'propertyType' => $prop?->property_category ?? 'House',
                'location' => $prop ? ($prop->city . ', ' . $prop->region) : 'Location placeholder, Rhein-Neckar-Kreis',
                'image' => $primaryImg,
                'requestedDate' => $item->requested_at ? $item->requested_at->format('d.m.Y') : 'DD.MM.YYYY',
                'status' => $item->status,
            ];
        });

        return response()->json([
            'metrics' => [
                'total' => $total,
                'awaiting_signature' => $pending,
                'available' => $available,
            ],
            'data' => $formatted,
        ]);
    }

    /**
     * @OA\Post(
     *     path="/api/v1/user/exposes/{id}/sign-agreement",
     *     tags={"Property Exposés"},
     *     summary="Digitally sign agreement to unlock property exposé",
     *     security={{"sanctum":{}}},
     *     @OA\Parameter(name="id", in="path", required=true),
     *     @OA\Response(response=200, description="Agreement recorded and exposé unlocked")
     * )
     */
    public function signAgreement(Request $request, string $id): JsonResponse
    {
        $user = $request->user();
        $expose = PropertyExpose::where('user_id', $user->id)
            ->where(function ($q) use ($id) {
                $q->where('id', is_numeric($id) ? (int)$id : null)
                  ->orWhere('reference_no', $id);
            })->firstOrFail();

        $expose->update([
            'status' => 'available',
            'agreement_signed_at' => now(),
            'unlocked_at' => now(),
        ]);

        return response()->json([
            'message' => 'Brokerage agreement signed. Exposé is now available.',
            'data' => $expose,
        ]);
    }

    /**
     * @OA\Get(
     *     path="/api/v1/user/exposes/{id}/download",
     *     tags={"Property Exposés"},
     *     summary="Download unlocked full property exposé",
     *     security={{"sanctum":{}}},
     *     @OA\Parameter(name="id", in="path", required=true),
     *     @OA\Response(response=200, description="Exposé document stream")
     * )
     */
    public function download(Request $request, string $id)
    {
        $user = $request->user();
        $expose = PropertyExpose::with('property')->where('user_id', $user->id)
            ->where(function ($q) use ($id) {
                $q->where('id', is_numeric($id) ? (int)$id : null)
                  ->orWhere('reference_no', $id);
            })->firstOrFail();

        $prop = $expose->property;
        $title = $prop?->title ?? 'Property Title B';

        $content = "FULL PROPERTY EXPOSE\n" .
            "Nashwan & Partner Immobilien\n" .
            "Reference: " . $expose->reference_no . "\n\n" .
            "Title: " . $title . "\n" .
            "Type: " . ($prop?->property_category ?? 'Apartment') . "\n" .
            "Location: " . ($prop?->city ?? 'Hockenheim') . ", Rhein-Neckar-Kreis\n" .
            "Purchase Price: " . ($prop?->formatted_price ?? '€ 380,000') . "\n" .
            "Living Area: " . ($prop?->living_area ?? '95') . " m²\n\n" .
            "Full property specifications, floor plans, and documentation confirmed.\n" .
            "Broker Contact: +49 176 63262176 · info@nashwan-immobilien.de";

        return response($content, 200, [
            'Content-Type' => 'text/plain',
            'Content-Disposition' => 'attachment; filename="Expose-' . str_replace(' ', '-', $title) . '.txt"',
        ]);
    }
}
