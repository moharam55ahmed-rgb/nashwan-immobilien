<?php

namespace App\Filament\Resources\Properties\Pages;

use App\Filament\Resources\Properties\PropertyResource;
use Filament\Resources\Pages\CreateRecord;

class CreateProperty extends CreateRecord
{
    protected static string $resource = PropertyResource::class;

    protected ?string $featuredImageUrl = null;

    protected array $galleryImages = [];

    protected function mutateFormDataBeforeCreate(array $data): array
    {
        $this->featuredImageUrl = $data['featured_image_url'] ?? null;
        $this->galleryImages = is_array($data['gallery_images'] ?? null) ? $data['gallery_images'] : [];
        unset($data['featured_image_url'], $data['gallery_images']);

        $data['living_area'] = filled($data['living_area'] ?? null) ? $data['living_area'] : 0;
        $data['rooms'] = filled($data['rooms'] ?? null) ? $data['rooms'] : 0;

        return $data;
    }

    protected function afterCreate(): void
    {
        PropertyResource::syncPropertyImages($this->record, $this->featuredImageUrl, $this->galleryImages);
    }
}
