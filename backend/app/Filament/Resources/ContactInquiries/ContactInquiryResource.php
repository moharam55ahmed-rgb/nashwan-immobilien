<?php

namespace App\Filament\Resources\ContactInquiries;

use App\Filament\Actions\SendClientEmailAction;
use App\Filament\Resources\ContactInquiries\Pages\CreateContactInquiry;
use App\Filament\Resources\ContactInquiries\Pages\EditContactInquiry;
use App\Filament\Resources\ContactInquiries\Pages\ListContactInquiries;
use App\Models\ContactInquiry;
use BackedEnum;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Actions\ForceDeleteBulkAction;
use Filament\Actions\RestoreBulkAction;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Textarea;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\TrashedFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;

class ContactInquiryResource extends Resource
{
    protected static ?string $model = ContactInquiry::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedEnvelope;

    protected static ?int $navigationSort = 4;

    public static function canAccess(): bool
    {
        return auth()->user()?->hasPermission('requests') ?? false;
    }

    protected static function statusLabel(?string $state): string
    {
        if (! $state) {
            return '—';
        }
        $key = "admin.statuses.{$state}";
        $translated = __($key);

        return $translated !== $key ? $translated : $state;
    }

    public static function getNavigationGroup(): ?string
    {
        return __('admin.nav_groups.client_requests');
    }

    public static function getNavigationLabel(): string
    {
        return __('admin.resources.contact_inquiries.nav');
    }

    public static function getModelLabel(): string
    {
        return __('admin.resources.contact_inquiries.label');
    }

    public static function getPluralModelLabel(): string
    {
        return __('admin.resources.contact_inquiries.plural');
    }

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('name')
                    ->label(fn () => __('admin.fields.name'))
                    ->required(),
                TextInput::make('email')
                    ->label(fn () => __('admin.fields.email'))
                    ->email()
                    ->required(),
                TextInput::make('phone')
                    ->label(fn () => __('admin.fields.phone'))
                    ->extraInputAttributes(['dir' => 'ltr'])
                    ->tel(),
                TextInput::make('subject')
                    ->label(fn () => __('admin.fields.subject')),
                Textarea::make('message')
                    ->label(fn () => __('admin.fields.message'))
                    ->required()
                    ->columnSpanFull(),
                TextInput::make('type')
                    ->label(fn () => __('admin.fields.type'))
                    ->required()
                    ->default('general'),
                TextInput::make('property_id')
                    ->label(fn () => __('admin.fields.property'))
                    ->numeric(),
                Select::make('status')
                    ->label(fn () => __('admin.fields.status'))
                    ->options(fn () => [
                        'new' => __('admin.statuses.new'),
                        'in_progress' => __('admin.statuses.in_progress'),
                        'replied' => __('admin.statuses.replied'),
                        'closed' => __('admin.statuses.closed'),
                    ])
                    ->required()
                    ->default('new'),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->poll('15s')
            ->columns([
                TextColumn::make('name')
                    ->label(fn () => __('admin.fields.client'))
                    ->searchable()
                    ->weight('bold')
                    ->description(fn ($record) => $record->email),
                TextColumn::make('phone')
                    ->label(fn () => __('admin.fields.phone'))
                    ->extraAttributes(['dir' => 'ltr'])
                    ->searchable(),
                TextColumn::make('subject')
                    ->label(fn () => __('admin.fields.subject'))
                    ->searchable()
                    ->limit(32),
                TextColumn::make('type')
                    ->label(fn () => __('admin.fields.type'))
                    ->badge()
                    ->color('info')
                    ->searchable(),
                TextColumn::make('status')
                    ->label(fn () => __('admin.fields.status'))
                    ->badge()
                    ->formatStateUsing(fn (?string $state): string => static::statusLabel($state))
                    ->color(fn (?string $state): string => $state === 'new' ? 'danger' : 'success')
                    ->searchable(),
                TextColumn::make('created_at')
                    ->label(fn () => __('admin.fields.created_at'))
                    ->dateTime('d.m.Y H:i')
                    ->sortable(),

                // Secondary technical columns (hidden by default)
                TextColumn::make('email')->label(fn () => __('admin.fields.email'))->searchable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('property_id')->numeric()->sortable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('updated_at')->label(fn () => __('admin.fields.updated_at'))->dateTime('d.m.Y H:i')->sortable()->toggleable(isToggledHiddenByDefault: true),
            ])
            ->defaultSort('id', 'desc')
            ->filters([
                TrashedFilter::make(),
            ])
            ->recordActions([
                SendClientEmailAction::make('contact_inquiry'),
                EditAction::make(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
                    ForceDeleteBulkAction::make(),
                    RestoreBulkAction::make(),
                ]),
            ]);
    }

    public static function getRelations(): array
    {
        return [
            //
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => ListContactInquiries::route('/'),
            'create' => CreateContactInquiry::route('/create'),
            'edit' => EditContactInquiry::route('/{record}/edit'),
        ];
    }

    public static function getRecordRouteBindingEloquentQuery(): Builder
    {
        return parent::getRecordRouteBindingEloquentQuery()
            ->withoutGlobalScopes([
                SoftDeletingScope::class,
            ]);
    }
}
