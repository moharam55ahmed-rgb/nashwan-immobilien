<?php

namespace App\Filament\Widgets;

use App\Models\Appointment;
use App\Models\ContactInquiry;
use App\Models\PropertyRequest;
use App\Models\ValuationRequest;
use Filament\Widgets\Widget;

class RecentActivity extends Widget
{
    protected static ?int $sort = 5;

    protected int|string|array $columnSpan = 'full';

    protected string $view = 'filament.widgets.recent-activity';

    public function getViewData(): array
    {
        $activities = collect();

        // 1. Recent Valuations
        foreach (ValuationRequest::latest()->take(3)->get() as $item) {
            $activities->push([
                'type' => 'Valuation Request',
                'title' => "Valuation #{$item->reference_no} — {$item->property_type}",
                'subtitle' => "Submitted by {$item->full_name} ({$item->city})",
                'status' => $item->status,
                'time' => $item->created_at->diffForHumans(),
                'icon_color' => 'bg-amber-100 text-amber-700',
                'link' => "/admin/valuation-requests",
            ]);
        }

        // 2. Recent Property Requests
        foreach (PropertyRequest::latest()->take(3)->get() as $item) {
            $activities->push([
                'type' => 'Property Listing Request',
                'title' => "{$item->request_type} Request #{$item->reference_no}",
                'subtitle' => "{$item->property_type} in {$item->address}",
                'status' => $item->status,
                'time' => $item->created_at->diffForHumans(),
                'icon_color' => 'bg-red-100 text-[#D10101]',
                'link' => "/admin/property-requests",
            ]);
        }

        // 3. Recent Appointments
        foreach (Appointment::latest()->take(3)->get() as $item) {
            $activities->push([
                'type' => 'Viewing Appointment',
                'title' => "Booking #{$item->booking_reference} ({$item->appointment_date} {$item->appointment_time})",
                'subtitle' => $item->location,
                'status' => $item->status,
                'time' => $item->created_at->diffForHumans(),
                'icon_color' => 'bg-sky-100 text-sky-700',
                'link' => "/admin/appointments",
            ]);
        }

        return [
            'activities' => $activities->take(6),
        ];
    }
}
