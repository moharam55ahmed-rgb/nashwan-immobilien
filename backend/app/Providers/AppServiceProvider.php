<?php

namespace App\Providers;

use App\Models\Page;
use App\Models\Property;
use App\Observers\PageObserver;
use App\Observers\PropertyObserver;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Property::observe(PropertyObserver::class);
        Page::observe(PageObserver::class);
    }
}
