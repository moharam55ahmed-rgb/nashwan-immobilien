<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\PropertyExpose;
use App\Services\NotificationMailer;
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
        $user = $request->user('sanctum');
        $query = PropertyExpose::with(['property.images']);
        if ($user) {
            $query->where('user_id', $user->id);
        }

        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        $exposes = $query->latest('id')->get();

        // Calculate 3 Metrics from Figma Image 6 & 9
        $allUserExposes = $user ? PropertyExpose::where('user_id', $user->id)->get() : PropertyExpose::all();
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
        $user = $request->user('sanctum');
        if (! $user) {
            return response()->json(['message' => 'Please sign in first to digitally sign the brokerage agreement.'], 401);
        }

        $validated = $request->validate([
            'terms_accepted' => ['accepted'],
            'commission_confirmed' => ['accepted'],
            'signature_name' => ['required', 'string', 'min:2', 'max:255'],
            'signature_data' => ['nullable', 'string'],
        ]);

        $expose = PropertyExpose::with('property')
            ->where('user_id', $user->id)
            ->where(function ($q) use ($id) {
                $q->where('id', is_numeric($id) ? (int) $id : null)
                    ->orWhere('reference_no', $id);
            })
            ->firstOrFail();

        $expose->update([
            'status' => 'available',
            'terms_accepted_at' => now(),
            'commission_confirmed_at' => now(),
            'agreement_signed_at' => now(),
            'unlocked_at' => now(),
            'signature_name' => trim($validated['signature_name']),
            'signature_data' => $validated['signature_data'] ?? null,
        ]);

        $mailer = app(NotificationMailer::class);
        $propTitle = $expose->property?->title_de ?: ($expose->property?->title ?? $expose->reference_no);

        $mailer->sendSafe(
            toEmail: $user->email,
            subject: 'Exposé freigeschaltet: ' . $propTitle . ' — Nashwan Immobilien',
            heading: 'Ihr Exposé steht jetzt zum Download bereit',
            body: "Hallo {$user->name},\n\nvielen Dank für Ihre Bestätigung und digitale Unterschrift. Das vollständige Exposé für \"{$propTitle}\" wurde freigeschaltet.",
            actionLabel: 'Exposé ansehen',
            actionUrl: $mailer->frontendUrl('/account/exposes/ready?id=' . $expose->id),
            details: [
                'Referenz' => $expose->reference_no,
                'Immobilie' => $propTitle,
                'Signatur' => $expose->signature_name,
            ],
        );

        $mailer->sendSafe(
            toEmail: $mailer->adminEmail(),
            subject: 'Exposé freigeschaltet & Provisionsvereinbarung signiert (' . $expose->reference_no . ')',
            heading: 'Provisionsvereinbarung digital bestätigt',
            body: "Ein Kunde hat die Bedingungen und Provisionsvereinbarung digital signiert.",
            details: [
                'Referenz' => $expose->reference_no,
                'Kunde' => $user->name . ' (' . $user->email . ')',
                'Immobilie' => $propTitle,
                'Signatur' => $expose->signature_name,
            ],
        );

        return response()->json([
            'message' => 'Commission agreement signed and full exposé unlocked.',
            'data' => $expose->fresh(),
        ]);
    }

    public function show(Request $request, string $id): JsonResponse
    {
        $user = $request->user('sanctum');
        $query = PropertyExpose::with(['property.images']);
        if ($user) {
            $query->where('user_id', $user->id);
        }
        $expose = $query->where(function ($q) use ($id) {
            $q->where('id', is_numeric($id) ? (int) $id : null)
              ->orWhere('reference_no', $id);
        })->firstOrFail();

        $prop = $expose->property;
        $rawFiles = [];
        if (is_array($expose->files) && ! empty($expose->files)) {
            $rawFiles = array_values(array_filter($expose->files));
        }
        if ($expose->document_path && ! in_array($expose->document_path, $rawFiles, true)) {
            array_unshift($rawFiles, $expose->document_path);
        }

        $attachments = [];
        foreach ($rawFiles as $idx => $pathItem) {
            $rel = ltrim(str_replace(['/storage/', 'storage/'], '', (string) $pathItem), '/');
            $full = storage_path('app/public/' . $rel);
            $exists = is_file($full);
            $bytes = $exists ? filesize($full) : 0;
            $sizeLabel = $exists
                ? ($bytes >= 1048576 ? round($bytes / 1048576, 2) . ' MB' : ($bytes >= 1024 ? round($bytes / 1024, 1) . ' KB' : $bytes . ' B'))
                : 'Generated PDF';
            $attachments[] = [
                'index' => $idx,
                'name' => basename((string) $pathItem),
                'format' => strtoupper(pathinfo((string) $pathItem, PATHINFO_EXTENSION) ?: 'PDF'),
                'size' => $sizeLabel,
                'url' => '/storage/' . $rel,
                'exists' => $exists,
            ];
        }

        $rawPath = $rawFiles[0] ?? $expose->document_path;
        $relPath = $rawPath ? ltrim(str_replace(['/storage/', 'storage/'], '', $rawPath), '/') : null;
        $fullPath = $relPath ? storage_path('app/public/' . $relPath) : null;
        $fileExists = $fullPath && file_exists($fullPath) && is_file($fullPath);

        $fileName = $rawPath ? basename($rawPath) : ('Expose-' . $expose->reference_no . '.pdf');
        $fileExt = strtoupper(pathinfo($fileName, PATHINFO_EXTENSION) ?: 'PDF');
        $fileSize = $attachments[0]['size'] ?? 'Generated PDF';

        return response()->json([
            'data' => [
                'id' => (string) $expose->id,
                'ref' => $expose->reference_no,
                'status' => $expose->status,
                'title' => $prop?->title ?? 'Property',
                'title_de' => $prop?->title_de ?? $prop?->title ?? 'Immobilie',
                'title_ar' => $prop?->title_ar ?? $prop?->title ?? 'عقار',
                'propertyType' => $prop?->property_category ?? 'Property',
                'location' => $prop ? trim(($prop->city ?? '') . ', ' . ($prop->region ?? 'Rhein-Neckar-Kreis'), ', ') : 'Rhein-Neckar-Kreis',
                'file_name' => $fileName,
                'file_format' => $fileExt,
                'file_size' => $fileSize,
                'has_uploaded_file' => $fileExists,
                'files' => $attachments,
                'signature_name' => $expose->signature_name,
                'commission_confirmed_at' => $expose->commission_confirmed_at?->format('d.m.Y H:i'),
                'unlocked_on' => $expose->unlocked_at
                    ? $expose->unlocked_at->format('d.m.Y')
                    : ($expose->updated_at ? $expose->updated_at->format('d.m.Y') : '—'),
                'agreement_signed_at' => $expose->agreement_signed_at?->format('d.m.Y H:i'),
                'requested_at' => $expose->requested_at?->format('d.m.Y'),
            ],
        ]);
    }

    public function requestAccess(Request $request): JsonResponse
    {
        $user = $request->user('sanctum');
        if (! $user) {
            return response()->json([
                'message' => 'Authentication required to request a full property exposé.',
            ], 401);
        }

        $validated = $request->validate([
            'property_id' => ['required', 'exists:properties,id'],
        ]);

        $userId = $user->id;
        $existing = PropertyExpose::where('user_id', $userId)
            ->where('property_id', $validated['property_id'])
            ->first();

        if ($existing) {
            return response()->json([
                'message' => 'Exposé request already exists',
                'data' => $existing,
            ]);
        }

        $last = PropertyExpose::withTrashed()->latest('id')->first();
        $nextNum = $last ? ($last->id + 101) : 101;
        $ref = 'REF-' . str_pad((string) $nextNum, 4, '0', STR_PAD_LEFT);

        $expose = PropertyExpose::with('property')->create([
            'reference_no' => $ref,
            'user_id' => $userId,
            'property_id' => $validated['property_id'],
            'status' => 'signature_pending',
            'requested_at' => now(),
        ]);

        $mailer = app(NotificationMailer::class);
        $mailer->sendSafe(
            toEmail: $mailer->adminEmail(),
            subject: 'Neue Exposé-Anfrage (' . $ref . ') — Nashwan Immobilien',
            heading: 'Neue Exposé-Anfrage eingegangen',
            body: "Der Kunde {$user->name} ({$user->email}) hat das vollständige Exposé angefordert.",
            details: [
                'Referenz' => $ref,
                'Kunde' => $user->name . ' (' . $user->email . ')',
            ],
        );

        return response()->json([
            'message' => 'Exposé access requested',
            'data' => $expose,
        ], 201);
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
        $user = $request->user('sanctum');
        $query = PropertyExpose::with('property');
        if ($user) {
            $query->where('user_id', $user->id);
        }
        $expose = $query->where(function ($q) use ($id) {
                $q->where('id', is_numeric($id) ? (int)$id : null)
                  ->orWhere('reference_no', $id);
            })->firstOrFail();

        if ($expose->status !== 'available') {
            return response()->json([
                'message' => 'This exposé is locked until the commission agreement is signed.',
            ], 403);
        }

        $inline = $request->boolean('inline');
        $rawFiles = is_array($expose->files) ? array_values(array_filter($expose->files)) : [];
        if ($expose->document_path && ! in_array($expose->document_path, $rawFiles, true)) {
            array_unshift($rawFiles, $expose->document_path);
        }
        $fileIndex = max(0, (int) $request->query('file_index', 0));
        $rawPath = $rawFiles[$fileIndex] ?? $expose->document_path;

        if ($rawPath) {
            $relPath = ltrim(str_replace(['/storage/', 'storage/'], '', $rawPath), '/');
            $fullPath = storage_path('app/public/' . $relPath);
            if (file_exists($fullPath) && is_file($fullPath)) {
                $mime = mime_content_type($fullPath) ?: 'application/pdf';
                if ($inline) {
                    return response()->file($fullPath, [
                        'Content-Type' => $mime,
                        'Content-Disposition' => 'inline; filename="' . basename($fullPath) . '"',
                    ]);
                }
                return response()->download($fullPath, basename($fullPath), [
                    'Content-Type' => $mime,
                ]);
            }
        }

        $prop = $expose->property;
        $title = $prop?->title_de ?: ($prop?->title ?? 'Property');
        $pdfBytes = $this->buildSimplePdf([
            'NASHWAN IMMOBILIEN',
            'OFFICIAL PROPERTY EXPOSE',
            '------------------------------------------------------------',
            'Reference No.: ' . $expose->reference_no,
            'Property Title: ' . $title,
            'Category: ' . ($prop?->property_category ?? 'Property'),
            'Location: ' . ($prop?->city ?? 'Hockenheim') . ', ' . ($prop?->region ?? 'Rhein-Neckar-Kreis'),
            'Price: ' . ($prop?->formatted_price ?? 'On Request'),
            'Living Area: ' . ($prop?->living_area ? ($prop->living_area . ' sqm') : 'On Request'),
            'Rooms: ' . ($prop?->rooms ?? 'On Request'),
            'Approved On: ' . ($expose->unlocked_at ? $expose->unlocked_at->format('d.m.Y') : now()->format('d.m.Y')),
            '------------------------------------------------------------',
            'Full property specifications and brokerage documentation',
            'have been approved for your personal client portal.',
            'Contact: +49 176 63262176 | info@nashwan-immobilien.de',
        ]);

        $safeName = 'Expose-' . preg_replace('/[^A-Za-z0-9\-_]/', '-', $expose->reference_no) . '.pdf';
        $disposition = $inline ? 'inline' : 'attachment';

        return response($pdfBytes, 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => $disposition . '; filename="' . $safeName . '"',
            'Content-Length' => (string) strlen($pdfBytes),
        ]);
    }

    /**
     * Build a minimal valid PDF 1.4 document with standard Helvetica font.
     */
    private function buildSimplePdf(array $lines): string
    {
        $escape = static function (string $text): string {
            $ascii = iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $text);
            if ($ascii === false) {
                $ascii = preg_replace('/[^\x20-\x7E]/', '', $text) ?? '';
            }
            return str_replace(['\\', '(', ')'], ['\\\\', '\\(', '\\)'], $ascii);
        };

        $stream = "BT\n/F1 16 Tf\n50 770 Td\n";
        foreach ($lines as $i => $line) {
            if ($i === 0) {
                $stream .= "(" . $escape($line) . ") Tj\n";
            } elseif ($i === 1) {
                $stream .= "/F1 12 Tf\n0 -22 Td\n(" . $escape($line) . ") Tj\n/F1 11 Tf\n";
            } else {
                $stream .= "0 -20 Td\n(" . $escape($line) . ") Tj\n";
            }
        }
        $stream .= "ET\n";

        $objects = [
            1 => "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
            2 => "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
            3 => "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n",
            4 => "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
            5 => "5 0 obj\n<< /Length " . strlen($stream) . " >>\nstream\n" . $stream . "endstream\nendobj\n",
        ];

        $pdf = "%PDF-1.4\n";
        $offsets = [0];
        foreach ($objects as $num => $obj) {
            $offsets[$num] = strlen($pdf);
            $pdf .= $obj;
        }

        $xrefOffset = strlen($pdf);
        $pdf .= "xref\n0 " . (count($objects) + 1) . "\n";
        $pdf .= "0000000000 65535 f \n";
        for ($i = 1; $i <= count($objects); $i++) {
            $pdf .= sprintf("%010d 00000 n \n", $offsets[$i]);
        }
        $pdf .= "trailer\n<< /Size " . (count($objects) + 1) . " /Root 1 0 R >>\n";
        $pdf .= "startxref\n" . $xrefOffset . "\n%%EOF\n";

        return $pdf;
    }
}
