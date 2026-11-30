<?php

namespace App\Filament\Resources\LocalContacts;

use App\Filament\Resources\LocalContacts\Pages\CreateLocalContact;
use App\Filament\Resources\LocalContacts\Pages\EditLocalContact;
use App\Filament\Resources\LocalContacts\Pages\ListLocalContacts;
use App\Models\LocalContact;
use BackedEnum;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteAction;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\ImageColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

class LocalContactResource extends Resource
{
    protected static ?string $model = LocalContact::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedMapPin;

    protected static string|\UnitEnum|null $navigationGroup = 'Content Management';

    protected static ?string $navigationLabel = 'Local Contacts & Areas';

    protected static ?string $modelLabel = 'Local Contact & Area';

    protected static ?string $pluralModelLabel = 'Local Contacts & Areas';

    protected static ?int $navigationSort = 4;

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('area_name')
                    ->label('Area / Municipality Name')
                    ->placeholder('e.g. Hockenheim, Schwetzingen, Heidelberg...')
                    ->required(),
                TextInput::make('agent_name')
                    ->label('Representative Name')
                    ->placeholder('e.g. Nashwan Darman')
                    ->required(),
                TextInput::make('agent_role')
                    ->label('Representative Title / Role')
                    ->default('Real Estate Advisor, Nashwan & Partner Immobilien')
                    ->required(),
                TextInput::make('phone')
                    ->label('Office / Direct Phone')
                    ->tel()
                    ->default('+49 176 63262176')
                    ->required(),
                TextInput::make('email')
                    ->label('Office / Direct Email')
                    ->email()
                    ->default('info@nashwan-immobilien.de')
                    ->required(),
                TextInput::make('sort_order')
                    ->label('Display Order')
                    ->numeric()
                    ->default(0),
                TextInput::make('address')
                    ->label('Office / Territory Address (optional)')
                    ->placeholder('e.g. Hinter Den Bergen 14A, 68766 Hockenheim'),
                TextInput::make('description')
                    ->label('Territory Coverage Note (optional)')
                    ->placeholder('e.g. Residential & Investment Properties'),
                \App\Filament\Forms\Components\MediaPicker::make('agent_photo')
                    ->label('Representative Photo (Media Library or Upload)')
                    ->imagesOnly()
                    ->defaultFolder('general')
                    ->helperText('Click "Media Library" to choose an existing image from your library OR upload a new portrait photo from your device. If left empty, their initials (e.g. ND) will be shown.')
                    ->columnSpanFull(),
                Toggle::make('is_active')
                    ->label('Visible on Website')
                    ->default(true),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                ImageColumn::make('agent_photo_url')
                    ->label('Photo')
                    ->circular()
                    ->defaultImageUrl(fn (LocalContact $record) => 'https://ui-avatars.com/api/?name=' . urlencode($record->agent_name) . '&background=FFF1F1&color=D10101&bold=true'),
                TextColumn::make('area_name')
                    ->label('Area')
                    ->searchable()
                    ->sortable()
                    ->weight('bold'),
                TextColumn::make('agent_name')
                    ->label('Representative')
                    ->searchable()
                    ->description(fn (LocalContact $record): string => $record->agent_role ?? ''),
                TextColumn::make('phone')
                    ->label('Contact')
                    ->description(fn (LocalContact $record): string => $record->email ?? ''),
                IconColumn::make('is_active')
                    ->label('Active')
                    ->boolean(),
                TextColumn::make('sort_order')
                    ->label('Order')
                    ->numeric()
                    ->sortable(),
            ])
            ->defaultSort('sort_order', 'asc')
            ->recordActions([
                EditAction::make(),
                DeleteAction::make(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
                ]),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => ListLocalContacts::route('/'),
            'create' => CreateLocalContact::route('/create'),
            'edit' => EditLocalContact::route('/{record}/edit'),
        ];
    }
}
