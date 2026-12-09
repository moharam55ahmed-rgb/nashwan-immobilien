<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\ContactInquiry;
use App\Services\NotificationMailer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * @OA\Tag(
 *     name="Inquiries",
 *     description="General Contact and Consultation Requests"
 * )
 */
class InquiryController extends Controller
{
    /**
     * @OA\Post(
     *     path="/api/v1/inquiries",
     *     tags={"Inquiries"},
     *     summary="Submit contact inquiry or consultation request",
     *     @OA\RequestBody(
     *         required=true,
     *         @OA\JsonContent(
     *             required={"name","email","message"},
     *             @OA\Property(property="name", type="string", example="Max Mustermann"),
     *             @OA\Property(property="email", type="string", format="email", example="client@example.com"),
     *             @OA\Property(property="phone", type="string", example="+49 176 1234567"),
     *             @OA\Property(property="subject", type="string", example="Consultation Request"),
     *             @OA\Property(property="message", type="string", example="I would like to discuss selling a house."),
     *             @OA\Property(property="type", type="string", enum={"general","consultation","property_inquiry"}, example="consultation")
     *         )
     *     ),
     *     @OA\Response(response=201, description="Inquiry received")
     * )
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'regex:/^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/', 'max:255'],
            'phone' => ['nullable', 'string', 'regex:/^\+?[0-9\s\-]{7,20}$/', 'max:50'],
            'subject' => ['nullable', 'string', 'max:255'],
            'message' => ['required', 'string'],
            'type' => ['nullable', 'string'],
            'property_id' => ['nullable', 'exists:properties,id'],
        ]);

        $inquiry = ContactInquiry::create([
            'name' => $validated['name'],
            'email' => strtolower(trim($validated['email'])),
            'phone' => $validated['phone'] ?? null,
            'subject' => $validated['subject'] ?? 'Website Inquiry',
            'message' => $validated['message'],
            'type' => $validated['type'] ?? 'general',
            'property_id' => $validated['property_id'] ?? null,
            'status' => 'new',
        ]);

        $mailer = app(NotificationMailer::class);
        $mailer->sendSafe(
            toEmail: $inquiry->email,
            subject: 'Anfrage erhalten — Nashwan Immobilien',
            heading: 'Vielen Dank für Ihre Nachricht',
            body: "Hallo {$inquiry->name},\n\nwir haben Ihre Nachricht erhalten und melden uns schnellstmöglich bei Ihnen.",
            details: [
                'Betreff' => $inquiry->subject,
                'Nachricht' => $inquiry->message,
            ],
        );
        $mailer->sendSafe(
            toEmail: $mailer->adminEmail(),
            subject: 'Neue Kontaktanfrage: ' . $inquiry->subject . ' — Nashwan Immobilien',
            heading: 'Neue Kontaktanfrage eingegangen',
            body: $inquiry->message,
            details: [
                'Name' => $inquiry->name,
                'E-Mail' => $inquiry->email,
                'Telefon' => $inquiry->phone ?: '—',
                'Typ' => $inquiry->type,
            ],
        );

        return response()->json([
            'message' => 'Thank you for your message. Our team will contact you shortly.',
            'data' => $inquiry,
        ], 201);
    }
}
