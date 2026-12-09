<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Property;
use App\Models\SavedProperty;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SavedPropertyController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $saved = SavedProperty::with(['property.images' => fn ($q) => $q->orderBy('sort_order')])
            ->where('user_id', $user->id)
            ->latest('id')
            ->get();

        $properties = $saved
            ->map(fn (SavedProperty $s) => $s->property)
            ->filter()
            ->values();

        return response()->json([
            'ids' => $properties->pluck('id')->map(fn ($id) => (string) $id)->values(),
            'data' => $properties,
        ]);
    }

    public function toggle(Request $request, string $propertyId): JsonResponse
    {
        $user = $request->user();

        $property = Property::where('id', is_numeric($propertyId) ? (int) $propertyId : 0)
            ->orWhere('slug', $propertyId)
            ->firstOrFail();

        $existing = SavedProperty::where('user_id', $user->id)
            ->where('property_id', $property->id)
            ->first();

        if ($existing) {
            $existing->delete();
            $saved = false;
        } else {
            SavedProperty::create([
                'user_id' => $user->id,
                'property_id' => $property->id,
            ]);
            $saved = true;
        }

        $ids = SavedProperty::where('user_id', $user->id)
            ->pluck('property_id')
            ->map(fn ($id) => (string) $id)
            ->values();

        return response()->json([
            'saved' => $saved,
            'property_id' => (string) $property->id,
            'ids' => $ids,
        ]);
    }
}
