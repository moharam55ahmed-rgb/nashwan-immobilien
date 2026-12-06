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
                        Tab::make('Page Details & Publishing')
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
                                            ->required()
                                            ->maxLength(255)
                                            ->helperText('Main display title of the webpage.'),
                                        TextInput::make('title_ar')
                                            ->label('Page Title (العنوان بالعربية)')
                                            ->maxLength(255)
                                            ->extraInputAttributes(['dir' => 'rtl'])
                                            ->helperText('Arabic display title shown when visitors switch to Arabic.'),
                                        TextInput::make('slug')
                                            ->label('URL Slug')
                                            ->required()
                                            ->unique(ignoreRecord: true)
                                            ->helperText('URL path, e.g. "home", "about", "contact", or custom slug.'),
                                        Select::make('template')
                                            ->label('Page Layout Template')
                                            ->options([
                                                'homepage' => 'Homepage Layout',
                                                'default' => 'Default Modular CMS Page',
                                                'landing' => 'Marketing Landing Page',
                                                'legal' => 'Legal Disclosure (Impressum/Datenschutz)',
                                                'contact' => 'Contact Page',
                                            ])
                                            ->required()
                                            ->default('default'),
                                        Select::make('status')
                                            ->label('Publication Status')
                                            ->options([
                                                'published' => 'Published (Live on Website)',
                                                'draft' => 'Draft (Internal Preview Only)',
                                                'scheduled' => 'Scheduled for Later Date',
                                                'archived' => 'Archived (Hidden from Search)',
                                            ])
                                            ->required()
                                            ->default('published'),
                                        Select::make('parent_id')
                                            ->label('Parent Page (Hierarchy)')
                                            ->relationship('parent', 'title')
                                            ->searchable()
                                            ->placeholder('None (Root Level)'),
                                        DateTimePicker::make('published_at')
                                            ->label('Publication Date / Schedule')
                                            ->default(now()),
                                        TextInput::make('sort_order')
                                            ->label('Menu Sort Order')
                                            ->numeric()
                                            ->default(0)
                                            ->helperText('Lower numbers appear first in automated page listings.'),
                                    ]),
                            ]),

                        Tab::make('SEO & Social Sharing')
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
                                            ->label('Social Share Image (OpenGraph / Twitter)')
                                            ->columnSpanFull(),
                                        Toggle::make('no_index')
                                            ->label('Disallow Search Indexing (noindex, nofollow)')
                                            ->helperText('Enable only for private landing pages or temporary drafts.')
                                            ->default(false),
                                        Textarea::make('schema_markup')
                                            ->label('Custom JSON-LD Structured Data')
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
                    ->label('Page Title')
                    ->searchable()
                    ->weight('bold')
                    ->description(fn (Page $record): string => '/' . ($record->slug === 'home' ? '' : $record->slug)),
                TextColumn::make('slug')
                    ->label('Slug')
                    ->badge()
                    ->color('gray')
                    ->searchable(),
                TextColumn::make('template')
                    ->label('Template')
                    ->badge()
                    ->color('info'),
                TextColumn::make('status')
                    ->label('Status')
                    ->badge()
                    ->color(fn (string $state): string => match ($state) {
                        'published' => 'success',
                        'draft' => 'warning',
                        'scheduled' => 'info',
                        'archived' => 'danger',
                        default => 'gray',
                    }),
                TextColumn::make('sort_order')
                    ->label('Sort')
                    ->numeric()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('updated_at')
                    ->label('Last Updated')
                    ->dateTime('d.m.Y H:i')
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->defaultSort('sort_order', 'asc')
            ->filters([
                SelectFilter::make('status')
                    ->options([
                        'published' => 'Published',
                        'draft' => 'Draft',
                        'scheduled' => 'Scheduled',
                        'archived' => 'Archived',
                    ]),
                SelectFilter::make('template')
                    ->options([
                        'homepage' => 'Homepage Layout',
                        'default' => 'Default Modular CMS Page',
                        'legal' => 'Legal Disclosure',
                        'contact' => 'Contact Page',
                    ]),
                TrashedFilter::make(),
            ])
            ->recordActions([
                Action::make('preview')
                    ->label('View Live')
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
