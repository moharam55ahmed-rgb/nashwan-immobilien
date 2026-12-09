<?php

namespace App\Filament\Pages;

use App\Models\Appointment;
use App\Models\Property;
use App\Models\SiteSetting;
use App\Models\User;
use BackedEnum;
use Carbon\Carbon;
use Filament\Actions\Action;
use Filament\Forms\Components\DatePicker;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Notifications\Notification;
use Filament\Pages\Page;
use Filament\Support\Icons\Heroicon;
use Illuminate\Support\Collection;

class Calendar extends Page
{
    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedCalendarDays;

    protected static ?int $navigationSort = 3;

    protected string $view = 'filament.pages.calendar';

    public string $viewMode = 'month';

    public string $cursorDate = '';

    public static function canAccess(): bool
    {
        return auth()->user()?->hasPermission('calendar') ?? false;
    }

    public static function getNavigationGroup(): ?string
    {
        return __('admin.nav_groups.overview');
    }

    public static function getNavigationLabel(): string
    {
        return __('admin.pages.calendar');
    }

    public function getTitle(): string
    {
        return __('admin.pages.calendar');
    }

    public function mount(): void
    {
        if ($this->cursorDate === '') {
            $this->cursorDate = now()->format('Y-m-d');
        }
    }

    public function setViewMode(string $mode): void
    {
        if (in_array($mode, ['day', 'week', 'month'], true)) {
            $this->viewMode = $mode;
        }
    }

    public function navigatePeriod(int $direction): void
    {
        $date = Carbon::parse($this->cursorDate);
        if ($this->viewMode === 'day') {
            $date->addDays($direction);
        } elseif ($this->viewMode === 'week') {
            $date->addWeeks($direction);
        } else {
            $date->addMonths($direction);
        }
        $this->cursorDate = $date->format('Y-m-d');
    }

    public function goToday(): void
    {
        $this->cursorDate = now()->format('Y-m-d');
    }

    public function getRangeBounds(): array
    {
        $cursor = Carbon::parse($this->cursorDate);

        if ($this->viewMode === 'day') {
            return [$cursor->copy()->startOfDay(), $cursor->copy()->endOfDay()];
        }

        if ($this->viewMode === 'week') {
            return [$cursor->copy()->startOfWeek(Carbon::MONDAY), $cursor->copy()->endOfWeek(Carbon::SUNDAY)];
        }

        return [
            $cursor->copy()->startOfMonth()->startOfWeek(Carbon::MONDAY),
            $cursor->copy()->endOfMonth()->endOfWeek(Carbon::SUNDAY),
        ];
    }

    public function getAppointmentsByDate(): Collection
    {
        [$start, $end] = $this->getRangeBounds();

        return Appointment::with(['user', 'property'])
            ->whereBetween('appointment_date', [$start->toDateString(), $end->toDateString()])
            ->orderBy('appointment_date')
            ->orderBy('appointment_time')
            ->get()
            ->groupBy(fn (Appointment $a) => $a->appointment_date?->format('Y-m-d') ?? '');
    }

    public function getOpeningHours(): array
    {
        $keys = ['hours_weekdays', 'hours_saturday', 'hours_sunday'];
        $rows = SiteSetting::whereIn('key', $keys)->get()->keyBy('key');
        $locale = app()->getLocale();

        $pick = function (?SiteSetting $item, string $fallback) use ($locale): string {
            if (! $item) {
                return $fallback;
            }
            if ($locale === 'de' && filled($item->value_de)) {
                return (string) $item->value_de;
            }
            if ($locale === 'ar' && filled($item->value_ar)) {
                return (string) $item->value_ar;
            }
            return (string) ($item->value ?? $fallback);
        };

        return [
            'weekdays' => $pick($rows->get('hours_weekdays'), 'Mo – Fr: 09:00 – 18:00 Uhr'),
            'saturday' => $pick($rows->get('hours_saturday'), 'Samstag: 10:00 – 14:00 Uhr (nach Vereinbarung)'),
            'sunday' => $pick($rows->get('hours_sunday'), 'Sonntag: Geschlossen'),
        ];
    }

