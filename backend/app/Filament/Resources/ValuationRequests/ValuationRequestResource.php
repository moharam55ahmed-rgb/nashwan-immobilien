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
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Filters\TrashedFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;

class ValuationRequestResource extends Resource
{
    protected static ?string $model = ValuationRequest::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedCalculator;

    protected static ?int $navigationSort = 1;

    public static function getNavigationGroup(): ?string
    {
        return __('admin.nav_groups.client_requests');
    }

    public static function getNavigationLabel(): string
    {
        return __('admin.resources.valuation_requests.nav');
    }

    public static function getModelLabel(): string
    {
        return __('admin.resources.valuation_requests.label');
    }

    public static function getPluralModelLabel(): string
    {
        return __('admin.resources.valuation_requests.plural');
    }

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
                        'cancelled' => 'Cancelled',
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
                \App\Filament\Forms\Components\MediaPicker::make('pdf_report_path')
                    ->label('Valuation PDF Report (Media Library or Upload)')
                    ->allowDocuments()
                    ->defaultFolder('documents')
                    ->columnSpanFull()
                    ->helperText('Click "Media Library" to pick an existing valuation PDF or upload a new one from your device.'),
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
                TextColumn::make('property_type')
                    ->label('Type')
                    ->searchable()
                    ->limit(18),
                TextColumn::make('address')
                    ->label('Address / City')
                    ->searchable()
                    ->limit(22),
                TextColumn::make('living_area')
                    ->label('Area')
                    ->numeric()
                    ->suffix(' m²')
                    ->sortable(),
                TextColumn::make('estimated_max_value')
                    ->label('Est. Value')
                    ->money('EUR')
                    ->sortable(),
                TextColumn::make('status')
                    ->badge()
                    ->color(fn (string $state): string => match ($state) {
                        'result_ready', 'result_available', 'completed' => 'success',
                        'in_review' => 'warning',
                        'cancelled' => 'gray',
                        default => 'danger',
                    })
                    ->searchable(),

                // Secondary technical columns (hidden by default, toggleable)
                TextColumn::make('user_id')->numeric()->sortable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('city')->searchable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('postal_code')->searchable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('year_built')->numeric()->sortable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('plot_area')->numeric()->sortable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('rooms')->numeric()->sortable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('bathrooms')->numeric()->sortable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('floors')->numeric()->sortable()->toggleable(isToggledHiddenByDefault: true),
                IconColumn::make('has_basement')->boolean()->toggleable(isToggledHiddenByDefault: true),
                IconColumn::make('has_garage')->boolean()->toggleable(isToggledHiddenByDefault: true),
                IconColumn::make('has_balcony')->boolean()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('condition')->searchable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('roof_status')->searchable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('windows_status')->searchable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('heating_status')->searchable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('energy_certificate_info')->searchable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('usage')->searchable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('rental_income')->searchable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('vacancy')->searchable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('rental_contracts')->searchable()->toggleable(isToggledHiddenByDefault: true),
                IconColumn::make('considering_selling')->boolean()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('selling_timeframe')->searchable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('monthly_hausgeld')->numeric()->sortable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('maintenance_reserve')->numeric()->sortable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('building_units')->numeric()->sortable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('valuation_reason')->searchable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('email')->label('Email address')->searchable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('phone')->searchable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('preferred_contact_method')->searchable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('estimated_min_value')->numeric()->sortable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('valuation_date')->date()->sortable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('pdf_report_path')->searchable()->toggleable(isToggledHiddenByDefault: true),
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
