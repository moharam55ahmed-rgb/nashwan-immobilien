<?php

namespace App\Filament\Resources\PropertyExposes\Pages;

use App\Filament\Resources\PropertyExposes\PropertyExposeResource;
use Filament\Actions\DeleteAction;
use Filament\Actions\ForceDeleteAction;
use Filament\Actions\RestoreAction;
use Filament\Resources\Pages\EditRecord;

class EditPropertyExpose extends EditRecord
{
    protected static string $resource = PropertyExposeResource::class;

    protected function getHeaderActions(): array
    {
        return [
            DeleteAction::make(),
            ForceDeleteAction::make(),
            RestoreAction::make(),
        ];
    }
}
