@php
    $locale = app()->getLocale();
    $t = fn (string $de, string $en, string $ar): string => match ($locale) {
        'ar' => $ar,
        'en' => $en,
        default => $de,
    };
@endphp
<x-filament-widgets::widget>
    <div class="quick-actions-card" style="border-radius: 1rem; border: 1px solid var(--nw-border); background-color: var(--nw-card); padding: 1.25rem; box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.02);">
    <div style="display: flex; align-items: center; justify-content: space-between; padding-bottom: 0.75rem; border-bottom: 1px solid var(--nw-border);" class="quick-actions-header">
        <div style="display: flex; align-items: center; gap: 0.625rem;">
            <span style="width: 8px; height: 8px; min-width: 8px; min-height: 8px; border-radius: 9999px; background-color: #D10101; display: inline-block;"></span>
            <h3 style="font-size: 14px; font-weight: 700; color: var(--nw-text); margin: 0;" class="quick-actions-title">{{ __('admin.widgets.quick_actions') }}</h3>
        </div>
        <span style="font-size: 12px; color: var(--nw-muted);" class="quick-actions-desc">{{ $t('Häufig genutzte Verwaltungsaufgaben', 'Frequently used administrative tasks', 'المهام الإدارية الأكثر استخداماً') }}</span>
    </div>

    <div class="quick-actions-grid" style="display: grid; gap: 0.75rem; margin-top: 0.875rem;">
        {{-- Action 1: Add Property --}}
        <a href="/admin/properties/create" class="quick-action-item" style="display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem; border-radius: 0.75rem; border: 1px solid var(--nw-border); background-color: var(--nw-card); text-decoration: none; transition: all 0.15s ease;">
            <div style="width: 36px; height: 36px; min-width: 36px; min-height: 36px; max-width: 36px; max-height: 36px; border-radius: 10px; background-color: #FFF1F1; color: #D10101; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" style="width: 18px !important; height: 18px !important; min-width: 18px !important; min-height: 18px !important; max-width: 18px !important; max-height: 18px !important; display: block;">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/>
                </svg>
            </div>
            <div style="display: flex; flex-direction: column; min-width: 0;">
                <span class="quick-action-label" style="font-size: 13px; font-weight: 700; color: var(--nw-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">{{ __('admin.widgets.add_property') }}</span>
                <span class="quick-action-sublabel" style="font-size: 11px; color: var(--nw-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">{{ $t('Neues Objekt anlegen', 'Create new listing', 'إضافة عقار جديد') }}</span>
            </div>
        </a>

        {{-- Action 2: Review Valuations --}}
        <a href="/admin/valuation-requests" class="quick-action-item" style="display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem; border-radius: 0.75rem; border: 1px solid var(--nw-border); background-color: var(--nw-card); text-decoration: none; transition: all 0.15s ease;">
            <div style="width: 36px; height: 36px; min-width: 36px; min-height: 36px; max-width: 36px; max-height: 36px; border-radius: 10px; background-color: #DCFCE7; color: #16A34A; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" style="width: 18px !important; height: 18px !important; min-width: 18px !important; min-height: 18px !important; max-width: 18px !important; max-height: 18px !important; display: block;">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"/>
                </svg>
            </div>
            <div style="display: flex; flex-direction: column; min-width: 0;">
                <span class="quick-action-label" style="font-size: 13px; font-weight: 700; color: var(--nw-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">{{ __('admin.widgets.view_valuations') }}</span>
                <span class="quick-action-sublabel" style="font-size: 11px; color: var(--nw-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">{{ $t('Kundenanfragen prüfen', 'Client submissions', 'طلبات التقييم الواردة') }}</span>
            </div>
        </a>

        {{-- Action 3: Edit Pages --}}
        <a href="/admin/pages" class="quick-action-item" style="display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem; border-radius: 0.75rem; border: 1px solid var(--nw-border); background-color: var(--nw-card); text-decoration: none; transition: all 0.15s ease;">
            <div style="width: 36px; height: 36px; min-width: 36px; min-height: 36px; max-width: 36px; max-height: 36px; border-radius: 10px; background-color: #FEF3C7; color: #D97706; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" style="width: 18px !important; height: 18px !important; min-width: 18px !important; min-height: 18px !important; max-width: 18px !important; max-height: 18px !important; display: block;">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                </svg>
            </div>
            <div style="display: flex; flex-direction: column; min-width: 0;">
                <span class="quick-action-label" style="font-size: 13px; font-weight: 700; color: var(--nw-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">{{ __('admin.widgets.manage_pages') }}</span>
                <span class="quick-action-sublabel" style="font-size: 11px; color: var(--nw-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">{{ $t('CMS-Abschnitte bearbeiten', 'CMS sections', 'أقسام نظام المحتوى') }}</span>
            </div>
        </a>

        {{-- Action 4: View Analytics --}}
        <a href="/admin/analytics" class="quick-action-item" style="display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem; border-radius: 0.75rem; border: 1px solid var(--nw-border); background-color: var(--nw-card); text-decoration: none; transition: all 0.15s ease;">
            <div style="width: 36px; height: 36px; min-width: 36px; min-height: 36px; max-width: 36px; max-height: 36px; border-radius: 10px; background-color: #E0F2FE; color: #0284C7; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" style="width: 18px !important; height: 18px !important; min-width: 18px !important; min-height: 18px !important; max-width: 18px !important; max-height: 18px !important; display: block;">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
                </svg>
            </div>
            <div style="display: flex; flex-direction: column; min-width: 0;">
                <span class="quick-action-label" style="font-size: 13px; font-weight: 700; color: var(--nw-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">{{ __('admin.pages.analytics') }}</span>
                <span class="quick-action-sublabel" style="font-size: 11px; color: var(--nw-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">{{ $t('Kennzahlen & Berichte', 'Performance BI', 'التقارير والأداء') }}</span>
            </div>
        </a>
    </div>
</div>
</x-filament-widgets::widget>
