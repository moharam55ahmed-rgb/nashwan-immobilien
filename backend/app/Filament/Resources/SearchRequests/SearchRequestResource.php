<?php

namespace App\Filament\Resources\SearchRequests;

use App\Filament\Resources\SearchRequests\Pages\CreateSearchRequest;
use App\Filament\Resources\SearchRequests\Pages\EditSearchRequest;
use App\Filament\Resources\SearchRequests\Pages\ListSearchRequests;
use App\Models\SearchRequest;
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

class SearchRequestResource extends Resource
{
    protected static ?string $model = SearchRequest::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedMagnifyingGlass;

    protected static ?int $navigationSort = 3;

    public static function getNavigationGroup(): ?string
    {
        return __('admin.nav_groups.client_requests');
    }

    public static function getNavigationLabel(): string
    {
        return __('admin.resources.search_requests.nav');
    }

    public static function getModelLabel(): string
    {
        return __('admin.resources.search_requests.label');
    }

    public static function getPluralModelLabel(): string
    {
        return __('admin.resources.search_requests.plural');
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
                Textarea::make('property_types')
                    ->required()
                    ->columnSpanFull(),
                Textarea::make('preferred_cities')
                    ->required()
                    ->columnSpanFull(),
                TextInput::make('search_radius_km')
                    ->required()
                    ->numeric()
                    ->default(25),
                TextInput::make('max_budget')
                    ->required()
                    ->numeric(),
                TextInput::make('min_rooms')
                    ->required()
                    ->numeric(),
                TextInput::make('min_living_area')
                    ->required()
                    ->numeric(),
                TextInput::make('adults_count')
                    ->required()
                    ->numeric()
                    ->default(1),
                TextInput::make('children_count')
                    ->required()
                    ->numeric()
                    ->default(0),
                TextInput::make('desired_move_in_date'),
                Toggle::make('has_pets')
                    ->required(),
                Toggle::make('has_parking')
                    ->required(),
                Toggle::make('has_balcony')
                    ->required(),
                Toggle::make('has_terrace')
                    ->required(),
                Toggle::make('has_elevator')
                    ->required(),
                TextInput::make('household_net_income')
                    ->numeric(),
                TextInput::make('equity_capital')
                    ->numeric(),
                Select::make('status')
                    ->options([
                        'active' => 'Active Search',
                        'matched' => 'Matched with Property',
                        'paused' => 'Paused',
                        'closed' => 'Closed',
                    ])
                    ->required()
                    ->default('active'),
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
                TextColumn::make('user.name')
                    ->label('Client')
                    ->searchable(),
                TextColumn::make('request_type')
                    ->label('Type')
                    ->badge()
                    ->color(fn (string $state): string => strtolower($state) === 'buy' ? 'danger' : 'info')
                    ->searchable(),
                TextColumn::make('max_budget')
                    ->label('Max Budget')
                    ->money('EUR')
                    ->sortable()
                    ->weight('bold'),
                TextColumn::make('min_rooms')
                    ->label('Min Rooms')
                    ->numeric()
                    ->sortable(),
                TextColumn::make('min_living_area')
                    ->label('Min Area')
                    ->numeric()
                    ->suffix(' m²')
                    ->sortable(),
                TextColumn::make('status')
                    ->badge()
                    ->color(fn (string $state): string => $state === 'active' ? 'success' : 'gray')
                    ->searchable(),

                // Secondary technical columns (hidden by default)
                TextColumn::make('user_id')->numeric()->sortable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('search_radius_km')->numeric()->sortable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('adults_count')->numeric()->sortable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('children_count')->numeric()->sortable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('desired_move_in_date')->searchable()->toggleable(isToggledHiddenByDefault: true),
                IconColumn::make('has_pets')->boolean()->toggleable(isToggledHiddenByDefault: true),
                IconColumn::make('has_parking')->boolean()->toggleable(isToggledHiddenByDefault: true),
                IconColumn::make('has_balcony')->boolean()->toggleable(isToggledHiddenByDefault: true),
                IconColumn::make('has_terrace')->boolean()->toggleable(isToggledHiddenByDefault: true),
                IconColumn::make('has_elevator')->boolean()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('household_net_income')->numeric()->sortable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('equity_capital')->numeric()->sortable()->toggleable(isToggledHiddenByDefault: true),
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
            'index' => ListSearchRequests::route('/'),
            'create' => CreateSearchRequest::route('/create'),
            'edit' => EditSearchRequest::route('/{record}/edit'),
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
