<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Document extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'property_id',
        'related_type',
        'related_id',
        'title',
        'original_filename',
        'file_path',
        'file_size_bytes',
        'file_type',
        'category',
        'is_public',
    ];

    protected function casts(): array
    {
        return [
            'file_size_bytes' => 'integer',
            'is_public' => 'boolean',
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
