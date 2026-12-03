<?php

namespace App\Filament\Resources\Properties\Pages;

use App\Filament\Resources\Properties\PropertyResource;
use Filament\Actions\DeleteAction;
use Filament\Actions\ForceDeleteAction;
use Filament\Actions\RestoreAction;
use Filament\Resources\Pages\EditRecord;

class EditProperty extends EditRecord
{
    protected static string $resource = PropertyResource::class;

    protected ?string $featuredImageUrl = null;

    protected array $galleryImages = [];

    protected function getHeaderActions(): array
    {
        return [
            DeleteAction::make(),
            ForceDeleteAction::make(),
            RestoreAction::make(),
        ];
    }

    protected function mutateFormDataBeforeFill(array $data): array
    {
        $images = $this->record->images()->orderByDesc('is_primary')->orderBy('sort_order')->get();
        $primary = $images->firstWhere('is_primary', true) ?? $images->first();

        $data['featured_image_url'] = $primary?->url;
        $data['gallery_images'] = $images
            ->reject(fn ($img) => $primary && $img->id === $primary->id)
            ->pluck('url')
            ->values()
            ->all();

        return $data;
    }

    protected function mutateFormDataBeforeSave(array $data): array
    {
        $this->featuredImageUrl = $data['featured_image_url'] ?? null;
        $this->galleryImages = is_array($data['gallery_images'] ?? null) ? $data['gallery_images'] : [];
        unset($data['featured_image_url'], $data['gallery_images']);

        $data['living_area'] = filled($data['living_area'] ?? null) ? $data['living_area'] : 0;
        $data['rooms'] = filled($data['rooms'] ?? null) ? $data['rooms'] : 0;

        return $data;
    }

    protected function afterSave(): void
    {
        PropertyResource::syncPropertyImages($this->record, $this->featuredImageUrl, $this->galleryImages);
    }
}
