<?php

namespace App\Filament\Widgets;

use App\Models\ContactInquiry;
use App\Models\PropertyRequest;
use App\Models\SearchRequest;
use App\Models\ValuationRequest;
use Filament\Widgets\ChartWidget;

class RequestTrendsChart extends ChartWidget
{
    protected static ?int $sort = 4;

    public function getHeading(): ?string
    {
        return __('admin.widgets.request_trends_heading');
    }

    public function getDescription(): ?string
    {
        return match (app()->getLocale()) {
            'ar' => 'إجمالي طلبات العملاء عبر جميع القنوات',
            'en' => 'Total client submissions across all intake channels',
            default => 'Gesamtanzahl der Kundenanfragen über alle Kanäle',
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
        $valuations = ValuationRequest::count();
        $propertyRequests = PropertyRequest::count();
        $searches = SearchRequest::count();
        $inquiries = ContactInquiry::count();

        return [
            'datasets' => [
                [
                    'label' => match (app()->getLocale()) {
                        'ar' => 'الطلبات',
                        'en' => 'Submissions',
                        default => 'Anfragen',
                    },
                    'data' => [$valuations, $propertyRequests, $searches, $inquiries],
                    'backgroundColor' => [
                        '#D97706',
                        '#D10101',
                        '#16A34A',
                        '#0284C7',
                    ],
                    'hoverBackgroundColor' => [
                        '#B45309',
                        '#B50000',
                        '#15803D',
                        '#0369A1',
                    ],
                    'borderRadius' => 10,
                    'borderSkipped' => false,
                    'maxBarThickness' => 48,
                    'barPercentage' => 0.65,
                ],
            ],
            'labels' => match (app()->getLocale()) {
                'ar' => ['التقييمات', 'بيع / إيجار', 'طلبات البحث', 'الاستفسارات'],
                'en' => ['Valuations', 'Sell / Rent', 'Searches', 'Inquiries'],
                default => ['Bewertungen', 'Verkauf / Vermietung', 'Suchaufträge', 'Kontaktanfragen'],
            },
        ];
    }

    protected function getType(): string
    {
        return 'bar';
    }

    protected function getOptions(): array
    {
        return [
            'maintainAspectRatio' => false,
            'plugins' => [
                'legend' => [
                    'display' => false,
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
            'scales' => [
                'x' => [
                    'grid' => [
                        'display' => false,
                    ],
                    'border' => [
                        'display' => false,
                    ],
                    'ticks' => [
                        'maxRotation' => 0,
                        'minRotation' => 0,
                        'color' => '#4B5563',
                        'font' => [
                            'size' => 12,
                            'weight' => '600',
                        ],
                    ],
                ],
                'y' => [
                    'beginAtZero' => true,
                    'border' => [
                        'display' => false,
                    ],
                    'grid' => [
                        'color' => 'rgba(142, 139, 133, 0.16)',
                    ],
                    'ticks' => [
                        'precision' => 0,
                        'color' => '#6E6B68',
                        'padding' => 8,
                    ],
                ],
            ],
        ];
    }
}
