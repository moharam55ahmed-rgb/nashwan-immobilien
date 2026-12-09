<?php

namespace App\Models;

use App\Traits\AutoTranslatesFields;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Property extends Model
{
    use AutoTranslatesFields, HasFactory, SoftDeletes;

    protected array $translatableTextFields = [
        'title',
        'address',
        'city',
        'region',
        'condition',
        'heating_type',
        'description',
    ];

    protected array $translatableCopyFields = [
        'formatted_price',
    ];

    protected $fillable = [
        'slug',
        'title',
        'title_de',
        'title_ar',
        'type',
        'property_category',
        'property_category_de',
        'property_category_ar',
        'price',
        'formatted_price',
        'formatted_price_de',
        'formatted_price_ar',
        'address',
        'address_de',
        'address_ar',
        'city',
        'city_de',
        'city_ar',
        'postal_code',
        'region',
        'region_de',
        'region_ar',
        'living_area',
        'plot_area',
        'rooms',
        'bedrooms',
        'bathrooms',
        'floors',
        'year_built',
        'condition',
        'condition_de',
        'condition_ar',
        'energy_certificate_type',
        'energy_value',
        'energy_class',
        'heating_type',
        'heating_type_de',
        'heating_type_ar',
        'has_basement',
        'has_garage',
        'has_balcony',
        'has_terrace',
        'has_elevator',
        'description',
        'description_de',
        'description_ar',
        'custom_fields',
        'status',
        'is_featured',
    ];

    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'living_area' => 'decimal:2',
            'plot_area' => 'decimal:2',
            'rooms' => 'decimal:1',
            'has_basement' => 'boolean',
            'has_garage' => 'boolean',
            'has_balcony' => 'boolean',
            'has_terrace' => 'boolean',
            'has_elevator' => 'boolean',
            'is_featured' => 'boolean',
            'custom_fields' => 'array',
        ];
    }

    protected static function booted(): void
    {
        static::saving(function (Property $property) {
            if (! filled($property->title) && filled($property->title_de)) {
                $property->title = $property->title_de;
            }
            if (! filled($property->address) && filled($property->address_de)) {
                $property->address = $property->address_de;
            }
            if (! filled($property->city)) {
                $property->city = $property->city_de ?: 'Hockenheim';
            }
            if (! filled($property->region)) {
                $property->region = $property->region_de ?: 'Rhein-Neckar-Kreis';
            }
            if (! filled($property->slug)) {
                $baseSlug = Str::slug((string) ($property->title_de ?: $property->title ?: 'property'));
                $baseSlug = $baseSlug !== '' ? $baseSlug : 'property';
                $slug = $baseSlug;
                $i = 2;
                while (static::withTrashed()->where('slug', $slug)->where('id', '!=', $property->id ?? 0)->exists()) {
                    $slug = "{$baseSlug}-{$i}";
                    $i++;
                }
                $property->slug = $slug;
            }
        });
    }

    public function images()
    {
        return $this->hasMany(PropertyImage::class)->orderBy('sort_order');
    }

    public function primaryImage()
    {
        return $this->hasOne(PropertyImage::class)->where('is_primary', true);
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
