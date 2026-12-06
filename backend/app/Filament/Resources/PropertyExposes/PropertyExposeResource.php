<?php

namespace App\Filament\Resources\PropertyExposes;

use App\Filament\Resources\PropertyExposes\Pages\CreatePropertyExpose;
use App\Filament\Resources\PropertyExposes\Pages\EditPropertyExpose;
use App\Filament\Resources\PropertyExposes\Pages\ListPropertyExposes;
use App\Models\PropertyExpose;
use BackedEnum;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Actions\ForceDeleteBulkAction;
use Filament\Actions\RestoreBulkAction;
use Filament\Forms\Components\DateTimePicker;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\TrashedFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;

class PropertyExposeResource extends Resource
{
    protected static ?string $model = PropertyExpose::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedDocumentArrowDown;

    protected static ?int $navigationSort = 2;

    public static function getNavigationGroup(): ?string
    {
        return __('admin.nav_groups.real_estate');
    }

    public static function getNavigationLabel(): string
    {
        return __('admin.resources.property_exposes.nav');
    }

    public static function getModelLabel(): string
    {
        return __('admin.resources.property_exposes.label');
    }

    public static function getPluralModelLabel(): string
    {
        return __('admin.resources.property_exposes.plural');
    }

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('reference_no')
                    ->required(),
                TextInput::make('user_id')
                    ->required()
                    ->numeric(),
                TextInput::make('property_id')
                    ->required()
                    ->numeric(),
                Select::make('status')
                    ->label('Access Status')
                    ->options([
                        'locked' => 'Locked (Requires Agreement)',
                        'signature_pending' => 'Signature Pending',
                        'available' => 'Available (Unlocked for Client)',
                    ])
                    ->required()
                    ->default('locked')
                    ->helperText('Choose "Available (Unlocked for Client)" to unlock this exposé in the Client Portal.'),
                DateTimePicker::make('requested_at')
                    ->required(),
                DateTimePicker::make('agreement_signed_at'),
                DateTimePicker::make('unlocked_at'),
                \App\Filament\Forms\Components\MediaPicker::make('document_path')
                    ->label('Exposé PDF / Document File (Media Library or Upload)')
                    ->allowDocuments()
                    ->defaultFolder('documents')
                    ->columnSpanFull()
                    ->helperText('Click "Media Library" to select an existing PDF/document from the library OR upload a new file from your device. The client can only view & download when Access Status is set to "Available".'),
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
                TextColumn::make('property.title')
                    ->label('Property')
                    ->searchable(),
                TextColumn::make('status')
                    ->badge()
                    ->color(fn (string $state): string => match ($state) {
                        'available' => 'success',
                        'signature_pending' => 'warning',
                        default => 'danger',
                    })
                    ->searchable(),
                TextColumn::make('requested_at')
                    ->dateTime('d.m.Y H:i')
                    ->sortable(),
                TextColumn::make('unlocked_at')
                    ->dateTime('d.m.Y H:i')
                    ->sortable(),

                // Secondary technical columns (hidden by default)
                TextColumn::make('user_id')->numeric()->sortable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('property_id')->numeric()->sortable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('agreement_signed_at')->dateTime()->sortable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('document_path')->searchable()->toggleable(isToggledHiddenByDefault: true),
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
            'index' => ListPropertyExposes::route('/'),
            'create' => CreatePropertyExpose::route('/create'),
            'edit' => EditPropertyExpose::route('/{record}/edit'),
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
