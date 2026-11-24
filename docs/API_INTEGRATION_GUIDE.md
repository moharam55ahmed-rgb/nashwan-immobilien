# Next.js to Laravel API Integration Guide

This guide explains how the Next.js frontend integrates with the Laravel backend.

---

## 1. Environment Configuration

### Frontend (`.env.local` / Production Environment)
```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

### Backend (`backend/.env`)
```env
APP_URL=http://localhost:8000
FRONTEND_URL=http://localhost:3000
SANCTUM_STATEFUL_DOMAINS=localhost:3000,127.0.0.1:3000
```

---

## 2. Shared Typed API Client (`src/lib/api.ts`)

The frontend uses a strongly-typed API client module located at `src/lib/api.ts`.

### Features of `src/lib/api.ts`:
1. Automatic fallback: If the backend is running, it fetches live data from Laravel. If the backend is unreachable during frontend standalone preview, it gracefully falls back to mock data without throwing runtime exceptions.
2. Token storage: Handles Sanctum bearer tokens via `localStorage` and `Authorization: Bearer <token>` headers.
3. Multi-step form submissions: Directly posts to:
   - `POST /api/v1/valuation-requests`
   - `POST /api/v1/property-requests`
   - `POST /api/v1/search-requests`
4. Client Portal dynamic data binding:
   - `getMyPropertyRequests()`
   - `getMyValuationRequests()`
   - `getMyExposes()`
   - `signExposeAgreement(id)`
   - `getMyAppointments(filter)`
   - `getValuationResult(reference)`
   - `downloadValuationPdf(reference)`

---

## 3. Step-by-Step Workflow Integrations

### 3.1 Free Property Valuation
1. User completes Steps 1 through 4 at `/services/valuation`.
2. When Step 5 "Review & Submit" is confirmed:
   - Frontend calls `api.submitValuationRequest(formData)`.
   - Laravel validates all fields, generates `reference_no` (e.g. `REF-0004`), and stores the record in `valuation_requests`.
   - Backend returns `201 Created` with `reference_no`.
   - Frontend displays confirmation banner with the live reference number.

### 3.2 Client Portal — Valuation Result Sheet & PDF Download
1. Client logs in or navigates to `/account/valuation-requests/REF-0003`.
2. Page calls `api.getValuationResult('REF-0003')`.
3. Clicking "Download PDF Report":
   - Calls `GET /api/v1/valuation-requests/REF-0003/pdf`.
   - Browser initiates file download `valuation-report-REF-0003.pdf`.

### 3.3 Property Exposés — Digital Signing & Download
1. Client navigates to `/account/exposes`.
2. Page calls `api.getMyExposes()`.
3. For exposés marked `signature_pending` or `locked`:
   - Clicking "Sign Brokerage Agreement" calls `POST /api/v1/user/exposes/{id}/sign-agreement`.
   - Status updates in database to `available`.
   - Exposé card changes to green "Available" with "Download Exposé" button.
4. Clicking "Download Exposé" redirects to `/account/exposes/ready` and streams file via `GET /api/v1/user/exposes/{id}/download`.

### 3.4 Property Viewings & Appointments
1. Client navigates to `/account/appointments`.
2. Page calls `api.getMyAppointments(filter)`.
3. Returns metric counts (`total: 5`, `upcoming: 2`, `completed: 2`) and appointment cards with status tags (`Upcoming`, `Pending Confirmation`, `Completed`).
