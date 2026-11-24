<?php

namespace App\Policies;

use App\Models\ValuationRequest;
use App\Models\User;

class ValuationRequestPolicy
{
    public function viewAny(User $user): bool
    {
        return in_array($user->role, ['super_admin', 'admin', 'agent']);
    }

    public function view(User $user, ValuationRequest $req): bool
    {
        return in_array($user->role, ['super_admin', 'admin', 'agent']) || $user->id === $req->user_id;
    }

    public function create(User $user): bool
    {
        return true;
    }

    public function update(User $user, ValuationRequest $req): bool
    {
        return in_array($user->role, ['super_admin', 'admin', 'agent']);
    }

    public function delete(User $user, ValuationRequest $req): bool
    {
        return in_array($user->role, ['super_admin', 'admin']);
    }
}
