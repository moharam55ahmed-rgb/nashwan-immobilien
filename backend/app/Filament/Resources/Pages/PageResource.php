<?php

namespace App\Filament\Resources\Pages;

use App\Filament\Forms\Components\MediaPicker;
use App\Filament\Resources\Pages\Pages\CreatePage;
use App\Filament\Resources\Pages\Pages\EditPage;
use App\Filament\Resources\Pages\Pages\ListPages;
use App\Filament\Resources\Pages\RelationManagers\SectionsRelationManager;
use App\Models\Page;
use BackedEnum;
use Filament\Actions\Action;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteAction;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Actions\ForceDeleteBulkAction;
use Filament\Actions\RestoreBulkAction;
use Filament\Forms\Components\DateTimePicker;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Textarea;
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
use Filament\Tables\Filters\TrashedFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;

class PageResource extends Resource
{
    protected static ?string $model = Page::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedDocumentText;

    protected static ?int $navigationSort = 1;

    public static function canAccess(): bool
    {
        return auth()->user()?->hasPermission('cms') ?? false;
    }

    protected static function t(string $de, string $en, string $ar): string
    {
        return match (app()->getLocale()) {
            'ar' => $ar,
            'en' => $en,
            default => $de,
        };
    }

    protected static function templateLabel(?string $state): string
    {
        return match ($state) {
            'homepage', 'home' => __('admin.templates.home'),
            'default' => __('admin.templates.default'),
            'about' => __('admin.templates.about'),
            'contact' => __('admin.templates.contact'),
            'services' => __('admin.templates.services'),
            'legal' => __('admin.templates.legal'),
            'landing' => static::t('Landingpage', 'Landing Page', 'صفحة هبوط'),
            default => (string) ($state ?: '—'),
        };
    }

    protected static function statusLabel(?string $state): string
    {
        if (! $state) {
            return '—';
        }
        if ($state === 'scheduled') {
            return static::t('Geplant', 'Scheduled', 'مجدول');
        }
        $key = "admin.statuses.{$state}";
        $translated = __($key);

        return $translated !== $key ? $translated : $state;
    }

    public static function getNavigationGroup(): ?string
    {
        return __('admin.nav_groups.content_management');
    }

    public static function getNavigationLabel(): string
    {
        return __('admin.resources.pages.nav');
    }

    public static function getModelLabel(): string
    {
        return __('admin.resources.pages.label');
    }

