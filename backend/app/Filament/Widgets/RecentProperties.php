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

    protected ?string $pollingInterval = '15s';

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
            ->poll('15s')
            ->query(fn (): Builder => Property::query()->latest()->limit(5))
            ->columns([
                ImageColumn::make('primaryImage.url')
                    ->label(fn () => __('admin.fields.photo'))
                    ->defaultImageUrl('/images/properties/prop-1.png')
                    ->circular(false)
                    ->width(60)
                    ->height(45),
                TextColumn::make('title')
                    ->label(fn () => __('admin.fields.property'))
                    ->formatStateUsing(fn ($state, Property $record): string => match (app()->getLocale()) {
                        'ar' => $record->title_ar ?: ($record->title_de ?: (string) $state),
                        'en' => (string) ($state ?: $record->title_de ?: ''),
                        default => $record->title_de ?: (string) $state,
                    })
                    ->searchable()
                    ->weight('bold'),
                TextColumn::make('type')
                    ->label(fn () => __('admin.fields.type'))
                    ->badge()
                    ->color(fn (string $state): string => strtolower($state) === 'rent' ? 'info' : 'danger')
                    ->formatStateUsing(fn (string $state): string => match (strtolower($state)) {
                        'buy' => $t('Kauf', 'Buy', 'بيع'),
                        'rent' => $t('Miete', 'Rent', 'إيجار'),
                        default => ucfirst($state),
                    }),
                TextColumn::make('property_category')
                    ->label(fn () => __('admin.fields.category'))
                    ->badge()
                    ->color('gray'),
                TextColumn::make('price')
                    ->label(fn () => __('admin.fields.price'))
                    ->money('EUR')
                    ->sortable(),
                TextColumn::make('city')
                    ->label(fn () => __('admin.fields.city'))
                    ->formatStateUsing(fn ($state, Property $record): string => match (app()->getLocale()) {
                        'ar' => $record->city_ar ?: ($record->city_de ?: (string) $state),
                        'en' => (string) ($state ?: $record->city_de ?: ''),
                        default => $record->city_de ?: (string) $state,
                    }),
                TextColumn::make('status')
                    ->label(fn () => __('admin.fields.status'))
                    ->badge()
                    ->formatStateUsing(fn (?string $state): string => $state ? (__("admin.statuses.{$state}") !== "admin.statuses.{$state}" ? __("admin.statuses.{$state}") : $state) : '—')
                    ->color(fn (string $state): string => match ($state) {
                        'active', 'published' => 'success',
                        'reserved' => 'warning',
                        'sold', 'rented' => 'danger',
                        default => 'gray',
                    }),
                TextColumn::make('created_at')
                    ->label(fn () => __('admin.fields.created_at'))
                    ->dateTime('d.m.Y H:i')
                    ->sortable(),
            ])
            ->recordActions([
                EditAction::make()
                    ->url(fn (Property $record): string => PropertyResource::getUrl('edit', ['record' => $record])),
            ]);
    }
}
