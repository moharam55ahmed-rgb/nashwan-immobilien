<?php

namespace App\Filament\Resources\MediaItems;

use App\Filament\Resources\MediaItems\Pages\CreateMediaItem;
use App\Filament\Resources\MediaItems\Pages\EditMediaItem;
use App\Filament\Resources\MediaItems\Pages\ListMediaItems;
use App\Models\MediaItem;
use BackedEnum;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteAction;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Actions\ForceDeleteBulkAction;
use Filament\Actions\RestoreBulkAction;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Placeholder;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\ViewColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Filters\TrashedFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;
use Illuminate\Support\HtmlString;

class MediaItemResource extends Resource
{
    protected static ?string $model = MediaItem::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedPhoto;

    protected static ?int $navigationSort = 2;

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

    public static function getNavigationGroup(): ?string
    {
        return __('admin.nav_groups.content_management');
    }

    public static function getNavigationLabel(): string
    {
        return __('admin.resources.media_items.nav');
    }

    public static function getModelLabel(): string
    {
        return __('admin.resources.media_items.label');
    }

    public static function getPluralModelLabel(): string
    {
        return __('admin.resources.media_items.plural');
    }

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                FileUpload::make('path')
                    ->label(fn () => static::t('Mediendatei (Drag & Drop oder Durchsuchen)', 'Media File (Drag & Drop or Browse)', 'ملف الوسائط (سحب وإفلات أو تصفح)'))
                    ->disk('public')
                    ->directory('media')
                    ->openable()
                    ->downloadable()
                    ->columnSpanFull()
                    ->helperText(fn () => static::t(
                        'Bild, PDF-Dokument oder Videodatei hochladen. Metadaten werden automatisch berechnet.',
                        'Upload any image, PDF document, or video file. Metadata is calculated automatically.',
                        'ارفع أي صورة أو ملف PDF أو فيديو. يتم حساب البيانات تلقائياً.'
                    )),
                Placeholder::make('file_preview')
                    ->label(fn () => static::t('Medienvorschau', 'Media Preview', 'معاينة الوسائط'))
                    ->visible(fn ($record) => $record !== null)
                    ->content(fn ($record) => $record?->is_image ? new HtmlString("<img src='{$record->url}' alt='{$record->alt_text}' class='max-h-56 rounded-xl border border-gray-200 object-contain shadow-xs bg-white p-1' onerror=\"this.onerror=null; this.src='/images/properties/prop-1.png';\" />") : null),
                Placeholder::make('file_meta')
                    ->label(fn () => static::t('Datei-Metadaten', 'Asset Metadata', 'بيانات الملف'))
                    ->visible(fn ($record) => $record !== null)
                    ->content(fn ($record) => $record ? new HtmlString("
                        <div style='border-radius: 14px; background-color: var(--nw-bg); padding: 0.875rem; font-size: 12px; color: var(--nw-text); border: 1px solid var(--nw-border); display: flex; flex-direction: column; gap: 0.5rem;'>
                            <div style='display: flex; align-items: center; justify-content: space-between;'>
                                <span style='color: var(--nw-muted); font-weight: 700; text-transform: uppercase; font-size: 10px; letter-spacing: 0.05em;'>Public Asset URL:</span>
                                <button type='button' onclick=\"navigator.clipboard.writeText('{$record->url}'); alert('Copied to clipboard: {$record->url}');\" style='padding: 4px 10px; font-size: 11px; font-weight: 600; background-color: #D10101; color: #FFFFFF; border: none; border-radius: 6px; cursor: pointer;'>
                                    Copy URL
                                </button>
                            </div>
                            <div style='font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 11px; background-color: var(--nw-card); color: var(--nw-text); padding: 0.5rem; border-radius: 8px; border: 1px solid var(--nw-border); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;'>{$record->url}</div>
                            <div style='display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0.5rem; padding-top: 0.35rem; border-top: 1px solid var(--nw-border-soft); font-size: 11px;'>
                                <div><span style='color: var(--nw-muted);'>Filename:</span> <span style='font-family: monospace; font-weight: 600; display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;'>{$record->filename}</span></div>
                                <div><span style='color: var(--nw-muted);'>MIME:</span> <span style='font-family: monospace; font-weight: 600; display: block;'>{$record->mime_type}</span></div>
                                <div><span style='color: var(--nw-muted);'>Size:</span> <span style='font-weight: 600; display: block;'>{$record->human_readable_size}</span></div>
                                <div><span style='color: var(--nw-muted);'>Dimensions:</span> <span style='font-weight: 600; display: block;'>" . ($record->dimensions ?? 'N/A') . "</span></div>
                            </div>
                        </div>
                    ") : null)
                    ->columnSpanFull(),
                TextInput::make('title')
                    ->label(fn () => __('admin.fields.title'))
                    ->placeholder(fn () => static::t('Aussagekräftiger Titel oder Bildunterschrift', 'Descriptive title or caption', 'عنوان وصفي أو تعليق'))
                    ->columnSpanFull(),
                TextInput::make('alt_text')
                    ->label(fn () => static::t('Alternativtext (Alt-Text / SEO)', 'Alternative Text (Alt Text)', 'النص البديل (Alt Text)'))
                    ->placeholder(fn () => static::t('Wichtig für SEO und Barrierefreiheit', 'Essential for SEO and screen readers', 'ضروري لمحركات البحث وإمكانية الوصول'))
                    ->columnSpanFull(),
                Textarea::make('caption')
                    ->label(fn () => __('admin.fields.notes'))
                    ->rows(2)
                    ->columnSpanFull(),
                Select::make('folder')
                    ->label(fn () => static::t('Ordner / Kategorie', 'Folder / Category', 'المجلد / الفئة'))
                    ->options(fn () => [
                        'general' => static::t('Allgemein', 'General Assets', 'ملفات عامة'),
                        'properties' => __('admin.resources.properties.plural'),
                        'pages' => __('admin.resources.pages.plural'),
                        'documents' => static::t('Kundendokumente', 'Client Documents', 'مستندات العملاء'),
                        'branding' => static::t('Logos & Marke', 'Logos & Brand Identity', 'الشعارات والهوية'),
                    ])
                    ->default('general')
                    ->required(),
                Toggle::make('is_public')
                    ->label(fn () => static::t('Öffentlich zugänglich', 'Publicly Accessible Asset', 'متاح للعموم'))
                    ->default(true),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->contentGrid([
                'default' => 2,
                'sm' => 2,
                'md' => 3,
                'lg' => 4,
                'xl' => 5,
            ])
            ->columns([
                ViewColumn::make('card')
                    ->view('filament.resources.media-items.card')
                    ->label(fn () => __('admin.resources.media_items.plural')),
            ])
            ->filters([
                SelectFilter::make('folder')
                    ->label(fn () => __('admin.fields.category'))
                    ->options(fn () => [
                        'general' => static::t('Allgemein', 'General Assets', 'ملفات عامة'),
                        'properties' => __('admin.resources.properties.plural'),
                        'pages' => __('admin.resources.pages.plural'),
                        'documents' => static::t('Kundendokumente', 'Client Documents', 'مستندات العملاء'),
                        'branding' => static::t('Logos & Marke', 'Logos & Brand Identity', 'الشعارات والهوية'),
                    ]),
                TrashedFilter::make(),
            ])
            ->recordActions([
                EditAction::make('edit')
                    ->label(fn () => __('admin.actions.edit'))
                    ->modalHeading(fn () => static::t('Mediendetails', 'Media Asset Details', 'تفاصيل ملف الوسائط'))
                    ->slideOver(),
                DeleteAction::make('delete'),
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
            'index' => ListMediaItems::route('/'),
            'create' => CreateMediaItem::route('/create'),
            'edit' => EditMediaItem::route('/{record}/edit'),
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
