<?php

namespace App\Filament\Widgets;

use App\Filament\Resources\Properties\PropertyResource;
use App\Models\Property;
use Filament\Actions\EditAction;
use Filament\Tables\Columns\ImageColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Filament\Widgets\TableWidget;
use Illuminate\Database\Eloquent\Builder;

class RecentProperties extends TableWidget
{
    protected static ?int $sort = 5;

    protected static bool $isLazy = false;

    protected int|string|array $columnSpan = 'full';

    protected function getTableHeading(): ?string
    {
        return __('admin.widgets.recent_properties_heading');
    }

    public function table(Table $table): Table
    {
        $locale = app()->getLocale();
        $t = fn (string $de, string $en, string $ar): string => match ($locale) {
            'ar' => $ar,
            'en' => $en,
            default => $de,
        };

        return $table
            ->query(fn (): Builder => Property::query()->latest()->limit(5))
            ->columns([
                ImageColumn::make('primaryImage.url')
                    ->label($t('Foto', 'Thumbnail', 'الصورة'))
                    ->defaultImageUrl('/images/properties/prop-1.png')
                    ->circular(false)
                    ->width(60)
                    ->height(45),
                TextColumn::make('title')
                    ->label($t('Immobilie', 'Property Title', 'العقار'))
                    ->searchable()
                    ->weight('bold'),
                TextColumn::make('type')
                    ->label($t('Art', 'Type', 'النوع'))
                    ->badge()
                    ->color(fn (string $state): string => strtolower($state) === 'rent' ? 'info' : 'danger')
                    ->formatStateUsing(fn (string $state): string => ucfirst($state)),
                TextColumn::make('property_category')
                    ->label($t('Kategorie', 'Category', 'الفئة'))
                    ->badge()
                    ->color('gray'),
                TextColumn::make('price')
                    ->label($t('Preis (€)', 'Price (€)', 'السعر (€)'))
                    ->money('EUR')
                    ->sortable(),
                TextColumn::make('city')
                    ->label($t('Standort', 'Location', 'الموقع')),
                TextColumn::make('status')
                    ->label($t('Status', 'Status', 'الحالة'))
                    ->badge()
                    ->color(fn (string $state): string => match ($state) {
                        'active', 'published' => 'success',
                        'reserved' => 'warning',
                        'sold', 'rented' => 'danger',
                        default => 'gray',
                    }),
                TextColumn::make('created_at')
                    ->label($t('Erstellt', 'Added', 'تاريخ الإضافة'))
                    ->dateTime('d.m.Y H:i')
                    ->sortable(),
            ])
            ->recordActions([
                EditAction::make()
                    ->url(fn (Property $record): string => PropertyResource::getUrl('edit', ['record' => $record])),
            ]);
    }
}
