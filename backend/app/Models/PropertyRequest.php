<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class PropertyRequest extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'reference_no',
        'user_id',
        'request_type',
        'property_type',
        'address',
        'living_area',
        'plot_area',
        'rooms',
        'year_built',
        'condition',
        'additional_info',
        'full_name',
        'email',
        'phone',
        'preferred_contact_method',
        'status',
        'latest_update_text',
        'is_new',
        'custom_answers',
    ];

    protected function casts(): array
    {
        return [
            'living_area' => 'decimal:2',
            'plot_area' => 'decimal:2',
            'rooms' => 'decimal:1',
            'is_new' => 'boolean',
            'custom_answers' => 'array',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function documents()
    {
        return $this->hasMany(Document::class, 'related_id')->where('related_type', 'property_request');
    }
}
