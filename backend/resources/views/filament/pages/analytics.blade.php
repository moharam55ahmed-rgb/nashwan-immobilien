<x-filament-panels::page>
    {{-- Top Filter & Privacy Notice Banner --}}
    <div style="border-radius: 20px; border: 1px solid var(--nw-border); background-color: var(--nw-card); padding: 1.35rem 1.5rem; box-shadow: 0 2px 10px rgba(0, 0, 0, 0.025);">
        <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem;">
            <div>
                <h3 style="font-size: 15px; font-weight: 700; color: var(--nw-text); display: flex; align-items: center; gap: 0.5rem; margin: 0;">
                    <span style="display: inline-block; width: 9px; height: 9px; border-radius: 9999px; background-color: #D10101; box-shadow: 0 0 0 3px rgba(209, 1, 1, 0.16);"></span>
                    Regional Brokerage Performance Dashboard
                </h3>
                <p style="font-size: 12px; color: var(--nw-text-2); margin: 0.25rem 0 0;">
                    Direct database metrics from Rhein-Neckar inquiries, client appointments, and property submissions.
                </p>
            </div>
            <div style="display: flex; align-items: center; gap: 0.5rem; font-size: 12px; color: var(--nw-text-2); background-color: var(--nw-bg); padding: 0.45rem 0.85rem; border-radius: 9999px; border: 1px solid var(--nw-border);">
                <svg width="15" height="15" style="width: 15px; height: 15px; color: #16A34A; flex-shrink: 0;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <span style="font-weight: 600;">GDPR Compliant · 100% First-Party Data</span>
            </div>
        </div>
    </div>

    {{-- Conversion & Pipeline KPI Cards --}}
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1.25rem; margin-top: 0.25rem;">
        <div style="border-radius: 18px; border: 1px solid var(--nw-border); background-color: var(--nw-card); padding: 1.25rem 1.35rem;">
            <span style="font-size: 11px; font-weight: 700; color: var(--nw-muted); text-transform: uppercase; letter-spacing: 0.06em;">Active Inventory</span>
            <div style="display: flex; align-items: baseline; justify-content: space-between; margin-top: 0.5rem;">
                <span style="font-size: 1.85rem; font-weight: 800; color: var(--nw-text);">{{ $activeProperties }}</span>
                <span style="font-size: 12px; color: var(--nw-muted); font-weight: 600;">of {{ $totalProperties }} Total</span>
            </div>
            <div style="margin-top: 0.75rem; display: flex; align-items: center; gap: 0.5rem; font-size: 11.5px;">
                <span style="padding: 2px 8px; border-radius: 6px; background-color: rgba(209, 1, 1, 0.12); color: #D10101; font-weight: 600;">{{ $buyProperties }} For Sale</span>
                <span style="padding: 2px 8px; border-radius: 6px; background-color: rgba(2, 132, 199, 0.12); color: #0284C7; font-weight: 600;">{{ $rentProperties }} To Rent</span>
            </div>
        </div>

        <div style="border-radius: 18px; border: 1px solid var(--nw-border); background-color: var(--nw-card); padding: 1.25rem 1.35rem;">
            <span style="font-size: 11px; font-weight: 700; color: var(--nw-muted); text-transform: uppercase; letter-spacing: 0.06em;">Valuation Inquiries</span>
            <div style="display: flex; align-items: baseline; justify-content: space-between; margin-top: 0.5rem;">
                <span style="font-size: 1.85rem; font-weight: 800; color: var(--nw-text);">{{ $valuationRequests }}</span>
                <span style="font-size: 12px; color: #16A34A; font-weight: 600;">{{ $completedValuations }} Completed</span>
            </div>
            <div style="margin-top: 0.75rem; font-size: 11.5px; color: var(--nw-text-2);">
                <span style="color: #D97706; font-weight: 700;">{{ $pendingValuations }}</span> pending manual review
            </div>
        </div>

        <div style="border-radius: 18px; border: 1px solid var(--nw-border); background-color: var(--nw-card); padding: 1.25rem 1.35rem;">
            <span style="font-size: 11px; font-weight: 700; color: var(--nw-muted); text-transform: uppercase; letter-spacing: 0.06em;">Viewing Conversion</span>
            <div style="display: flex; align-items: baseline; justify-content: space-between; margin-top: 0.5rem;">
                <span style="font-size: 1.85rem; font-weight: 800; color: var(--nw-text);">{{ $appointmentConversionRate }}%</span>
                <span style="font-size: 12px; color: var(--nw-muted); font-weight: 600;">{{ $completedAppointments }}/{{ $totalAppointments }}</span>
            </div>
            <div style="width: 100%; background-color: var(--nw-bg); border-radius: 9999px; height: 6px; margin-top: 0.85rem; overflow: hidden;">
                <div style="background-color: #D10101; height: 6px; border-radius: 9999px; width: {{ min(100, max(5, $appointmentConversionRate)) }}%;"></div>
            </div>
        </div>

        <div style="border-radius: 18px; border: 1px solid var(--nw-border); background-color: var(--nw-card); padding: 1.25rem 1.35rem;">
            <span style="font-size: 11px; font-weight: 700; color: var(--nw-muted); text-transform: uppercase; letter-spacing: 0.06em;">Exposé Engagement</span>
            <div style="display: flex; align-items: baseline; justify-content: space-between; margin-top: 0.5rem;">
                <span style="font-size: 1.85rem; font-weight: 800; color: var(--nw-text);">{{ $exposeUnlockRate }}%</span>
                <span style="font-size: 12px; color: var(--nw-muted); font-weight: 600;">{{ $unlockedExposes }}/{{ $totalExposes }}</span>
            </div>
            <div style="width: 100%; background-color: var(--nw-bg); border-radius: 9999px; height: 6px; margin-top: 0.85rem; overflow: hidden;">
                <div style="background-color: #16A34A; height: 6px; border-radius: 9999px; width: {{ min(100, max(5, $exposeUnlockRate)) }}%;"></div>
            </div>
        </div>
    </div>
</x-filament-panels::page>
