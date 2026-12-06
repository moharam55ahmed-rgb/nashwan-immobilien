<?php

namespace App\Filament\Pages;

use Filament\Pages\Dashboard as BaseDashboard;

class Dashboard extends BaseDashboard
{
    public static function getNavigationGroup(): ?string
    {
        return __('admin.nav_groups.overview');
    }

    public static function getNavigationLabel(): string
    {
        return __('admin.pages.dashboard');
    }

    public function getTitle(): string
    {
        return __('admin.pages.dashboard');
    }

    /**
     * Define the responsive columns for the Dashboard grid.
     * Balanced 2-column layout on desktop/tablet, 1-column on mobile.
     */
    public function getColumns(): int | array
    {
        return [
            'default' => 1,
            'sm' => 1,
            'md' => 1,
            'lg' => 2,
            'xl' => 2,
        ];
    }
}
