<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SiteSetting extends Model
{
    use HasFactory;

    protected $fillable = [
        'group',
        'key',
        'label',
        'type',
        'value',
        'value_ar',
    ];

    public static function getValue(string $key, mixed $default = null): mixed
    {
        $setting = static::where('key', $key)->first();
        if (!$setting) {
            return $default;
        }

        if ($setting->type === 'json' || $setting->type === 'array') {
            return json_decode($setting->value, true) ?: $default;
        }

        if ($setting->type === 'boolean') {
            return filter_var($setting->value, FILTER_VALIDATE_BOOLEAN);
        }

        return $setting->value ?? $default;
    }

    public static function getGroup(string $group): array
    {
        return static::where('group', $group)
            ->get()
            ->mapWithKeys(function ($item) {
                $val = $item->value;
                if ($item->type === 'json' || $item->type === 'array') {
                    $val = json_decode($item->value, true);
                } elseif ($item->type === 'boolean') {
                    $val = filter_var($item->value, FILTER_VALIDATE_BOOLEAN);
                }
                return [$item->key => $val];
            })
            ->toArray();
    }
}
