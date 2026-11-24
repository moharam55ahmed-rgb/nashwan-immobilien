<div class="hidden md:flex items-center gap-4 pl-4 border-l border-[#E5E3E0] my-auto">
    <div class="flex flex-col">
        <span class="text-[10px] font-bold uppercase tracking-wider text-[#8E8B85] leading-none">
            ADMIN PORTAL
        </span>
        <h2 class="text-sm font-bold text-[#1C1C1C] leading-normal mt-0.5">
            Welcome back, {{ auth()->user()?->name ?? 'Administrator' }}
        </h2>
    </div>
    <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase bg-[#FFF1F1] text-[#D10101] border border-[#D10101]/25">
        {{ auth()->user()?->role ? str_replace('_', ' ', auth()->user()->role) : 'Super Admin' }}
    </span>
</div>
