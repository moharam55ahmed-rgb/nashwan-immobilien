<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class PropertyExpose extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'reference_no',
        'user_id',
        'property_id',
        'status',
        'requested_at',
        'agreement_signed_at',
        'terms_accepted_at',
        'commission_confirmed_at',
        'signature_name',
        'signature_data',
        'unlocked_at',
        'document_path',
        'files',
    ];

    protected function casts(): array
    {
        return [
            'requested_at' => 'datetime',
            'agreement_signed_at' => 'datetime',
            'terms_accepted_at' => 'datetime',
            'commission_confirmed_at' => 'datetime',
            'unlocked_at' => 'datetime',
            'files' => 'array',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function property()
    {
        return $this->belongsTo(Property::class);
    }
}
