<?php

namespace App\Filament\Resources\SignatureDocuments\Pages;

use App\Filament\Resources\SignatureDocuments\SignatureDocumentResource;
use Filament\Actions\DeleteAction;
use Filament\Resources\Pages\EditRecord;

class EditSignatureDocument extends EditRecord
{
    protected static string $resource = SignatureDocumentResource::class;

    protected function getHeaderActions(): array
    {
        return [
            DeleteAction::make(),
        ];
    }
}
