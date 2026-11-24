<?php

namespace App\Filament\Resources\ValuationRequests;

use App\Filament\Resources\ValuationRequests\Pages\CreateValuationRequest;
use App\Filament\Resources\ValuationRequests\Pages\EditValuationRequest;
use App\Filament\Resources\ValuationRequests\Pages\ListValuationRequests;
use App\Models\ValuationRequest;
use BackedEnum;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Actions\ForceDeleteBulkAction;
use Filament\Actions\RestoreBulkAction;
use Filament\Forms\Components\DatePicker;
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

class ValuationRequestResource extends Resource
{
    protected static ?string $model = ValuationRequest::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedCalculator;

    protected static string|\UnitEnum|null $navigationGroup = 'Client Requests';

    protected static ?int $navigationSort = 1;

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('reference_no')
                    ->required(),
                TextInput::make('user_id')
                    ->numeric(),
                TextInput::make('property_type')
                    ->required(),
                TextInput::make('address')
                    ->required(),
                TextInput::make('postal_code'),
                TextInput::make('city'),
                TextInput::make('year_built')
                    ->required()
                    ->numeric(),
                TextInput::make('living_area')
                    ->required()
                    ->numeric(),
                TextInput::make('plot_area')
                    ->numeric(),
                TextInput::make('rooms')
                    ->required()
                    ->numeric(),
                TextInput::make('bathrooms')
                    ->required()
                    ->numeric(),
                TextInput::make('floors')
                    ->required()
                    ->numeric(),
                Toggle::make('has_basement')
                    ->required(),
                Toggle::make('has_garage')
                    ->required(),
                Toggle::make('has_balcony')
                    ->required(),
                TextInput::make('condition')
                    ->required(),
                TextInput::make('roof_status'),
                TextInput::make('windows_status'),
                TextInput::make('heating_status'),
                TextInput::make('energy_certificate_info'),
                TextInput::make('usage')
                    ->required(),
                TextInput::make('rental_income'),
                TextInput::make('vacancy'),
                TextInput::make('rental_contracts'),
                Toggle::make('considering_selling')
                    ->required(),
                TextInput::make('selling_timeframe'),
                TextInput::make('monthly_hausgeld')
                    ->numeric(),
                TextInput::make('maintenance_reserve')
                    ->numeric(),
                TextInput::make('building_units')
                    ->numeric(),
                TextInput::make('valuation_reason')
                    ->required(),
                TextInput::make('full_name')
                    ->required(),
                TextInput::make('email')
                    ->label('Email address')
                    ->email()
                    ->required(),
                TextInput::make('phone')
                    ->tel(),
                TextInput::make('preferred_contact_method')
                    ->required()
                    ->default('Email'),
                Select::make('status')
                    ->options([
                        'received' => 'Received (New)',
                        'in_review' => 'In Review by Agent',
                        'result_ready' => 'Result Ready',
                        'completed' => 'Completed',
                    ])
                    ->required()
                    ->default('received'),
                TextInput::make('estimated_min_value')
                    ->numeric(),
                TextInput::make('estimated_max_value')
                    ->numeric(),
                DatePicker::make('valuation_date'),
                Textarea::make('summary_notes')
                    ->columnSpanFull(),
                Textarea::make('admin_notes')
                    ->columnSpanFull(),
                TextInput::make('pdf_report_path'),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('reference_no')
                    ->searchable(),
                TextColumn::make('user_id')
                    ->numeric()
                    ->sortable(),
                TextColumn::make('property_type')
                    ->searchable(),
                TextColumn::make('address')
                    ->searchable(),
                TextColumn::make('postal_code')
                    ->searchable(),
                TextColumn::make('city')
                    ->searchable(),
                TextColumn::make('year_built')
                    ->numeric()
                    ->sortable(),
                TextColumn::make('living_area')
                    ->numeric()
                    ->sortable(),
                TextColumn::make('plot_area')
                    ->numeric()
                    ->sortable(),
                TextColumn::make('rooms')
                    ->numeric()
                    ->sortable(),
                TextColumn::make('bathrooms')
                    ->numeric()
                    ->sortable(),
                TextColumn::make('floors')
                    ->numeric()
                    ->sortable(),
                IconColumn::make('has_basement')
                    ->boolean(),
                IconColumn::make('has_garage')
                    ->boolean(),
                IconColumn::make('has_balcony')
                    ->boolean(),
                TextColumn::make('condition')
                    ->searchable(),
                TextColumn::make('roof_status')
                    ->searchable(),
                TextColumn::make('windows_status')
                    ->searchable(),
                TextColumn::make('heating_status')
                    ->searchable(),
                TextColumn::make('energy_certificate_info')
                    ->searchable(),
                TextColumn::make('usage')
                    ->searchable(),
                TextColumn::make('rental_income')
                    ->searchable(),
                TextColumn::make('vacancy')
                    ->searchable(),
                TextColumn::make('rental_contracts')
                    ->searchable(),
                IconColumn::make('considering_selling')
                    ->boolean(),
                TextColumn::make('selling_timeframe')
                    ->searchable(),
                TextColumn::make('monthly_hausgeld')
                    ->numeric()
                    ->sortable(),
                TextColumn::make('maintenance_reserve')
                    ->numeric()
                    ->sortable(),
                TextColumn::make('building_units')
                    ->numeric()
                    ->sortable(),
                TextColumn::make('valuation_reason')
                    ->searchable(),
                TextColumn::make('full_name')
                    ->searchable(),
                TextColumn::make('email')
                    ->label('Email address')
                    ->searchable(),
                TextColumn::make('phone')
                    ->searchable(),
                TextColumn::make('preferred_contact_method')
                    ->searchable(),
                TextColumn::make('status')
                    ->searchable(),
                TextColumn::make('estimated_min_value')
                    ->numeric()
                    ->sortable(),
                TextColumn::make('estimated_max_value')
                    ->numeric()
                    ->sortable(),
                TextColumn::make('valuation_date')
                    ->date()
                    ->sortable(),
                TextColumn::make('pdf_report_path')
                    ->searchable(),
                TextColumn::make('created_at')
                    ->dateTime()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('updated_at')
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
            //
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => ListValuationRequests::route('/'),
            'create' => CreateValuationRequest::route('/create'),
            'edit' => EditValuationRequest::route('/{record}/edit'),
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
