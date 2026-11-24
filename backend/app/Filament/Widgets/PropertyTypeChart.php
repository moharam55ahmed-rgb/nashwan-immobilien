<?php

namespace App\Filament\Widgets;

use App\Models\Property;
use Filament\Widgets\ChartWidget;
use Illuminate\Support\Facades\DB;

class PropertyTypeChart extends ChartWidget
{
    protected ?string $heading = 'Portfolio Distribution by Property Category';

    protected static ?int $sort = 2;

    protected function getData(): array
    {
        $categories = Property::select('property_category', DB::raw('count(*) as count'))
            ->groupBy('property_category')
            ->pluck('count', 'property_category')
            ->toArray();

        $labels = array_keys($categories);
        $data = array_values($categories);

        if (empty($labels)) {
            $labels = ['House', 'Apartment', 'Villa', 'Commercial'];
            $data = [0, 0, 0, 0];
        }

        return [
            'datasets' => [
                [
                    'label' => 'Properties',
                    'data' => $data,
                    'backgroundColor' => [
                        '#D10101', // Nashwan Brand Crimson Red
                        '#1C1C1C', // Dark Charcoal
                        '#6E6B68', // Muted Gray
                        '#B50000', // Deep Red
                        '#C29B38', // Gold Accent
                    ],
                ],
            ],
            'labels' => $labels,
        ];
    }

    protected function getType(): string
    {
        return 'doughnut';
    }
}
