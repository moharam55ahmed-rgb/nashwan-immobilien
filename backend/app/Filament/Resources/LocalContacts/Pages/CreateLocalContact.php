<?php

namespace App\Filament\Resources\LocalContacts\Pages;

use App\Filament\Resources\LocalContacts\LocalContactResource;
use Filament\Resources\Pages\CreateRecord;

class CreateLocalContact extends CreateRecord
{
    protected static string $resource = LocalContactResource::class;
}
