# Diagnostic Report: Property Synchronization & CMS Data Flow

**Date:** November 24, 2026  
**Investigator:** Antigravity Autonomous Agent  
**Status:** Root Cause Identified & Solution Designed

---

## 1. Problem Statement
When a new property is created and published in the Filament Admin Dashboard (`http://localhost:8000/admin/properties`), it appears in the backend database but fails to appear on the public Next.js frontend (`/properties` or `/`).

---

## 2. Root Cause Analysis (Tracing the Data Pipeline)

We traced the complete end-to-end data pipeline from Filament to Next.js:

```
Filament Property Form
  │ (Saves to DB)
  ▼
SQLite / MySQL Database (`properties` table)
  │ (Exposed by Laravel API)
  ▼
Laravel API Endpoint (`/api/v1/properties`)
  │
  ╳ [DISCONNECT #1: Next.js Frontend bypassed the API completely!]
  ▼
Next.js Frontend Components (`src/app/properties/page.tsx`, `FeaturedProperties.tsx`, `[slug]/page.tsx`)
  │
  └── Statically imported `@/data/properties.ts` (mock array `ALL_PROPERTIES`)!
```

### Detailed Root Causes Found:

### Disconnect 1: Hardcoded Mock Data in Next.js
- In `src/app/properties/page.tsx`:
  - Line 20: `import { ALL_PROPERTIES, Property } from "@/data/properties";`
  - Line 37: `const filteredProperties = ALL_PROPERTIES.filter((p) => ...)`
  - The component never made an HTTP fetch to `http://localhost:8000/api/v1/properties`!
- In `src/components/home/FeaturedProperties.tsx`:
  - Line 7: `import { ALL_PROPERTIES } from "@/data/properties";`
  - Line 13: `const properties = ALL_PROPERTIES.slice(0, 3);`
  - It also ignored the API and displayed only the 3 hardcoded sample properties!
- In `src/app/properties/[slug]/page.tsx`:
  - Line 30: `import { ALL_PROPERTIES, getPropertyBySlug, Property } from "@/data/properties";`
  - It queried `getPropertyBySlug(slug)` against the static array, failing to resolve newly created database properties.

### Disconnect 2: Case Mismatch in Transaction Type (`buy` vs `Buy`)
- In Filament `PropertyResource.php`:
  - `Select::make('type')->options(['buy' => 'For Sale', 'rent' => 'For Rent'])` stored lowercase `'buy'` and `'rent'`.
- In `PropertyController.php`:
  - Line 41: `$query->where('type', ucfirst(strtolower($request->type)));` expected `'Buy'` and `'Rent'`.
- In `data/properties.ts`:
  - Used uppercase `'Buy'` and `'Rent'`.
- Result: Case mismatch could cause queries with `?type=buy` to filter out records depending on database collation.

### Disconnect 3: Status & Default Filtering
- In `PropertyController.php`:
  - `$query->where('status', 'active');`
- If an admin saved a property with status `'published'` or lowercase, or if status was not explicitly `'active'`, it was excluded.

---

## 3. Corrective Action Plan

1. **Wire Next.js to Laravel API with SWR/Server Fetch & Resilient Hydration:**
   - Update `src/app/properties/page.tsx` to fetch directly from `/api/v1/properties`.
   - Update `src/components/home/FeaturedProperties.tsx` to fetch from `/api/v1/properties/featured` or `/api/v1/properties?is_featured=true`.
   - Update `src/app/properties/[slug]/page.tsx` to query `/api/v1/properties/{slug}`.
   - Use initial database data as SSR/fallback so there is no layout shift or hydration mismatch.
2. **Normalize `type` and `status` in Database & API:**
   - Case-insensitive database query: `LOWER(type) = LOWER(?)` and `LOWER(status) IN ('active', 'published')`.
   - Ensure Filament property form saves normalized values (`buy`, `rent`, status: `active`).
3. **Trigger Instant Cache Invalidation on Property Save:**
   - Add Eloquent Model Observer or Filament Hook on `Property` model that calls Next.js `/api/revalidate?path=/properties` and `/api/revalidate?path=/` upon create/update/delete.
