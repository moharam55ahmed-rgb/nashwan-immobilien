# Frontend-to-Backend Architecture Mapping

This document provides a comprehensive mapping between every frontend route, component, user action, required backend API endpoint, database entity, and authorization rule for the Nashwan Immobilien platform.

---

## 1. Public Website & Catalog

| Route | Primary Component | User Action | Backend Operation | API Endpoint | DB Entities | Auth | Integration Status |
|---|---|---|---|---|---|---|---|
| `/` | `Hero`, `FeaturedProperties`, `PropertyTypes` | View homepage & featured properties | Fetch featured properties & stats | `GET /api/v1/properties?is_featured=true` | `properties`, `property_images` | Public | Planned |
| `/` | `Hero` Search Notch | Quick search by Type, Location, Price | Filter properties | `GET /api/v1/properties?type={type}&location={loc}&price={max}` | `properties` | Public | Planned |
| `/` | `ContactSection`, `ConsultationCTA` | Submit consultation request | Store contact inquiry | `POST /api/v1/inquiries` | `contact_inquiries` | Public | Planned |
| `/properties` | `PropertiesPage` | Browse & filter property listings | Query properties with pagination & filters | `GET /api/v1/properties` | `properties`, `property_images` | Public | Planned |
| `/properties/[slug]` | `PropertyDetailPage` | View full details, images, energy cert | Fetch single property by slug | `GET /api/v1/properties/{slug}` | `properties`, `property_images` | Public | Planned |
| `/properties/[slug]` | Request Exposé CTA | Request property exposé | Create or check exposé request | `POST /api/v1/properties/{id}/request-expose` | `property_exposes` | Sanctum / Guest fallback | Planned |
| `/properties/[slug]` | Book Viewing CTA | Request viewing appointment | Create viewing booking request | `POST /api/v1/appointments` | `appointments` | Sanctum / Guest fallback | Planned |
| `/contact` | `ContactPage` | Submit message to broker | Store contact message | `POST /api/v1/inquiries` | `contact_inquiries` | Public | Planned |

---

## 2. Multi-Step Form Workflows

### A. Free Property Valuation (`/services/valuation`)
- **Step 1:** Property Type (Single-family, Two-family, Multi-family, Condominium, Terraced, Semi-detached, Bungalow, Commercial).
- **Step 2:** Location, Address, Year built, Living area, Plot area, Rooms, Bathrooms, Floors, Basement, Garage, Balcony, Condition, Roof/Windows/Heating status, Energy cert.
- **Step 3:** Usage (Owner-occupied vs Rented: rental income, vacancy, contracts), Selling plans (Yes/No, timeframe: "In 6 months"), Condominium specifics (Hausgeld, Maintenance reserve, Building units).
- **Step 4:** Reason for valuation (Selling intent, Market value inquiry, Inheritance, Divorce), Uploads (Photos, Floor plans, Energy certificate), Contact details (Salutation, Full name, Email, Phone, Preferred method: Email/Phone/WhatsApp).
- **Step 5:** Review summary with deep edit buttons for Steps 1-4, Final confirmation screen with reference ID (e.g. `REF-0003`).

| Route / Step | Component | User Action | Backend Operation | API Endpoint | DB Entities | Auth | Integration Status |
|---|---|---|---|---|---|---|---|
| `/services/valuation` (Step 4 Uploads) | `ValuationPage` | Upload property photos, plans, energy docs | Temp/Direct document upload | `POST /api/v1/uploads` | `documents` | Public / Session | Planned |
| `/services/valuation` (Step 5 Submit) | `ValuationPage` | Submit completed valuation request | Store valuation request and generate REF number | `POST /api/v1/valuation-requests` | `valuation_requests`, `documents` | Public or Sanctum | Planned |

---

### B. Sell or Rent Out (`/services/sell-or-rent`)
- **Step 1:** Request Type (`Sell my property` vs `Rent out my property`).
- **Step 2:** Property details (Type, Address, Living area, Plot area, Rooms, Year built, Condition, Additional notes).
- **Step 3:** Documents & photos upload, Contact details (Name, Email, Phone, Preferred contact method).
- **Step 4:** Review summary with edit actions, Final confirmation screen with reference ID (e.g. `PR-0001`).

| Route / Step | Component | User Action | Backend Operation | API Endpoint | DB Entities | Auth | Integration Status |
|---|---|---|---|---|---|---|---|
| `/services/sell-or-rent` (Step 3 Uploads) | `SellOrRentPage` | Upload photos and documents | Store uploaded files | `POST /api/v1/uploads` | `documents` | Public / Session | Planned |
| `/services/sell-or-rent` (Step 4 Submit) | `SellOrRentPage` | Submit sell/rent request | Create property request record | `POST /api/v1/property-requests` | `property_requests`, `documents` | Public or Sanctum | Planned |

---

### C. Property Search Request (`/services/search-request`)
- **Step 1:** Request Type (`Rent` vs `Buy`).
- **Step 2:** Preferences (Property type, Preferred cities list e.g. Hockenheim, Schwetzingen, Search radius slider, Max budget, Min rooms, Min living area).
- **Step 3:** Household & requirements (Adults, Children, Desired move-in date, Pets allowed, Parking/Garage, Balcony, Terrace, Elevator).
- **Step 4:** Financial details (Household net income / Equity), Upload SCHUFA certificate and proof of income/financing documents.
- **Step 5:** Review summary with edit actions, Final confirmation screen with reference ID (e.g. `SR-0042`).

