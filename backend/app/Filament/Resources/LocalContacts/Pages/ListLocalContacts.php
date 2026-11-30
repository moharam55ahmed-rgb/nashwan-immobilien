<?php

namespace App\Filament\Resources\LocalContacts\Pages;

use App\Filament\Resources\LocalContacts\LocalContactResource;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ListRecords;

class ListLocalContacts extends ListRecords
{
    protected static string $resource = LocalContactResource::class;

    protected function getHeaderActions(): array
    {
        return [
            CreateAction::make()->label('Add Area & Contact'),
        ];
    }
}
