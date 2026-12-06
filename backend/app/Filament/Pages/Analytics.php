<?php

namespace App\Filament\Pages;

use App\Filament\Widgets\PropertyTypeChart;
use App\Filament\Widgets\RecentProperties;
use App\Filament\Widgets\RequestTrendsChart;
use App\Filament\Widgets\StatsOverview;
use App\Models\Appointment;
use App\Models\ContactInquiry;
use App\Models\Property;
use App\Models\PropertyExpose;
use App\Models\PropertyRequest;
use App\Models\SearchRequest;
use App\Models\ValuationRequest;
use BackedEnum;
use Filament\Pages\Page;
use Filament\Support\Icons\Heroicon;

class Analytics extends Page
{
    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedChartBarSquare;

    protected static ?int $navigationSort = 2;

    protected string $view = 'filament.pages.analytics';

    public string $timeRange = '30';

    public static function getNavigationGroup(): ?string
    {
        return __('admin.nav_groups.overview');
    }

    public static function getNavigationLabel(): string
    {
        return __('admin.pages.analytics');
    }

    public function getTitle(): string
    {
        return __('admin.pages.analytics');
    }

    public function getHeaderWidgets(): array
    {
        return [
            StatsOverview::class,
            PropertyTypeChart::class,
            RequestTrendsChart::class,
        ];
    }

    public function getFooterWidgets(): array
    {
        return [
            RecentProperties::class,
        ];
    }

    public function getViewData(): array
    {
        $days = (int) $this->timeRange;
        $since = now()->subDays($days);

        $totalProperties = Property::count();
        $activeProperties = Property::whereIn('status', ['active', 'published'])->count();
        $buyProperties = Property::whereRaw('LOWER(type) = "buy"')->count();
        $rentProperties = Property::whereRaw('LOWER(type) = "rent"')->count();

        $valuationRequests = ValuationRequest::count();
        $pendingValuations = ValuationRequest::whereIn('status', ['received', 'in_review', 'pending'])->count();
        $completedValuations = ValuationRequest::whereIn('status', ['result_available', 'result_ready', 'completed'])->count();

        $propertyRequests = PropertyRequest::count();
        $searchRequests = SearchRequest::count();
        $contactInquiries = ContactInquiry::count();

        $totalAppointments = Appointment::count();
        $completedAppointments = Appointment::where('status', 'completed')->count();
        $appointmentConversionRate = $totalAppointments > 0
            ? round(($completedAppointments / $totalAppointments) * 100, 1)
            : 0;

        $totalExposes = PropertyExpose::count();
        $unlockedExposes = PropertyExpose::where('status', 'available')->count();
        $exposeUnlockRate = $totalExposes > 0
            ? round(($unlockedExposes / $totalExposes) * 100, 1)
            : 0;

        return [
            'totalProperties' => $totalProperties,
            'activeProperties' => $activeProperties,
            'buyProperties' => $buyProperties,
            'rentProperties' => $rentProperties,
            'valuationRequests' => $valuationRequests,
            'pendingValuations' => $pendingValuations,
            'completedValuations' => $completedValuations,
            'propertyRequests' => $propertyRequests,
            'searchRequests' => $searchRequests,
            'contactInquiries' => $contactInquiries,
            'totalAppointments' => $totalAppointments,
            'completedAppointments' => $completedAppointments,
            'appointmentConversionRate' => $appointmentConversionRate,
            'totalExposes' => $totalExposes,
            'unlockedExposes' => $unlockedExposes,
            'exposeUnlockRate' => $exposeUnlockRate,
        ];
    }
}
