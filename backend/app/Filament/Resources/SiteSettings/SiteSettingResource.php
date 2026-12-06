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

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                Select::make('group')
                    ->options([
                        'general' => 'General (Branding & Global)',
                        'header' => 'Header & Navigation',
                        'footer' => 'Footer Columns & Copyright',
                        'contact' => 'Office Address & Contact Info',
                        'social' => 'Social Media Links',
                        'seo' => 'Global SEO Defaults',
                    ])
                    ->required(),
                TextInput::make('key')
                    ->required()
                    ->unique(ignoreRecord: true),
                TextInput::make('label')
                    ->label('Display Label / Description'),
                Select::make('type')
                    ->options([
                        'text' => 'Plain Text',
                        'textarea' => 'Multi-line Text / Markdown',
                        'image' => 'Image URL / Path',
                        'json' => 'JSON / Structured Array',
                        'boolean' => 'Boolean Flag',
                    ])
                    ->live()
                    ->required()
                    ->default('text'),
                \App\Filament\Forms\Components\MediaPicker::make('value')
                    ->label('Asset Value (Media Library)')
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
                    ->badge()
                    ->sortable(),
                TextColumn::make('key')
                    ->searchable()
                    ->sortable(),
                TextColumn::make('label')
                    ->searchable(),
                TextColumn::make('type')
                    ->badge()
                    ->color('gray'),
                TextColumn::make('value')
                    ->limit(50),
            ])
            ->filters([
                SelectFilter::make('group')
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
