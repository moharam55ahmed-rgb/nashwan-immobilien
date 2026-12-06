<?php

namespace App\Filament\Resources\PropertyRequests;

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
                    ->required(),
                TextInput::make('email')
                    ->label('Email address')
                    ->email()
                    ->required(),
                TextInput::make('phone')
                    ->tel()
                    ->required(),
                TextInput::make('preferred_contact_method')
                    ->required()
                    ->default('Email'),
                Select::make('status')
                    ->options([
                        'received' => 'Received (New)',
                        'in_review' => 'In Review',
                        'visit_arranged' => 'Property Visit Arranged',
                        'document_shared' => 'Document Shared',
                        'in_progress' => 'In Progress',
                        'completed' => 'Completed',
                        'cancelled' => 'Cancelled',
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
            ->columns([
                TextColumn::make('reference_no')
                    ->label('Reference')
                    ->searchable()
                    ->weight('bold'),
                TextColumn::make('full_name')
                    ->label('Client')
                    ->searchable()
                    ->description(fn ($record) => $record->phone ?: $record->email),
                TextColumn::make('request_type')
                    ->label('Type')
                    ->badge()
                    ->color(fn (string $state): string => strtolower($state) === 'sell' ? 'danger' : 'info')
                    ->searchable(),
                TextColumn::make('property_type')
                    ->label('Property')
                    ->searchable()
                    ->description(fn ($record) => $record->address),
                TextColumn::make('living_area')
                    ->label('Area')
                    ->numeric()
                    ->suffix(' m²')
                    ->sortable(),
                TextColumn::make('status')
                    ->badge()
                    ->color(fn (string $state): string => match ($state) {
                        'document_shared', 'completed' => 'success',
                        'visit_arranged' => 'info',
                        default => 'warning',
                    })
                    ->searchable(),
                IconColumn::make('is_new')
                    ->label('New')
                    ->boolean(),

                // Secondary technical columns (hidden by default)
                TextColumn::make('user_id')->numeric()->sortable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('address')->searchable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('plot_area')->numeric()->sortable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('rooms')->numeric()->sortable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('year_built')->numeric()->sortable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('condition')->searchable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('email')->label('Email address')->searchable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('phone')->searchable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('preferred_contact_method')->searchable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('latest_update_text')->searchable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('created_at')->dateTime()->sortable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('updated_at')->dateTime()->sortable()->toggleable(isToggledHiddenByDefault: true),
            ])
            ->defaultSort('id', 'desc')
            ->filters([
                TrashedFilter::make(),
            ])
            ->recordActions([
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
