@php
    $locale = app()->getLocale();
    $t = fn (string $de, string $en, string $ar): string => match ($locale) {
        'ar' => $ar,
        'en' => $en,
        default => $de,
    };
@endphp
<x-filament-widgets::widget>
    <div wire:poll.15s class="recent-activity-card" style="border-radius: 20px; border: 1px solid var(--nw-border); background-color: var(--nw-card); padding: 1.35rem 1.5rem; box-shadow: 0 2px 10px rgba(0, 0, 0, 0.025);">
    <div style="display: flex; align-items: center; justify-content: space-between; padding-bottom: 0.875rem; border-bottom: 1px solid var(--nw-border);">
        <div style="display: flex; align-items: center; gap: 0.625rem;">
            <span style="width: 9px; height: 9px; min-width: 9px; min-height: 9px; border-radius: 9999px; background-color: #16A34A; box-shadow: 0 0 0 3px rgba(22, 163, 74, 0.18); display: inline-block;"></span>
            <h3 style="font-size: 14.5px; font-weight: 700; color: var(--nw-text); margin: 0;">{{ __('admin.widgets.recent_activity_heading') }}</h3>
        </div>
        <span style="font-size: 12px; color: var(--nw-muted);">{{ $t('Echtzeit-Eingänge aus Portal & Website', 'Real-time submissions from Portal & Website', 'الطلبات الواردة مباشرة من البوابة والموقع') }}</span>
    </div>

    <div style="margin-top: 0.35rem; display: flex; flex-direction: column;">
        @forelse($activities as $act)
            <a href="{{ $act['link'] }}" class="recent-activity-row" style="padding: 0.85rem 0.5rem; display: flex; align-items: center; justify-content: space-between; gap: 1rem; border-bottom: 1px solid var(--nw-border-soft); text-decoration: none; border-radius: 12px; transition: background-color 0.15s ease;">
                <div style="display: flex; align-items: center; gap: 0.875rem; min-width: 0;">
                    <div style="width: 38px; height: 38px; min-width: 38px; min-height: 38px; border-radius: 12px; background-color: {{ $act['bg'] ?? 'rgba(209,1,1,0.12)' }}; color: {{ $act['fg'] ?? '#D10101' }}; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                        @if(($act['kind'] ?? '') === 'valuation')
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:18px;height:18px;display:block;">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"/>
                            </svg>
                        @elseif(($act['kind'] ?? '') === 'property_request')
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:18px;height:18px;display:block;">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
                            </svg>
                        @elseif(($act['kind'] ?? '') === 'search')
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:18px;height:18px;display:block;">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                            </svg>
                        @elseif(($act['kind'] ?? '') === 'appointment')
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:18px;height:18px;display:block;">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                            </svg>
                        @else
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:18px;height:18px;display:block;">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                            </svg>
                        @endif
                    </div>
                    <div style="display: flex; flex-direction: column; min-width: 0; gap: 2px;">
                        <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
                            <span style="font-size: 13px; font-weight: 700; color: var(--nw-text);">{{ $act['title'] }}</span>
                            <span style="padding: 1px 8px; border-radius: 9999px; font-size: 10px; font-weight: 700; background-color: {{ $act['bg'] ?? 'var(--nw-bg)' }}; color: {{ $act['fg'] ?? 'var(--nw-text-2)' }}; text-transform: uppercase; letter-spacing: 0.04em;">
                                {{ $act['status_label'] ?? (__("admin.statuses.{$act['status']}") !== "admin.statuses.{$act['status']}" ? __("admin.statuses.{$act['status']}") : str_replace('_', ' ', $act['status'])) }}
                            </span>
                        </div>
                        <span style="font-size: 11.5px; color: var(--nw-text-2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">{{ $act['subtitle'] }}</span>
                    </div>
                </div>

                <div style="display: flex; align-items: center; gap: 0.875rem; flex-shrink: 0;">
                    <span style="font-size: 11px; color: var(--nw-muted);">{{ $act['time'] }}</span>
                    <span style="font-size: 12px; font-weight: 700; color: #D10101; padding: 4px 10px; border-radius: 9999px; background-color: var(--nw-accent-soft);">
                        {{ $t('Öffnen →', 'Open →', 'فتح ←') }}
                    </span>
                </div>
            </a>
        @empty
            <div style="padding: 1.5rem 0; text-align: center; font-size: 12px; color: var(--nw-muted);">
                {{ $t('Keine aktuellen Aktivitäten vorhanden.', 'No recent activity logged.', 'لا توجد أنشطة حديثة.') }}
            </div>
        @endforelse
    </div>
</div>
</x-filament-widgets::widget>
