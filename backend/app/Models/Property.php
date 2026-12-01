<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Property extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'slug',
        'title',
        'title_ar',
        'type',
        'property_category',
        'property_category_ar',
        'price',
        'formatted_price',
        'formatted_price_ar',
        'address',
        'address_ar',
        'city',
        'city_ar',
        'postal_code',
        'region',
        'region_ar',
        'living_area',
        'plot_area',
        'rooms',
        'bedrooms',
        'bathrooms',
        'floors',
        'year_built',
        'condition',
        'condition_ar',
        'energy_certificate_type',
        'energy_value',
        'energy_class',
        'heating_type',
        'heating_type_ar',
        'has_basement',
        'has_garage',
        'has_balcony',
        'has_terrace',
        'has_elevator',
        'description',
        'description_ar',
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
        ];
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
