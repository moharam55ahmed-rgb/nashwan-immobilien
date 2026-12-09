<?php

namespace App\Filament\Resources\ServiceFormFields;

use App\Filament\Resources\ServiceFormFields\Pages\CreateServiceFormField;
use App\Filament\Resources\ServiceFormFields\Pages\EditServiceFormField;
use App\Filament\Resources\ServiceFormFields\Pages\ListServiceFormFields;
use App\Models\ServiceFormField;
use BackedEnum;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteAction;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Hidden;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TagsInput;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Components\Tabs;
use Filament\Schemas\Components\Tabs\Tab;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use Illuminate\Support\Str;

class ServiceFormFieldResource extends Resource
{
    protected static ?string $model = ServiceFormField::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedClipboardDocumentList;

    protected static ?int $navigationSort = 5;

    public static function canAccess(): bool
    {
        return auth()->user()?->hasPermission('contacts') ?? false;
    }

    protected static function t(string $de, string $en, string $ar): string
    {
        return match (app()->getLocale()) {
            'ar' => $ar,
            'en' => $en,
            default => $de,
        };
    }

    public static function getNavigationGroup(): ?string
    {
        return __('admin.nav_groups.content_management');
    }

    public static function getNavigationLabel(): string
    {
        return __('admin.resources.service_form_fields.nav');
    }

    public static function getModelLabel(): string
    {
        return __('admin.resources.service_form_fields.label');
    }

