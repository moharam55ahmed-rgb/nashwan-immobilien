<?php

namespace App\Filament\Actions;

use App\Services\NotificationMailer;
use Filament\Actions\Action;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Notifications\Notification;
use Filament\Support\Icons\Heroicon;
use Illuminate\Database\Eloquent\Model;

class SendClientEmailAction
{
    public static function make(string $relatedType): Action
    {
        return Action::make('send_client_email')
            ->label(fn () => __('admin.actions.send_email'))
            ->icon(Heroicon::OutlinedEnvelope)
            ->color('info')
            ->modalHeading(fn () => __('admin.actions.send_email_heading'))
            ->modalSubmitActionLabel(fn () => __('admin.actions.send_email_submit'))
            ->fillForm(fn (Model $record): array => [
                'recipient_email' => static::resolveEmail($record),
                'recipient_name' => static::resolveName($record),
                'subject' => static::resolveDefaultSubject($record),
                'body' => '',
            ])
            ->schema([
                TextInput::make('recipient_email')
                    ->label(fn () => __('admin.actions.recipient_email'))
                    ->email()
                    ->required(),
                TextInput::make('recipient_name')
                    ->label(fn () => __('admin.actions.recipient_name')),
                TextInput::make('subject')
                    ->label(fn () => __('admin.actions.email_subject'))
                    ->required(),
                Textarea::make('body')
                    ->label(fn () => __('admin.actions.email_body'))
                    ->rows(5)
                    ->required(),
                FileUpload::make('attachment_path')
                    ->label(fn () => __('admin.actions.email_attachment'))
                    ->disk('public')
                    ->directory('crm-attachments')
                    ->acceptedFileTypes(['application/pdf', 'image/*'])
                    ->maxSize(10240),
            ])
            ->action(function (Model $record, array $data) use ($relatedType): void {
                /** @var NotificationMailer $mailer */
                $mailer = app(NotificationMailer::class);
                $mailer->sendCrmMessageToClient(
                    recipientEmail: $data['recipient_email'],
                    recipientName: $data['recipient_name'] ?? null,
                    subject: $data['subject'],
                    body: $data['body'],
                    userId: $record->getAttribute('user_id'),
                    relatedType: $relatedType,
                    relatedId: (int) $record->getKey(),
                    attachmentPath: $data['attachment_path'] ?? null,
                );

                Notification::make()
                    ->title(__('admin.actions.email_sent_title'))
                    ->body(__('admin.actions.email_sent_body', ['email' => $data['recipient_email']]))
                    ->success()
                    ->send();
            });
    }

    protected static function resolveEmail(Model $record): string
    {
        if (! empty($record->getAttribute('email'))) {
            return (string) $record->getAttribute('email');
        }
        if (method_exists($record, 'user') && $record->user) {
            return (string) $record->user->email;
        }

        return '';
    }

    protected static function resolveName(Model $record): string
    {
        foreach (['full_name', 'name'] as $attr) {
            if (! empty($record->getAttribute($attr))) {
                return (string) $record->getAttribute($attr);
            }
        }
        if (method_exists($record, 'user') && $record->user) {
            return (string) $record->user->name;
        }

        return '';
    }

    protected static function resolveDefaultSubject(Model $record): string
    {
        $ref = $record->getAttribute('reference_no')
            ?? $record->getAttribute('booking_reference')
            ?? $record->getAttribute('subject')
            ?? ('#' . $record->getKey());

        return __('admin.actions.default_email_subject', ['ref' => $ref]);
    }
}
