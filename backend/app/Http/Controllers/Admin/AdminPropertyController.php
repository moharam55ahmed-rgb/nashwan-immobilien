<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Property;
use App\Models\PropertyImage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class AdminPropertyController extends Controller
{
    public function index(): JsonResponse
    {
        $properties = Property::with('images')->latest()->paginate(20);
        return response()->json($properties);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'type' => ['required', 'in:Buy,Rent'],
            'property_category' => ['required', 'string'],
            'price' => ['required', 'numeric'],
            'address' => ['required', 'string'],
            'city' => ['required', 'string'],
            'postal_code' => ['nullable', 'string'],
            'region' => ['nullable', 'string'],
            'living_area' => ['required', 'numeric'],
            'plot_area' => ['nullable', 'numeric'],
            'rooms' => ['required', 'numeric'],
            'is_featured' => ['nullable', 'boolean'],
            'status' => ['nullable', 'string'],
            'image_url' => ['nullable', 'string'],
        ]);

        $slug = Str::slug($validated['title']) . '-' . rand(100, 999);
        $formattedPrice = '€ ' . number_format($validated['price'], 0, ',', '.');

        $property = Property::create(array_merge($validated, [
            'slug' => $slug,
            'formatted_price' => $formattedPrice,
            'region' => $validated['region'] ?? 'Rhein-Neckar-Kreis',
            'status' => $validated['status'] ?? 'active',
            'is_featured' => $validated['is_featured'] ?? false,
        ]));

        if (! empty($validated['image_url'])) {
            PropertyImage::create([
                'property_id' => $property->id,
                'url' => $validated['image_url'],
                'is_primary' => true,
                'sort_order' => 1,
            ]);
        }

        return response()->json(['message' => 'Property created', 'data' => $property], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $property = Property::findOrFail($id);

        $validated = $request->validate([
            'title' => ['nullable', 'string'],
            'price' => ['nullable', 'numeric'],
            'status' => ['nullable', 'string'],
            'is_featured' => ['nullable', 'boolean'],
        ]);

        if (isset($validated['price'])) {
            $validated['formatted_price'] = '€ ' . number_format($validated['price'], 0, ',', '.');
        }

        $property->update($validated);

        return response()->json(['message' => 'Property updated', 'data' => $property]);
    }

    public function destroy(int $id): JsonResponse
    {
        $property = Property::findOrFail($id);
        $property->delete();

        return response()->json(['message' => 'Property deleted']);
    }
}
