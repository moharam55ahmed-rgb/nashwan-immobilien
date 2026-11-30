<?php

namespace App\Filament\Resources\ServiceFormFields\Pages;

use App\Filament\Resources\ServiceFormFields\ServiceFormFieldResource;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ListRecords;

class ListServiceFormFields extends ListRecords
{
    protected static string $resource = ServiceFormFieldResource::class;

    protected function getHeaderActions(): array
    {
        return [
            CreateAction::make()->label('Add Extra Question'),
        ];
    }
}
