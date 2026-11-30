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

    protected static ?string $heading = 'Recently Added & Managed Properties';

    public function table(Table $table): Table
    {
        return $table
            ->query(fn (): Builder => Property::query()->latest()->limit(5))
            ->columns([
                ImageColumn::make('primaryImage.url')
                    ->label('Thumbnail')
                    ->defaultImageUrl('/images/properties/prop-1.png')
                    ->circular(false)
                    ->width(60)
                    ->height(45),
                TextColumn::make('title')
                    ->label('Property Title')
                    ->searchable()
                    ->weight('bold'),
                TextColumn::make('type')
                    ->badge()
                    ->color(fn (string $state): string => strtolower($state) === 'rent' ? 'info' : 'danger')
                    ->formatStateUsing(fn (string $state): string => ucfirst($state)),
                TextColumn::make('property_category')
                    ->badge()
                    ->color('gray'),
                TextColumn::make('price')
                    ->label('Price (€)')
                    ->money('EUR')
                    ->sortable(),
                TextColumn::make('city')
                    ->label('Location'),
                TextColumn::make('status')
                    ->badge()
                    ->color(fn (string $state): string => match ($state) {
                        'active', 'published' => 'success',
                        'reserved' => 'warning',
                        'sold', 'rented' => 'danger',
                        default => 'gray',
                    }),
                TextColumn::make('created_at')
                    ->label('Added')
                    ->dateTime('d.m.Y H:i')
                    ->sortable(),
            ])
            ->recordActions([
                EditAction::make()
                    ->url(fn (Property $record): string => PropertyResource::getUrl('edit', ['record' => $record])),
            ]);
    }
}
