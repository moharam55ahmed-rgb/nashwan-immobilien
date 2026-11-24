# NASHWAN IMMOBILIEN — BUSINESS ANALYTICS & INTELLIGENCE MODULE

**Date:** November 2026  
**Module:** Filament Admin Analytics Page (`/admin/analytics`)  
**Design Standard:** Dark Charcoal (`#141414`), Brand Red (`#D10101`), Emerald & Amber indicators.

---

## 1. Architecture & Privacy Principles

The Analytics module provides business intelligence for the Nashwan & Partner real estate brokerage without relying on invasive third-party tracking scripts, complying strictly with GDPR and German DSGVO regulations:
- **100% First-Party Data:** All metrics are computed directly from the local MySQL relational tables.
- **No Third-Party Cookies:** Zero tracking pixels, third-party analytics cookies, or external CDN scripts.
- **Real-Time Database Queries:** Aggregate queries update dynamically with every client inquiry or viewing booked.

---

## 2. Key Metrics & Business Intelligence

### 1. Active Inventory & Portfolio Distribution
- Total properties in database vs active/published listings.
- Breakdown of listings for Sale (Kauf) vs Rent (Miete).
- Visual doughnut distribution of property categories (House, Apartment, Villa, Plot, Commercial).

### 2. Valuation Inquiries & Pipeline
- Total valuation requests received.
- Real-time tally of completed valuation reports vs pending manual assessments.

### 3. Client Viewing Conversion Rate
- Total appointments scheduled vs completed viewings.
- Calculated conversion percentage: \(\frac{\text{Completed Viewings}}{\text{Total Scheduled}} \times 100\%\).

### 4. Exposé Engagement & Signature Unlock Rate
- Total exposé requests across properties A through F.
- Percentage of unlocked/available exposés: \(\frac{\text{Unlocked Exposés}}{\text{Total Requested}} \times 100\%\).

---

## 3. Access & Navigation

- **URL:** `http://localhost:8000/admin/analytics`
- **Navigation Group:** `Analytics & Reports` (positioned directly below `Overview`)
- **Permissions:** Restricted to authenticated administrative staff (`admin` / `super_admin`).
