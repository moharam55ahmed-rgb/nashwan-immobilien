<?php

namespace App\Filament\Resources\SignatureDocuments\Pages;

use App\Filament\Resources\SignatureDocuments\SignatureDocumentResource;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ListRecords;

class ListSignatureDocuments extends ListRecords
{
    protected static string $resource = SignatureDocumentResource::class;

    protected function getHeaderActions(): array
    {
        return [
            CreateAction::make(),
        ];
    }
}
