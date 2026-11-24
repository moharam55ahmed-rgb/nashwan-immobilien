<?php

namespace App\Observers;

use App\Models\Page;
use App\Services\RevalidationService;

class PageObserver
{
    public function __construct(protected RevalidationService $revalidationService) {}

    public function saved(Page $page): void
    {
        $paths = ['/'];
        if ($page->slug && $page->slug !== 'home') {
            $paths[] = "/{$page->slug}";
        }

        $this->revalidationService->revalidateMany($paths);
    }

    public function deleted(Page $page): void
    {
        $paths = ['/'];
        if ($page->slug && $page->slug !== 'home') {
            $paths[] = "/{$page->slug}";
        }

        $this->revalidationService->revalidateMany($paths);
    }

    public function restored(Page $page): void
    {
        $this->saved($page);
    }
}
