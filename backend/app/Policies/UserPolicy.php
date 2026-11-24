<?php

namespace App\Policies;

use App\Models\User;

class UserPolicy
{
    public function viewAny(User $user): bool
    {
        return in_array($user->role, ['super_admin', 'admin']);
    }

    public function view(User $user, User $model): bool
    {
        return in_array($user->role, ['super_admin', 'admin']) || $user->id === $model->id;
    }

    public function create(User $user): bool
    {
        return in_array($user->role, ['super_admin', 'admin']);
    }

    public function update(User $user, User $model): bool
    {
        // Only super_admin can update another super_admin
        if ($model->role === 'super_admin' && $user->role !== 'super_admin') {
            return false;
        }

        return in_array($user->role, ['super_admin', 'admin']) || $user->id === $model->id;
    }

    public function delete(User $user, User $model): bool
    {
        // Never allow deleting oneself
        if ($user->id === $model->id) {
            return false;
        }

        // Only super_admin can delete users, and cannot delete other super_admins
        if ($model->role === 'super_admin') {
            return false;
        }

        return $user->role === 'super_admin';
    }
}
