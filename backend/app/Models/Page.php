<?php

namespace App\Models;

use App\Traits\AutoTranslatesFields;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Page extends Model
{
    use AutoTranslatesFields, HasFactory, SoftDeletes;

    protected array $translatableTextFields = [
        'title',
        'meta_title',
        'meta_description',
    ];

    protected $fillable = [
        'title',
        'title_de',
        'title_ar',
        'slug',
        'parent_id',
        'template',
        'status',
        'published_at',
        'sort_order',
        'meta_title',
        'meta_title_de',
        'meta_title_ar',
        'meta_description',
        'meta_description_de',
        'meta_description_ar',
        'canonical_url',
        'og_image',
        'no_index',
        'schema_markup',
    ];

    protected function casts(): array
    {
        return [
            'published_at' => 'datetime',
            'no_index' => 'boolean',
            'schema_markup' => 'array',
        ];
    }

    public function parent()
    {
        return $this->belongsTo(Page::class, 'parent_id');
    }

    protected static function booted(): void
    {
        static::saved(function (Page $page) {
            if (! $page->wasChanged('title')) {
                return;
            }
            $firstSection = $page->sections()->orderBy('sort_order')->first();
            if ($firstSection && is_array($firstSection->content)) {
                $content = $firstSection->content;
                $content['headline'] = $page->title;
                $firstSection->content = $content;
                $firstSection->saveQuietly();
            }
        });
    }

    public function children()
    {
        return $this->hasMany(Page::class, 'parent_id')->orderBy('sort_order');
    }

    public function sections()
    {
        return $this->hasMany(PageSection::class)->orderBy('sort_order');
    }

    public function activeSections()
    {
        return $this->hasMany(PageSection::class)->where('is_active', true)->orderBy('sort_order');
    }

    public function isPublished(): bool
    {
        return $this->status === 'published' && (!$this->published_at || $this->published_at->isPast());
    }
}
