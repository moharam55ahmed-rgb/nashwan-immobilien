<?php

namespace App\Policies;

use App\Models\Page;
use App\Models\User;

class PagePolicy
{
    public function viewAny(User $user): bool
    {
        return in_array($user->role, ['super_admin', 'admin', 'editor']);
    }

    public function view(User $user, Page $page): bool
    {
        return in_array($user->role, ['super_admin', 'admin', 'editor']);
    }

    public function create(User $user): bool
    {
        return in_array($user->role, ['super_admin', 'admin', 'editor']);
    }

    public function update(User $user, Page $page): bool
    {
        return in_array($user->role, ['super_admin', 'admin', 'editor']);
    }

    public function delete(User $user, Page $page): bool
    {
        // Editors cannot delete pages; only Admins and Super Admins can
        return in_array($user->role, ['super_admin', 'admin']);
    }

    public function restore(User $user, Page $page): bool
    {
        return in_array($user->role, ['super_admin', 'admin']);
    }

    public function forceDelete(User $user, Page $page): bool
    {
        return $user->role === 'super_admin';
    }
}
