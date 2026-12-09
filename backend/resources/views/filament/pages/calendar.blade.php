@php
    use Carbon\Carbon;
    [$start, $end] = $this->getRangeBounds();
    $cursor = Carbon::parse($this->cursorDate);
    $grouped = $this->getAppointmentsByDate();
    $hours = $this->getOpeningHours();

    $days = [];
    $ptr = $start->copy();
    while ($ptr->lte($end)) {
        $days[] = $ptr->copy();
        $ptr->addDay();
    }
@endphp

<x-filament-panels::page>
    <div style="display:flex;flex-direction:column;gap:1.25rem;">
        {{-- Opening Hours Bar (Synced live to Website) --}}
        <div style="background:var(--nw-card);border:1px solid var(--nw-border);border-radius:16px;padding:1rem 1.25rem;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1rem;">
            <div style="display:flex;align-items:center;gap:0.75rem;">
                <span style="padding:4px 10px;border-radius:9999px;background:var(--nw-accent-soft);color:var(--nw-accent);font-size:11px;font-weight:700;">
                    {{ __('admin.calendar.opening_hours_title') }}
                </span>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:1.25rem;font-size:12.5px;color:var(--nw-text-2);font-weight:500;">
                <span>{{ $hours['weekdays'] }}</span>
                <span>·</span>
                <span>{{ $hours['saturday'] }}</span>
                <span>·</span>
                <span>{{ $hours['sunday'] }}</span>
            </div>
        </div>

        {{-- Calendar Toolbar: Navigation + View Mode Switcher --}}
        <div style="background:var(--nw-card);border:1px solid var(--nw-border);border-radius:16px;padding:1rem 1.25rem;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1rem;">
            <div style="display:flex;align-items:center;gap:0.5rem;">
                <button type="button" wire:click="navigatePeriod(-1)" style="padding:6px 12px;border-radius:9999px;border:1px solid var(--nw-border);background:var(--nw-card);color:var(--nw-text);font-size:12px;font-weight:600;cursor:pointer;">
                    &larr;
                </button>
                <button type="button" wire:click="goToday" style="padding:6px 14px;border-radius:9999px;border:1px solid var(--nw-border);background:var(--nw-bg);color:var(--nw-text);font-size:12px;font-weight:700;cursor:pointer;">
                    {{ __('admin.calendar.today') }}
                </button>
                <button type="button" wire:click="navigatePeriod(1)" style="padding:6px 12px;border-radius:9999px;border:1px solid var(--nw-border);background:var(--nw-card);color:var(--nw-text);font-size:12px;font-weight:600;cursor:pointer;">
                    &rarr;
                </button>
                <span style="margin-inline-start:0.75rem;font-size:16px;font-weight:700;color:var(--nw-text);">
                    @if ($this->viewMode === 'day')
                        {{ $cursor->translatedFormat('l, d.m.Y') }}
                    @elseif ($this->viewMode === 'week')
                        {{ $start->format('d.m.Y') }} – {{ $end->format('d.m.Y') }}
                    @else
                        {{ $cursor->translatedFormat('F Y') }}
                    @endif
                </span>
            </div>

            <div style="display:flex;align-items:center;gap:4px;padding:3px;border-radius:9999px;border:1px solid var(--nw-border);background:var(--nw-bg);">
                @foreach (['day' => __('admin.calendar.day'), 'week' => __('admin.calendar.week'), 'month' => __('admin.calendar.month')] as $mode => $label)
                    <button
                        type="button"
                        wire:click="setViewMode('{{ $mode }}')"
                        style="padding:5px 14px;border-radius:9999px;font-size:12px;font-weight:700;cursor:pointer;border:none;{{ $this->viewMode === $mode ? 'background:#D10101;color:#FFFFFF;' : 'background:transparent;color:var(--nw-text-2);' }}"
                    >
                        {{ $label }}
                    </button>
                @endforeach
            </div>
        </div>

        {{-- Legend --}}
        <div style="display:flex;flex-wrap:wrap;gap:1rem;font-size:12px;color:var(--nw-text-2);padding-inline:0.25rem;">
            <span style="display:inline-flex;align-items:center;gap:6px;"><span style="width:10px;height:10px;border-radius:9999px;background:#D10101;display:inline-block;"></span>{{ __('admin.calendar.cat_viewing') }}</span>
            <span style="display:inline-flex;align-items:center;gap:6px;"><span style="width:10px;height:10px;border-radius:9999px;background:#2563EB;display:inline-block;"></span>{{ __('admin.calendar.cat_consultation') }}</span>
            <span style="display:inline-flex;align-items:center;gap:6px;"><span style="width:10px;height:10px;border-radius:9999px;background:#64748B;display:inline-block;"></span>{{ __('admin.calendar.cat_internal') }}</span>
        </div>

        {{-- Calendar Grid / Day List --}}
        @if ($this->viewMode === 'day')
            @php $dayItems = $grouped->get($cursor->format('Y-m-d'), collect()); @endphp
            <div style="background:var(--nw-card);border:1px solid var(--nw-border);border-radius:18px;padding:1.25rem;display:flex;flex-direction:column;gap:0.75rem;">
                @forelse ($dayItems as $appt)
                    @php
                        $catColor = match ($appt->category ?? 'viewing') {
                            'consultation' => '#2563EB',
                            'internal' => '#64748B',
                            default => '#D10101',
                        };
                    @endphp
                    <div style="padding:0.9rem 1rem;border-radius:12px;border:1px solid var(--nw-border);border-inline-start:4px solid {{ $catColor }};display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.75rem;background:var(--nw-bg);">
                        <div>
                            <div style="font-size:13px;font-weight:700;color:var(--nw-text);">
                                {{ $appt->appointment_time }} · {{ $appt->appointment_type }} ({{ $appt->booking_reference }})
                            </div>
                            <div style="font-size:12px;color:var(--nw-text-2);margin-top:2px;">
                                {{ $appt->user?->name ?? '—' }} · {{ $appt->location }}
                                @if ($appt->property) · {{ $appt->property->title_de ?: $appt->property->title }} @endif
                            </div>
                        </div>
                        <a href="{{ \App\Filament\Resources\Appointments\AppointmentResource::getUrl('edit', ['record' => $appt->id]) }}" style="padding:5px 12px;border-radius:9999px;border:1px solid var(--nw-border);background:var(--nw-card);color:var(--nw-text);font-size:11.5px;font-weight:600;text-decoration:none;">
                            {{ __('admin.actions.edit') }}
                        </a>
                    </div>
                @empty
                    <div style="padding:2rem;text-align:center;color:var(--nw-muted);font-size:13px;">
                        {{ __('admin.calendar.no_appointments_day') }}
                    </div>
                @endforelse
            </div>
        @else
            <div style="display:grid;grid-template-columns:repeat(7, minmax(0, 1fr));gap:0.65rem;">
                @foreach ($days as $day)
                    @php
                        $dateKey = $day->format('Y-m-d');
                        $dayItems = $grouped->get($dateKey, collect());
                        $isToday = $day->isToday();
                        $inCurrentMonth = $this->viewMode === 'week' || $day->month === $cursor->month;
                    @endphp
                    <div style="min-height:{{ $this->viewMode === 'week' ? '220px' : '125px' }};background:var(--nw-card);border:1px solid {{ $isToday ? '#D10101' : 'var(--nw-border)' }};border-radius:14px;padding:0.65rem;display:flex;flex-direction:column;gap:0.4rem;opacity:{{ $inCurrentMonth ? '1' : '0.45' }};">
                        <div style="display:flex;align-items:center;justify-content:space-between;font-size:11.5px;font-weight:700;color:{{ $isToday ? '#D10101' : 'var(--nw-text)' }};">
                            <span>{{ $this->viewMode === 'week' ? $day->translatedFormat('D d.m') : $day->format('d') }}</span>
                            @if ($dayItems->count() > 0)
                                <span style="padding:1px 6px;border-radius:9999px;background:var(--nw-accent-soft);color:var(--nw-accent);font-size:10px;">
                                    {{ $dayItems->count() }}
                                </span>
                            @endif
                        </div>

                        <div style="display:flex;flex-direction:column;gap:4px;overflow-y:auto;">
                            @foreach ($dayItems as $appt)
                                @php
                                    $catBg = match ($appt->category ?? 'viewing') {
                                        'consultation' => 'rgba(37, 99, 235, 0.12)',
                                        'internal' => 'rgba(100, 116, 139, 0.14)',
                                        default => 'rgba(209, 1, 1, 0.10)',
                                    };
                                    $catText = match ($appt->category ?? 'viewing') {
                                        'consultation' => '#1D4ED8',
                                        'internal' => '#475569',
                                        default => '#B91C1C',
                                    };
                                @endphp
                                <a
                                    href="{{ \App\Filament\Resources\Appointments\AppointmentResource::getUrl('edit', ['record' => $appt->id]) }}"
                                    style="display:block;padding:4px 6px;border-radius:7px;background:{{ $catBg }};color:{{ $catText }};font-size:10.5px;font-weight:600;text-decoration:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"
                                    title="{{ $appt->appointment_time }} · {{ $appt->user?->name }} · {{ $appt->location }}"
                                >
                                    {{ $appt->appointment_time }} · {{ $appt->user?->name ?? $appt->booking_reference }}
                                </a>
                            @endforeach
                        </div>
                    </div>
                @endforeach
            </div>
        @endif
    </div>
</x-filament-panels::page>
