<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\ClientMessage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ClientMessageController extends Controller
{
    public function userIndex(Request $request): JsonResponse
    {
        $user = $request->user();

        $messages = ClientMessage::with('sender')
            ->where(function ($q) use ($user) {
                $q->where('user_id', $user->id)
                    ->orWhereRaw('LOWER(recipient_email) = ?', [strtolower((string) $user->email)]);
            })
            ->latest('id')
            ->get()
            ->map(function (ClientMessage $msg) {
                return [
                    'id' => $msg->id,
                    'subject' => $msg->subject,
                    'body' => $msg->body,
                    'sender_name' => $msg->sender?->name ?? 'Nashwan Immobilien',
                    'related_type' => $msg->related_type,
                    'related_id' => $msg->related_id,
                    'attachment_url' => $msg->attachment_path
                        ? ('/storage/' . ltrim(str_replace(['/storage/', 'storage/'], '', $msg->attachment_path), '/'))
                        : null,
                    'is_read' => (bool) $msg->is_read,
                    'sent_at' => ($msg->sent_at ?? $msg->created_at)?->format('d.m.Y H:i'),
                ];
            });

        return response()->json([
            'unread_count' => $messages->where('is_read', false)->count(),
            'data' => $messages->values(),
        ]);
    }

    public function markRead(Request $request, int $id): JsonResponse
    {
        $user = $request->user();

        $message = ClientMessage::where('id', $id)
            ->where(function ($q) use ($user) {
                $q->where('user_id', $user->id)
                    ->orWhereRaw('LOWER(recipient_email) = ?', [strtolower((string) $user->email)]);
            })
            ->firstOrFail();

        $message->update(['is_read' => true]);

        return response()->json(['message' => 'Marked as read']);
    }
}