    protected function getHeaderActions(): array
    {
        return [
            Action::make('create_appointment')
                ->label(fn () => __('admin.calendar.new_appointment'))
                ->icon(Heroicon::OutlinedPlusCircle)
                ->color('primary')
                ->schema([
                    Select::make('user_id')
                        ->label(fn () => __('admin.calendar.client'))
                        ->options(fn () => User::orderBy('name')->pluck('name', 'id')->toArray())
                        ->searchable(),
                    Select::make('property_id')
                        ->label(fn () => __('admin.calendar.property'))
                        ->options(fn () => Property::orderByDesc('id')->get()->mapWithKeys(fn ($p) => [$p->id => ($p->title_de ?: $p->title)])->toArray())
                        ->searchable(),
                    Select::make('category')
                        ->label(fn () => __('admin.calendar.category'))
                        ->options([
                            'viewing' => __('admin.calendar.cat_viewing'),
                            'consultation' => __('admin.calendar.cat_consultation'),
                            'internal' => __('admin.calendar.cat_internal'),
                        ])
                        ->default('viewing')
                        ->required(),
                    DatePicker::make('appointment_date')
                        ->label(fn () => __('admin.calendar.date'))
                        ->default(fn () => $this->cursorDate ?: now()->format('Y-m-d'))
                        ->required(),
                    TextInput::make('appointment_time')
                        ->label(fn () => __('admin.calendar.time'))
                        ->default('14:00')
                        ->required(),
                    TextInput::make('duration_minutes')
                        ->label(fn () => __('admin.calendar.duration'))
                        ->numeric()
                        ->default(60),
                    TextInput::make('location')
                        ->label(fn () => __('admin.calendar.location'))
                        ->default('Hinter Den Bergen 14A, 68766 Hockenheim')
                        ->required(),
                    Select::make('status')
                        ->label(fn () => __('admin.calendar.status'))
                        ->options([
                            'upcoming' => __('admin.statuses.confirmed'),
                            'pending_confirmation' => __('admin.statuses.pending'),
                            'completed' => __('admin.statuses.completed'),
                            'cancelled' => __('admin.statuses.cancelled'),
                        ])
                        ->default('upcoming')
                        ->required(),
                    Textarea::make('notes')
                        ->label(fn () => __('admin.calendar.notes'))
                        ->rows(3),
                ])
                ->action(function (array $data): void {
                    $last = Appointment::withTrashed()->latest('id')->first();
                    $nextNum = $last ? ($last->id + 1) : 1;
                    $ref = 'BK-' . str_pad((string) $nextNum, 4, '0', STR_PAD_LEFT);

                    $typeLabel = match ($data['category'] ?? 'viewing') {
                        'consultation' => 'Beratungsgespräch / Consultation',
                        'internal' => 'Interner Termin / Internal',
                        default => 'Besichtigung / Property Viewing',
                    };

                    Appointment::create([
                        'booking_reference' => $ref,
                        'user_id' => $data['user_id'] ?? (auth()->id() ?: 1),
                        'property_id' => $data['property_id'] ?? null,
                        'appointment_type' => $typeLabel,
                        'category' => $data['category'] ?? 'viewing',
                        'appointment_date' => $data['appointment_date'],
                        'appointment_time' => $data['appointment_time'],
                        'duration_minutes' => (int) ($data['duration_minutes'] ?? 60),
                        'location' => $data['location'],
                        'status' => $data['status'] ?? 'upcoming',
                        'notes' => $data['notes'] ?? null,
                    ]);

                    Notification::make()
                        ->title(__('admin.calendar.appointment_created'))
                        ->success()
                        ->send();
                }),

            Action::make('edit_opening_hours')
                ->label(fn () => __('admin.calendar.edit_hours'))
                ->icon(Heroicon::OutlinedClock)
                ->color('gray')
                ->fillForm(function (): array {
                    $rows = SiteSetting::whereIn('key', ['hours_weekdays', 'hours_saturday', 'hours_sunday'])->get()->keyBy('key');
                    return [
                        'hours_weekdays_de' => $rows->get('hours_weekdays')?->value_de ?? 'Mo – Fr: 09:00 – 18:00 Uhr',
                        'hours_weekdays_en' => $rows->get('hours_weekdays')?->value ?? 'Mon – Fri: 09:00 – 18:00',
                        'hours_weekdays_ar' => $rows->get('hours_weekdays')?->value_ar ?? 'الإثنين – الجمعة: 09:00 – 18:00',
                        'hours_saturday_de' => $rows->get('hours_saturday')?->value_de ?? 'Samstag: 10:00 – 14:00 Uhr (nach Vereinbarung)',
                        'hours_saturday_en' => $rows->get('hours_saturday')?->value ?? 'Saturday: 10:00 – 14:00 (by appointment)',
                        'hours_saturday_ar' => $rows->get('hours_saturday')?->value_ar ?? 'السبت: 10:00 – 14:00 (بموعد مسبق)',
                        'hours_sunday_de' => $rows->get('hours_sunday')?->value_de ?? 'Sonntag: Geschlossen',
                        'hours_sunday_en' => $rows->get('hours_sunday')?->value ?? 'Sunday: Closed',
                        'hours_sunday_ar' => $rows->get('hours_sunday')?->value_ar ?? 'الأحد: مغلق',
                    ];
                })
                ->schema([
                    TextInput::make('hours_weekdays_de')->label('Mo–Fr (Deutsch)')->required(),
                    TextInput::make('hours_weekdays_en')->label('Mon–Fri (English)')->required(),
                    TextInput::make('hours_weekdays_ar')->label('الإثنين–الجمعة (العربية)')->required(),
                    TextInput::make('hours_saturday_de')->label('Samstag (Deutsch)')->required(),
                    TextInput::make('hours_saturday_en')->label('Saturday (English)')->required(),
                    TextInput::make('hours_saturday_ar')->label('السبت (العربية)')->required(),
                    TextInput::make('hours_sunday_de')->label('Sonntag (Deutsch)')->required(),
                    TextInput::make('hours_sunday_en')->label('Sunday (English)')->required(),
                    TextInput::make('hours_sunday_ar')->label('الأحد (العربية)')->required(),
                ])
                ->action(function (array $data): void {
                    $map = [
                        'hours_weekdays' => ['Opening Hours (Mon–Fri)', $data['hours_weekdays_en'], $data['hours_weekdays_de'], $data['hours_weekdays_ar']],
                        'hours_saturday' => ['Opening Hours (Saturday)', $data['hours_saturday_en'], $data['hours_saturday_de'], $data['hours_saturday_ar']],
                        'hours_sunday' => ['Opening Hours (Sunday)', $data['hours_sunday_en'], $data['hours_sunday_de'], $data['hours_sunday_ar']],
                    ];

                    foreach ($map as $key => [$label, $en, $de, $ar]) {
                        SiteSetting::updateOrCreate(
                            ['key' => $key],
                            [
                                'group' => 'opening_hours',
                                'label' => $label,
                                'type' => 'text',
                                'value' => $en,
                                'value_de' => $de,
                                'value_ar' => $ar,
                            ]
                        );
                    }

                    Notification::make()
                        ->title(__('admin.calendar.hours_saved'))
                        ->success()
                        ->send();
                }),
        ];
    }
}
