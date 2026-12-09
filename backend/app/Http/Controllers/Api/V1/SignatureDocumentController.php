<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\SignatureDocument;
use App\Services\NotificationMailer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SignatureDocumentController extends Controller
{
    public function userIndex(Request $request): JsonResponse
    {
        $user = $request->user('sanctum');
        if (! $user) {
            return response()->json(['data' => []]);
        }

        $docs = SignatureDocument::where(function ($q) use ($user) {
                $q->where('user_id', $user->id)
                    ->orWhereRaw('LOWER(recipient_email) = ?', [strtolower((string) $user->email)]);
            })
            ->latest('id')
            ->get()
            ->map(fn (SignatureDocument $doc) => [
                'id' => $doc->id,
                'title' => $doc->title,
                'notes' => $doc->notes,
                'status' => $doc->status,
                'original_pdf_url' => '/storage/' . ltrim(str_replace(['/storage/', 'storage/'], '', $doc->original_pdf_path), '/'),
                'signed_pdf_url' => $doc->signed_pdf_path
                    ? ('/storage/' . ltrim(str_replace(['/storage/', 'storage/'], '', $doc->signed_pdf_path), '/'))
                    : null,
                'signature_name' => $doc->signature_name,
                'sent_at' => ($doc->sent_at ?? $doc->created_at)?->format('d.m.Y H:i'),
                'signed_at' => $doc->signed_at?->format('d.m.Y H:i'),
            ]);

        return response()->json(['data' => $docs]);
    }

    public function sign(Request $request, int $id): JsonResponse
    {
        $user = $request->user();

        $doc = SignatureDocument::where('id', $id)
            ->where(function ($q) use ($user) {
                $q->where('user_id', $user->id)
                    ->orWhereRaw('LOWER(recipient_email) = ?', [strtolower((string) $user->email)]);
            })
            ->firstOrFail();

        $validated = $request->validate([
            'signature_name' => ['required', 'string', 'min:2', 'max:255'],
            'signature_data' => ['nullable', 'string'],
            'signed_pdf' => ['nullable', 'file', 'mimes:pdf', 'max:15360'],
        ]);

        $signedPath = $doc->signed_pdf_path;
        if ($request->hasFile('signed_pdf')) {
            $signedPath = $request->file('signed_pdf')->store('signature-docs/signed', 'public');
        }

        $doc->update([
            'user_id' => $doc->user_id ?? $user->id,
            'signature_name' => trim($validated['signature_name']),
            'signature_data' => $validated['signature_data'] ?? null,
            'signed_pdf_path' => $signedPath,
            'status' => 'signed',
            'signed_at' => now(),
        ]);

        $mailer = app(NotificationMailer::class);
        $mailer->sendSafe(
            toEmail: $mailer->adminEmail(),
            subject: 'Dokument unterschrieben: ' . $doc->title . ' — Nashwan Immobilien',
            heading: 'Unterschriebenes Dokument zurückerhalten',
            body: "Der Kunde {$user->name} ({$user->email}) hat das Dokument \"{$doc->title}\" digital unterschrieben und zurückgesendet.",
            details: [
                'Dokument' => $doc->title,
                'Kunde' => $user->name . ' (' . $user->email . ')',
                'Unterschrift' => $doc->signature_name,
                'Datum' => now()->format('d.m.Y H:i'),
            ],
            attachmentPath: $signedPath ?: $doc->original_pdf_path,
        );

        $mailer->sendSafe(
            toEmail: $user->email,
            subject: 'Bestätigung: Dokument unterschrieben — Nashwan Immobilien',
            heading: 'Vielen Dank für Ihre Unterschrift',
            body: "Wir haben Ihre digitale Unterschrift für das Dokument \"{$doc->title}\" erhalten und an unser Team übermittelt.",
            actionLabel: 'Dokumente ansehen',
            actionUrl: $mailer->frontendUrl('/account/documents'),
        );

        return response()->json([
            'message' => 'Document signed and returned successfully.',
            'data' => $doc->fresh(),
        ]);
    }

    public function download(Request $request, int $id)
    {
        $user = $request->user();

        $doc = SignatureDocument::where('id', $id)
            ->where(function ($q) use ($user) {
                $q->where('user_id', $user->id)
                    ->orWhereRaw('LOWER(recipient_email) = ?', [strtolower((string) $user->email)]);
            })
            ->firstOrFail();

        $path = ($request->boolean('signed') && $doc->signed_pdf_path)
            ? $doc->signed_pdf_path
            : $doc->original_pdf_path;

        $rel = ltrim(str_replace(['/storage/', 'storage/'], '', $path), '/');
        $fullPath = storage_path('app/public/' . $rel);

        if (! is_file($fullPath)) {
            abort(404, 'Document file not found.');
        }

        return response()->download($fullPath, basename($fullPath));
    }
}
