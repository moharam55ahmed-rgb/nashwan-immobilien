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

    public static function canAccess(): bool
    {
        return auth()->user()?->hasPermission('contacts') ?? false;
    }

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

    protected static function t(string $de, string $en, string $ar): string
    {
        return match (app()->getLocale()) {
            'ar' => $ar,
            'en' => $en,
            default => $de,
        };
    }

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                Grid::make(3)
                    ->columnSpanFull()
                    ->schema([
                        TextInput::make('phone')
                            ->label(fn () => __('admin.fields.phone'))
                            ->tel()
                            ->extraInputAttributes(['dir' => 'ltr'])
                            ->default('+49 176 63262176')
                            ->required(),
                        TextInput::make('email')
                            ->label(fn () => __('admin.fields.email'))
                            ->email()
                            ->default('info@nashwan-immobilien.de')
                            ->required(),
                        TextInput::make('sort_order')
                            ->label(fn () => __('admin.fields.sort_order'))
                            ->numeric()
                            ->default(0),
                    ]),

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
                                            ->placeholder('z.B. Hockenheim, Schwetzingen, Heidelberg')
                                            ->required(),
                                        TextInput::make('agent_name_de')
                                            ->label('Ansprechpartner (DE)')
                                            ->placeholder('z.B. Nashwan Darman')
                                            ->required(),
                                        TextInput::make('agent_role_de')
                                            ->label('Position / Rolle (DE)')
                                            ->default('Immobilienberater, Nashwan Immobilien')
                                            ->placeholder('z.B. Immobilienberater, Nashwan Immobilien'),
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
                                            ->placeholder('e.g. Hockenheim, Schwetzingen, Heidelberg...'),
                                        TextInput::make('agent_name')
                                            ->label('Representative Name (EN)')
                                            ->placeholder('e.g. Nashwan Darman'),
                                        TextInput::make('agent_role')
                                            ->label('Representative Title / Role (EN)')
                                            ->placeholder('Real Estate Advisor, Nashwan Immobilien'),
                                        TextInput::make('address')
                                            ->label('Office / Territory Address (EN)')
                                            ->placeholder('e.g. Hinter Den Bergen 14A, 68766 Hockenheim'),
                                        TextInput::make('description')
                                            ->label('Territory Coverage Note (EN)')
                                            ->placeholder('e.g. Residential & Investment Properties')
                                            ->columnSpanFull(),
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
                                            ->placeholder('مثال: مستشار عقاري، نشوان للعقارات')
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
                FileUpload::make('agent_photo')
                    ->label(fn () => __('admin.fields.photo'))
                    ->disk('public')
                    ->directory('contacts')
                    ->image()
                    ->imageEditor()
                    ->nullable()
                    ->helperText(fn () => static::t(
                        'Porträtfoto hochladen. Wenn leer, werden die Initialen angezeigt.',
                        'Upload a portrait photo. If left empty, initials will be displayed.',
                        'ارفع صورة شخصية. إذا تُرك فارغاً سيتم عرض الأحرف الأولى.'
                    ))
                    ->columnSpanFull(),
                Toggle::make('is_active')
                    ->label(fn () => __('admin.fields.active'))
                    ->default(true),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                ImageColumn::make('agent_photo_url')
                    ->label(fn () => __('admin.fields.photo'))
                    ->circular()
                    ->defaultImageUrl(fn (LocalContact $record) => 'https://ui-avatars.com/api/?name=' . urlencode($record->agent_name_de ?: $record->agent_name) . '&background=FFF1F1&color=D10101&bold=true'),
                TextColumn::make('area_name')
                    ->label(fn () => __('admin.fields.region'))
                    ->formatStateUsing(fn ($state, LocalContact $record): string => match (app()->getLocale()) {
                        'ar' => $record->area_name_ar ?: ($record->area_name_de ?: (string) $state),
                        'en' => (string) ($state ?: $record->area_name_de ?: ''),
                        default => $record->area_name_de ?: (string) $state,
                    })
                    ->searchable(['area_name', 'area_name_de', 'area_name_ar'])
                    ->sortable()
                    ->weight('bold')
                    ->description(fn (LocalContact $record): ?string => $record->area_name_ar),
                TextColumn::make('agent_name')
                    ->label(fn () => __('admin.fields.representative'))
                    ->formatStateUsing(fn ($state, LocalContact $record): string => match (app()->getLocale()) {
                        'ar' => $record->agent_name_ar ?: ($record->agent_name_de ?: (string) $state),
                        'en' => (string) ($state ?: $record->agent_name_de ?: ''),
                        default => $record->agent_name_de ?: (string) $state,
                    })
                    ->searchable(['agent_name', 'agent_name_de', 'agent_name_ar'])
                    ->description(fn (LocalContact $record): string => match (app()->getLocale()) {
                        'ar' => $record->agent_role_ar ?: ($record->agent_role_de ?: ($record->agent_role ?? '')),
                        'en' => $record->agent_role ?: ($record->agent_role_de ?? ''),
                        default => $record->agent_role_de ?: ($record->agent_role ?? ''),
                    }),
                TextColumn::make('phone')
                    ->label(fn () => __('admin.fields.contact'))
                    ->extraAttributes(['dir' => 'ltr'])
                    ->description(fn (LocalContact $record): string => $record->email ?? ''),
                IconColumn::make('is_active')
                    ->label(fn () => __('admin.fields.active'))
                    ->boolean(),
                TextColumn::make('sort_order')
                    ->label(fn () => __('admin.fields.sort_order'))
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
