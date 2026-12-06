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
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Components\Tabs;
use Filament\Schemas\Components\Tabs\Tab;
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

    protected static ?int $navigationSort = 4;

    public static function getNavigationGroup(): ?string
    {
        return __('admin.nav_groups.content_management');
    }

    public static function getNavigationLabel(): string
    {
        return __('admin.resources.local_contacts.nav');
    }

    public static function getModelLabel(): string
    {
        return __('admin.resources.local_contacts.label');
    }

    public static function getPluralModelLabel(): string
    {
        return __('admin.resources.local_contacts.plural');
    }

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                Tabs::make('Local Contact Languages')
                    ->columnSpanFull()
                    ->tabs([
                        Tab::make(__('admin.tabs.german'))
                            ->icon(Heroicon::OutlinedLanguage)
                            ->badge(fn (?LocalContact $record) => filled($record?->area_name_de) ? '✓' : '!')
                            ->badgeColor(fn (?LocalContact $record) => filled($record?->area_name_de) ? 'success' : 'warning')
                            ->schema([
                                Grid::make(2)
                                    ->schema([
                                        TextInput::make('area_name_de')
                                            ->label('Region / Gemeinde (DE)')
                                            ->placeholder('z.B. Hockenheim, Schwetzingen, Heidelberg'),
                                        TextInput::make('agent_name_de')
                                            ->label('Ansprechpartner (DE)')
                                            ->placeholder('z.B. Nashwan Darman'),
                                        TextInput::make('agent_role_de')
                                            ->label('Position / Rolle (DE)')
                                            ->placeholder('z.B. Immobilienberater, Nashwan & Partner Immobilien'),
                                        TextInput::make('address_de')
                                            ->label('Büroadresse (DE)')
                                            ->placeholder('z.B. Hinter Den Bergen 14A, 68766 Hockenheim'),
                                        TextInput::make('description_de')
                                            ->label('Gebietshinweis (DE)')
                                            ->placeholder('z.B. Wohn- & Anlageimmobilien')
                                            ->columnSpanFull(),
                                    ]),
                            ]),
                        Tab::make(__('admin.tabs.english'))
                            ->icon(Heroicon::OutlinedLanguage)
                            ->schema([
                                Grid::make(2)
                                    ->schema([
                                        TextInput::make('area_name')
                                            ->label('Area / Municipality Name (EN)')
                                            ->placeholder('e.g. Hockenheim, Schwetzingen, Heidelberg...')
                                            ->required(),
                                        TextInput::make('agent_name')
                                            ->label('Representative Name (EN)')
                                            ->placeholder('e.g. Nashwan Darman')
                                            ->required(),
                                        TextInput::make('agent_role')
                                            ->label('Representative Title / Role (EN)')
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
                                            ->label('Office / Territory Address (EN)')
                                            ->placeholder('e.g. Hinter Den Bergen 14A, 68766 Hockenheim'),
                                        TextInput::make('description')
                                            ->label('Territory Coverage Note (EN)')
                                            ->placeholder('e.g. Residential & Investment Properties'),
                                    ]),
                            ]),
                        Tab::make(__('admin.tabs.arabic'))
                            ->icon(Heroicon::OutlinedGlobeAlt)
                            ->badge(fn (?LocalContact $record) => filled($record?->area_name_ar) ? '✓' : '!')
                            ->badgeColor(fn (?LocalContact $record) => filled($record?->area_name_ar) ? 'success' : 'warning')
                            ->schema([
                                Grid::make(2)
                                    ->schema([
                                        TextInput::make('area_name_ar')
                                            ->label('اسم المنطقة بالعربية (Area Name AR)')
                                            ->placeholder('مثال: هوكنهايم')
                                            ->extraInputAttributes(['dir' => 'rtl']),
                                        TextInput::make('agent_name_ar')
                                            ->label('اسم المندوب بالعربية (Representative AR)')
                                            ->placeholder('مثال: نشوان درمان')
                                            ->extraInputAttributes(['dir' => 'rtl']),
                                        TextInput::make('agent_role_ar')
                                            ->label('المسمى الوظيفي بالعربية (Role AR)')
                                            ->placeholder('مثال: المالك، نشوان وشركاه للعقارات')
                                            ->extraInputAttributes(['dir' => 'rtl']),
                                        TextInput::make('address_ar')
                                            ->label('العنوان بالعربية (Address AR)')
                                            ->extraInputAttributes(['dir' => 'rtl']),
                                        TextInput::make('description_ar')
                                            ->label('وصف التغطية بالعربية (Coverage Note AR)')
                                            ->extraInputAttributes(['dir' => 'rtl'])
                                            ->columnSpanFull(),
                                    ]),
                            ]),
                    ]),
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
                    ->weight('bold')
                    ->description(fn (LocalContact $record): ?string => $record->area_name_ar),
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
