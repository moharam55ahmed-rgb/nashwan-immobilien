<?php

namespace App\Observers;

use App\Models\Property;
use App\Services\RevalidationService;

class PropertyObserver
{
    public function __construct(protected RevalidationService $revalidationService) {}

    public function saved(Property $property): void
    {
        $this->revalidationService->revalidateMany([
            '/',
            '/properties',
            "/properties/{$property->slug}",
        ]);
    }

    public function deleted(Property $property): void
    {
        $this->revalidationService->revalidateMany([
            '/',
            '/properties',
            "/properties/{$property->slug}",
        ]);
    }

    public function restored(Property $property): void
    {
        $this->saved($property);
    }
}
