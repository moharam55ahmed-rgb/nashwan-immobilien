<style>
    /* ==========================================================================
       Nashwan Immobilien — Filament admin theme (single source of truth)

       - All colours are CSS variables. Light values live on :root, dark values on
         `.dark`. The `.dark` class is managed ONLY by Filament's own theme
         mechanism (localStorage `filament:theme:mode` + Alpine `theme` store).
       - Custom rules are unlayered, so they beat Filament's layered CSS without
         needing `!important` (a few exceptions are noted inline).
       - Layout is never fixed with overflow-x:hidden; containers use min-width:0.
       ========================================================================== */

    :root {
        --nw-sidebar-w: 17rem;
        --nw-gap: 1.5rem;
        --nw-accent: #D10101;
        --nw-accent-soft: #FFF1F1;
        --nw-bg: #F8F7F5;
        --nw-chrome: #FFFFFF;
        --nw-card: #FFFFFF;
        --nw-input: #FFFFFF;
        --nw-text: #1C1C1C;
        --nw-text-2: #6E6B68;
        --nw-muted: #8E8B85;
        --nw-border: #E5E3E0;
        --nw-border-soft: #F0EFEF;
        --nw-hover: #F8F7F5;
        --nw-scroll-thumb: #D1D0CE;
    }

    .dark {
        --nw-accent-soft: #331414;
        --nw-bg: #121214;
        --nw-chrome: #18181B;
        --nw-card: #1E1E22;
        --nw-input: #24242A;
        --nw-text: #F4F4F5;
        --nw-text-2: #A1A1AA;
        --nw-muted: #71717A;
        --nw-border: #2C2C32;
        --nw-border-soft: #26262C;
        --nw-hover: #25252C;
        --nw-scroll-thumb: #383842;
    }

    *, *::before, *::after { box-sizing: border-box; }

    html.fi, body.fi-body, .fi-layout {
        background-color: var(--nw-bg);
        color: var(--nw-text);
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }

    /* ---------- Icon sizing safety ---------- */
    .fi-sidebar-item-icon,
    .fi-topbar svg,
    .fi-sidebar-item-btn svg {
        width: 1.125rem;
        height: 1.125rem;
        flex-shrink: 0;
    }
    .fi-wi-stats-overview-stat-description-icon { width: 1rem; height: 1rem; flex-shrink: 0; }
    .fi-btn svg, .fi-icon-btn svg, .fi-ta-icon-item svg, .fi-badge svg, .fi-tabs-item svg {
        max-width: 1.25rem;
        max-height: 1.25rem;
        flex-shrink: 0;
    }

    /* ---------- Brand logo ---------- */
    .fi-logo img { height: 38px; width: auto; max-width: 175px; object-fit: contain; }
    @media (min-width: 1024px) {
        .fi-topbar .fi-logo,
        .fi-topbar-start > a { display: none; }
    }

    /* ==========================================================================
       Layout: fixed sidebar (desktop) + content that starts after it
       When collapsed (.fi-sidebar:not(.fi-sidebar-open)), sidebar shrinks to 4.5rem
       ========================================================================== */
    @media (min-width: 1024px) {
        .fi-sidebar {
            position: fixed;
            top: 0;
            bottom: 0;
            inset-inline-start: 0;
            width: 4.5rem;
            height: 100vh;
            z-index: 30;
            display: flex;
            flex-direction: column;
            transition: width 200ms ease;
        }
        .fi-sidebar.fi-sidebar-open {
            width: var(--nw-sidebar-w);
        }
        .fi-sidebar-header-ctn {
            display: block !important;
            flex-shrink: 0;
        }
        .fi-sidebar-header {
            display: flex !important;
            align-items: center;
            justify-content: center;
            height: 4.75rem;
        }
        .fi-sidebar.fi-sidebar-open .fi-sidebar-header {
            justify-content: flex-start;
        }
        .fi-sidebar-nav {
            flex: 1 1 0%;
            overflow-y: auto;
        }
        .fi-main-ctn {
            margin-inline-start: 4.5rem;
            width: calc(100% - 4.5rem);
            max-width: calc(100% - 4.5rem);
            min-width: 0;
            transition: margin-inline-start 200ms ease, width 200ms ease, max-width 200ms ease;
        }
        .fi-main-ctn.fi-main-ctn-sidebar-open {
            margin-inline-start: var(--nw-sidebar-w);
            width: calc(100% - var(--nw-sidebar-w));
            max-width: calc(100% - var(--nw-sidebar-w));
        }
        .fi-main { padding: 2rem; }
    }
    @media (max-width: 1023px) {
        .fi-main { padding: 1.25rem 1rem; }
    }
    .fi-main { width: 100%; max-width: 100%; min-width: 0; background: transparent; }

    /* Content column: Filament's own grid decides widget placement. */
    .fi-page { max-width: 1536px; margin-inline: auto; min-width: 0; }
    .fi-page-content, .fi-page-main { min-width: 0; }
    .fi-page-content { gap: var(--nw-gap); }
    .fi-grid { gap: var(--nw-gap); }

    /* ---------- Sidebar ---------- */
    .fi-sidebar {
        background-color: var(--nw-chrome);
        border-inline-end: 1px solid var(--nw-border);
        box-shadow: none;
    }
    .fi-sidebar-header {
        background-color: var(--nw-chrome);
        border-bottom: 1px solid var(--nw-border);
        height: 4.75rem;
        padding-inline: 1.25rem;
        box-shadow: none;
    }
    .fi-sidebar-nav {
        scrollbar-width: none;
        -ms-overflow-style: none;
        padding-block: 0.25rem;
    }
    .fi-sidebar-nav::-webkit-scrollbar { display: none; }
    .fi-sidebar-group { margin-bottom: 0.25rem; }
    .fi-sidebar-group-label {
        font-size: 10px;
        font-weight: 700;
        color: var(--nw-muted);
        text-transform: uppercase;
        letter-spacing: 0.08em;
    }
    .fi-sidebar-item-btn {
        color: var(--nw-text-2);
        border-radius: 10px;
        font-size: 13px;
        font-weight: 500;
        min-height: 36px;
        transition: background-color 200ms ease, color 200ms ease;
    }
    .fi-sidebar-item-btn svg { color: var(--nw-muted); }
    .fi-sidebar-item-btn:hover { background-color: var(--nw-accent-soft); color: var(--nw-accent); }
    .fi-sidebar-item-btn:hover svg { color: var(--nw-accent); }
    .fi-sidebar-item.fi-active > .fi-sidebar-item-btn {
        background-color: var(--nw-accent-soft);
        color: var(--nw-accent);
        font-weight: 600;
    }
    .fi-sidebar-item.fi-active > .fi-sidebar-item-btn svg,
    .fi-sidebar-item.fi-active > .fi-sidebar-item-btn .fi-sidebar-item-label { color: var(--nw-accent); }
    .dark .fi-sidebar-item-btn:hover,
    .dark .fi-sidebar-item.fi-active > .fi-sidebar-item-btn,
    .dark .fi-sidebar-item.fi-active > .fi-sidebar-item-btn svg { color: #FF4D4D; }
    .dark .fi-sidebar-item-btn:hover svg { color: #FF4D4D; }

    .fi-sidebar-assistance {
        padding: 0.75rem 0.875rem;
        margin: 0.5rem;
        border-radius: 0.75rem;
        background-color: var(--nw-bg);
        border: 1px solid var(--nw-border);
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        font-size: 11.5px;
    }
    .fi-sidebar-assistance svg { width: 13px; height: 13px; flex-shrink: 0; }

    /* ---------- Topbar ---------- */
    .fi-topbar-ctn { width: 100%; }
    .fi-topbar {
        background-color: var(--nw-chrome);
        border-bottom: 1px solid var(--nw-border);
        box-shadow: none;
        height: 4.75rem;
        position: sticky;
        top: 0;
        z-index: 20;
    }
    @media (min-width: 1024px) {
        .fi-topbar {
            margin-inline-start: var(--nw-sidebar-w);
            width: calc(100% - var(--nw-sidebar-w));
            transition: margin-inline-start 200ms ease, width 200ms ease;
        }
        body:has(.fi-sidebar:not(.fi-sidebar-open)) .fi-topbar {
            margin-inline-start: 4.5rem;
            width: calc(100% - 4.5rem);
        }
    }
    .topbar-header-container { border-inline-start-color: var(--nw-border) !important; }
    .nw-ltr-num, [dir="ltr"] { unicode-bidi: isolate; }
    html[dir="rtl"] body, html[dir="rtl"] .fi-layout { overflow-x: clip; }
    .topbar-role-badge {
        background-color: var(--nw-accent-soft) !important;
        color: var(--nw-accent);
    }
    .dark .topbar-role-badge { color: #FF4D4D; border-color: rgba(209, 1, 1, 0.4) !important; }

    .theme-toggle-button {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 34px;
        height: 34px;
        border-radius: 9999px;
        border: 1px solid var(--nw-border);
        background: var(--nw-card);
        color: var(--nw-text-2);
        cursor: pointer;
        margin-left: 0.25rem;
        transition: background-color 0.2s ease, border-color 0.2s ease;
    }
    .theme-toggle-button:hover { border-color: var(--nw-accent); }
    .theme-toggle-button svg { width: 16px; height: 16px; }

    /* ==========================================================================
       Cards, sections, widgets
       ========================================================================== */
    /* Only contained sections are cards; not-contained sections (e.g. the KPI
       grid wrapper) stay transparent so the KPI cards sit directly on the page. */
    .fi-section:not(.fi-section-not-contained),
    .fi-ta-ctn,
    .quick-actions-card {
        background-color: var(--nw-card);
        border: 1px solid var(--nw-border);
        border-radius: 20px;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.02);
        min-width: 0;
    }
    .dark .fi-section:not(.fi-section-not-contained),
    .dark .fi-ta-ctn,
    .dark .quick-actions-card { box-shadow: none; }

    .fi-header-heading, .fi-section-header-heading {
        color: var(--nw-text);
        font-weight: 700;
        letter-spacing: -0.02em;
    }

    /* ---------- KPI cards (grid columns come from StatsOverview::$columns) ---------- */
    .fi-wi-stats-overview-stat {
        background-color: var(--nw-card);
        border: 1px solid var(--nw-border);
        border-radius: 18px;
        padding: 1.35rem 1.4rem;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.025);
        min-width: 0;
        height: 100%;
        position: relative;
        overflow: hidden;
        transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
    }
    a.fi-wi-stats-overview-stat { cursor: pointer; }
    .fi-wi-stats-overview-stat:hover {
        transform: translateY(-2px);
        box-shadow: 0 10px 26px rgba(15, 23, 42, 0.07);
        border-color: rgba(209, 1, 1, 0.35);
    }
    .dark .fi-wi-stats-overview-stat { box-shadow: none; }
    .dark .fi-wi-stats-overview-stat:hover {
        box-shadow: 0 10px 24px rgba(0, 0, 0, 0.35);
        border-color: rgba(255, 77, 77, 0.45);
    }
    .fi-wi-stats-overview-stat-value {
        color: var(--nw-text);
        font-size: 1.85rem;
        font-weight: 800;
        letter-spacing: -0.03em;
        line-height: 1.2;
    }
    .fi-wi-stats-overview-stat-label {
        font-size: 0.75rem;
        font-weight: 700;
        color: var(--nw-muted);
        text-transform: uppercase;
        letter-spacing: 0.06em;
    }
    .fi-wi-stats-overview-stat-description { font-size: 11.5px; font-weight: 600; }

    /* ---------- Quick operations & Activity feed ---------- */
    .quick-actions-grid {
        display: grid;
        gap: 0.85rem;
        grid-template-columns: minmax(0, 1fr);
    }
    @media (min-width: 640px)  { .quick-actions-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    @media (min-width: 1280px) { .quick-actions-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
    .quick-action-item {
        min-width: 0;
        transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease, background-color 0.18s ease !important;
    }
    .quick-action-item:hover {
        background-color: var(--nw-hover) !important;
        border-color: rgba(209, 1, 1, 0.35) !important;
        transform: translateY(-2px);
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.05);
    }
    .quick-action-item svg { width: 18px; height: 18px; }
    .recent-activity-row:hover {
        background-color: var(--nw-hover);
    }

    /* ---------- Charts ---------- */
    .fi-wi-chart .fi-section-header {
        border-bottom: 1px solid var(--nw-border-soft);
        padding-bottom: 0.9rem;
    }
    .fi-wi-chart .fi-section-header-description {
        font-size: 12px;
        color: var(--nw-muted);
        margin-top: 2px;
    }
    .fi-wi-chart .fi-section-content {
        padding: 1.25rem 1.5rem 1.35rem;
        min-height: 300px;
        display: flex;
        flex-direction: column;
        justify-content: center;
    }
    .fi-wi-chart canvas { max-width: 100%; }

    /* ==========================================================================
       Tables: the page never scrolls sideways; the table scrolls inside its card
       ========================================================================== */
    .fi-ta-ctn { overflow: hidden; }
    .fi-ta-content-ctn {
        overflow-x: auto;
        max-width: 100%;
        -webkit-overflow-scrolling: touch;
    }
    .fi-ta-content-ctn::-webkit-scrollbar { height: 6px; }
    .fi-ta-content-ctn::-webkit-scrollbar-track { background: transparent; }
    .fi-ta-content-ctn::-webkit-scrollbar-thumb { background: var(--nw-scroll-thumb); border-radius: 9999px; }
    .fi-ta-table { background-color: var(--nw-card); }
    .fi-ta-header-cell {
        background-color: var(--nw-bg);
        border-bottom: 1px solid var(--nw-border);
        color: var(--nw-muted);
        font-size: 11px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.05em;
    }
    .fi-ta-row { border-bottom: 1px solid var(--nw-border-soft); }
    .fi-ta-row:hover { background-color: var(--nw-hover); }
    .fi-ta-cell { font-size: 0.875rem; }
    .fi-ta-actions-cell { white-space: nowrap; }

    /* ---------- Forms, modals, dropdowns ---------- */
    .fi-input-wrp {
        border: 1px solid var(--nw-border);
        border-radius: 12px;
        background-color: var(--nw-input);
        box-shadow: none;
    }
    .fi-input-wrp:focus-within { border-color: var(--nw-accent); box-shadow: 0 0 0 2px rgba(209, 1, 1, 0.12); }
    .fi-modal-window, .fi-slide-over-window, .fi-dropdown-panel {
        background-color: var(--nw-card);
        border: 1px solid var(--nw-border);
        color: var(--nw-text);
    }
    .fi-modal-window { max-width: min(calc(100vw - 2rem), 56rem); }

    /* ---------- Buttons ---------- */
    .fi-btn.fi-color-primary { border-radius: 9999px; font-weight: 600; }
    .fi-btn.fi-color-gray { border-radius: 9999px; font-weight: 600; }

    /* ==========================================================================
       Media library card grid
       ========================================================================== */
    .fi-resource-media-items .fi-ta-ctn { background: transparent; border: none; box-shadow: none; }
    .fi-resource-media-items .fi-ta-content-ctn { overflow: visible; }
    .fi-resource-media-items .fi-ta-table { background: transparent; display: block; width: 100%; }
    .fi-resource-media-items thead { display: none; }
    .fi-resource-media-items tbody {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 1.25rem;
        width: 100%;
    }
    @media (min-width: 640px)  { .fi-resource-media-items tbody { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
    @media (min-width: 1024px) { .fi-resource-media-items tbody { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
    @media (min-width: 1280px) { .fi-resource-media-items tbody { grid-template-columns: repeat(5, minmax(0, 1fr)); } }
    .fi-resource-media-items tr {
        display: flex;
        flex-direction: column;
        background: transparent;
        border: none;
        box-shadow: none;
        padding: 0;
    }
    .fi-resource-media-items td { display: block; padding: 0; border: none; width: 100%; }

    .media-card {
        background-color: var(--nw-card);
        border: 1px solid var(--nw-border);
        border-radius: 16px;
        padding: 0.75rem;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        overflow: hidden;
        transition: all 0.2s ease;
        cursor: pointer;
        width: 100%;
    }
    .media-card:hover { border-color: var(--nw-accent); box-shadow: 0 6px 16px rgba(209, 1, 1, 0.08); transform: translateY(-2px); }
    .media-thumbnail-box {
        width: 100%;
        height: 155px;
        border-radius: 12px;
        overflow: hidden;
        background-color: var(--nw-bg);
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 1px solid var(--nw-border-soft);
    }
    .media-thumbnail-box img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform 0.2s ease; }
    .media-card:hover .media-thumbnail-box img { transform: scale(1.04); }
    .media-folder-badge {
        position: absolute; top: 0.5rem; left: 0.5rem;
        padding: 0.15rem 0.5rem;
        font-size: 10px; font-weight: 700;
        background-color: var(--nw-card); color: var(--nw-text);
        border-radius: 6px; border: 1px solid var(--nw-border);
        text-transform: uppercase; letter-spacing: 0.04em;
    }
    .media-copy-btn {
        position: absolute; bottom: 0.5rem; right: 0.5rem;
        padding: 0.375rem;
        background-color: var(--nw-card); color: var(--nw-text-2);
        border-radius: 8px; border: 1px solid var(--nw-border);
        cursor: pointer; display: flex; align-items: center; justify-content: center;
        transition: all 0.15s ease;
    }
    .media-copy-btn:hover { background-color: var(--nw-accent); color: #FFFFFF; border-color: var(--nw-accent); }
    .media-meta-box { margin-top: 0.625rem; display: flex; flex-direction: column; flex-grow: 1; justify-content: space-between; }
    .media-title { font-size: 12.5px; font-weight: 700; color: var(--nw-text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.3; margin: 0; }
    .media-filename { font-size: 11px; color: var(--nw-muted); font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin: 0.125rem 0 0; }
    .media-footer { margin-top: 0.5rem; padding-top: 0.5rem; border-top: 1px solid var(--nw-border-soft); display: flex; align-items: center; justify-content: space-between; font-size: 11px; }
    .media-size-badge { font-weight: 600; background-color: var(--nw-bg); padding: 0.125rem 0.375rem; border-radius: 4px; color: var(--nw-text-2); }
    .media-dimensions { color: var(--nw-muted); font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 10px; }
</style>