    public static function getPluralModelLabel(): string
    {
        return __('admin.resources.pages.plural');
    }

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                Tabs::make('Page Editor')
                    ->tabs([
                        Tab::make(fn () => static::t('Seitendetails & Veröffentlichung', 'Page Details & Publishing', 'تفاصيل الصفحة والنشر'))
                            ->icon('heroicon-o-document-text')
                            ->components([
                                Grid::make(2)
                                    ->components([
                                        TextInput::make('title_de')
                                            ->label('Seitentitel (Deutsch)')
                                            ->maxLength(255)
                                            ->helperText('Deutscher Haupttitel der Webseite.'),
                                        TextInput::make('title')
                                            ->label('Page Title (English)')
                                            ->maxLength(255)
                                            ->helperText('Main display title of the webpage.'),
                                        TextInput::make('title_ar')
                                            ->label('Page Title (العنوان بالعربية)')
                                            ->maxLength(255)
                                            ->extraInputAttributes(['dir' => 'rtl'])
                                            ->helperText('Arabic display title shown when visitors switch to Arabic.'),
                                        TextInput::make('slug')
                                            ->label(fn () => __('admin.fields.slug'))
                                            ->required()
                                            ->unique(ignoreRecord: true)
                                            ->helperText(fn () => static::t('URL-Pfad, z. B. "home", "about", "contact".', 'URL path, e.g. "home", "about", "contact", or custom slug.', 'مسار الرابط، مثل "home" أو "about" أو "contact".')),
                                        Select::make('template')
                                            ->label(fn () => __('admin.fields.template'))
                                            ->options(fn () => [
                                                'homepage' => __('admin.templates.home'),
                                                'default' => __('admin.templates.default'),
                                                'landing' => static::t('Landingpage', 'Marketing Landing Page', 'صفحة هبوط تسويقية'),
                                                'legal' => __('admin.templates.legal'),
                                                'contact' => __('admin.templates.contact'),
                                            ])
                                            ->required()
                                            ->default('default'),
                                        Select::make('status')
                                            ->label(fn () => __('admin.fields.status'))
                                            ->options(fn () => [
                                                'published' => __('admin.statuses.published'),
                                                'draft' => __('admin.statuses.draft'),
                                                'scheduled' => static::t('Geplant', 'Scheduled', 'مجدول'),
                                                'archived' => __('admin.statuses.archived'),
                                            ])
                                            ->required()
                                            ->default('published'),
                                        Select::make('parent_id')
                                            ->label(fn () => static::t('Übergeordnete Seite', 'Parent Page (Hierarchy)', 'الصفحة الأب'))
                                            ->relationship('parent', 'title')
                                            ->searchable()
                                            ->placeholder(fn () => static::t('Keine (Hauptebene)', 'None (Root Level)', 'بدون (مستوى رئيسي)')),
                                        DateTimePicker::make('published_at')
                                            ->label(fn () => __('admin.fields.published_at'))
                                            ->default(now()),
                                        TextInput::make('sort_order')
                                            ->label(fn () => __('admin.fields.sort_order'))
                                            ->numeric()
                                            ->default(0),
                                    ]),
                            ]),

                        Tab::make(fn () => static::t('SEO & Social Sharing', 'SEO & Social Sharing', 'تحسين محركات البحث والمشاركة'))
                            ->icon('heroicon-o-globe-alt')
                            ->components([
                                Grid::make(2)
                                    ->components([
                                        TextInput::make('meta_title_de')
                                            ->label('SEO Meta-Titel (Deutsch)')
                                            ->maxLength(70)
                                            ->columnSpanFull()
                                            ->helperText('Empfohlen: 50–60 Zeichen für Google-Suchergebnisse.'),
                                        TextInput::make('meta_title')
                                            ->label('SEO Meta Title (English)')
                                            ->maxLength(70)
                                            ->columnSpanFull()
                                            ->helperText('Target: 50-60 characters for optimal Google SERP display.'),
                                        TextInput::make('meta_title_ar')
                                            ->label('SEO Meta Title (العنوان لمحركات البحث بالعربية)')
                                            ->maxLength(70)
                                            ->extraInputAttributes(['dir' => 'rtl'])
                                            ->columnSpanFull(),
                                        Textarea::make('meta_description_de')
                                            ->label('SEO Meta-Beschreibung (Deutsch)')
                                            ->maxLength(160)
                                            ->rows(3)
                                            ->columnSpanFull()
                                            ->helperText('Empfohlen: 150–160 Zeichen für Suchmaschinen.'),
                                        Textarea::make('meta_description')
                                            ->label('SEO Meta Description (English)')
                                            ->maxLength(160)
                                            ->rows(3)
                                            ->columnSpanFull()
                                            ->helperText('Target: 150-160 characters summary shown on search engines.'),
                                        Textarea::make('meta_description_ar')
                                            ->label('SEO Meta Description (الوصف لمحركات البحث بالعربية)')
                                            ->maxLength(160)
                                            ->rows(3)
                                            ->extraInputAttributes(['dir' => 'rtl'])
                                            ->columnSpanFull(),
                                        TextInput::make('canonical_url')
                                            ->label('Canonical URL')
                                            ->url()
                                            ->columnSpanFull()
                                            ->placeholder('https://nashwan-immobilien.de/about'),
                                        MediaPicker::make('og_image')
                                            ->label(fn () => static::t('Vorschaubild (OpenGraph / Social)', 'Social Share Image (OpenGraph / Twitter)', 'صورة المشاركة الاجتماعية'))
                                            ->columnSpanFull(),
                                        Toggle::make('no_index')
                                            ->label(fn () => __('admin.fields.no_index'))
                                            ->default(false),
                                        Textarea::make('schema_markup')
                                            ->label(fn () => static::t('Benutzerdefinierte JSON-LD Daten', 'Custom JSON-LD Structured Data', 'بيانات JSON-LD المنظمة'))
                                            ->rows(4)
                                            ->columnSpanFull()
                                            ->placeholder('{"@context": "https://schema.org", "@type": "WebPage"}'),
                                    ]),
                            ]),
                    ])
                    ->columnSpanFull(),
            ]);
    }

    public static function frontendUrl(Page $record, bool $preview = false): string
    {
        $target = match ($record->slug) {
            'home' => '',
            'about' => 'about',
            'contact' => 'contact',
            'imprint', 'impressum' => 'impressum',
            'privacy', 'datenschutz' => 'privacy',
            default => 'pages/' . $record->slug,
        };

        return 'http://localhost:3000/' . $target . ($preview ? '?preview=1' : '');
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('title')
                    ->label(fn () => __('admin.fields.page_title'))
                    ->formatStateUsing(fn ($state, Page $record): string => match (app()->getLocale()) {
                        'ar' => $record->title_ar ?: ($record->title_de ?: (string) $state),
                        'en' => $state ?: ($record->title_de ?: ''),
                        default => $record->title_de ?: (string) $state,
                    })
                    ->searchable(['title', 'title_de', 'title_ar', 'slug'])
                    ->weight('bold')
                    ->description(fn (Page $record): string => '/' . ($record->slug === 'home' ? '' : $record->slug)),
                TextColumn::make('slug')
                    ->label(fn () => __('admin.fields.slug'))
                    ->badge()
                    ->color('gray')
                    ->searchable(),
                TextColumn::make('template')
                    ->label(fn () => __('admin.fields.template'))
                    ->badge()
                    ->formatStateUsing(fn (?string $state): string => static::templateLabel($state))
                    ->color('info'),
                TextColumn::make('status')
                    ->label(fn () => __('admin.fields.status'))
                    ->badge()
                    ->formatStateUsing(fn (?string $state): string => static::statusLabel($state))
                    ->color(fn (?string $state): string => match ($state) {
                        'published' => 'success',
                        'draft' => 'warning',
                        'scheduled' => 'info',
                        'archived' => 'danger',
                        default => 'gray',
                    }),
                TextColumn::make('sections_count')
                    ->counts('sections')
                    ->label(fn () => __('admin.fields.sections_count'))
                    ->badge()
                    ->color('gray')
                    ->sortable(),
                TextColumn::make('sort_order')
                    ->label(fn () => __('admin.fields.sort_order'))
                    ->numeric()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('updated_at')
                    ->label(fn () => __('admin.fields.updated_at'))
                    ->dateTime('d.m.Y H:i')
                    ->sortable(),
            ])
            ->defaultSort('sort_order', 'asc')
            ->filters([
                SelectFilter::make('status')
                    ->label(fn () => __('admin.fields.status'))
                    ->options(fn () => [
                        'published' => __('admin.statuses.published'),
                        'draft' => __('admin.statuses.draft'),
                        'scheduled' => static::t('Geplant', 'Scheduled', 'مجدول'),
                        'archived' => __('admin.statuses.archived'),
                    ]),
                SelectFilter::make('template')
                    ->label(fn () => __('admin.fields.template'))
                    ->options(fn () => [
                        'homepage' => __('admin.templates.home'),
                        'default' => __('admin.templates.default'),
                        'legal' => __('admin.templates.legal'),
                        'contact' => __('admin.templates.contact'),
                    ]),
                TrashedFilter::make(),
            ])
            ->recordActions([
                Action::make('preview')
                    ->label(fn () => __('admin.actions.view_live'))
                    ->icon('heroicon-o-arrow-top-right-on-square')
                    ->color('gray')
                    ->url(fn (Page $record): string => static::frontendUrl($record), shouldOpenInNewTab: true),
                EditAction::make(),
                DeleteAction::make(),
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
            SectionsRelationManager::class,
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => ListPages::route('/'),
            'create' => CreatePage::route('/create'),
            'edit' => EditPage::route('/{record}/edit'),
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
