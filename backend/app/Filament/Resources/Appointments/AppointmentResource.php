<?php

namespace App\Filament\Resources\Appointments;

use App\Filament\Actions\SendClientEmailAction;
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

    public static function canAccess(): bool
    {
        return auth()->user()?->hasPermission('appointments') ?? false;
    }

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

    protected static function t(string $de, string $en, string $ar): string
    {
        return match (app()->getLocale()) {
            'ar' => $ar,
            'en' => $en,
            default => $de,
        };
    }

    protected static function statusLabel(?string $state): string
    {
        if (! $state) {
            return '—';
        }
        $key = "admin.statuses.{$state}";
        $translated = __($key);

        return $translated !== $key ? $translated : $state;
    }

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('booking_reference')
                    ->label(fn () => __('admin.fields.reference'))
                    ->default(fn () => 'APT-' . now()->format('Ymd') . '-' . strtoupper(substr(uniqid(), -4)))
                    ->required(),
                Select::make('user_id')
                    ->label(fn () => __('admin.fields.client'))
                    ->relationship('user', 'name')
                    ->getOptionLabelFromRecordUsing(fn ($record) => "{$record->name} ({$record->email})")
                    ->searchable(['name', 'email'])
                    ->preload()
                    ->required(),
                Select::make('property_id')
                    ->label(fn () => __('admin.fields.property'))
                    ->relationship('property', 'title_de')
                    ->getOptionLabelFromRecordUsing(fn ($record) => $record->title_de ?: ($record->title ?: "#{$record->id}"))
                    ->searchable(['title_de', 'title', 'city'])
                    ->preload()
                    ->nullable(),
                TextInput::make('appointment_type')
                    ->label(fn () => __('admin.fields.type'))
                    ->required()
                    ->default('Property Viewing'),
                DatePicker::make('appointment_date')
                    ->label(fn () => __('admin.fields.date'))
                    ->required(),
                TextInput::make('appointment_time')
                    ->label(fn () => __('admin.fields.time'))
                    ->required(),
                TextInput::make('location')
                    ->label(fn () => __('admin.fields.location'))
                    ->required(),
                Select::make('status')
                    ->label(fn () => __('admin.fields.status'))
                    ->options(fn () => [
                        'pending_confirmation' => __('admin.statuses.pending_confirmation'),
                        'upcoming' => __('admin.statuses.upcoming'),
                        'confirmed' => __('admin.statuses.confirmed'),
                        'completed' => __('admin.statuses.completed'),
                        'cancelled' => __('admin.statuses.cancelled'),
                    ])
                    ->required()
                    ->default('pending_confirmation'),
                Textarea::make('notes')
                    ->label(fn () => __('admin.fields.notes'))
                    ->columnSpanFull(),
                Textarea::make('cancellation_reason')
                    ->label(fn () => static::t('Stornierungsgrund', 'Cancellation Reason', 'سبب الإلغاء'))
                    ->columnSpanFull(),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->poll('15s')
            ->columns([
                TextColumn::make('booking_reference')
                    ->label(fn () => __('admin.fields.reference'))
                    ->searchable()
                    ->weight('bold'),
                TextColumn::make('user.name')
                    ->label(fn () => __('admin.fields.client'))
                    ->searchable(),
                TextColumn::make('user.phone')
                    ->label(fn () => __('admin.fields.phone'))
                    ->extraAttributes(['dir' => 'ltr'])
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('property.title')
                    ->label(fn () => __('admin.fields.property'))
                    ->formatStateUsing(fn ($state, Appointment $record): string => match (app()->getLocale()) {
                        'ar' => $record->property?->title_ar ?: ($record->property?->title_de ?: (string) ($state ?: '—')),
                        'en' => (string) ($state ?: $record->property?->title_de ?: '—'),
                        default => $record->property?->title_de ?: (string) ($state ?: '—'),
                    })
                    ->searchable()
                    ->description(fn ($record) => $record->location),
                TextColumn::make('appointment_date')
                    ->label(fn () => __('admin.fields.date'))
                    ->date('d.m.Y')
                    ->sortable(),
                TextColumn::make('appointment_time')
                    ->label(fn () => __('admin.fields.time'))
                    ->searchable(),
                TextColumn::make('status')
                    ->label(fn () => __('admin.fields.status'))
                    ->badge()
                    ->formatStateUsing(fn (?string $state): string => static::statusLabel($state))
                    ->color(fn (?string $state): string => match ($state) {
                        'upcoming', 'confirmed', 'completed' => 'success',
                        'pending_confirmation', 'pending' => 'warning',
                        default => 'danger',
                    })
                    ->searchable(),

                // Secondary technical columns (hidden by default)
                TextColumn::make('user_id')->numeric()->sortable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('property_id')->numeric()->sortable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('appointment_type')
                    ->label(fn () => __('admin.fields.type'))
                    ->searchable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('location')
                    ->label(fn () => __('admin.fields.location'))
                    ->searchable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('created_at')
                    ->label(fn () => __('admin.fields.created_at'))
                    ->dateTime('d.m.Y H:i')
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('updated_at')
                    ->label(fn () => __('admin.fields.updated_at'))
                    ->dateTime('d.m.Y H:i')
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->defaultSort('id', 'desc')
            ->filters([
                TrashedFilter::make(),
            ])
            ->recordActions([
                SendClientEmailAction::make('appointment'),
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
