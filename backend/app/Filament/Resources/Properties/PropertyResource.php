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
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Tabs;
use Filament\Schemas\Components\Tabs\Tab;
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
                Tabs::make('Property Language & Details')
                    ->columnSpanFull()
                    ->tabs([
                        Tab::make('English')
                            ->icon(Heroicon::OutlinedLanguage)
                            ->schema([
                                Grid::make(2)
                                    ->schema([
                                        TextInput::make('title')
                                            ->label('Property Title (EN)')
                                            ->required(),
                                        TextInput::make('slug')
                                            ->required()
                                            ->unique(ignoreRecord: true),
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
                                        Textarea::make('description')
                                            ->label('Description (English)')
                                            ->columnSpanFull()
                                            ->rows(4),
                                    ]),
                            ]),

                        Tab::make('العربية (Arabic)')
                            ->icon(Heroicon::OutlinedGlobeAlt)
                            ->badge(fn (?Property $record) => filled($record?->title_ar) ? '✓' : '!')
                            ->badgeColor(fn (?Property $record) => filled($record?->title_ar) ? 'success' : 'warning')
                            ->schema([
                                Grid::make(2)
                                    ->schema([
                                        TextInput::make('title_ar')
                                            ->label('العنوان بالعربية (Property Title AR)')
                                            ->placeholder('مثال: فيلا حديثة في هوكنهايم')
                                            ->extraInputAttributes(['dir' => 'rtl']),
                                        TextInput::make('property_category_ar')
                                            ->label('نوع العقار بالعربية (Category AR)')
                                            ->placeholder('مثال: منزل، شقة، فيلا، تجاري')
                                            ->extraInputAttributes(['dir' => 'rtl']),
                                        TextInput::make('formatted_price_ar')
                                            ->label('السعر المعروض بالعربية (Display Price AR)')
                                            ->placeholder('مثال: € 890,000')
                                            ->extraInputAttributes(['dir' => 'rtl']),
                                        TextInput::make('city_ar')
                                            ->label('المدينة بالعربية (City AR)')
                                            ->placeholder('مثال: هوكنهايم')
                                            ->extraInputAttributes(['dir' => 'rtl']),
                                        TextInput::make('address_ar')
                                            ->label('العنوان التفصيلي بالعربية (Address AR)')
                                            ->extraInputAttributes(['dir' => 'rtl']),
                                        TextInput::make('region_ar')
                                            ->label('المنطقة بالعربية (Region AR)')
                                            ->default('راين-نيكار-كرايس')
                                            ->extraInputAttributes(['dir' => 'rtl']),
                                        TextInput::make('condition_ar')
                                            ->label('حالة العقار بالعربية (Condition AR)')
                                            ->extraInputAttributes(['dir' => 'rtl']),
                                        TextInput::make('heating_type_ar')
                                            ->label('نوع التدفئة بالعربية (Heating AR)')
                                            ->extraInputAttributes(['dir' => 'rtl']),
                                        Textarea::make('description_ar')
                                            ->label('الوصف الكامل بالعربية (Description AR)')
                                            ->rows(5)
                                            ->extraInputAttributes(['dir' => 'rtl'])
                                            ->columnSpanFull(),
                                    ]),
                            ]),

                        Tab::make('Specs & Features')
                            ->icon(Heroicon::OutlinedAdjustmentsHorizontal)
                            ->schema([
                                Grid::make(3)
                                    ->schema([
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
                                    ]),
                            ]),
                    ]),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('title')
                    ->label('Property')
                    ->searchable()
                    ->sortable()
                    ->weight('bold')
                    ->description(fn (Property $record): string => $record->city . ' · ' . $record->address),
                TextColumn::make('type')
                    ->label('Type')
                    ->badge()
                    ->color(fn (string $state): string => strtolower($state) === 'rent' ? 'info' : 'danger')
                    ->searchable(),
                TextColumn::make('property_category')
                    ->label('Category')
                    ->badge()
                    ->color('gray')
                    ->searchable(),
                TextColumn::make('price')
                    ->label('Price')
                    ->money('EUR')
                    ->sortable()
                    ->weight('bold'),
                TextColumn::make('living_area')
                    ->label('Area')
                    ->numeric()
                    ->suffix(' m²')
                    ->sortable(),
                TextColumn::make('rooms')
                    ->label('Rooms')
                    ->numeric()
                    ->sortable(),
                TextColumn::make('status')
                    ->badge()
                    ->color(fn (string $state): string => match (strtolower($state)) {
                        'active', 'published' => 'success',
                        'reserved' => 'warning',
                        'sold', 'rented' => 'danger',
                        default => 'gray',
                    })
                    ->searchable(),
                IconColumn::make('is_featured')
                    ->label('Featured')
                    ->boolean(),
                TextColumn::make('title_ar')
                    ->label('العربية (AR)')
                    ->badge()
                    ->formatStateUsing(fn (?string $state) => filled($state) ? '✓ مترجم' : 'ناقص')
                    ->color(fn (?string $state) => filled($state) ? 'success' : 'warning')
                    ->tooltip(fn (Property $record) => $record->title_ar ?: 'Click Edit → العربية (Arabic) tab to translate'),

                // Secondary columns (hidden by default to prevent horizontal scroll, accessible via Column Toggler)
                TextColumn::make('slug')
                    ->searchable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('formatted_price')
                    ->searchable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('address')
                    ->searchable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('city')
                    ->searchable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('postal_code')
                    ->searchable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('region')
                    ->searchable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('plot_area')
                    ->numeric()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('bedrooms')
                    ->numeric()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('bathrooms')
                    ->numeric()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('floors')
                    ->numeric()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('year_built')
                    ->numeric()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('condition')
                    ->searchable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('energy_certificate_type')
                    ->searchable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('energy_value')
                    ->searchable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('energy_class')
                    ->searchable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('heating_type')
                    ->searchable()
                    ->toggleable(isToggledHiddenByDefault: true),
                IconColumn::make('has_basement')
                    ->boolean()
                    ->toggleable(isToggledHiddenByDefault: true),
                IconColumn::make('has_garage')
                    ->boolean()
                    ->toggleable(isToggledHiddenByDefault: true),
                IconColumn::make('has_balcony')
                    ->boolean()
                    ->toggleable(isToggledHiddenByDefault: true),
                IconColumn::make('has_terrace')
                    ->boolean()
                    ->toggleable(isToggledHiddenByDefault: true),
                IconColumn::make('has_elevator')
                    ->boolean()
                    ->toggleable(isToggledHiddenByDefault: true),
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
