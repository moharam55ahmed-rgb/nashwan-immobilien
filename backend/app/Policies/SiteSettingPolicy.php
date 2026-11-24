<?php

namespace App\Policies;

use App\Models\SiteSetting;
use App\Models\User;

class SiteSettingPolicy
{
    public function viewAny(User $user): bool
    {
        return in_array($user->role, ['super_admin', 'admin']);
    }

    public function view(User $user, SiteSetting $setting): bool
    {
        return in_array($user->role, ['super_admin', 'admin']);
    }

    public function create(User $user): bool
    {
        return in_array($user->role, ['super_admin', 'admin']);
    }

    public function update(User $user, SiteSetting $setting): bool
    {
        return in_array($user->role, ['super_admin', 'admin']);
    }

    public function delete(User $user, SiteSetting $setting): bool
    {
        return $user->role === 'super_admin';
    }
}
