<?php

namespace App\Filament\Widgets;

use App\Models\Appointment;
use App\Models\ContactInquiry;
use App\Models\PropertyRequest;
use App\Models\SearchRequest;
use App\Models\ValuationRequest;
use Filament\Widgets\Widget;

class RecentActivity extends Widget
{
    protected static ?int $sort = 6;

    protected static bool $isLazy = false;

    protected int|string|array $columnSpan = 'full';

    protected string $view = 'filament.widgets.recent-activity';

    public function getViewData(): array
    {
        $activities = collect();

        // 1. Recent Valuations
        foreach (ValuationRequest::latest()->take(3)->get() as $item) {
            $loc = $item->city ?: $item->address;
            $activities->push([
                'kind' => 'valuation',
                'type' => 'Valuation Request',
                'title' => "Valuation #{$item->reference_no} — {$item->property_type}",
                'subtitle' => "Submitted by {$item->full_name}" . ($loc ? " ({$loc})" : ''),
                'status' => $item->status,
                'created_at' => $item->created_at,
                'time' => $item->created_at->diffForHumans(),
                'bg' => 'rgba(245, 158, 11, 0.14)',
                'fg' => '#D97706',
                'link' => "/admin/valuation-requests/{$item->id}/edit",
            ]);
        }

        // 2. Recent Property Requests
        foreach (PropertyRequest::latest()->take(3)->get() as $item) {
            $activities->push([
                'kind' => 'property_request',
                'type' => 'Property Listing Request',
                'title' => "{$item->request_type} Request #{$item->reference_no}",
                'subtitle' => "{$item->property_type} in {$item->address} · {$item->full_name}",
                'status' => $item->status,
                'created_at' => $item->created_at,
                'time' => $item->created_at->diffForHumans(),
                'bg' => 'rgba(209, 1, 1, 0.12)',
                'fg' => '#D10101',
                'link' => "/admin/property-requests/{$item->id}/edit",
            ]);
        }

        // 3. Recent Search Requests
        foreach (SearchRequest::latest()->take(2)->get() as $item) {
            $cities = is_array($item->preferred_cities) ? implode(', ', $item->preferred_cities) : $item->preferred_cities;
            $activities->push([
                'kind' => 'search',
                'type' => 'Search Request',
                'title' => "Search #{$item->reference_no} ({$item->request_type})",
                'subtitle' => "Target: {$cities} · Max €" . number_format((float) $item->max_budget, 0, ',', '.'),
                'status' => $item->status,
                'created_at' => $item->created_at,
                'time' => $item->created_at->diffForHumans(),
                'bg' => 'rgba(22, 163, 74, 0.14)',
                'fg' => '#16A34A',
                'link' => "/admin/search-requests/{$item->id}/edit",
            ]);
        }

        // 4. Recent Appointments
        foreach (Appointment::latest()->take(2)->get() as $item) {
            $dateStr = $item->appointment_date ? $item->appointment_date->format('d.m.Y') : '';
            $activities->push([
                'kind' => 'appointment',
                'type' => 'Viewing Appointment',
                'title' => "Booking #{$item->booking_reference} ({$dateStr} {$item->appointment_time})",
                'subtitle' => $item->location,
                'status' => $item->status,
                'created_at' => $item->created_at,
                'time' => $item->created_at->diffForHumans(),
                'bg' => 'rgba(2, 132, 199, 0.14)',
                'fg' => '#0284C7',
                'link' => "/admin/appointments/{$item->id}/edit",
            ]);
        }

        // 5. Recent Contact Inquiries
        foreach (ContactInquiry::latest()->take(2)->get() as $item) {
            $activities->push([
                'kind' => 'inquiry',
                'type' => 'Contact Inquiry',
                'title' => "Message from {$item->name}",
                'subtitle' => $item->subject ?: \Illuminate\Support\Str::limit($item->message, 60),
                'status' => $item->status,
                'created_at' => $item->created_at,
                'time' => $item->created_at->diffForHumans(),
                'bg' => 'rgba(139, 92, 246, 0.14)',
                'fg' => '#7C3AED',
                'link' => "/admin/contact-inquiries/{$item->id}/edit",
            ]);
        }

        return [
            'activities' => $activities->sortByDesc('created_at')->take(7)->values(),
        ];
    }
}
