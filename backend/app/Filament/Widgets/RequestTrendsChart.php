<?php

namespace App\Filament\Widgets;

use App\Models\ContactInquiry;
use App\Models\PropertyRequest;
use App\Models\SearchRequest;
use App\Models\ValuationRequest;
use Filament\Widgets\ChartWidget;

class RequestTrendsChart extends ChartWidget
{
    protected ?string $heading = 'Client Request Volume & Workflow Distribution';

    protected static ?int $sort = 3;

    protected function getData(): array
    {
        $valuations = ValuationRequest::count();
        $propertyRequests = PropertyRequest::count();
        $searches = SearchRequest::count();
        $inquiries = ContactInquiry::count();

        return [
            'datasets' => [
                [
                    'label' => 'Total Submissions',
                    'data' => [$valuations, $propertyRequests, $searches, $inquiries],
                    'backgroundColor' => [
                        '#D10101',
                        '#E05353',
                        '#1C1C1C',
                        '#6E6B68',
                    ],
                    'borderRadius' => 8,
                ],
            ],
            'labels' => [
                'Property Valuations',
                'Sell / Rent Submissions',
                'Search Requests',
                'Contact & Consultations',
            ],
        ];
    }

    protected function getType(): string
    {
        return 'bar';
    }
}
