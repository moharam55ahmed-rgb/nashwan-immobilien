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

    protected ?string $pollingInterval = '15s';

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

        $locale = app()->getLocale();
        $t = fn (string $de, string $en, string $ar): string => match ($locale) {
            'ar' => $ar,
            'en' => $en,
            default => $de,
        };

        return [
            Stat::make($t('Immobilien gesamt', 'Total Properties', 'إجمالي العقارات'), $totalProps)
                ->description("{$publishedProps} " . __('admin.statuses.published') . " · {$draftProps} " . __('admin.statuses.draft'))
                ->descriptionIcon('heroicon-m-home-modern')
                ->color('danger')
                ->chart($this->dailyTrend(Property::class))
                ->url('/admin/properties'),

            Stat::make(__('admin.widgets.active_properties'), $publishedProps)
                ->description(__('admin.widgets.active_properties_desc'))
                ->descriptionIcon('heroicon-m-check-badge')
                ->color('success')
                ->chart($this->dailyTrend(Property::class, fn (Builder $q) => $q->whereIn('status', ['active', 'published'])))
                ->url('/admin/properties'),

            Stat::make($t('Entwürfe', 'Draft Properties', 'مسودات العقارات'), $draftProps)
                ->description($t('Unveröffentlichter Bestand', 'Unpublished inventory', 'عقارات غير منشورة'))
                ->descriptionIcon('heroicon-m-document-text')
                ->color($draftProps > 0 ? 'warning' : 'gray')
                ->url('/admin/properties'),

            Stat::make($t('Registrierte Kunden', 'Registered Clients', 'العملاء المسجلون'), $totalClients)
                ->description($t('Kundenportal-Benutzer', 'Client Portal users', 'مستخدمو بوابة العملاء'))
                ->descriptionIcon('heroicon-m-user-group')
                ->color('primary')
                ->chart($this->dailyTrend(User::class, fn (Builder $q) => $q->where('role', 'client')))
                ->url('/admin/users'),

            Stat::make(__('admin.widgets.new_inquiries'), $newRequests)
                ->description(__('admin.widgets.new_inquiries_desc'))
                ->descriptionIcon('heroicon-m-inbox-stack')
                ->color($newRequests > 0 ? 'danger' : 'gray')
                ->chart($combinedNewRequestsTrend)
                ->url('/admin/property-requests'),

            Stat::make(__('admin.widgets.pending_valuations'), $pendingValuations)
                ->description(__('admin.widgets.pending_valuations_desc'))
                ->descriptionIcon('heroicon-m-calculator')
                ->color($pendingValuations > 0 ? 'warning' : 'gray')
                ->chart($this->dailyTrend(ValuationRequest::class, fn (Builder $q) => $q->whereIn('status', ['received', 'in_review'])))
                ->url('/admin/valuation-requests'),

            Stat::make(__('admin.widgets.upcoming_appointments'), $upcomingAppointments)
                ->description(__('admin.widgets.upcoming_appointments_desc'))
                ->descriptionIcon('heroicon-m-calendar-days')
                ->color('info')
                ->chart($this->dailyTrend(Appointment::class, fn (Builder $q) => $q->whereIn('status', ['pending', 'confirmed', 'upcoming'])))
                ->url('/admin/appointments'),

            Stat::make($t('Aktive Suchaufträge', 'Active Search Requests', 'طلبات البحث النشطة'), $activeSearches)
                ->description($t('Kauf- & Mietinteressenten', 'Prospective buyers & tenants', 'المشترون والمستأجرون المحتملون'))
                ->descriptionIcon('heroicon-m-magnifying-glass')
                ->color('success')
                ->chart($this->dailyTrend(SearchRequest::class, fn (Builder $q) => $q->where('status', 'active')))
                ->url('/admin/search-requests'),
        ];
    }
}
