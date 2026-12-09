@php
    $currentLocale = app()->getLocale();
@endphp
<div style="display: flex; align-items: center; gap: 0.75rem; padding-inline-start: 1rem; border-inline-start: 1px solid var(--nw-border); height: 42px; margin-top: auto; margin-bottom: auto;" class="topbar-header-container">
    <div style="display: flex; flex-direction: column; line-height: 1.2;">
        <span style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: var(--nw-muted);" class="topbar-portal-label">
            {{ __('admin.topbar.portal_label') }}
        </span>
        <h2 style="font-size: 14px; font-weight: 700; color: var(--nw-text); margin: 0; padding: 0;" class="topbar-user-greeting">
            {{ __('admin.topbar.welcome_back', ['name' => auth()->user()?->name ?? __('admin.topbar.administrator')]) }}
        </h2>
    </div>

    <!-- Role Badge -->
    <span class="topbar-role-badge" style="padding: 2px 10px; border-radius: 9999px; font-size: 10px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; background-color: #FFF1F1; color: #D10101; border: 1px solid rgba(209, 1, 1, 0.25); white-space: nowrap;">
        {{ auth()->user()?->role ? str_replace('_', ' ', auth()->user()->role) : 'Super Admin' }}
    </span>

    <!-- Back to Website Link -->
    <a
        href="{{ config('app.frontend_url', 'https://nashwan.nodeteam.site') }}"
        target="_blank"
        rel="noopener noreferrer"
        style="display: inline-flex; align-items: center; gap: 6px; padding: 5px 12px; border-radius: 9999px; font-size: 12px; font-weight: 600; color: var(--nw-text); background-color: transparent; border: 1px solid var(--nw-border); text-decoration: none; white-space: nowrap; transition: all 0.15s ease;"
        title="{{ __('admin.topbar.open_website') }}"
    >
        <span>&larr; {{ __('admin.topbar.back_to_website') }}</span>
    </a>

    <!-- Admin Locale Switcher (DE / EN / AR) -->
    <div style="display: inline-flex; align-items: center; gap: 2px; padding: 2px; border-radius: 9999px; border: 1px solid var(--nw-border); background-color: transparent;" aria-label="Admin language switcher">
        @foreach (['de' => 'DE', 'en' => 'EN', 'ar' => 'عربي'] as $code => $label)
            <a
                href="{{ route('admin.locale.switch', ['locale' => $code]) }}"
                style="padding: 3px 8px; border-radius: 9999px; font-size: 11px; font-weight: 700; text-decoration: none; white-space: nowrap; {{ $currentLocale === $code ? 'background-color: #D10101; color: #FFFFFF;' : 'color: var(--nw-muted);' }}"
            >
                {{ $label }}
            </a>
        @endforeach
    </div>

    <!-- Light / Dark toggle -->
    <button
        type="button"
        id="theme-toggle-btn"
        x-data
        x-on:click="$dispatch('theme-changed', $store.theme === 'dark' ? 'light' : 'dark')"
        x-bind:aria-label="$store.theme === 'dark' ? '{{ __('admin.topbar.switch_light') }}' : '{{ __('admin.topbar.switch_dark') }}'"
        x-bind:title="$store.theme === 'dark' ? '{{ __('admin.topbar.switch_light') }}' : '{{ __('admin.topbar.switch_dark') }}'"
        class="theme-toggle-button"
    >
        <svg id="theme-toggle-sun" x-show="$store.theme === 'dark'" x-cloak viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color:#F59E0B">
            <circle cx="12" cy="12" r="5"></circle>
            <line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line>
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
            <line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line>
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
        </svg>
        <svg id="theme-toggle-moon" x-show="$store.theme !== 'dark'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
        </svg>
    </button>
</div>
