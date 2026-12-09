<?php

namespace App\Services;

use App\Mail\NashwanNotificationMail;
use App\Models\ClientMessage;
use App\Models\User;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class NotificationMailer
{
    public function adminEmail(): string
    {
        return (string) (env('ADMIN_NOTIFICATION_EMAIL') ?: config('mail.from.address', 'info@nashwan-immobilien.de'));
    }

    public function frontendUrl(string $path = ''): string
    {
        $base = rtrim((string) config('app.frontend_url', 'https://nashwan-immobilien.de'), '/');

        return $path !== '' ? $base . '/' . ltrim($path, '/') : $base;
    }

    /**
     * Safely send an email without ever breaking the HTTP request if SMTP is misconfigured.
     */
    public function sendSafe(
        ?string $toEmail,
        string $subject,
        string $heading,
        string $body,
        ?string $actionLabel = null,
        ?string $actionUrl = null,
        array $details = [],
        ?string $attachmentPath = null,
    ): bool {
        if (empty($toEmail) || ! filter_var($toEmail, FILTER_VALIDATE_EMAIL)) {
            return false;
        }

        try {
            $fullAttachment = null;
            if ($attachmentPath) {
                $rel = ltrim(str_replace(['/storage/', 'storage/'], '', $attachmentPath), '/');
                $candidate = storage_path('app/public/' . $rel);
                if (is_file($candidate)) {
                    $fullAttachment = $candidate;
                }
            }

            Mail::to($toEmail)->send(new NashwanNotificationMail(
                mailSubject: $subject,
                heading: $heading,
                bodyText: $body,
                actionLabel: $actionLabel,
                actionUrl: $actionUrl,
                details: $details,
                attachmentFilePath: $fullAttachment,
            ));

            return true;
        } catch (\Throwable $e) {
            Log::error('[NotificationMailer] Failed to send email to ' . $toEmail . ': ' . $e->getMessage());

            return false;
        }
    }

    /**
     * Send a direct CRM message to a client AND store it in client_messages so it shows up in their portal.
     */
    public function sendCrmMessageToClient(
        string $recipientEmail,
        ?string $recipientName,
        string $subject,
        string $body,
        ?int $userId = null,
        ?string $relatedType = null,
        ?int $relatedId = null,
        ?string $attachmentPath = null,
        ?int $senderId = null,
    ): ClientMessage {
        if (! $userId) {
            $matchedUser = User::whereRaw('LOWER(email) = ?', [strtolower(trim($recipientEmail))])->first();
            $userId = $matchedUser?->id;
        }

        $message = ClientMessage::create([
            'user_id' => $userId,
            'recipient_email' => strtolower(trim($recipientEmail)),
            'recipient_name' => $recipientName,
            'subject' => $subject,
            'body' => $body,
            'related_type' => $relatedType,
            'related_id' => $relatedId,
            'attachment_path' => $attachmentPath,
            'sender_id' => $senderId ?? auth()->id(),
            'is_read' => false,
            'sent_at' => now(),
        ]);

        $this->sendSafe(
            toEmail: $recipientEmail,
            subject: $subject . ' — Nashwan Immobilien',
            heading: $subject,
            body: $body,
            actionLabel: 'Im Kundenportal ansehen',
            actionUrl: $this->frontendUrl('/account/messages'),
            attachmentPath: $attachmentPath,
        );

        return $message;
    }
}
