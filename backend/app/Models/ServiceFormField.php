<?php

namespace App\Models;

use App\Traits\AutoTranslatesFields;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ServiceFormField extends Model
{
    use AutoTranslatesFields, HasFactory;

    protected array $translatableTextFields = [
        'section_title',
        'label',
        'placeholder',
        'helper_text',
    ];

    protected array $translatableJsonFields = [
        'options',
    ];

    protected $fillable = [
        'service_key',
        'step_number',
        'section_title',
        'section_title_de',
        'section_title_ar',
        'field_key',
        'label',
        'label_de',
        'label_ar',
        'placeholder',
        'placeholder_de',
        'placeholder_ar',
        'helper_text',
        'helper_text_de',
        'helper_text_ar',
        'field_type',
        'options',
        'options_de',
        'options_ar',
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
            'options_de' => 'array',
            'options_ar' => 'array',
            'is_required' => 'boolean',
            'is_visible' => 'boolean',
            'is_custom' => 'boolean',
            'sort_order' => 'integer',
        ];
    }
}