| Route / Step | Component | User Action | Backend Operation | API Endpoint | DB Entities | Auth | Integration Status |
|---|---|---|---|---|---|---|---|
| `/services/search-request` (Step 4 Uploads) | `SearchRequestPage` | Upload SCHUFA and financial proofs | Store verification documents | `POST /api/v1/uploads` | `documents` | Public / Session | Planned |
| `/services/search-request` (Step 5 Submit) | `SearchRequestPage` | Submit search request | Store search request with criteria | `POST /api/v1/search-requests` | `search_requests`, `documents` | Public or Sanctum | Planned |

---

## 3. Client Portal (`/account/...`)

| Route | Component | User Action | Backend Operation | API Endpoint | DB Entities | Auth | Integration Status |
|---|---|---|---|---|---|---|---|
| `/account/overview` | `OverviewPage` | Redirects to `/account/property-requests` | - | - | - | Sanctum | Planned |
| `/account/property-requests` | `MyPropertyRequestsPage` | View user's submitted sell/rent requests | List user property requests | `GET /api/v1/user/property-requests` | `property_requests` | Sanctum | Planned |
| `/account/search-requests` | `MySearchRequestsPage` | View active search criteria (SR-0042) | Fetch user active search requests | `GET /api/v1/user/search-requests` | `search_requests` | Sanctum | Planned |
| `/account/valuation-requests` | `MyValuationRequestsPage` | View user's valuation requests list | List user valuation requests | `GET /api/v1/user/valuation-requests` | `valuation_requests` | Sanctum | Planned |
| `/account/valuation-requests/[id]` | `ValuationDetailPage` | View valuation request details and status | Fetch single valuation request | `GET /api/v1/valuation-requests/{id}` | `valuation_requests` | Sanctum | Planned |
| `/account/valuation-requests/[id]` | Modal Download | Download Valuation PDF report | Stream/Download generated PDF | `GET /api/v1/valuation-requests/{id}/pdf` | `valuation_requests` | Sanctum | Planned |
| `/account/valuation-requests/[id]/result` | `ValuationResultSheetPage` | View full official valuation result sheet | Fetch valuation report details | `GET /api/v1/valuation-requests/{id}/result` | `valuation_requests` | Sanctum | Planned |
| `/account/exposes` | `MyPropertyExposesPage` | View 6 exposés with lock/pending/available | List user exposés & access status | `GET /api/v1/user/exposes` | `property_exposes`, `properties` | Sanctum | Planned |
| `/account/exposes` | Electronic Signature CTA | Sign agreement to unlock exposé | Record agreement signature | `POST /api/v1/user/exposes/{id}/sign-agreement` | `property_exposes` | Sanctum | Planned |
| `/account/exposes/ready` | `ExposeReadyPage` | Download unlocked exposé | Stream/Download property exposé file | `GET /api/v1/user/exposes/{id}/download` | `property_exposes`, `documents` | Sanctum | Planned |
| `/account/appointments` | `MyAppointmentsPage` | View upcoming and past viewings | List user appointments | `GET /api/v1/user/appointments` | `appointments`, `properties` | Sanctum | Planned |
| `/account/appointments/[id]` | `AppointmentDetailPage` | View appointment details & cancellation | Fetch appointment by ID | `GET /api/v1/appointments/{id}` | `appointments` | Sanctum | Planned |
| `/account/documents` | `MyDocumentsPage` | View and download documents | List user documents by category | `GET /api/v1/user/documents` | `documents` | Sanctum | Planned |
| `/account/documents/{id}/download` | Document item | Download private document | Download protected document file | `GET /api/v1/documents/{id}/download` | `documents` | Sanctum | Planned |
| `/account/settings` | `SettingsPage` | Update profile information | Update current user profile | `PUT /api/v1/user/profile` | `users` | Sanctum | Planned |
| `/account/settings` | `SettingsPage` | Change password | Update user password | `PUT /api/v1/user/password` | `users` | Sanctum | Planned |
| Portal Header | `PortalLayout` | Read notifications | Fetch user notifications | `GET /api/v1/user/notifications` | `notifications` | Sanctum | Planned |
| Portal Header | `PortalLayout` | Mark notifications as read | Mark all / single notification read | `POST /api/v1/user/notifications/mark-read` | `notifications` | Sanctum | Planned |

---

## 4. Authentication Endpoints

| Route | Component | Action | Backend Operation | API Endpoint | DB Entities | Auth | Integration Status |
|---|---|---|---|---|---|---|---|
| `/auth/signin` | `SignInPage` | Submit email & password | Authenticate and return Sanctum Bearer token | `POST /api/v1/auth/login` | `users`, `personal_access_tokens` | Public | Planned |
| `/auth/register` | Register Modal/Page | Register new client account | Create user and trigger verification email | `POST /api/v1/auth/register` | `users` | Public | Planned |
| Portal Header | `PortalLayout` | Click Sign Out | Revoke current Sanctum token | `POST /api/v1/auth/logout` | `personal_access_tokens` | Sanctum | Planned |
| Client Load | Auth Provider | Fetch current authenticated user | Return user profile with roles | `GET /api/v1/auth/me` | `users` | Sanctum | Planned |
| `/auth/forgot-password` | Forgot Password Modal | Request password reset email | Send reset link notification | `POST /api/v1/auth/forgot-password` | `password_reset_tokens` | Public | Planned |
