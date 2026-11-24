<style>
    /* ==========================================================================
       Nashwan Immobilien — Unified Client Portal Design System for Filament
       Background: #F8F7F5 | Accent: #D10101 | Text: #1C1C1C | Borders: #E5E3E0
       ========================================================================== */

    :root {
        --font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }

    body,
    .fi-body,
    .fi-main,
    .fi-layout {
        background-color: #F8F7F5 !important;
        font-family: var(--font-family) !important;
        color: #1C1C1C !important;
    }

    /* ---- 1. Sidebar Styling (Pure White, Subtle Border, Client Portal Nav) ---- */
    .fi-sidebar,
    .fi-main-sidebar,
    aside.fi-sidebar {
        background-color: #FFFFFF !important;
        border-right: 1px solid #E5E3E0 !important;
        box-shadow: none !important;
    }

    .fi-sidebar-header {
        background-color: #FFFFFF !important;
        border-bottom: 1px solid #E5E3E0 !important;
        height: 5rem !important;
    }

    .fi-sidebar-group-label,
    .fi-sidebar-group-label span {
        font-size: 11px !important;
        font-weight: 700 !important;
        color: #8E8B85 !important;
        text-transform: uppercase !important;
        letter-spacing: 0.08em !important;
    }

    /* Inactive Nav Items */
    .fi-sidebar-item-btn,
    .fi-sidebar-item a {
        color: #6E6B68 !important;
        border-radius: 12px !important;
        font-weight: 500 !important;
        transition: all 0.15s ease !important;
    }

    .fi-sidebar-item-btn:hover,
    .fi-sidebar-item a:hover {
        background-color: #F8F7F5 !important;
        color: #1C1C1C !important;
    }

    /* Active Nav Item (Matches Client Portal Red Tint #FFF1F1 + #D10101) */
    .fi-sidebar-item-active .fi-sidebar-item-btn,
    .fi-sidebar-item-active a,
    .fi-sidebar-item[aria-current="page"] a,
    .fi-sidebar-item[aria-current="page"] .fi-sidebar-item-btn {
        background-color: #FFF1F1 !important;
        color: #D10101 !important;
        font-weight: 600 !important;
        border-radius: 12px !important;
    }

    .fi-sidebar-item-active svg,
    .fi-sidebar-item[aria-current="page"] svg {
        color: #D10101 !important;
    }

    /* ---- 2. Topbar / Header (Pure White, 80px Height, Crisp Divider) ---- */
    .fi-topbar,
    header.fi-topbar {
        background-color: #FFFFFF !important;
        border-bottom: 1px solid #E5E3E0 !important;
        box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.02) !important;
        height: 5rem !important;
    }

    /* ---- 3. Cards, Sections & Widgets (White Rounded Cards) ---- */
    .fi-section,
    .fi-wi-stats-overview,
    .fi-wi-chart,
    .fi-widget,
    .fi-ta-ctn,
    .fi-section-ctn {
        background-color: #FFFFFF !important;
        border: 1px solid #E5E3E0 !important;
        border-radius: 20px !important;
        box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.02) !important;
    }

    .fi-section-header-title,
    .fi-header-heading {
        color: #1C1C1C !important;
        font-weight: 700 !important;
        letter-spacing: -0.02em !important;
    }

    /* ---- 4. Stat Overview KPI Cards ---- */
    .fi-wi-stats-overview-stat {
        background-color: #FFFFFF !important;
        border: 1px solid #E5E3E0 !important;
        border-radius: 16px !important;
        padding: 1.25rem !important;
        box-shadow: none !important;
    }

    .fi-wi-stats-overview-stat-value {
        color: #1C1C1C !important;
        font-size: 1.875rem !important;
        font-weight: 800 !important;
        letter-spacing: -0.03em !important;
    }

    .fi-wi-stats-overview-stat-label {
        font-size: 0.75rem !important;
        font-weight: 600 !important;
        color: #8E8B85 !important;
        text-transform: uppercase !important;
        letter-spacing: 0.05em !important;
    }

    /* ---- 5. Tables & Data Grids ---- */
    .fi-ta-table {
        background-color: #FFFFFF !important;
    }

    .fi-ta-header-cell {
        background-color: #F8F7F5 !important;
        border-bottom: 1px solid #E5E3E0 !important;
        color: #8E8B85 !important;
        font-size: 11px !important;
        font-weight: 700 !important;
        text-transform: uppercase !important;
        letter-spacing: 0.05em !important;
    }

    .fi-ta-row {
        border-bottom: 1px solid #F0EFEF !important;
        transition: background-color 0.15s ease !important;
    }

    .fi-ta-row:hover {
        background-color: #F8F7F5 !important;
    }

    .fi-ta-cell {
        color: #1C1C1C !important;
        font-size: 0.875rem !important;
    }

    /* ---- 6. Form Controls & Inputs ---- */
    .fi-input-wrp {
        border: 1px solid #E5E3E0 !important;
        border-radius: 12px !important;
        background-color: #FFFFFF !important;
        box-shadow: none !important;
        transition: border-color 0.15s ease, box-shadow 0.15s ease !important;
    }

    .fi-input-wrp:focus-within {
        border-color: #D10101 !important;
        box-shadow: 0 0 0 2px rgba(209, 1, 1, 0.12) !important;
    }

    input.fi-input,
    textarea.fi-input,
    select.fi-select-input {
        color: #1C1C1C !important;
        font-size: 0.875rem !important;
    }

    /* ---- 7. Buttons (Pill & Rounded Styling) ---- */
    .fi-btn-primary,
    .fi-color-primary.fi-btn {
        background-color: #D10101 !important;
        color: #FFFFFF !important;
        border-radius: 9999px !important;
        font-weight: 600 !important;
        box-shadow: 0 2px 4px rgba(209, 1, 1, 0.15) !important;
        transition: all 0.15s ease !important;
    }

    .fi-btn-primary:hover,
    .fi-color-primary.fi-btn:hover {
        background-color: #B50000 !important;
        transform: translateY(-1px) !important;
    }

    .fi-btn-secondary,
    .fi-color-gray.fi-btn {
        border: 1px solid #E5E3E0 !important;
        background-color: #FFFFFF !important;
        color: #1C1C1C !important;
        border-radius: 9999px !important;
        font-weight: 600 !important;
    }

    .fi-btn-secondary:hover,
    .fi-color-gray.fi-btn:hover {
        background-color: #F8F7F5 !important;
    }

    /* ---- 8. Badges ---- */
    .fi-badge {
        font-size: 11px !important;
        font-weight: 600 !important;
        border-radius: 9999px !important;
        padding: 0.2rem 0.6rem !important;
    }

    .fi-color-danger.fi-badge {
        background-color: #FFF1F1 !important;
        color: #D10101 !important;
        border: 1px solid rgba(209, 1, 1, 0.2) !important;
    }

    .fi-color-success.fi-badge {
        background-color: #DCFCE7 !important;
        color: #16A34A !important;
        border: 1px solid rgba(22, 163, 74, 0.25) !important;
    }

    .fi-color-gray.fi-badge {
        background-color: #F8F7F5 !important;
        color: #6E6B68 !important;
        border: 1px solid #E5E3E0 !important;
    }

    /* ---- 9. Breadcrumbs ---- */
    .fi-breadcrumbs-item-label {
        font-size: 12px !important;
        font-weight: 500 !important;
        color: #8E8B85 !important;
    }
</style>
