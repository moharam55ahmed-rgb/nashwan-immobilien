<?php

namespace App\Models;

use Filament\Models\Contracts\FilamentUser;
use Filament\Panel;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable implements FilamentUser
{
    use HasApiTokens, HasFactory, Notifiable, SoftDeletes;

    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'permissions',
        'is_active',
        'phone',
        'avatar_initials',
        'email_verified_at',
        'notification_preferences',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_active' => 'boolean',
            'permissions' => 'array',
            'notification_preferences' => 'array',
        ];
    }

    public function canAccessPanel(Panel $panel): bool
    {
        return in_array($this->role, ['super_admin', 'admin', 'editor', 'agent']) && ($this->is_active ?? true);
    }

    public function isSuperAdmin(): bool
    {
        return $this->role === 'super_admin';
    }

    public function isAdmin(): bool
    {
        return in_array($this->role, ['super_admin', 'admin']);
    }

    public function isEditor(): bool
    {
        return in_array($this->role, ['super_admin', 'admin', 'editor']);
    }

    public function isAgent(): bool
    {
        return in_array($this->role, ['super_admin', 'admin', 'agent']);
    }

    public function hasPermission(string $permission): bool
    {
        if ($this->role === 'super_admin') {
            return true;
        }

        if (! ($this->is_active ?? true)) {
            return false;
        }

        $perms = $this->permissions;
        if (is_array($perms) && ! empty($perms)) {
            return in_array($permission, $perms, true);
        }

        return match ($this->role) {
            'admin' => true,
            'editor' => in_array($permission, ['properties', 'exposes', 'cms', 'contacts'], true),
            'agent' => in_array($permission, ['properties', 'exposes', 'requests', 'appointments', 'calendar', 'contacts'], true),
            default => false,
        };
    }

    public function savedProperties()
    {
        return $this->hasMany(SavedProperty::class);
    }

    public function clientMessages()
    {
        return $this->hasMany(ClientMessage::class);
    }

    public function signatureDocuments()
    {
        return $this->hasMany(SignatureDocument::class);
    }

    public function propertyRequests()
    {
        return $this->hasMany(PropertyRequest::class);
    }

    public function valuationRequests()
    {
        return $this->hasMany(ValuationRequest::class);
    }

    public function searchRequests()
    {
        return $this->hasMany(SearchRequest::class);
    }

    public function exposes()
    {
        return $this->hasMany(PropertyExpose::class);
    }

    public function appointments()
    {
        return $this->hasMany(Appointment::class);
    }

    public function documents()
    {
        return $this->hasMany(Document::class);
    }
}
