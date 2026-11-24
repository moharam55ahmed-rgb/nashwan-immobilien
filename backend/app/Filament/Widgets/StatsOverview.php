<?php

namespace App\Filament\Widgets;

use App\Models\Appointment;
use App\Models\Property;
use App\Models\PropertyRequest;
use App\Models\SearchRequest;
use App\Models\User;
use App\Models\ValuationRequest;
use Filament\Widgets\StatsOverviewWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;

class StatsOverview extends StatsOverviewWidget
{
    protected static ?int $sort = 1;

    protected function getStats(): array
    {
        $totalProps = Property::count();
        $activeProps = Property::where('status', 'active')->count();
        $totalClients = User::where('role', 'client')->count();
        $pendingValuations = ValuationRequest::whereIn('status', ['received', 'in_review'])->count();
        $propertyRequests = PropertyRequest::count();
        $searchRequests = SearchRequest::count();
        $upcomingAppointments = Appointment::whereIn('status', ['pending', 'confirmed', 'upcoming'])->count();

        return [
            Stat::make('Total Properties', $totalProps)
                ->description("{$activeProps} published on website")
                ->descriptionIcon('heroicon-m-home-modern')
                ->color('danger')
                ->chart([3, 5, 8, 10, 12, $totalProps]),

            Stat::make('Registered Clients', $totalClients)
                ->description('Active Client Portal accounts')
                ->descriptionIcon('heroicon-m-user-group')
                ->color('success')
                ->chart([1, 2, 4, 5, 8, $totalClients]),

            Stat::make('Pending Valuations', $pendingValuations)
                ->description('Requires staff review')
                ->descriptionIcon('heroicon-m-calculator')
                ->color($pendingValuations > 0 ? 'warning' : 'gray')
                ->chart([1, 3, 2, 4, 3, $pendingValuations]),

            Stat::make('Sell / Rent Inquiries', $propertyRequests)
                ->description('Property listing submissions')
                ->descriptionIcon('heroicon-m-building-office-2')
                ->color('info')
                ->chart([2, 3, 3, 4, 5, $propertyRequests]),

            Stat::make('Active Search Requests', $searchRequests)
                ->description('Prospective buyers & tenants')
                ->descriptionIcon('heroicon-m-magnifying-glass')
                ->color('primary'),

            Stat::make('Scheduled Viewings', $upcomingAppointments)
                ->description('Confirmed client appointments')
                ->descriptionIcon('heroicon-m-calendar-days')
                ->color('success'),
        ];
    }
}
