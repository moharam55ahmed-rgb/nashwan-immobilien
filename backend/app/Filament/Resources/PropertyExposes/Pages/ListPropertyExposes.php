<?php

namespace App\Filament\Resources\PropertyExposes\Pages;

use App\Filament\Resources\PropertyExposes\PropertyExposeResource;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ListRecords;

class ListPropertyExposes extends ListRecords
{
    protected static string $resource = PropertyExposeResource::class;

    protected function getHeaderActions(): array
    {
        return [
            CreateAction::make(),
        ];
    }
}
