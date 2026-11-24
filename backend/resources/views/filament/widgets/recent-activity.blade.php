<div class="rounded-2xl border border-[#E5E3E0] bg-white p-5 shadow-sm">
    <div class="flex items-center justify-between pb-3 border-b border-[#E5E3E0]">
        <div class="flex items-center gap-2.5">
            <span class="w-2.5 h-2.5 rounded-full bg-[#16A34A]"></span>
            <h3 class="text-sm font-bold text-[#1C1C1C]">Live Client Activity Feed</h3>
        </div>
        <span class="text-xs text-[#8E8B85]">Real-time submissions from Portal & Website</span>
    </div>

    <div class="divide-y divide-[#E5E3E0]/60 mt-2">
        @forelse($activities as $act)
            <div class="py-3 flex items-center justify-between gap-4">
                <div class="flex items-center gap-3">
                    <div class="w-9 h-9 rounded-xl {{ $act['icon_color'] }} flex items-center justify-center font-bold text-xs shrink-0">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                    </div>
                    <div class="flex flex-col">
                        <div class="flex items-center gap-2">
                            <span class="text-xs font-bold text-[#1C1C1C]">{{ $act['title'] }}</span>
                            <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#F8F7F5] text-[#6E6B68] border border-[#E5E3E0]">
                                {{ str_replace('_', ' ', $act['status']) }}
                            </span>
                        </div>
                        <span class="text-[11px] text-[#6E6B68]">{{ $act['subtitle'] }}</span>
                    </div>
                </div>

                <div class="flex items-center gap-3 shrink-0">
                    <span class="text-[11px] text-[#8E8B85]">{{ $act['time'] }}</span>
                    <a href="{{ $act['link'] }}" class="text-xs font-semibold text-[#D10101] hover:underline">
                        Review →
                    </a>
                </div>
            </div>
        @empty
            <div class="py-6 text-center text-xs text-[#8E8B85]">
                No recent activity logged.
            </div>
        @endforelse
    </div>
</div>
