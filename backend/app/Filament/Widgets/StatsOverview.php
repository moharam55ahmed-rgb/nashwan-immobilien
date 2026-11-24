<?php

namespace App\Filament\Widgets;

use App\Models\Appointment;
use App\Models\ContactInquiry;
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
        $publishedProps = Property::whereIn('status', ['active', 'published'])->count();
        $draftProps = Property::where('status', 'draft')->count();

        $totalClients = User::where('role', 'client')->count();
        $pendingValuations = ValuationRequest::whereIn('status', ['received', 'in_review'])->count();
        $newRequests = PropertyRequest::where('is_new', true)->count() + ContactInquiry::where('status', 'new')->count();
        $upcomingAppointments = Appointment::whereIn('status', ['pending', 'confirmed', 'upcoming'])->count();

        return [
            Stat::make('Total Properties', $totalProps)
                ->description("{$publishedProps} Published · {$draftProps} Draft")
                ->descriptionIcon('heroicon-m-home-modern')
                ->color('danger')
                ->chart([4, 6, 8, 10, 11, $totalProps]),

            Stat::make('Published Properties', $publishedProps)
                ->description('Live on website catalog')
                ->descriptionIcon('heroicon-m-check-badge')
                ->color('success')
                ->chart([3, 5, 7, 9, 10, $publishedProps]),

            Stat::make('Draft Properties', $draftProps)
                ->description('Unpublished inventory')
                ->descriptionIcon('heroicon-m-document-text')
                ->color($draftProps > 0 ? 'warning' : 'gray'),

            Stat::make('Registered Clients', $totalClients)
                ->description('Client Portal users')
                ->descriptionIcon('heroicon-m-user-group')
                ->color('primary')
                ->chart([1, 2, 4, 5, 8, $totalClients]),

            Stat::make('New Client Requests', $newRequests)
                ->description('Requires staff follow-up')
                ->descriptionIcon('heroicon-m-inbox-stack')
                ->color($newRequests > 0 ? 'danger' : 'gray')
                ->chart([1, 2, 3, 2, 4, $newRequests]),

            Stat::make('Pending Valuations', $pendingValuations)
                ->description('Awaiting PDF report')
                ->descriptionIcon('heroicon-m-calculator')
                ->color($pendingValuations > 0 ? 'warning' : 'gray')
                ->chart([1, 2, 2, 3, 2, $pendingValuations]),

            Stat::make('Upcoming Appointments', $upcomingAppointments)
                ->description('Property viewings')
                ->descriptionIcon('heroicon-m-calendar-days')
                ->color('info')
                ->chart([1, 3, 2, 4, 5, $upcomingAppointments]),
        ];
    }
}
