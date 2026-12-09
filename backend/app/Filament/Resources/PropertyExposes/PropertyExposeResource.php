<?php

namespace App\Filament\Resources\PropertyExposes;

use App\Filament\Resources\PropertyExposes\Pages\CreatePropertyExpose;
use App\Filament\Resources\PropertyExposes\Pages\EditPropertyExpose;
use App\Filament\Resources\PropertyExposes\Pages\ListPropertyExposes;
use App\Models\PropertyExpose;
use BackedEnum;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Actions\ForceDeleteBulkAction;
use Filament\Actions\RestoreBulkAction;
use Filament\Forms\Components\DateTimePicker;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\TrashedFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;

class PropertyExposeResource extends Resource
{
    protected static ?string $model = PropertyExpose::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedDocumentArrowDown;

    protected static ?int $navigationSort = 2;

    public static function canAccess(): bool
    {
        return auth()->user()?->hasPermission('exposes') ?? false;
    }

    public static function getNavigationGroup(): ?string
    {
        return __('admin.nav_groups.real_estate');
    }

    public static function getNavigationLabel(): string
    {
        return __('admin.resources.property_exposes.nav');
    }

    public static function getModelLabel(): string
    {
        return __('admin.resources.property_exposes.label');
    }

    public static function getPluralModelLabel(): string
    {
        return __('admin.resources.property_exposes.plural');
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
                TextInput::make('reference_no')
                    ->label(fn () => __('admin.fields.reference'))
                    ->default(fn () => 'EXP-' . now()->format('Ymd') . '-' . strtoupper(substr(uniqid(), -4)))
                    ->required(),
                Select::make('user_id')
                    ->label(fn () => __('admin.fields.client'))
                    ->relationship('user', 'name')
                    ->getOptionLabelFromRecordUsing(fn ($record) => "{$record->name} ({$record->email})")
                    ->searchable(['name', 'email'])
                    ->preload()
                    ->required(),
                Select::make('property_id')
                    ->label(fn () => __('admin.fields.property'))
                    ->relationship('property', 'title_de')
                    ->getOptionLabelFromRecordUsing(fn ($record) => $record->title_de ?: ($record->title ?: "#{$record->id}"))
                    ->searchable(['title_de', 'title', 'city'])
                    ->preload()
                    ->required(),
                Select::make('status')
                    ->label(fn () => __('admin.fields.status'))
                    ->options(fn () => [
                        'locked' => __('admin.statuses.locked'),
                        'signature_pending' => __('admin.statuses.signature_pending'),
                        'available' => __('admin.statuses.available'),
                    ])
                    ->required()
                    ->default('locked')
                    ->helperText(fn () => static::t(
                        'Wählen Sie „Freigeschaltet“, um das Exposé im Kundenportal freizugeben.',
                        'Choose "Available" to unlock this exposé in the Client Portal.',
                        'اختر «متاح» لفتح الملف في بوابة العميل.'
                    )),
                DateTimePicker::make('requested_at')
                    ->label(fn () => static::t('Angefragt am', 'Requested At', 'تاريخ الطلب'))
                    ->default(fn () => now())
                    ->required(),
                DateTimePicker::make('agreement_signed_at')
                    ->label(fn () => static::t('Vereinbarung unterzeichnet', 'Agreement Signed At', 'تاريخ توقيع الاتفاقية')),
                DateTimePicker::make('unlocked_at')
                    ->label(fn () => static::t('Freigeschaltet am', 'Unlocked At', 'تاريخ الإتاحة')),
                \App\Filament\Forms\Components\MediaPicker::make('document_path')
                    ->label(fn () => static::t('Haupt-Exposé PDF / Dokument', 'Primary Exposé PDF / Document', 'ملف الكتيّب الرئيسي (PDF)'))
                    ->allowDocuments()
                    ->defaultFolder('documents')
                    ->columnSpanFull()
                    ->helperText(fn () => static::t(
                        'Wählen Sie ein PDF aus der Mediathek oder laden Sie eine neue Datei hoch.',
                        'Select an existing PDF from the Media Library or upload a new file.',
                        'اختر ملف PDF من مكتبة الوسائط أو ارفع ملفاً جديداً.'
                    )),
                FileUpload::make('files')
                    ->label(fn () => static::t('Zusätzliche Exposé-Dateien (Mehrfach-Upload)', 'Additional Exposé Files (Multi-Upload)', 'ملفات إضافية للإكسبوزيه (رفع متعدد)'))
                    ->multiple()
                    ->disk('public')
                    ->directory('exposes')
                    ->reorderable()
                    ->downloadable()
                    ->openable()
                    ->columnSpanFull(),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->poll('15s')
            ->columns([
                TextColumn::make('reference_no')
                    ->label(fn () => __('admin.fields.reference'))
                    ->searchable()
                    ->weight('bold'),
                TextColumn::make('user.name')
                    ->label(fn () => __('admin.fields.client'))
                    ->searchable(),
                TextColumn::make('property.title')
                    ->label(fn () => __('admin.fields.property'))
                    ->formatStateUsing(fn ($state, PropertyExpose $record): string => match (app()->getLocale()) {
                        'ar' => $record->property?->title_ar ?: ($record->property?->title_de ?: (string) $state),
                        'en' => (string) ($state ?: $record->property?->title_de ?: '—'),
                        default => $record->property?->title_de ?: (string) ($state ?: '—'),
                    })
                    ->searchable(),
                TextColumn::make('status')
                    ->label(fn () => __('admin.fields.status'))
                    ->badge()
                    ->formatStateUsing(fn (?string $state): string => $state ? (__("admin.statuses.{$state}") !== "admin.statuses.{$state}" ? __("admin.statuses.{$state}") : $state) : '—')
                    ->color(fn (?string $state): string => match ($state) {
                        'available' => 'success',
                        'signature_pending' => 'warning',
                        default => 'danger',
                    })
                    ->searchable(),
                TextColumn::make('requested_at')
                    ->label(fn () => static::t('Angefragt am', 'Requested At', 'تاريخ الطلب'))
                    ->dateTime('d.m.Y H:i')
                    ->sortable(),
                TextColumn::make('unlocked_at')
                    ->label(fn () => static::t('Freigeschaltet am', 'Unlocked At', 'تاريخ الإتاحة'))
                    ->dateTime('d.m.Y H:i')
                    ->sortable(),

                // Secondary technical columns (hidden by default)
                TextColumn::make('user_id')->numeric()->sortable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('property_id')->numeric()->sortable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('agreement_signed_at')
                    ->label(fn () => static::t('Vereinbarung unterzeichnet', 'Agreement Signed', 'توقيع الاتفاقية'))
                    ->dateTime('d.m.Y H:i')
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('document_path')
                    ->label(fn () => static::t('Dokument', 'Document', 'المستند'))
                    ->searchable()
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
            ])
            ->defaultSort('id', 'desc')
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

    public static function getRelations(): array
    {
        return [
            //
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => ListPropertyExposes::route('/'),
            'create' => CreatePropertyExpose::route('/create'),
            'edit' => EditPropertyExpose::route('/{record}/edit'),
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
