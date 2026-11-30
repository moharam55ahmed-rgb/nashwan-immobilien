<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ServiceFormField extends Model
{
    use HasFactory;

    protected $fillable = [
        'service_key',
        'step_number',
        'section_title',
        'field_key',
        'label',
        'placeholder',
        'helper_text',
        'field_type',
        'options',
        'is_required',
        'is_visible',
        'is_custom',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'step_number' => 'integer',
            'options' => 'array',
            'is_required' => 'boolean',
            'is_visible' => 'boolean',
            'is_custom' => 'boolean',
            'sort_order' => 'integer',
        ];
    }
}
