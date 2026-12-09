<?php

namespace App\Filament\Resources\SignatureDocuments;

use App\Filament\Resources\SignatureDocuments\Pages\CreateSignatureDocument;
use App\Filament\Resources\SignatureDocuments\Pages\EditSignatureDocument;
use App\Filament\Resources\SignatureDocuments\Pages\ListSignatureDocuments;
use App\Models\SignatureDocument;
use App\Models\User;
use BackedEnum;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteAction;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

class SignatureDocumentResource extends Resource
{
    protected static ?string $model = SignatureDocument::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedPencilSquare;

    protected static ?int $navigationSort = 6;

    public static function canAccess(): bool
    {
        return auth()->user()?->hasPermission('requests') ?? false;
    }

    public static function getNavigationGroup(): ?string
    {
        return __('admin.nav_groups.client_requests');
    }

    public static function getNavigationLabel(): string
    {
        return __('admin.resources.signature_documents.nav');
    }

    public static function getModelLabel(): string
    {
        return __('admin.resources.signature_documents.label');
    }

    public static function getPluralModelLabel(): string
    {
        return __('admin.resources.signature_documents.plural');
    }

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                Select::make('user_id')
                    ->label(fn () => __('admin.signature_docs.client'))
                    ->options(fn () => User::orderBy('name')->get()->mapWithKeys(fn ($u) => [$u->id => "{$u->name} ({$u->email})"])->toArray())
                    ->searchable()
                    ->live()
                    ->afterStateUpdated(function ($state, callable $set): void {
                        $u = User::find($state);
                        if ($u) {
                            $set('recipient_email', $u->email);
                            $set('recipient_name', $u->name);
                        }
                    }),
                TextInput::make('recipient_email')
                    ->label(fn () => __('admin.signature_docs.recipient_email'))
                    ->email()
                    ->required(),
                TextInput::make('recipient_name')
                    ->label(fn () => __('admin.signature_docs.recipient_name')),
                TextInput::make('title')
                    ->label(fn () => __('admin.signature_docs.title'))
                    ->required()
                    ->placeholder(fn () => __('admin.signature_docs.title_placeholder')),
                Textarea::make('notes')
                    ->label(fn () => __('admin.signature_docs.notes'))
                    ->rows(3)
                    ->columnSpanFull(),
                FileUpload::make('original_pdf_path')
                    ->label(fn () => __('admin.signature_docs.pdf_file'))
                    ->disk('public')
                    ->directory('signature-docs')
                    ->acceptedFileTypes(['application/pdf'])
                    ->required()
                    ->downloadable()
                    ->openable()
                    ->columnSpanFull()
                    ->helperText(fn () => __('admin.signature_docs.pdf_helper')),
                Select::make('status')
                    ->label(fn () => __('admin.fields.status'))
                    ->options([
                        'pending_signature' => __('admin.statuses.pending_signature'),
                        'signed' => __('admin.statuses.signed'),
                    ])
                    ->default('pending_signature')
                    ->required(),
                TextInput::make('signature_name')
                    ->label(fn () => __('admin.signature_docs.signature_name'))
                    ->disabled(),
                FileUpload::make('signed_pdf_path')
                    ->label(fn () => __('admin.signature_docs.signed_pdf'))
                    ->disk('public')
                    ->directory('signature-docs/signed')
                    ->downloadable()
                    ->openable()
                    ->disabled()
                    ->columnSpanFull(),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->poll('15s')
            ->columns([
                TextColumn::make('title')
                    ->label(fn () => __('admin.signature_docs.title'))
                    ->searchable()
                    ->weight('bold'),
                TextColumn::make('recipient_name')
                    ->label(fn () => __('admin.signature_docs.client'))
                    ->searchable()
                    ->description(fn (SignatureDocument $record) => $record->recipient_email),
                TextColumn::make('status')
                    ->label(fn () => __('admin.fields.status'))
                    ->badge()
                    ->formatStateUsing(fn (string $state) => __("admin.statuses.{$state}"))
                    ->color(fn (string $state): string => $state === 'signed' ? 'success' : 'warning'),
                TextColumn::make('signature_name')
                    ->label(fn () => __('admin.signature_docs.signature_name'))
                    ->placeholder('—'),
                TextColumn::make('sent_at')
                    ->label(fn () => __('admin.signature_docs.sent_at'))
                    ->dateTime('d.m.Y H:i')
                    ->sortable(),
                TextColumn::make('signed_at')
                    ->label(fn () => __('admin.signature_docs.signed_at'))
                    ->dateTime('d.m.Y H:i')
                    ->placeholder('—'),
            ])
            ->defaultSort('id', 'desc')
            ->recordActions([
                EditAction::make(),
                DeleteAction::make(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
                ]),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => ListSignatureDocuments::route('/'),
            'create' => CreateSignatureDocument::route('/create'),
            'edit' => EditSignatureDocument::route('/{record}/edit'),
        ];
    }
}
