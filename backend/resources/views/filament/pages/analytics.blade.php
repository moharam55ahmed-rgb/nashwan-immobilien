<x-filament-panels::page>
    {{-- Top Filter & Privacy Notice Banner --}}
    <div class="rounded-2xl border border-neutral-800 bg-[#141414] p-5 shadow-lg">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
                <h3 class="text-base font-semibold text-white flex items-center gap-2">
                    <span class="inline-block w-2.5 h-2.5 rounded-full bg-[#D10101]"></span>
                    Regional Brokerage Performance Dashboard
                </h3>
                <p class="text-xs text-neutral-400 mt-1">
                    Direct database metrics from Rhein-Neckar inquiries, client appointments, and property submissions.
                </p>
            </div>
            <div class="flex items-center gap-2 text-xs text-neutral-400 bg-neutral-900 px-3 py-1.5 rounded-xl border border-neutral-800">
                <svg class="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <span>GDPR Compliant · 100% First-Party Data</span>
            </div>
        </div>
    </div>

    {{-- Conversion & Pipeline KPI Cards --}}
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-2">
        <div class="rounded-2xl border border-neutral-800 bg-[#161616] p-5">
            <span class="text-xs font-semibold text-neutral-400 uppercase tracking-wider">Active Inventory</span>
            <div class="flex items-baseline justify-between mt-2">
                <span class="text-3xl font-bold text-white">{{ $activeProperties }}</span>
                <span class="text-xs text-neutral-400 font-medium">of {{ $totalProperties }} Total</span>
            </div>
            <div class="mt-3 flex items-center gap-2 text-xs">
                <span class="px-2 py-0.5 rounded bg-red-950/60 text-red-400 font-medium">{{ $buyProperties }} For Sale</span>
                <span class="px-2 py-0.5 rounded bg-sky-950/60 text-sky-400 font-medium">{{ $rentProperties }} To Rent</span>
            </div>
        </div>

        <div class="rounded-2xl border border-neutral-800 bg-[#161616] p-5">
            <span class="text-xs font-semibold text-neutral-400 uppercase tracking-wider">Valuation Inquiries</span>
            <div class="flex items-baseline justify-between mt-2">
                <span class="text-3xl font-bold text-white">{{ $valuationRequests }}</span>
                <span class="text-xs text-emerald-400 font-medium">{{ $completedValuations }} Completed</span>
            </div>
            <div class="mt-3 text-xs text-neutral-400">
                <span class="text-amber-400 font-medium">{{ $pendingValuations }}</span> pending manual review
            </div>
        </div>

        <div class="rounded-2xl border border-neutral-800 bg-[#161616] p-5">
            <span class="text-xs font-semibold text-neutral-400 uppercase tracking-wider">Viewing Conversion</span>
            <div class="flex items-baseline justify-between mt-2">
                <span class="text-3xl font-bold text-white">{{ $appointmentConversionRate }}%</span>
                <span class="text-xs text-neutral-400">{{ $completedAppointments }}/{{ $totalAppointments }}</span>
            </div>
            <div class="w-full bg-neutral-800 rounded-full h-1.5 mt-3 overflow-hidden">
                <div class="bg-[#D10101] h-1.5 rounded-full" style="width: {{ min(100, max(5, $appointmentConversionRate)) }}%"></div>
            </div>
        </div>

        <div class="rounded-2xl border border-neutral-800 bg-[#161616] p-5">
            <span class="text-xs font-semibold text-neutral-400 uppercase tracking-wider">Exposé Engagement</span>
            <div class="flex items-baseline justify-between mt-2">
                <span class="text-3xl font-bold text-white">{{ $exposeUnlockRate }}%</span>
                <span class="text-xs text-neutral-400">{{ $unlockedExposes }}/{{ $totalExposes }}</span>
            </div>
            <div class="w-full bg-neutral-800 rounded-full h-1.5 mt-3 overflow-hidden">
                <div class="bg-emerald-500 h-1.5 rounded-full" style="width: {{ min(100, max(5, $exposeUnlockRate)) }}%"></div>
            </div>
        </div>
    </div>
</x-filament-panels::page>
