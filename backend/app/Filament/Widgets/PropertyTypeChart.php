<?php

namespace App\Filament\Widgets;

use App\Models\Property;
use Filament\Widgets\ChartWidget;
use Illuminate\Support\Facades\DB;

class PropertyTypeChart extends ChartWidget
{
    protected static ?int $sort = 3;

    public function getHeading(): ?string
    {
        return __('admin.widgets.property_types_heading');
    }

    public function getDescription(): ?string
    {
        return match (app()->getLocale()) {
            'ar' => 'توزيع العقارات المسجلة حسب الفئة',
            'en' => 'Live breakdown of properties in the database by category',
            default => 'Aktuelle Verteilung aller Immobilien nach Kategorie',
        };
    }

    protected static bool $isLazy = false;

    protected int | string | array $columnSpan = [
        'default' => 'full',
        'lg' => 1,
        'xl' => 1,
    ];

    protected ?string $maxHeight = '280px';

    protected function getData(): array
    {
        $categories = Property::select('property_category', DB::raw('count(*) as count'))
            ->groupBy('property_category')
            ->pluck('count', 'property_category')
            ->toArray();

        $locale = app()->getLocale();
        $otherLabel = match ($locale) {
            'ar' => 'أخرى',
            'en' => 'Other',
            default => 'Sonstige',
        };
        $categoryMap = match ($locale) {
            'ar' => ['House' => 'منزل', 'Apartment' => 'شقة', 'Villa' => 'فيلا', 'Commercial' => 'تجاري', 'Land' => 'أرض'],
            'en' => ['House' => 'House', 'Apartment' => 'Apartment', 'Villa' => 'Villa', 'Commercial' => 'Commercial', 'Land' => 'Land'],
            default => ['House' => 'Haus', 'Apartment' => 'Wohnung', 'Villa' => 'Villa', 'Commercial' => 'Gewerbe', 'Land' => 'Grundstück'],
        };

        $labels = [];
        $data = [];
        foreach ($categories as $category => $count) {
            $raw = trim((string) $category);
            $name = $raw !== '' ? ($categoryMap[$raw] ?? $raw) : $otherLabel;
            $labels[] = "{$name} ({$count})";
            $data[] = (int) $count;
        }

        if (empty($labels)) {
            $labels = [
                "{$categoryMap['House']} (0)",
                "{$categoryMap['Apartment']} (0)",
                "{$categoryMap['Villa']} (0)",
                "{$categoryMap['Commercial']} (0)",
            ];
            $data = [0, 0, 0, 0];
        }

        return [
            'datasets' => [
                [
                    'label' => __('admin.resources.properties.plural'),
                    'data' => $data,
                    'backgroundColor' => [
                        '#D10101',
                        '#27272A',
                        '#0284C7',
                        '#D97706',
                        '#16A34A',
                        '#7C3AED',
                    ],
                    'borderColor' => '#FFFFFF',
                    'borderWidth' => 3,
                    'hoverOffset' => 8,
                ],
            ],
            'labels' => $labels,
        ];
    }

    protected function getType(): string
    {
        return 'doughnut';
    }

    protected function getOptions(): array
    {
        return [
            'cutout' => '66%',
            'maintainAspectRatio' => false,
            'scales' => [
                'x' => ['display' => false],
                'y' => ['display' => false],
            ],
            'plugins' => [
                'legend' => [
                    'display' => true,
                    'position' => 'bottom',
                    'labels' => [
                        'usePointStyle' => true,
                        'pointStyle' => 'circle',
                        'padding' => 18,
                        'boxWidth' => 10,
                        'boxHeight' => 10,
                        'color' => '#4B5563',
                        'font' => [
                            'size' => 12,
                            'weight' => '600',
                        ],
                    ],
                ],
                'tooltip' => [
                    'enabled' => true,
                    'backgroundColor' => '#18181B',
                    'titleColor' => '#FFFFFF',
                    'bodyColor' => '#F4F4F5',
                    'borderColor' => 'rgba(209, 1, 1, 0.5)',
                    'borderWidth' => 1,
                    'padding' => 12,
                    'cornerRadius' => 10,
                    'displayColors' => true,
                    'boxPadding' => 6,
                ],
            ],
        ];
    }
}
