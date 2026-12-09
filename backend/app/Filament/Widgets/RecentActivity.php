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

    protected ?string $pollingInterval = '15s';

    protected static bool $isLazy = false;

    protected int|string|array $columnSpan = 'full';

    protected string $view = 'filament.widgets.recent-activity';

    public function getViewData(): array
    {
        $activities = collect();

        $locale = app()->getLocale();
        $t = fn (string $de, string $en, string $ar): string => match ($locale) {
            'ar' => $ar,
            'en' => $en,
            default => $de,
        };
        $statusLabel = function (?string $status): string {
            if (! $status) {
                return '—';
            }
            $key = "admin.statuses.{$status}";
            $translated = __($key);

            return $translated !== $key ? $translated : str_replace('_', ' ', $status);
        };

        // 1. Recent Valuations
        foreach (ValuationRequest::latest()->take(3)->get() as $item) {
            $loc = $item->city ?: $item->address;
            $activities->push([
                'kind' => 'valuation',
                'type' => __('admin.resources.valuation_requests.label'),
                'title' => $t("Bewertung #{$item->reference_no}", "Valuation #{$item->reference_no}", "تقييم #{$item->reference_no}") . " — {$item->property_type}",
                'subtitle' => $t("Eingereicht von {$item->full_name}", "Submitted by {$item->full_name}", "مقدم من {$item->full_name}") . ($loc ? " ({$loc})" : ''),
                'status' => $item->status,
                'status_label' => $statusLabel($item->status),
                'created_at' => $item->created_at,
                'time' => $item->created_at->diffForHumans(),
                'bg' => 'rgba(245, 158, 11, 0.14)',
                'fg' => '#D97706',
                'link' => "/admin/valuation-requests/{$item->id}/edit",
            ]);
        }

        // 2. Recent Property Requests
        foreach (PropertyRequest::latest()->take(3)->get() as $item) {
            $reqLabel = match (strtolower((string) $item->request_type)) {
                'sell' => $t('Verkauf', 'Sell', 'بيع'),
                'rent' => $t('Vermietung', 'Rent', 'تأجير'),
                default => $item->request_type,
            };
            $activities->push([
                'kind' => 'property_request',
                'type' => __('admin.resources.property_requests.label'),
                'title' => "{$reqLabel} #{$item->reference_no}",
                'subtitle' => "{$item->property_type} · {$item->address} · {$item->full_name}",
                'status' => $item->status,
                'status_label' => $statusLabel($item->status),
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
            $reqLabel = match (strtolower((string) $item->request_type)) {
                'buy' => $t('Kauf', 'Buy', 'شراء'),
                'rent' => $t('Miete', 'Rent', 'إيجار'),
                default => $item->request_type,
            };
            $activities->push([
                'kind' => 'search',
                'type' => __('admin.resources.search_requests.label'),
                'title' => $t("Suchauftrag #{$item->reference_no}", "Search #{$item->reference_no}", "طلب بحث #{$item->reference_no}") . " ({$reqLabel})",
                'subtitle' => $t("Ziel: {$cities} · Max. €", "Target: {$cities} · Max €", "الهدف: {$cities} · الحد الأقصى €") . number_format((float) $item->max_budget, 0, ',', '.'),
                'status' => $item->status,
                'status_label' => $statusLabel($item->status),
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
                'type' => __('admin.resources.appointments.label'),
                'title' => $t("Termin #{$item->booking_reference}", "Booking #{$item->booking_reference}", "موعد #{$item->booking_reference}") . " ({$dateStr} {$item->appointment_time})",
                'subtitle' => $item->location,
                'status' => $item->status,
                'status_label' => $statusLabel($item->status),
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
                'type' => __('admin.resources.contact_inquiries.label'),
                'title' => $t("Nachricht von {$item->name}", "Message from {$item->name}", "رسالة من {$item->name}"),
                'subtitle' => $item->subject ?: \Illuminate\Support\Str::limit($item->message, 60),
                'status' => $item->status,
                'status_label' => $statusLabel($item->status),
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
