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
        'unlocked_at',
        'document_path',
    ];

    protected function casts(): array
    {
        return [
            'requested_at' => 'datetime',
            'agreement_signed_at' => 'datetime',
            'unlocked_at' => 'datetime',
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
