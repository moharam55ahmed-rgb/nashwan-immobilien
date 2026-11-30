<?php

namespace App\Filament\Widgets;

use App\Models\Appointment;
use App\Models\ContactInquiry;
use App\Models\Property;
use App\Models\PropertyRequest;
use App\Models\SearchRequest;
use App\Models\User;
use App\Models\ValuationRequest;
use Carbon\Carbon;
use Filament\Widgets\StatsOverviewWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;
use Illuminate\Database\Eloquent\Builder;

class StatsOverview extends StatsOverviewWidget
{
    protected static ?int $sort = 1;

    protected static bool $isLazy = false;

    protected int|string|array $columnSpan = 'full';

    /**
     * Responsive columns: 4 on large desktop (>=1400px), 3 on mid desktop, 2 on tablet, 1 on mobile.
     */
    protected int | array | null $columns = [
        'default' => 1,
        'md' => 2,
        'xl' => 4,
    ];

    /**
     * Build a real 7-day daily count series from created_at timestamps.
     */
    private function dailyTrend(string $modelClass, ?callable $scope = null): array
    {
        $counts = [];
        for ($i = 6; $i >= 0; $i--) {
            $date = Carbon::today()->subDays($i);
            /** @var Builder $query */
            $query = $modelClass::query()->whereDate('created_at', $date);
            if ($scope) {
                $scope($query);
            }
            $counts[] = $query->count();
        }

        return $counts;
    }

    protected function getStats(): array
    {
        $totalProps = Property::count();
        $publishedProps = Property::whereIn('status', ['active', 'published'])->count();
        $draftProps = Property::where('status', 'draft')->count();

        $totalClients = User::where('role', 'client')->count();
        $pendingValuations = ValuationRequest::whereIn('status', ['received', 'in_review'])->count();
        $newRequests = PropertyRequest::where('is_new', true)->count() + ContactInquiry::where('status', 'new')->count();
        $upcomingAppointments = Appointment::whereIn('status', ['pending', 'confirmed', 'upcoming'])->count();
        $activeSearches = SearchRequest::where('status', 'active')->count();

        $propRequestsTrend = $this->dailyTrend(PropertyRequest::class, fn (Builder $q) => $q->where('is_new', true));
        $inquiriesTrend = $this->dailyTrend(ContactInquiry::class, fn (Builder $q) => $q->where('status', 'new'));
        $combinedNewRequestsTrend = array_map(
            fn (int $a, int $b): int => $a + $b,
            $propRequestsTrend,
            $inquiriesTrend
        );

        return [
            Stat::make('Total Properties', $totalProps)
                ->description("{$publishedProps} Published · {$draftProps} Draft")
                ->descriptionIcon('heroicon-m-home-modern')
                ->color('danger')
                ->chart($this->dailyTrend(Property::class))
                ->url('/admin/properties'),

            Stat::make('Published Properties', $publishedProps)
                ->description('Live on website catalog')
                ->descriptionIcon('heroicon-m-check-badge')
                ->color('success')
                ->chart($this->dailyTrend(Property::class, fn (Builder $q) => $q->whereIn('status', ['active', 'published'])))
                ->url('/admin/properties'),

            Stat::make('Draft Properties', $draftProps)
                ->description('Unpublished inventory')
                ->descriptionIcon('heroicon-m-document-text')
                ->color($draftProps > 0 ? 'warning' : 'gray')
                ->url('/admin/properties'),

            Stat::make('Registered Clients', $totalClients)
                ->description('Client Portal users')
                ->descriptionIcon('heroicon-m-user-group')
                ->color('primary')
                ->chart($this->dailyTrend(User::class, fn (Builder $q) => $q->where('role', 'client')))
                ->url('/admin/users'),

            Stat::make('New Client Requests', $newRequests)
                ->description('Requires staff follow-up')
                ->descriptionIcon('heroicon-m-inbox-stack')
                ->color($newRequests > 0 ? 'danger' : 'gray')
                ->chart($combinedNewRequestsTrend)
                ->url('/admin/property-requests'),

            Stat::make('Pending Valuations', $pendingValuations)
                ->description('Awaiting PDF report')
                ->descriptionIcon('heroicon-m-calculator')
                ->color($pendingValuations > 0 ? 'warning' : 'gray')
                ->chart($this->dailyTrend(ValuationRequest::class, fn (Builder $q) => $q->whereIn('status', ['received', 'in_review'])))
                ->url('/admin/valuation-requests'),

            Stat::make('Upcoming Appointments', $upcomingAppointments)
                ->description('Property viewings')
                ->descriptionIcon('heroicon-m-calendar-days')
                ->color('info')
                ->chart($this->dailyTrend(Appointment::class, fn (Builder $q) => $q->whereIn('status', ['pending', 'confirmed', 'upcoming'])))
                ->url('/admin/appointments'),

            Stat::make('Active Search Requests', $activeSearches)
                ->description('Prospective buyers & tenants')
                ->descriptionIcon('heroicon-m-magnifying-glass')
                ->color('success')
                ->chart($this->dailyTrend(SearchRequest::class, fn (Builder $q) => $q->where('status', 'active')))
                ->url('/admin/search-requests'),
        ];
    }
}
