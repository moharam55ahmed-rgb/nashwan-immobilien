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

    protected static string|\UnitEnum|null $navigationGroup = 'Client Requests';

    protected static ?int $navigationSort = 2;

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
                TextInput::make('status')
                    ->required()
                    ->default('received'),
                TextInput::make('latest_update_text')
                    ->required()
                    ->default('Request received'),
                Toggle::make('is_new')
                    ->required(),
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
                TextColumn::make('request_type')
                    ->searchable(),
                TextColumn::make('property_type')
                    ->searchable(),
                TextColumn::make('address')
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
                TextColumn::make('year_built')
                    ->numeric()
                    ->sortable(),
                TextColumn::make('condition')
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
                TextColumn::make('latest_update_text')
                    ->searchable(),
                IconColumn::make('is_new')
                    ->boolean(),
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
