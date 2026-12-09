<?php

namespace App\Filament\Resources\Properties;

use App\Filament\Forms\Components\MediaPicker;
use App\Filament\Resources\Properties\Pages\CreateProperty;
use App\Filament\Resources\Properties\Pages\EditProperty;
use App\Filament\Resources\Properties\Pages\ListProperties;
use App\Models\MediaItem;
use App\Models\Property;
use BackedEnum;
use Filament\Actions\Action;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Actions\ForceDeleteBulkAction;
use Filament\Actions\RestoreBulkAction;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\KeyValue;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\Toggle;
use Filament\Forms\Components\ViewField;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Tabs;
use Filament\Schemas\Components\Tabs\Tab;
use Filament\Schemas\Components\Utilities\Get;
use Filament\Schemas\Components\Utilities\Set;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\ImageColumn;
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

    protected static ?int $navigationSort = 1;

    public static function canAccess(): bool
    {
        return auth()->user()?->hasPermission('properties') ?? false;
    }

    protected static function t(string $de, string $en, string $ar): string
    {
        return match (app()->getLocale()) {
            'ar' => $ar,
            'en' => $en,
            default => $de,
        };
    }

    protected static function statusLabel(?string $state): string
    {
        if (! $state) {
            return '—';
        }
        $key = 'admin.statuses.' . strtolower($state);
        $translated = __($key);

        return $translated !== $key ? $translated : ucfirst($state);
    }

    public static function getNavigationGroup(): ?string
    {
        return __('admin.nav_groups.real_estate');
    }

    public static function getNavigationLabel(): string
    {
        return __('admin.resources.properties.nav');
    }

    public static function getModelLabel(): string
    {
        return __('admin.resources.properties.label');
    }

    public static function getPluralModelLabel(): string
    {
        return __('admin.resources.properties.plural');
    }

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                Tabs::make('Property Language & Details')
                    ->columnSpanFull()
                    ->tabs([
                        Tab::make(__('admin.tabs.german'))
                            ->icon(Heroicon::OutlinedLanguage)
                            ->badge(fn (?Property $record) => filled($record?->title_de) ? '✓' : '!')
                            ->badgeColor(fn (?Property $record) => filled($record?->title_de) ? 'success' : 'warning')
                            ->schema([
                                Grid::make(2)
                                    ->schema([
                                        TextInput::make('title_de')
                                            ->label('Immobilientitel (DE)')
                                            ->placeholder('z.B. Moderne Villa in Hockenheim')
                                            ->helperText('Wird beim Speichern automatisch ins Englische & Arabische übersetzt.'),
                                        TextInput::make('slug')
                                            ->label('URL-Slug (optional)')
                                            ->placeholder('Wird automatisch generiert')
                                            ->unique(ignoreRecord: true),
                                        Select::make('type')
                                            ->label('Angebotsart')
                                            ->options([
                                                'buy' => 'Zum Kauf (For Sale)',
                                                'rent' => 'Zur Miete (For Rent)',
                                            ])
                                            ->default('buy')
                                            ->required(),
                                        Select::make('property_category')
                                            ->label('Immobilienkategorie')
                                            ->options([
                                                'House' => 'Haus (Einfamilienhaus)',
                                                'Apartment' => 'Wohnung (Apartment)',
                                                'Villa' => 'Villa',
                                                'Commercial' => 'Gewerbe (Commercial)',
                                                'Land' => 'Grundstück (Plot)',
                                            ])
                                            ->required()
                                            ->default('House'),
                                        TextInput::make('price')
                                            ->label('Preis (€)')
                                            ->required()
                                            ->numeric()
                                            ->prefix('€'),
                                        TextInput::make('formatted_price_de')
                                            ->label('Anzeigepreis (DE)')
                                            ->placeholder('z.B. € 890.000'),
                                        TextInput::make('address_de')
                                            ->label('Adresse (DE)')
                                            ->placeholder('z.B. Hauptstraße 12'),
                                        TextInput::make('city_de')
                                            ->label('Stadt (DE)')
                                            ->default('Hockenheim')
                                            ->placeholder('z.B. Hockenheim'),
                                        TextInput::make('postal_code')
                                            ->label('PLZ')
                                            ->default('68766'),
                                        TextInput::make('region_de')
                                            ->label('Region (DE)')
                                            ->default('Rhein-Neckar-Kreis'),
                                        TextInput::make('property_category_de')
                                            ->label('Kategorie-Text (DE, optional)')
                                            ->placeholder('z.B. Einfamilienhaus, Wohnung, Villa'),
                                        TextInput::make('condition_de')
                                            ->label('Zustand (DE)')
                                            ->placeholder('z.B. Erstbezug, Gepflegt, Saniert'),
                                        TextInput::make('heating_type_de')
                                            ->label('Heizungsart (DE)')
                                            ->placeholder('z.B. Wärmepumpe, Fußbodenheizung'),
                                        Textarea::make('description_de')
                                            ->label('Beschreibung (Deutsch)')
                                            ->helperText('Wird automatisch ins Englische & Arabische übersetzt, falls die anderen Tabs leer sind.')
                                            ->rows(5)
                                            ->columnSpanFull(),
                                    ]),
                            ]),

                        Tab::make(__('admin.tabs.english'))
                            ->icon(Heroicon::OutlinedLanguage)
                            ->schema([
                                Grid::make(2)
                                    ->schema([
                                        TextInput::make('title')
                                            ->label('Property Title (EN)')
                                            ->placeholder('Auto-translated from German if left empty'),
                                        TextInput::make('formatted_price')
                                            ->label('Display Price (EN, e.g. € 890,000)'),
                                        TextInput::make('address')
                                            ->label('Address (EN)')
                                            ->placeholder('Auto-translated from German if left empty'),
                                        TextInput::make('city')
                                            ->label('City (EN)')
                                            ->placeholder('Auto-translated from German if left empty'),
                                        TextInput::make('region')
                                            ->label('Region (EN)')
                                            ->placeholder('Auto-translated from German if left empty'),
                                        Textarea::make('description')
                                            ->label('Description (English)')
                                            ->columnSpanFull()
                                            ->rows(4),
                                    ]),
                            ]),

                        Tab::make(__('admin.tabs.arabic'))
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

                        Tab::make(__('admin.tabs.specs'))
                            ->icon(Heroicon::OutlinedAdjustmentsHorizontal)
                            ->schema([
                                Grid::make(3)
                                    ->schema([
                                        TextInput::make('living_area')
                                            ->label(fn () => static::t('Wohnfläche (m²)', 'Living Area (m²)', 'مساحة المعيشة (م²)'))
                                            ->numeric()
                                            ->default(0)
                                            ->dehydrateStateUsing(fn ($state) => filled($state) ? $state : 0)
                                            ->suffix('m²'),
                                        TextInput::make('plot_area')
                                            ->label(fn () => static::t('Grundstücksfläche (m²)', 'Plot Area (m²)', 'مساحة الأرض (م²)'))
                                            ->numeric()
                                            ->suffix('m²'),
                                        TextInput::make('rooms')
                                            ->label(fn () => __('admin.fields.rooms'))
                                            ->numeric()
                                            ->default(0)
                                            ->dehydrateStateUsing(fn ($state) => filled($state) ? $state : 0),
                                        TextInput::make('bedrooms')
                                            ->label(fn () => static::t('Schlafzimmer', 'Bedrooms', 'غرف النوم'))
                                            ->numeric(),
                                        TextInput::make('bathrooms')
                                            ->label(fn () => static::t('Badezimmer', 'Bathrooms', 'الحمامات'))
                                            ->numeric(),
                                        TextInput::make('year_built')
                                            ->label(fn () => static::t('Baujahr', 'Year Built', 'سنة البناء'))
                                            ->numeric(),
                                        Select::make('status')
                                            ->label(fn () => __('admin.fields.status'))
                                            ->options(fn () => [
                                                'active' => __('admin.statuses.active'),
                                                'reserved' => static::t('Reserviert', 'Reserved', 'محجوز'),
                                                'sold' => __('admin.statuses.sold'),
                                                'rented' => __('admin.statuses.rented'),
                                            ])
                                            ->default('active')
                                            ->required(),
                                        Toggle::make('is_featured')
                                            ->label(fn () => static::t('Auf Startseite hervorheben', 'Featured on Homepage', 'مميز في الصفحة الرئيسية'))
                                            ->default(false),
                                        Toggle::make('has_balcony')
                                            ->label(fn () => static::t('Balkon', 'Balcony', 'شرفة')),
                                        Toggle::make('has_terrace')
                                            ->label(fn () => static::t('Terrasse', 'Terrace', 'تراس')),
                                        Toggle::make('has_elevator')
                                            ->label(fn () => static::t('Aufzug', 'Elevator', 'مصعد')),
                                        Toggle::make('has_garage')
                                            ->label(fn () => static::t('Garage', 'Garage', 'مرآب')),
                                        Toggle::make('has_basement')
                                            ->label(fn () => static::t('Keller', 'Basement', 'قبو')),
                                    ]),
                                KeyValue::make('custom_fields')
                                    ->label(fn () => __('admin.fields.custom_fields'))
                                    ->keyLabel(fn () => __('admin.fields.label'))
                                    ->valueLabel(fn () => __('admin.fields.value'))
                                    ->columnSpanFull(),
                            ]),

                        Tab::make(__('admin.tabs.photos'))
                            ->icon(Heroicon::OutlinedPhoto)
                            ->badge(fn (?Property $record) => $record ? (string) $record->images()->count() : null)
                            ->badgeColor('info')
                            ->schema([
                                Section::make('Featured Image (الصورة الرئيسية / الغلاف)')
                                    ->description('Main cover photo displayed on the homepage, property cards, and top banner.')
                                    ->schema([
                                        MediaPicker::make('featured_image_url')
                                            ->label('Featured / Cover Image (الصورة الرئيسية)')
                                            ->imagesOnly()
                                            ->defaultFolder('properties')
                                            ->live()
                                            ->columnSpanFull(),
                                        ViewField::make('featured_image_preview')
                                            ->hiddenLabel()
                                            ->dehydrated(false)
                                            ->view('filament.forms.components.featured-image-preview')
                                            ->columnSpanFull(),
                                    ])
                                    ->columnSpanFull(),

                                Section::make('Property Gallery (معرض الصور — اختيار متعدد)')
                                    ->description('Pick multiple photos at once from the Media Library or upload multiple photos from your device.')
                                    ->headerActions([
                                        Action::make('pickGalleryImages')
                                            ->label('Select / Upload Gallery Photos (Multi-Select)')
                                            ->icon('heroicon-o-photo')
                                            ->color('primary')
                                            ->modalWidth('5xl')
                                            ->modalHeading('Add Photos to Property Gallery (Multi-Select)')
                                            ->modalDescription('Click as many photos as you want in the Media Library to select them all at once, or upload multiple images from your device.')
                                            ->modalSubmitActionLabel('Add Selected Photos to Gallery')
                                            ->form([
                                                Tabs::make('gallery_picker_tabs')
                                                    ->tabs([
                                                        Tab::make('choose_multiple')
                                                            ->label('Media Library (Multi-Select)')
                                                            ->icon('heroicon-o-squares-2x2')
                                                            ->schema([
                                                                ViewField::make('selected_media_ids')
                                                                    ->hiddenLabel()
                                                                    ->view('filament.forms.components.media-library-grid')
                                                                    ->viewData([
                                                                        'allowDocuments' => false,
                                                                        'multiple' => true,
                                                                    ]),
                                                            ]),
                                                        Tab::make('upload_multiple')
                                                            ->label('Upload Multiple from Device')
                                                            ->icon('heroicon-o-arrow-up-tray')
                                                            ->schema([
                                                                FileUpload::make('new_uploads')
                                                                    ->label('Upload Multiple Images')
                                                                    ->multiple()
                                                                    ->disk('public')
                                                                    ->directory('media')
                                                                    ->acceptedFileTypes(['image/*'])
                                                                    ->helperText('All uploaded images are automatically saved in your Media Library and added to this property gallery.'),
                                                                Select::make('new_folder')
                                                                    ->label('Save to Folder')
                                                                    ->options([
                                                                        'properties' => 'Properties',
                                                                        'general' => 'General',
                                                                        'pages' => 'Pages',
                                                                        'branding' => 'Branding',
                                                                    ])
                                                                    ->default('properties'),
                                                            ]),
                                                    ]),
                                            ])
                                            ->action(function (array $data, Get $get, Set $set): void {
                                                $current = is_array($get('gallery_images')) ? $get('gallery_images') : [];

                                                foreach ($data['new_uploads'] ?? [] as $path) {
                                                    if (blank($path)) {
                                                        continue;
                                                    }
                                                    $media = MediaItem::create([
                                                        'path' => $path,
                                                        'folder' => $data['new_folder'] ?? 'properties',
                                                    ]);
                                                    $current[] = $media->url;
                                                }

                                                foreach ($data['selected_media_ids'] ?? [] as $id) {
                                                    $media = MediaItem::find($id);
                                                    if ($media?->url) {
                                                        $current[] = $media->url;
                                                    }
                                                }

                                                $current = array_values(array_unique(array_filter($current)));
                                                $set('gallery_images', $current);
                                            }),
                                    ])
                                    ->schema([
                                        ViewField::make('gallery_images')
                                            ->hiddenLabel()
                                            ->default([])
                                            ->view('filament.forms.components.property-gallery-preview')
                                            ->columnSpanFull(),
                                    ])
                                    ->columnSpanFull(),
                            ]),
                    ]),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->poll('20s')
            ->columns([
                ImageColumn::make('cover_preview')
                    ->label(fn () => __('admin.fields.photo'))
                    ->getStateUsing(fn (Property $record): ?string => $record->images()->orderByDesc('is_primary')->orderBy('sort_order')->value('url'))
                    ->width(64)
                    ->height(48)
                    ->extraImgAttributes(['class' => 'rounded-lg object-cover']),
                TextColumn::make('title')
                    ->label(fn () => __('admin.fields.property'))
                    ->formatStateUsing(fn ($state, Property $record): string => match (app()->getLocale()) {
                        'ar' => $record->title_ar ?: ($record->title_de ?: (string) $state),
                        'en' => $state ?: ($record->title_de ?: ''),
                        default => $record->title_de ?: (string) $state,
                    })
                    ->searchable(['title', 'title_de', 'title_ar', 'city', 'city_de', 'address'])
                    ->sortable()
                    ->weight('bold')
                    ->description(fn (Property $record): string => ($record->city_de ?: $record->city) . ' · ' . ($record->address_de ?: $record->address)),
                TextColumn::make('type')
                    ->label(fn () => __('admin.fields.type'))
                    ->badge()
                    ->formatStateUsing(fn (?string $state): string => match (strtolower((string) $state)) {
                        'buy' => static::t('Kauf', 'Buy', 'بيع'),
                        'rent' => static::t('Miete', 'Rent', 'إيجار'),
                        default => (string) $state,
                    })
                    ->color(fn (?string $state): string => strtolower((string) $state) === 'rent' ? 'info' : 'danger')
                    ->searchable(),
                TextColumn::make('property_category')
                    ->label(fn () => __('admin.fields.category'))
                    ->badge()
                    ->color('gray')
                    ->searchable(),
                TextColumn::make('price')
                    ->label(fn () => __('admin.fields.price'))
                    ->money('EUR')
                    ->sortable()
                    ->weight('bold'),
                TextColumn::make('living_area')
                    ->label(fn () => __('admin.fields.area'))
                    ->numeric()
                    ->suffix(' m²')
                    ->sortable(),
                TextColumn::make('rooms')
                    ->label(fn () => __('admin.fields.rooms'))
                    ->numeric()
                    ->sortable(),
                TextColumn::make('status')
                    ->label(fn () => __('admin.fields.status'))
                    ->badge()
                    ->formatStateUsing(fn (?string $state): string => static::statusLabel($state))
                    ->color(fn (?string $state): string => match (strtolower((string) $state)) {
                        'active', 'published' => 'success',
                        'reserved' => 'warning',
                        'sold', 'rented' => 'danger',
                        default => 'gray',
                    })
                    ->searchable(),
                IconColumn::make('is_featured')
                    ->label(fn () => __('admin.fields.featured'))
                    ->boolean(),
                TextColumn::make('title_de')
                    ->label('Deutsch (DE)')
                    ->badge()
                    ->formatStateUsing(fn (?string $state) => filled($state) ? '✓ DE' : static::t('Offen', 'Pending', 'ناقص'))
                    ->color(fn (?string $state) => filled($state) ? 'success' : 'warning')
                    ->tooltip(fn (Property $record) => $record->title_de ?: static::t('Im Tab „Deutsch“ übersetzen', 'Translate in Deutsch tab', 'ترجم في تبويب الألمانية')),
                TextColumn::make('title_ar')
                    ->label('العربية (AR)')
                    ->badge()
                    ->formatStateUsing(fn (?string $state) => filled($state) ? '✓ مترجم' : static::t('Offen', 'Missing', 'ناقص'))
                    ->color(fn (?string $state) => filled($state) ? 'success' : 'warning')
                    ->tooltip(fn (Property $record) => $record->title_ar ?: static::t('Im Tab „Arabisch“ übersetzen', 'Click Edit → Arabic tab to translate', 'اضغط تعديل → تبويب العربية للترجمة')),

                // Secondary columns (hidden by default to prevent horizontal scroll, accessible via Column Toggler)
                TextColumn::make('slug')
                    ->label(fn () => __('admin.fields.slug'))
                    ->searchable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('formatted_price')
                    ->label(fn () => __('admin.fields.price'))
                    ->searchable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('address')
                    ->label(fn () => __('admin.fields.address'))
                    ->searchable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('city')
                    ->label(fn () => __('admin.fields.city'))
                    ->searchable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('postal_code')
                    ->label(fn () => __('admin.fields.postal_code'))
                    ->searchable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('region')
                    ->label(fn () => __('admin.fields.region'))
                    ->searchable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('plot_area')
                    ->label(fn () => static::t('Grundstücksfläche', 'Plot Area', 'مساحة الأرض'))
                    ->numeric()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('bedrooms')
                    ->label(fn () => static::t('Schlafzimmer', 'Bedrooms', 'غرف النوم'))
                    ->numeric()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('bathrooms')
                    ->label(fn () => static::t('Badezimmer', 'Bathrooms', 'الحمامات'))
                    ->numeric()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('floors')
                    ->label(fn () => static::t('Etagen', 'Floors', 'الطوابق'))
                    ->numeric()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('year_built')
                    ->label(fn () => static::t('Baujahr', 'Year Built', 'سنة البناء'))
                    ->numeric()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('condition')
                    ->label(fn () => static::t('Zustand', 'Condition', 'الحالة الفنية'))
                    ->searchable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('energy_certificate_type')
                    ->label(fn () => static::t('Energieausweis', 'Energy Certificate', 'شهادة الطاقة'))
                    ->searchable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('energy_value')
                    ->label(fn () => static::t('Energiewert', 'Energy Value', 'قيمة الطاقة'))
                    ->searchable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('energy_class')
                    ->label(fn () => static::t('Energieklasse', 'Energy Class', 'فئة الطاقة'))
                    ->searchable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('heating_type')
                    ->label(fn () => static::t('Heizungsart', 'Heating Type', 'نوع التدفئة'))
                    ->searchable()
                    ->toggleable(isToggledHiddenByDefault: true),
                IconColumn::make('has_basement')
                    ->label(fn () => static::t('Keller', 'Basement', 'قبو'))
                    ->boolean()
                    ->toggleable(isToggledHiddenByDefault: true),
                IconColumn::make('has_garage')
                    ->label(fn () => static::t('Garage', 'Garage', 'مرآب'))
                    ->boolean()
                    ->toggleable(isToggledHiddenByDefault: true),
                IconColumn::make('has_balcony')
                    ->label(fn () => static::t('Balkon', 'Balcony', 'شرفة'))
                    ->boolean()
                    ->toggleable(isToggledHiddenByDefault: true),
                IconColumn::make('has_terrace')
                    ->label(fn () => static::t('Terrasse', 'Terrace', 'تراس'))
                    ->boolean()
                    ->toggleable(isToggledHiddenByDefault: true),
                IconColumn::make('has_elevator')
                    ->label(fn () => static::t('Aufzug', 'Elevator', 'مصعد'))
                    ->boolean()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('created_at')
                    ->label(fn () => __('admin.fields.created_at'))
                    ->dateTime('d.m.Y H:i')
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('updated_at')
                    ->label(fn () => __('admin.fields.updated_at'))
                    ->dateTime('d.m.Y H:i')
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('deleted_at')
                    ->label(fn () => __('admin.fields.deleted_at'))
                    ->dateTime('d.m.Y H:i')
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

    public static function syncPropertyImages(Property $property, ?string $featuredUrl, array $galleryUrls): void
    {
        $featuredUrl = filled($featuredUrl) ? trim($featuredUrl) : null;
        $galleryUrls = array_values(array_unique(array_filter(array_map(
            fn ($u) => is_string($u) ? trim($u) : null,
            $galleryUrls
        ))));

        if ($featuredUrl) {
            $galleryUrls = array_values(array_filter($galleryUrls, fn ($u) => $u !== $featuredUrl));
        }

        $property->images()->delete();

        $order = 0;
        if ($featuredUrl) {
            $property->images()->create([
                'url' => $featuredUrl,
                'title' => $property->title,
                'is_primary' => true,
                'sort_order' => $order++,
            ]);
        }

        foreach ($galleryUrls as $idx => $url) {
            $property->images()->create([
                'url' => $url,
                'title' => $property->title . ' #' . ($idx + 1),
                'is_primary' => (! $featuredUrl && $idx === 0),
                'sort_order' => $order++,
            ]);
        }
    }

    public static function getRelations(): array
    {
        return [];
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
