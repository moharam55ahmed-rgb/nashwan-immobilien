<?php

namespace App\Filament\Resources\PropertyRequests;

use App\Filament\Actions\SendClientEmailAction;
use App\Filament\Resources\PropertyRequests\Pages\CreatePropertyRequest;
use App\Filament\Resources\PropertyRequests\Pages\EditPropertyRequest;
use App\Filament\Resources\PropertyRequests\Pages\ListPropertyRequests;
use App\Models\PropertyRequest;
use BackedEnum;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Actions\ForceDeleteBulkAction;
use Filament\Actions\RestoreBulkAction;
use Filament\Forms\Components\KeyValue;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\TrashedFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;

class PropertyRequestResource extends Resource
{
    protected static ?string $model = PropertyRequest::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedBuildingOffice2;

    protected static ?int $navigationSort = 2;

    public static function canAccess(): bool
    {
        return auth()->user()?->hasPermission('requests') ?? false;
    }

    protected static function t(string $de, string $en, string $ar): string
    {
        return match (app()->getLocale()) {
            'ar' => $ar,
            'en' => $en,
            default => $de,
        };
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
        return __('admin.resources.property_requests.nav');
    }

    public static function getModelLabel(): string
    {
        return __('admin.resources.property_requests.label');
    }

    public static function getPluralModelLabel(): string
    {
        return __('admin.resources.property_requests.plural');
    }

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('reference_no')
                    ->required(),
                TextInput::make('user_id')
                    ->numeric(),
                TextInput::make('request_type')
                    ->required(),
                TextInput::make('property_type')
                    ->required(),
                TextInput::make('address')
                    ->required(),
                TextInput::make('living_area')
                    ->numeric(),
                TextInput::make('plot_area')
                    ->numeric(),
                TextInput::make('rooms')
                    ->numeric(),
                TextInput::make('year_built')
                    ->numeric(),
                TextInput::make('condition'),
                Textarea::make('additional_info')
                    ->columnSpanFull(),
                TextInput::make('full_name')
                    ->label(fn () => __('admin.fields.full_name'))
                    ->required(),
                TextInput::make('email')
                    ->label(fn () => __('admin.fields.email'))
                    ->email()
                    ->required(),
                TextInput::make('phone')
                    ->label(fn () => __('admin.fields.phone'))
                    ->extraInputAttributes(['dir' => 'ltr'])
                    ->tel()
                    ->required(),
                TextInput::make('preferred_contact_method')
                    ->label(fn () => static::t('Bevorzugter Kontaktweg', 'Preferred Contact Method', 'طريقة التواصل المفضلة'))
                    ->required()
                    ->default('Email'),
                Select::make('status')
                    ->label(fn () => __('admin.fields.status'))
                    ->options(fn () => [
                        'received' => __('admin.statuses.received'),
                        'in_review' => __('admin.statuses.in_review'),
                        'visit_arranged' => __('admin.statuses.visit_arranged'),
                        'document_shared' => __('admin.statuses.document_shared'),
                        'in_progress' => __('admin.statuses.in_progress'),
                        'completed' => __('admin.statuses.completed'),
                        'cancelled' => __('admin.statuses.cancelled'),
                    ])
                    ->required()
                    ->default('received'),
                TextInput::make('latest_update_text')
                    ->required()
                    ->default('Request received'),
                Toggle::make('is_new')
                    ->required(),
                KeyValue::make('custom_answers')
                    ->label('Extra Question Answers')
                    ->keyLabel('Question')
                    ->valueLabel('Client Answer')
                    ->columnSpanFull(),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->poll('15s')
            ->columns([
                TextColumn::make('reference_no')
                    ->label(fn () => __('admin.fields.reference'))
                    ->searchable()
                    ->weight('bold'),
                TextColumn::make('full_name')
                    ->label(fn () => __('admin.fields.client'))
                    ->searchable()
                    ->description(fn ($record) => $record->email),
                TextColumn::make('phone')
                    ->label(fn () => __('admin.fields.phone'))
                    ->extraAttributes(['dir' => 'ltr'])
                    ->searchable(),
                TextColumn::make('request_type')
                    ->label(fn () => __('admin.fields.type'))
                    ->badge()
                    ->color(fn (string $state): string => strtolower($state) === 'sell' ? 'danger' : 'info')
                    ->searchable(),
                TextColumn::make('property_type')
                    ->label(fn () => __('admin.fields.property'))
                    ->searchable()
                    ->description(fn ($record) => $record->address),
                TextColumn::make('living_area')
                    ->label(fn () => __('admin.fields.area'))
                    ->numeric()
                    ->suffix(' m²')
                    ->sortable(),
                TextColumn::make('status')
                    ->label(fn () => __('admin.fields.status'))
                    ->badge()
                    ->formatStateUsing(fn (?string $state): string => static::statusLabel($state))
                    ->color(fn (?string $state): string => match ($state) {
                        'document_shared', 'completed' => 'success',
                        'visit_arranged' => 'info',
                        default => 'warning',
                    })
                    ->searchable(),
                IconColumn::make('is_new')
                    ->label(fn () => __('admin.statuses.new'))
                    ->boolean(),

                // Secondary technical columns (hidden by default)
                TextColumn::make('user_id')->numeric()->sortable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('address')->label(fn () => __('admin.fields.address'))->searchable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('plot_area')->numeric()->sortable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('rooms')->label(fn () => __('admin.fields.rooms'))->numeric()->sortable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('year_built')->numeric()->sortable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('condition')->searchable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('email')->label(fn () => __('admin.fields.email'))->searchable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('preferred_contact_method')->searchable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('latest_update_text')->searchable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('created_at')->label(fn () => __('admin.fields.created_at'))->dateTime('d.m.Y H:i')->sortable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('updated_at')->label(fn () => __('admin.fields.updated_at'))->dateTime('d.m.Y H:i')->sortable()->toggleable(isToggledHiddenByDefault: true),
            ])
            ->defaultSort('id', 'desc')
            ->filters([
                TrashedFilter::make(),
            ])
            ->recordActions([
                SendClientEmailAction::make('property_request'),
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
            'index' => ListPropertyRequests::route('/'),
            'create' => CreatePropertyRequest::route('/create'),
            'edit' => EditPropertyRequest::route('/{record}/edit'),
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
