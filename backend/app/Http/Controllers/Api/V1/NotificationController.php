<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * @OA\Tag(
 *     name="Notifications",
 *     description="User Notifications for Portal Updates"
 * )
 */
class NotificationController extends Controller
{
    /**
     * @OA\Get(
     *     path="/api/v1/user/notifications",
     *     tags={"Notifications"},
     *     summary="Get user notifications list",
     *     security={{"sanctum":{}}},
     *     @OA\Response(response=200, description="Notifications list")
     * )
     */
    public function index(Request $request): JsonResponse
    {
        $notifications = [
            [
                'id' => '1',
                'title' => 'Valuation Report Ready',
                'message' => 'Report for REF-0003 is available to download.',
                'time_ago' => '2 hours ago',
                'read' => false,
            ],
            [
                'id' => '2',
                'title' => 'Exposé Unlocked',
                'message' => 'Property Title B exposé is now available.',
                'time_ago' => 'Yesterday',
                'read' => false,
            ],
        ];

        return response()->json(['data' => $notifications]);
    }

    /**
     * @OA\Post(
     *     path="/api/v1/user/notifications/mark-read",
     *     tags={"Notifications"},
     *     summary="Mark all user notifications as read",
     *     security={{"sanctum":{}}},
     *     @OA\Response(response=200, description="Notifications marked as read")
     * )
     */
    public function markAllRead(): JsonResponse
    {
        return response()->json(['message' => 'All notifications marked as read']);
    }
}
