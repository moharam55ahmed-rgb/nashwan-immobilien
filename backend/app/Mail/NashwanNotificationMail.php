<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Attachment;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class NashwanNotificationMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public string $mailSubject,
        public string $heading,
        public string $bodyText,
        public ?string $actionLabel = null,
        public ?string $actionUrl = null,
        public array $details = [],
        public ?string $attachmentFilePath = null,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: $this->mailSubject,
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.nashwan-notification',
        );
    }

    public function attachments(): array
    {
        if ($this->attachmentFilePath && is_file($this->attachmentFilePath)) {
            return [Attachment::fromPath($this->attachmentFilePath)];
        }

        return [];
    }
}
