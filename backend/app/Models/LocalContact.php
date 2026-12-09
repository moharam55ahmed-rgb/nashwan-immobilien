<?php

namespace App\Models;

use App\Traits\AutoTranslatesFields;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LocalContact extends Model
{
    use AutoTranslatesFields, HasFactory;

    protected array $translatableTextFields = [
        'area_name',
        'agent_role',
        'address',
        'description',
    ];

    protected array $translatableCopyFields = [
        'agent_name',
    ];

    protected $fillable = [
        'area_name',
        'area_name_de',
        'area_name_ar',
        'agent_name',
        'agent_name_de',
        'agent_name_ar',
        'agent_role',
        'agent_role_de',
        'agent_role_ar',
        'agent_photo',
        'phone',
        'email',
        'address',
        'address_de',
        'address_ar',
        'description',
        'description_de',
        'description_ar',
        'sort_order',
        'is_active',
    ];

    protected $appends = ['agent_photo_url', 'initials'];

    protected function casts(): array
    {
        return [
            'sort_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    protected static function booted(): void
    {
        static::saving(function (LocalContact $contact) {
            if (! filled($contact->area_name) && filled($contact->area_name_de)) {
                $contact->area_name = $contact->area_name_de;
            }
            if (! filled($contact->agent_name)) {
                $contact->agent_name = $contact->agent_name_de ?: 'Nashwan Darman';
            }
            if (! filled($contact->agent_role)) {
                $contact->agent_role = $contact->agent_role_de ?: 'Immobilienberater, Nashwan Immobilien';
            }
            if (! filled($contact->phone)) {
                $contact->phone = '+49 176 63262176';
            }
            if (! filled($contact->email)) {
                $contact->email = 'info@nashwan-immobilien.de';
            }
        });
    }

    public function getAgentPhotoUrlAttribute(): ?string
    {
        if (! $this->agent_photo) {
            return null;
        }

        $photo = trim((string) $this->agent_photo);

        if (preg_match('#^https?://(127\.0\.0\.1|localhost)(:\d+)?(/.*)$#i', $photo, $m)) {
            return $m[3];
        }

        if (str_starts_with($photo, 'http') || str_starts_with($photo, '/')) {
            return $photo;
        }

        return '/storage/' . ltrim($photo, '/');
    }

    public function getInitialsAttribute(): string
    {
        $parts = preg_split('/\s+/', trim((string) $this->agent_name)) ?: [];
        $initials = '';
        foreach (array_slice($parts, 0, 2) as $part) {
            if ($part !== '') {
                $initials .= mb_strtoupper(mb_substr($part, 0, 1));
            }
        }

        return $initials !== '' ? $initials : 'NP';
    }
}