    public static function getPluralModelLabel(): string
    {
        return __('admin.resources.service_form_fields.plural');
    }

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                Tabs::make('Service Field Languages')
                    ->columnSpanFull()
                    ->tabs([
                        Tab::make(__('admin.tabs.german'))
                            ->icon(Heroicon::OutlinedLanguage)
                            ->badge(fn (?ServiceFormField $record) => filled($record?->label_de) ? '✓' : '!')
                            ->badgeColor(fn (?ServiceFormField $record) => filled($record?->label_de) ? 'success' : 'warning')
                            ->schema([
                                Grid::make(2)
                                    ->schema([
                                        TextInput::make('section_title_de')
                                            ->label('Abschnittstitel (DE)')
                                            ->placeholder('z.B. Zusätzliche Fragen'),
                                        TextInput::make('label_de')
                                            ->label('Frage / Feldbezeichnung (DE)')
                                            ->placeholder('z.B. Ist eine Fußbodenheizung vorhanden?'),
                                        TextInput::make('placeholder_de')
                                            ->label('Platzhaltertext (DE)'),
                                        TextInput::make('helper_text_de')
                                            ->label('Hilfetext (DE)'),
                                        TagsInput::make('options_de')
                                            ->label('Auswahloptionen — Deutsch (Enter nach jeder Option)')
                                            ->visible(fn ($get) => $get('field_type') === 'select')
                                            ->placeholder('Option hinzufügen und Enter drücken')
                                            ->columnSpanFull(),
                                    ]),
                            ]),
                        Tab::make(__('admin.tabs.english'))
                            ->icon(Heroicon::OutlinedLanguage)
                            ->schema([
                                Grid::make(2)
                                    ->schema([
                                        Select::make('service_key')
                                            ->label('Service Form')
                                            ->options([
                                                'valuation' => 'Free Property Valuation (/services/valuation)',
                                                'sell_or_rent' => 'Sell or Rent Out Property (/services/sell-or-rent)',
                                                'search_request' => 'Property Search Request (/services/search-request)',
                                            ])
                                            ->required()
                                            ->disabled(fn (?ServiceFormField $record) => $record !== null && ! $record->is_custom)
                                            ->dehydrated(),
                                        Select::make('step_number')
                                            ->label('Form Step')
                                            ->options([
                                                2 => 'Step 2 (Main Details / Preferences)',
                                                3 => 'Step 3 (Usage / Household / Contact)',
                                                4 => 'Step 4 (Documents / Financial / Reason)',
                                            ])
                                            ->default(2)
                                            ->required(),
                                        TextInput::make('section_title')
                                            ->label('Card / Section Title (EN)')
                                            ->default('Additional Questions')
                                            ->placeholder('e.g. Location & basic information or Additional Questions'),
                                        TextInput::make('label')
                                            ->label('Question / Field Label (EN)')
                                            ->required()
                                            ->live(onBlur: true)
                                            ->afterStateUpdated(function (?string $state, callable $set, ?ServiceFormField $record) {
                                                if ($record === null && filled($state)) {
                                                    $set('field_key', 'custom_' . Str::slug($state, '_'));
                                                }
                                            }),
                                        TextInput::make('field_key')
                                            ->label('System Field Key')
                                            ->required()
                                            ->helperText('Unique identifier for this field (auto-generated for new questions).')
                                            ->disabled(fn (?ServiceFormField $record) => $record !== null)
                                            ->dehydrated(),
                                        Select::make('field_type')
                                            ->label('Input Type')
                                            ->options([
                                                'text' => 'Short Text Input',
                                                'number' => 'Number Input',
                                                'textarea' => 'Multi-line Text Area',
                                                'select' => 'Dropdown Select',
                                                'yes_no' => 'Yes / No Toggle Buttons',
                                                'date' => 'Date Picker',
                                            ])
                                            ->default('text')
                                            ->live()
                                            ->required()
                                            ->disabled(fn (?ServiceFormField $record) => $record !== null && ! $record->is_custom)
                                            ->dehydrated(),
                                        TextInput::make('placeholder')
                                            ->label('Placeholder Hint (EN)')
                                            ->placeholder('e.g. Enter details...'),
                                        TextInput::make('helper_text')
                                            ->label('Helper Note Below Field (EN)'),
                                        TagsInput::make('options')
                                            ->label('Dropdown Options — English (Press Enter after each option)')
                                            ->visible(fn ($get) => $get('field_type') === 'select')
                                            ->placeholder('Add option and press Enter')
                                            ->columnSpanFull(),
                                        TextInput::make('sort_order')
                                            ->label('Sort Order')
                                            ->numeric()
                                            ->default(200),
                                        Toggle::make('is_required')
                                            ->label('Required Field (*)')
                                            ->default(false),
                                        Toggle::make('is_visible')
                                            ->label('Visible on Form')
                                            ->default(true)
                                            ->helperText('Turn off to hide an existing field or pause a custom question.'),
                                    ]),
                            ]),
                        Tab::make(__('admin.tabs.arabic'))
                            ->icon(Heroicon::OutlinedGlobeAlt)
                            ->badge(fn (?ServiceFormField $record) => filled($record?->label_ar) ? '✓' : '!')
                            ->badgeColor(fn (?ServiceFormField $record) => filled($record?->label_ar) ? 'success' : 'warning')
                            ->schema([
                                Grid::make(2)
                                    ->schema([
                                        TextInput::make('section_title_ar')
                                            ->label('عنوان القسم بالعربية (Section Title AR)')
                                            ->placeholder('مثال: أسئلة إضافية')
                                            ->extraInputAttributes(['dir' => 'rtl']),
                                        TextInput::make('label_ar')
                                            ->label('نص السؤال بالعربية (Field Label AR)')
                                            ->placeholder('مثال: هل يوجد تدفئة أرضية؟')
                                            ->extraInputAttributes(['dir' => 'rtl']),
                                        TextInput::make('placeholder_ar')
                                            ->label('النص التوضيحي بالعربية (Placeholder AR)')
                                            ->extraInputAttributes(['dir' => 'rtl']),
                                        TextInput::make('helper_text_ar')
                                            ->label('ملاحظة مساعدة بالعربية (Helper Note AR)')
                                            ->extraInputAttributes(['dir' => 'rtl']),
                                        TagsInput::make('options_ar')
                                            ->label('خيارات القائمة بالعربية (Dropdown Options AR)')
                                            ->visible(fn ($get) => $get('field_type') === 'select')
                                            ->placeholder('أضف خيار واضغط Enter')
                                            ->columnSpanFull(),
                                    ]),
                            ]),
                    ]),
                Hidden::make('is_custom')
                    ->default(true),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('service_key')
                    ->label(fn () => __('admin.fields.category'))
                    ->badge()
                    ->formatStateUsing(fn (string $state): string => match ($state) {
                        'valuation' => static::t('Bewertung', 'Valuation', 'تقييم'),
                        'sell_or_rent' => static::t('Verkauf / Miete', 'Sell / Rent', 'بيع / إيجار'),
                        'search_request' => static::t('Suchauftrag', 'Search Request', 'طلب بحث'),
                        default => $state,
                    })
                    ->color(fn (string $state): string => match ($state) {
                        'valuation' => 'warning',
                        'sell_or_rent' => 'danger',
                        'search_request' => 'success',
                        default => 'gray',
                    })
                    ->sortable(),
                TextColumn::make('label')
                    ->label(fn () => __('admin.fields.label'))
                    ->formatStateUsing(fn ($state, ServiceFormField $record): string => match (app()->getLocale()) {
                        'ar' => $record->label_ar ?: ($record->label_de ?: (string) $state),
                        'en' => (string) ($state ?: $record->label_de ?: ''),
                        default => $record->label_de ?: (string) $state,
                    })
                    ->searchable(['label', 'label_de', 'label_ar'])
                    ->weight('bold')
                    ->limit(36)
                    ->description(fn (ServiceFormField $record): string => $record->label_ar ?: ($record->section_title_de ?: ($record->section_title ?: ''))),
                TextColumn::make('field_type')
                    ->label(fn () => __('admin.fields.type'))
                    ->badge()
                    ->color('gray'),
                TextColumn::make('is_custom')
                    ->label(fn () => static::t('Herkunft', 'Kind', 'النوع'))
                    ->badge()
                    ->formatStateUsing(fn (bool $state): string => $state
                        ? static::t('Eigene Frage', 'Custom Question', 'سؤال مخصص')
                        : static::t('Standardfeld', 'Core Field', 'حقل أساسي'))
                    ->color(fn (bool $state): string => $state ? 'info' : 'gray'),
                IconColumn::make('is_required')
                    ->label(fn () => static::t('Pflicht', 'Required', 'إلزامي'))
                    ->boolean(),
                IconColumn::make('is_visible')
                    ->label(fn () => __('admin.fields.active'))
                    ->boolean(),
            ])
            ->defaultSort('id', 'desc')
            ->filters([
                SelectFilter::make('service_key')
                    ->label(fn () => __('admin.fields.category'))
                    ->options(fn () => [
                        'valuation' => static::t('Kostenlose Immobilienbewertung', 'Free Property Valuation', 'تقييم عقاري مجاني'),
                        'sell_or_rent' => static::t('Immobilie verkaufen / vermieten', 'Sell or Rent Out Property', 'بيع أو تأجير عقار'),
                        'search_request' => static::t('Suchauftrag aufgeben', 'Property Search Request', 'طلب بحث عن عقار'),
                    ]),
                SelectFilter::make('is_custom')
                    ->label(fn () => static::t('Feldart', 'Field Kind', 'نوع الحقل'))
                    ->options(fn () => [
                        '1' => static::t('Nur eigene Fragen', 'Custom Questions Only', 'الأسئلة المخصصة فقط'),
                        '0' => static::t('Nur Standardfelder', 'Core Fields Only', 'الحقول الأساسية فقط'),
                    ]),
            ])
            ->recordActions([
                EditAction::make(),
                DeleteAction::make()
                    ->visible(fn (ServiceFormField $record): bool => (bool) $record->is_custom),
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
            'index' => ListServiceFormFields::route('/'),
            'create' => CreateServiceFormField::route('/create'),
            'edit' => EditServiceFormField::route('/{record}/edit'),
        ];
    }
}
