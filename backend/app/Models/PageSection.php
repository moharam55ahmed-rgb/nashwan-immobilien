<?php

namespace App\Models;

use App\Traits\AutoTranslatesFields;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PageSection extends Model
{
    use AutoTranslatesFields, HasFactory;

    protected array $translatableTextFields = [
        'title',
    ];

    protected array $translatableJsonFields = [
        'content',
    ];

    protected $fillable = [
        'page_id',
        'section_type',
        'title',
        'title_de',
        'title_ar',
        'content',
        'content_de',
        'content_ar',
        'settings',
        'sort_order',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'content' => 'array',
            'content_de' => 'array',
            'content_ar' => 'array',
            'settings' => 'array',
            'is_active' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    public function page()
    {
        return $this->belongsTo(Page::class);
    }
}
