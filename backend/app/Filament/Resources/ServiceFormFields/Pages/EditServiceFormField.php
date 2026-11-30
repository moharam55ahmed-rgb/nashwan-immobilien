<?php

namespace App\Filament\Resources\ServiceFormFields\Pages;

use App\Filament\Resources\ServiceFormFields\ServiceFormFieldResource;
use Filament\Actions\DeleteAction;
use Filament\Resources\Pages\EditRecord;

class EditServiceFormField extends EditRecord
{
    protected static string $resource = ServiceFormFieldResource::class;

    protected function getHeaderActions(): array
    {
        return [
            DeleteAction::make()
                ->visible(fn () => (bool) $this->getRecord()?->is_custom),
        ];
    }
}
