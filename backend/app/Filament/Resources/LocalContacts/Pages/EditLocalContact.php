<?php

namespace App\Filament\Resources\LocalContacts\Pages;

use App\Filament\Resources\LocalContacts\LocalContactResource;
use Filament\Actions\DeleteAction;
use Filament\Resources\Pages\EditRecord;

class EditLocalContact extends EditRecord
{
    protected static string $resource = LocalContactResource::class;

    protected function getHeaderActions(): array
    {
        return [
            DeleteAction::make(),
        ];
    }
}
