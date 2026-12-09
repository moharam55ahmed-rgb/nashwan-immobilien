<?php

namespace App\Filament\Resources\SignatureDocuments\Pages;

use App\Filament\Resources\SignatureDocuments\SignatureDocumentResource;
use App\Services\NotificationMailer;
use Filament\Resources\Pages\CreateRecord;

class CreateSignatureDocument extends CreateRecord
{
    protected static string $resource = SignatureDocumentResource::class;

    protected function mutateFormDataBeforeCreate(array $data): array
    {
        $data['sent_by'] = auth()->id();
        $data['sent_at'] = now();
        $data['recipient_email'] = strtolower(trim((string) ($data['recipient_email'] ?? '')));

        return $data;
    }

    protected function afterCreate(): void
    {
        $doc = $this->record;
        /** @var NotificationMailer $mailer */
        $mailer = app(NotificationMailer::class);
        $mailer->sendCrmMessageToClient(
            recipientEmail: $doc->recipient_email,
            recipientName: $doc->recipient_name,
            subject: 'Dokument zur Unterschrift: ' . $doc->title,
            body: ($doc->notes ?: "Wir haben Ihnen ein PDF-Dokument (\"{$doc->title}\") zur digitalen Unterschrift und Rücksendung bereitgestellt."),
            userId: $doc->user_id,
            relatedType: 'signature_document',
            relatedId: $doc->id,
            attachmentPath: $doc->original_pdf_path,
        );
    }
}
