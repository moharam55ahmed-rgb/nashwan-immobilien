<?php

namespace App\Filament\Resources\Appointments;

use App\Filament\Resources\Appointments\Pages\CreateAppointment;
use App\Filament\Resources\Appointments\Pages\EditAppointment;
use App\Filament\Resources\Appointments\Pages\ListAppointments;
use App\Models\Appointment;
use BackedEnum;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Actions\ForceDeleteBulkAction;
use Filament\Actions\RestoreBulkAction;
use Filament\Forms\Components\DatePicker;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Textarea;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\TrashedFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletingScope;

class AppointmentResource extends Resource
{
    protected static ?string $model = Appointment::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedCalendarDays;

    protected static ?int $navigationSort = 3;

    public static function getNavigationGroup(): ?string
    {
        return __('admin.nav_groups.real_estate');
    }

    public static function getNavigationLabel(): string
    {
        return __('admin.resources.appointments.nav');
    }

    public static function getModelLabel(): string
    {
        return __('admin.resources.appointments.label');
    }

    public static function getPluralModelLabel(): string
    {
        return __('admin.resources.appointments.plural');
    }

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('booking_reference')
                    ->required(),
                TextInput::make('user_id')
                    ->required()
                    ->numeric(),
                TextInput::make('property_id')
                    ->numeric(),
                TextInput::make('appointment_type')
                    ->required()
                    ->default('Property Viewing'),
                DatePicker::make('appointment_date')
                    ->required(),
                TextInput::make('appointment_time')
                    ->required(),
                TextInput::make('location')
                    ->required(),
                Select::make('status')
                    ->options([
                        'pending_confirmation' => 'Pending Confirmation',
                        'upcoming' => 'Confirmed / Upcoming',
                        'completed' => 'Completed',
                        'cancelled' => 'Cancelled',
                    ])
                    ->required()
                    ->default('pending_confirmation'),
                Textarea::make('notes')
                    ->columnSpanFull(),
                Textarea::make('cancellation_reason')
                    ->columnSpanFull(),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('booking_reference')
                    ->label('Booking Ref')
                    ->searchable()
                    ->weight('bold'),
                TextColumn::make('user.name')
                    ->label('Client')
                    ->searchable(),
                TextColumn::make('property.title')
                    ->label('Property')
                    ->searchable()
                    ->description(fn ($record) => $record->location),
                TextColumn::make('appointment_date')
                    ->label('Date')
                    ->date('d.m.Y')
                    ->sortable(),
                TextColumn::make('appointment_time')
                    ->label('Time')
                    ->searchable(),
                TextColumn::make('status')
                    ->badge()
                    ->color(fn (string $state): string => match ($state) {
                        'upcoming', 'confirmed', 'completed' => 'success',
                        'pending_confirmation', 'pending' => 'warning',
                        default => 'danger',
                    })
                    ->searchable(),

                // Secondary technical columns (hidden by default)
                TextColumn::make('user_id')->numeric()->sortable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('property_id')->numeric()->sortable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('appointment_type')->searchable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('location')->searchable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('created_at')->dateTime()->sortable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('updated_at')->dateTime()->sortable()->toggleable(isToggledHiddenByDefault: true),
            ])
            ->defaultSort('id', 'desc')
            ->filters([
                TrashedFilter::make(),
            ])
            ->recordActions([
                EditAction::make(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
                    ForceDeleteBulkAction::make(),
                    RestoreBulkAction::make(),
                ]),
            ]);
    }

    public static function getRelations(): array
    {
        return [
            //
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => ListAppointments::route('/'),
            'create' => CreateAppointment::route('/create'),
            'edit' => EditAppointment::route('/{record}/edit'),
        ];
    }

    public static function getRecordRouteBindingEloquentQuery(): Builder
    {
        return parent::getRecordRouteBindingEloquentQuery()
            ->withoutGlobalScopes([
                SoftDeletingScope::class,
            ]);
    }
}
