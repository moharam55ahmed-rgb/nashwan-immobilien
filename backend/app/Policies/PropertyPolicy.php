<?php

namespace App\Policies;

use App\Models\Property;
use App\Models\User;

class PropertyPolicy
{
    public function viewAny(User $user): bool
    {
        return in_array($user->role, ['super_admin', 'admin', 'agent', 'editor']);
    }

    public function view(User $user, Property $property): bool
    {
        return in_array($user->role, ['super_admin', 'admin', 'agent', 'editor']);
    }

    public function create(User $user): bool
    {
        return in_array($user->role, ['super_admin', 'admin', 'agent']);
    }

    public function update(User $user, Property $property): bool
    {
        return in_array($user->role, ['super_admin', 'admin', 'agent']);
    }

    public function delete(User $user, Property $property): bool
    {
        return in_array($user->role, ['super_admin', 'admin']);
    }

    public function restore(User $user, Property $property): bool
    {
        return in_array($user->role, ['super_admin', 'admin']);
    }

    public function forceDelete(User $user, Property $property): bool
    {
        return $user->role === 'super_admin';
    }
}
