<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Property;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * @OA\Tag(
 *     name="Properties",
 *     description="Real Estate Property Catalog, Search & Filtering"
 * )
 */
class PropertyController extends Controller
{
    /**
     * @OA\Get(
     *     path="/api/v1/properties",
     *     tags={"Properties"},
     *     summary="List properties with search filters and pagination",
     *     @OA\Parameter(name="type", in="query", description="Filter by transaction: Buy or Rent", required=false, @OA\Schema(type="string", enum={"Buy","Rent"})),
     *     @OA\Parameter(name="category", in="query", description="Property category (House, Apartment, etc.)", required=false, @OA\Schema(type="string")),
     *     @OA\Parameter(name="location", in="query", description="City, postcode or keyword", required=false, @OA\Schema(type="string")),
     *     @OA\Parameter(name="min_price", in="query", required=false, @OA\Schema(type="number")),
     *     @OA\Parameter(name="max_price", in="query", required=false, @OA\Schema(type="number")),
     *     @OA\Parameter(name="rooms", in="query", required=false, @OA\Schema(type="number")),
     *     @OA\Parameter(name="is_featured", in="query", required=false, @OA\Schema(type="boolean")),
     *     @OA\Response(response=200, description="Properties list")
     * )
     */
    public function index(Request $request): JsonResponse
    {
        $query = Property::with(['images' => function ($q) {
            $q->orderBy('sort_order');
        }])->whereIn('status', ['active', 'published']);

        // Filter: Type (Buy / Rent)
        if ($request->filled('type') && strtolower($request->type) !== 'all') {
            $query->whereRaw('LOWER(type) = ?', [strtolower($request->type)]);
        }

        // Filter: Property Category
        if ($request->filled('category') && strtolower($request->category) !== 'all' && strtolower($request->category) !== 'all types') {
            $cat = strtolower($request->category);
            $query->whereRaw('LOWER(property_category) LIKE ?', ["%{$cat}%"]);
        }

        // Filter: Location (City / Postal Code)
        if ($request->filled('location') && strtolower($request->location) !== 'all' && strtolower($request->location) !== 'city or postcode') {
            $loc = strtolower($request->location);
            $query->where(function ($q) use ($loc) {
                $q->whereRaw('LOWER(city) LIKE ?', ["%{$loc}%"])
                  ->orWhereRaw('LOWER(postal_code) LIKE ?', ["%{$loc}%"])
                  ->orWhereRaw('LOWER(address) LIKE ?', ["%{$loc}%"])
                  ->orWhereRaw('LOWER(region) LIKE ?', ["%{$loc}%"]);
            });
        }

        // Filter: Price
        if ($request->filled('min_price')) {
            $query->where('price', '>=', (float) $request->min_price);
        }
        if ($request->filled('max_price')) {
            $query->where('price', '<=', (float) $request->max_price);
        }

        // Filter: Rooms
        if ($request->filled('rooms')) {
            $query->where('rooms', '>=', (float) $request->rooms);
        }

        // Filter: Featured
        if ($request->boolean('is_featured')) {
            $query->where('is_featured', true);
        }

        // Sorting
        $sort = $request->get('sort', 'newest');
        if ($sort === 'price_asc') {
            $query->orderBy('price', 'asc');
        } elseif ($sort === 'price_desc') {
            $query->orderBy('price', 'desc');
        } else {
            $query->latest();
        }

        $perPage = (int) $request->get('per_page', 12);
        $properties = $query->paginate($perPage);

        return response()->json($properties);
    }

    /**
     * @OA\Get(
     *     path="/api/v1/properties/featured",
     *     tags={"Properties"},
     *     summary="List featured properties for the homepage",
     *     @OA\Response(response=200, description="Featured properties list")
     * )
     */
    public function featured(): JsonResponse
    {
        $featured = Property::with(['images' => function ($q) {
            $q->orderBy('sort_order');
        }])
            ->whereIn('status', ['active', 'published'])
            ->where('is_featured', true)
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->take(12)
            ->get();

        return response()->json(['data' => $featured]);
    }

    /**
     * @OA\Get(
     *     path="/api/v1/properties/{identifier}",
     *     tags={"Properties"},
     *     summary="Get single property by slug or ID",
     *     @OA\Parameter(name="identifier", in="path", required=true, description="Property slug or numeric ID"),
     *     @OA\Response(response=200, description="Property details"),
     *     @OA\Response(response=404, description="Property not found")
     * )
     */
    public function show(string $identifier): JsonResponse
    {
        $property = Property::with(['images' => function ($q) {
            $q->orderBy('sort_order');
        }])->where('slug', $identifier)
           ->orWhere('id', is_numeric($identifier) ? (int)$identifier : null)
           ->firstOrFail();

        return response()->json(['data' => $property]);
    }
}
