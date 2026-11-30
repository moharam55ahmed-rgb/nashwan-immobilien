<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class SearchRequest extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'reference_no',
        'user_id',
        'request_type',
        'property_types',
        'preferred_cities',
        'search_radius_km',
        'max_budget',
        'min_rooms',
        'min_living_area',
        'adults_count',
        'children_count',
        'desired_move_in_date',
        'has_pets',
        'has_parking',
        'has_balcony',
        'has_terrace',
        'has_elevator',
        'household_net_income',
        'equity_capital',
        'status',
        'custom_answers',
    ];

    protected function casts(): array
    {
        return [
            'property_types' => 'array',
            'preferred_cities' => 'array',
            'search_radius_km' => 'integer',
            'max_budget' => 'decimal:2',
            'min_rooms' => 'decimal:1',
            'min_living_area' => 'decimal:2',
            'adults_count' => 'integer',
            'children_count' => 'integer',
            'has_pets' => 'boolean',
            'has_parking' => 'boolean',
            'has_balcony' => 'boolean',
            'has_terrace' => 'boolean',
            'has_elevator' => 'boolean',
            'household_net_income' => 'decimal:2',
            'equity_capital' => 'decimal:2',
            'custom_answers' => 'array',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function documents()
    {
        return $this->hasMany(Document::class, 'related_id')->where('related_type', 'search_request');
    }
}
