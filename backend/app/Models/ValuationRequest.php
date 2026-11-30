<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class ValuationRequest extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'reference_no',
        'user_id',
        'property_type',
        'address',
        'postal_code',
        'city',
        'year_built',
        'living_area',
        'plot_area',
        'rooms',
        'bathrooms',
        'floors',
        'has_basement',
        'has_garage',
        'has_balcony',
        'condition',
        'roof_status',
        'windows_status',
        'heating_status',
        'energy_certificate_info',
        'usage',
        'rental_income',
        'vacancy',
        'rental_contracts',
        'considering_selling',
        'selling_timeframe',
        'monthly_hausgeld',
        'maintenance_reserve',
        'building_units',
        'valuation_reason',
        'full_name',
        'email',
        'phone',
        'preferred_contact_method',
        'status',
        'estimated_min_value',
        'estimated_max_value',
        'valuation_date',
        'summary_notes',
        'admin_notes',
        'pdf_report_path',
        'custom_answers',
    ];

    protected function casts(): array
    {
        return [
            'living_area' => 'decimal:2',
            'plot_area' => 'decimal:2',
            'rooms' => 'decimal:1',
            'has_basement' => 'boolean',
            'has_garage' => 'boolean',
            'has_balcony' => 'boolean',
            'considering_selling' => 'boolean',
            'monthly_hausgeld' => 'decimal:2',
            'maintenance_reserve' => 'decimal:2',
            'estimated_min_value' => 'decimal:2',
            'estimated_max_value' => 'decimal:2',
            'valuation_date' => 'date',
            'custom_answers' => 'array',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function documents()
    {
        return $this->hasMany(Document::class, 'related_id')->where('related_type', 'valuation_request');
    }
}
