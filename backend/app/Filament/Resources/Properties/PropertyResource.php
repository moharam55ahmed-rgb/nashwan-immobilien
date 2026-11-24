<?php

namespace App\Filament\Resources\Properties;

use App\Filament\Resources\Properties\Pages\CreateProperty;
use App\Filament\Resources\Properties\Pages\EditProperty;
use App\Filament\Resources\Properties\Pages\ListProperties;
use App\Filament\Resources\Properties\RelationManagers\ImagesRelationManager;
use App\Models\Property;
use BackedEnum;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Actions\ForceDeleteBulkAction;
use Filament\Actions\RestoreBulkAction;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Filters\TrashedFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;

class PropertyResource extends Resource
{
    protected static ?string $model = Property::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedHomeModern;

    protected static string|\UnitEnum|null $navigationGroup = 'Real Estate';

    protected static ?int $navigationSort = 1;

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('slug')
                    ->required()
                    ->unique(ignoreRecord: true),
                TextInput::make('title')
                    ->label('Property Title')
                    ->required(),
                Select::make('type')
                    ->label('Listing Type')
                    ->options([
                        'buy' => 'For Sale (Kauf)',
                        'rent' => 'For Rent (Miete)',
                    ])
                    ->required(),
                Select::make('property_category')
                    ->label('Property Category')
                    ->options([
                        'House' => 'House (Einfamilienhaus)',
                        'Apartment' => 'Apartment (Wohnung)',
                        'Villa' => 'Villa',
                        'Commercial' => 'Commercial (Gewerbe)',
                        'Land' => 'Plot (Grundstück)',
                    ])
                    ->required()
                    ->default('House'),
                TextInput::make('price')
                    ->label('Price (€)')
                    ->required()
                    ->numeric()
                    ->prefix('€'),
                TextInput::make('formatted_price')
                    ->label('Display Price (e.g. € 890.000)'),
                TextInput::make('address')
                    ->required(),
                TextInput::make('city')
                    ->required()
                    ->default('Hockenheim'),
                TextInput::make('postal_code')
                    ->default('68766'),
                TextInput::make('region')
                    ->required()
                    ->default('Rhein-Neckar-Kreis'),
                TextInput::make('living_area')
                    ->label('Living Area (m²)')
                    ->numeric()
                    ->suffix('m²'),
                TextInput::make('plot_area')
                    ->label('Plot Area (m²)')
                    ->numeric()
                    ->suffix('m²'),
                TextInput::make('rooms')
                    ->numeric(),
                TextInput::make('bedrooms')
                    ->numeric(),
                TextInput::make('bathrooms')
                    ->numeric(),
                TextInput::make('year_built')
                    ->numeric(),
                Select::make('status')
                    ->options([
                        'active' => 'Active',
                        'reserved' => 'Reserved',
                        'sold' => 'Sold',
                        'rented' => 'Rented',
                    ])
                    ->default('active')
                    ->required(),
                Toggle::make('is_featured')
                    ->label('Featured on Homepage')
                    ->default(false),
                Toggle::make('has_balcony'),
                Toggle::make('has_terrace'),
                Toggle::make('has_elevator'),
                Toggle::make('has_garage'),
                Toggle::make('has_basement'),
                Textarea::make('description')
                    ->columnSpanFull()
                    ->rows(4),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('slug')
                    ->searchable(),
                TextColumn::make('title')
                    ->searchable(),
                TextColumn::make('type')
                    ->searchable(),
                TextColumn::make('property_category')
                    ->searchable(),
                TextColumn::make('price')
                    ->money()
                    ->sortable(),
                TextColumn::make('formatted_price')
                    ->searchable(),
                TextColumn::make('address')
                    ->searchable(),
                TextColumn::make('city')
                    ->searchable(),
                TextColumn::make('postal_code')
                    ->searchable(),
                TextColumn::make('region')
                    ->searchable(),
                TextColumn::make('living_area')
                    ->numeric()
                    ->sortable(),
                TextColumn::make('plot_area')
                    ->numeric()
                    ->sortable(),
                TextColumn::make('rooms')
                    ->numeric()
                    ->sortable(),
                TextColumn::make('bedrooms')
                    ->numeric()
                    ->sortable(),
                TextColumn::make('bathrooms')
                    ->numeric()
                    ->sortable(),
                TextColumn::make('floors')
                    ->numeric()
                    ->sortable(),
                TextColumn::make('year_built')
                    ->numeric()
                    ->sortable(),
                TextColumn::make('condition')
                    ->searchable(),
                TextColumn::make('energy_certificate_type')
                    ->searchable(),
                TextColumn::make('energy_value')
                    ->searchable(),
                TextColumn::make('energy_class')
                    ->searchable(),
                TextColumn::make('heating_type')
                    ->searchable(),
                IconColumn::make('has_basement')
                    ->boolean(),
                IconColumn::make('has_garage')
                    ->boolean(),
                IconColumn::make('has_balcony')
                    ->boolean(),
                IconColumn::make('has_terrace')
                    ->boolean(),
                IconColumn::make('has_elevator')
                    ->boolean(),
                TextColumn::make('status')
                    ->searchable(),
                IconColumn::make('is_featured')
                    ->boolean(),
                TextColumn::make('created_at')
                    ->dateTime()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('updated_at')
                    ->dateTime()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('deleted_at')
                    ->dateTime()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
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
            ImagesRelationManager::class,
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => ListProperties::route('/'),
            'create' => CreateProperty::route('/create'),
            'edit' => EditProperty::route('/{record}/edit'),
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
