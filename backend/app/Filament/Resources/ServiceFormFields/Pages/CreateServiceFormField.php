<?php

namespace App\Filament\Resources\ServiceFormFields\Pages;

use App\Filament\Resources\ServiceFormFields\ServiceFormFieldResource;
use Filament\Resources\Pages\CreateRecord;

class CreateServiceFormField extends CreateRecord
{
    protected static string $resource = ServiceFormFieldResource::class;
}
