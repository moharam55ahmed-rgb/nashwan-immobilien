<?php

namespace App\Policies;

use App\Models\MediaItem;
use App\Models\User;

class MediaItemPolicy
{
    public function viewAny(User $user): bool
    {
        return in_array($user->role, ['super_admin', 'admin', 'editor', 'agent']);
    }

    public function view(User $user, MediaItem $item): bool
    {
        return in_array($user->role, ['super_admin', 'admin', 'editor', 'agent']) || $item->is_public;
    }

    public function create(User $user): bool
    {
        return in_array($user->role, ['super_admin', 'admin', 'editor', 'agent']);
    }

    public function update(User $user, MediaItem $item): bool
    {
        return in_array($user->role, ['super_admin', 'admin', 'editor']);
    }

    public function delete(User $user, MediaItem $item): bool
    {
        return in_array($user->role, ['super_admin', 'admin']);
    }
}
