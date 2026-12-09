<?php

namespace App\Filament\Resources\SiteSettings;

use App\Filament\Resources\SiteSettings\Pages\CreateSiteSetting;
use App\Filament\Resources\SiteSettings\Pages\EditSiteSetting;
use App\Filament\Resources\SiteSettings\Pages\ListSiteSettings;
use App\Models\SiteSetting;
use BackedEnum;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Textarea;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;

class SiteSettingResource extends Resource
{
    protected static ?string $model = SiteSetting::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedCog6Tooth;

    protected static ?int $navigationSort = 3;

    public static function canAccess(): bool
    {
        return auth()->user()?->hasPermission('settings') ?? false;
    }

    public static function getNavigationGroup(): ?string
    {
        return __('admin.nav_groups.content_management');
    }

    public static function getNavigationLabel(): string
    {
        return __('admin.resources.site_settings.nav');
    }

    public static function getModelLabel(): string
    {
        return __('admin.resources.site_settings.label');
    }

    public static function getPluralModelLabel(): string
    {
        return __('admin.resources.site_settings.plural');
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
                Select::make('group')
                    ->label(fn () => __('admin.fields.group'))
                    ->options(fn () => [
                        'general' => static::t('Allgemein (Marke & Global)', 'General (Branding & Global)', 'عام (العلامة التجارية)'),
                        'header' => static::t('Header & Navigation', 'Header & Navigation', 'الترويسة والقائمة'),
                        'footer' => static::t('Footer & Copyright', 'Footer Columns & Copyright', 'التذييل وحقوق النشر'),
                        'contact' => static::t('Büro & Kontaktdaten', 'Office Address & Contact Info', 'بيانات المكتب والتواصل'),
                        'social' => static::t('Social Media', 'Social Media Links', 'التواصل الاجتماعي'),
                        'seo' => static::t('Globale SEO-Standards', 'Global SEO Defaults', 'إعدادات SEO العامة'),
                    ])
                    ->required(),
                TextInput::make('key')
                    ->label(fn () => __('admin.fields.key'))
                    ->required()
                    ->unique(ignoreRecord: true),
                TextInput::make('label')
                    ->label(fn () => __('admin.fields.label')),
                Select::make('type')
                    ->label(fn () => __('admin.fields.type'))
                    ->options(fn () => [
                        'text' => static::t('Einfacher Text', 'Plain Text', 'نص عادي'),
                        'textarea' => static::t('Mehrzeiliger Text / Markdown', 'Multi-line Text / Markdown', 'نص متعدد الأسطر'),
                        'image' => static::t('Bild-URL / Pfad', 'Image URL / Path', 'رابط / مسار صورة'),
                        'json' => 'JSON / Array',
                        'boolean' => static::t('Ja / Nein (Boolean)', 'Boolean Flag', 'قيمة منطقية'),
                    ])
                    ->live()
                    ->required()
                    ->default('text'),
                \App\Filament\Forms\Components\MediaPicker::make('value')
                    ->label(fn () => __('admin.fields.value'))
                    ->visible(fn ($get) => $get('type') === 'image')
                    ->columnSpanFull(),
                Textarea::make('value_de')
                    ->label('Wert (Deutsch)')
                    ->visible(fn ($get) => $get('type') !== 'image')
                    ->rows(4)
                    ->columnSpanFull(),
                Textarea::make('value')
                    ->label('Setting Value (English)')
                    ->visible(fn ($get) => $get('type') !== 'image')
                    ->rows(4)
                    ->columnSpanFull(),
                Textarea::make('value_ar')
                    ->label('Arabic Value (القيمة بالعربية)')
                    ->visible(fn ($get) => $get('type') !== 'image')
                    ->rows(4)
                    ->extraInputAttributes(['dir' => 'rtl'])
                    ->columnSpanFull(),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('group')
                    ->label(fn () => __('admin.fields.group'))
                    ->badge()
                    ->sortable(),
                TextColumn::make('key')
                    ->label(fn () => __('admin.fields.key'))
                    ->searchable()
                    ->sortable(),
                TextColumn::make('label')
                    ->label(fn () => __('admin.fields.label'))
                    ->searchable(),
                TextColumn::make('type')
                    ->label(fn () => __('admin.fields.type'))
                    ->badge()
                    ->color('gray'),
                TextColumn::make('value')
                    ->label(fn () => __('admin.fields.value'))
                    ->limit(50),
            ])
            ->filters([
                SelectFilter::make('group')
                    ->label(fn () => __('admin.fields.group'))
                    ->options([
                        'general' => 'General',
                        'header' => 'Header',
                        'footer' => 'Footer',
                        'contact' => 'Contact',
                        'social' => 'Social',
                        'seo' => 'SEO',
                    ]),
            ])
            ->recordActions([
                EditAction::make(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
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
            'index' => ListSiteSettings::route('/'),
            'create' => CreateSiteSetting::route('/create'),
            'edit' => EditSiteSetting::route('/{record}/edit'),
        ];
    }
}
