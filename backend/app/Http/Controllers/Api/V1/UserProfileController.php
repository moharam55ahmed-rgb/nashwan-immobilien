<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;

/**
 * @OA\Tag(
 *     name="User Profile",
 *     description="Account Settings & Profile Management"
 * )
 */
class UserProfileController extends Controller
{
    /**
     * @OA\Put(
     *     path="/api/v1/user/profile",
     *     tags={"User Profile"},
     *     summary="Update current user contact profile",
     *     security={{"sanctum":{}}},
     *     @OA\RequestBody(
     *         required=true,
     *         @OA\JsonContent(
     *             required={"name","email"},
     *             @OA\Property(property="name", type="string", example="Marwa Elsodany"),
     *             @OA\Property(property="email", type="string", format="email", example="name@example.com"),
     *             @OA\Property(property="phone", type="string", example="+49 176 63262176")
     *         )
     *     ),
     *     @OA\Response(response=200, description="Profile updated")
     * )
     */
    public function update(Request $request): JsonResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'regex:/^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/', 'max:255', 'unique:users,email,' . $user->id],
            'phone' => ['nullable', 'string', 'regex:/^\+?[0-9\s\-]{7,20}$/', 'max:50'],
            'notification_preferences' => ['nullable', 'array'],
        ]);

        $words = explode(' ', trim($validated['name']));
        $initials = count($words) >= 2
            ? mb_strtoupper(mb_substr($words[0], 0, 1) . mb_substr(end($words), 0, 1))
            : mb_strtoupper(mb_substr($validated['name'], 0, 2));

        $user->update([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'] ?? $user->phone,
            'avatar_initials' => $initials,
            'notification_preferences' => $validated['notification_preferences'] ?? $user->notification_preferences,
        ]);

        return response()->json([
            'message' => 'Profile updated successfully',
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
                'phone' => $user->phone,
                'avatar_initials' => $user->avatar_initials,
                'email_verified' => ! is_null($user->email_verified_at),
                'notification_preferences' => $user->notification_preferences,
            ],
        ]);
    }

    /**
     * @OA\Put(
     *     path="/api/v1/user/password",
     *     tags={"User Profile"},
     *     summary="Update account password",
     *     security={{"sanctum":{}}},
     *     @OA\RequestBody(
     *         required=true,
     *         @OA\JsonContent(
     *             required={"current_password","password","password_confirmation"},
     *             @OA\Property(property="current_password", type="string", format="password"),
     *             @OA\Property(property="password", type="string", format="password"),
     *             @OA\Property(property="password_confirmation", type="string", format="password")
     *         )
     *     ),
     *     @OA\Response(response=200, description="Password updated")
     * )
     */
    public function updatePassword(Request $request): JsonResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'current_password' => ['required', 'current_password'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $user->update([
            'password' => Hash::make($validated['password']),
        ]);

        return response()->json(['message' => 'Password updated successfully']);
    }
}
