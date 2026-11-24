# Feature & Entity Inventory — Nashwan Immobilien

This inventory documents all backend entities, data models, validation rules, status workflows, and administrative features required by the Nashwan Immobilien frontend.

---

## 1. Data Models & Database Schema

### 1.1 `users`
- `id`: unsigned big integer (PK)
- `name`: string (e.g. "Marwa Elsodany")
- `email`: string (unique)
- `email_verified_at`: timestamp (nullable)
- `phone`: string (nullable, e.g. "+49 176 63262176")
- `password`: string (hashed)
- `role`: enum (`client`, `agent`, `admin`) - default `client`
- `avatar_initials`: string (nullable, e.g. "ME")
- `notification_preferences`: json (email_updates, sms_updates, etc.)
- `remember_token`: string (nullable)
- `created_at`, `updated_at`: timestamps
- `deleted_at`: timestamp (soft deletes)

### 1.2 `properties`
- `id`: unsigned big integer (PK)
- `slug`: string (unique)
- `title`: string (e.g. "Detached House (Sample)")
- `type`: enum (`Buy`, `Rent`)
- `property_category`: enum (`House`, `Apartment`, `Commercial`, `Land`, `Other`)
- `price`: decimal(12, 2)
- `formatted_price`: string (virtual or stored, e.g. "€ 890,000")
- `address`: string
- `city`: string (e.g. "Hockenheim", "Schwetzingen", "Walldorf")
- `postal_code`: string
- `region`: string (default "Rhein-Neckar-Kreis")
- `living_area`: decimal(8, 2) (m²)
- `plot_area`: decimal(8, 2) (nullable, m²)
- `rooms`: decimal(4, 1) (e.g. 5 or 3.5)
- `bedrooms`: integer (nullable)
- `bathrooms`: integer (nullable)
- `floors`: integer (nullable)
- `year_built`: integer (nullable)
- `condition`: string (e.g. "Well maintained (Gepflegt)")
- `energy_certificate_type`: string (nullable, e.g. "Bedarfsausweis")
- `energy_value`: string (nullable, e.g. "72 kWh/(m²*a)")
- `energy_class`: string (nullable, e.g. "B")
- `heating_type`: string (nullable, e.g. "Gas central heating")
- `has_basement`: boolean (default false)
- `has_garage`: boolean (default false)
- `has_balcony`: boolean (default false)
- `has_terrace`: boolean (default false)
- `has_elevator`: boolean (default false)
- `description`: text (nullable)
- `status`: enum (`active`, `reserved`, `sold`, `rented`, `draft`)
- `is_featured`: boolean (default false)
- `created_at`, `updated_at`: timestamps
- `deleted_at`: timestamp (soft deletes)

### 1.3 `property_images`
- `id`: unsigned big integer (PK)
- `property_id`: FK -> properties(id) ON DELETE CASCADE
- `url`: string
- `title`: string (nullable)
- `is_primary`: boolean (default false)
- `sort_order`: integer (default 0)
- `created_at`, `updated_at`: timestamps

### 1.4 `valuation_requests`
- `id`: unsigned big integer (PK)
- `reference_no`: string (unique, e.g. `REF-0003`)
- `user_id`: FK -> users(id) (nullable for guest submissions)
- `property_type`: string (e.g. "Single-family house (Einfamilienhaus)")
- `address`: string
- `postal_code`: string (nullable)
- `city`: string (nullable)
- `year_built`: integer
- `living_area`: decimal(8, 2)
- `plot_area`: decimal(8, 2) (nullable)
- `rooms`: decimal(4, 1)
- `bathrooms`: integer
- `floors`: integer
- `has_basement`: boolean
- `has_garage`: boolean
- `has_balcony`: boolean
- `condition`: string
- `roof_status`: string (nullable)
- `windows_status`: string (nullable)
- `heating_status`: string (nullable)
- `energy_certificate_info`: string (nullable)
- `usage`: enum (`Owner-occupied (Eigennutzung)`, `Rented (Vermietung)`)
- `rental_income`: string (nullable)
- `vacancy`: string (nullable)
- `rental_contracts`: string (nullable)
- `considering_selling`: boolean
- `selling_timeframe`: string (nullable, e.g. "In 6 months")
- `monthly_hausgeld`: decimal(10, 2) (nullable)
- `maintenance_reserve`: decimal(10, 2) (nullable)
- `building_units`: integer (nullable)
- `valuation_reason`: string (e.g. "Market value inquiry (Marktwert)")
- `full_name`: string
- `email`: string
- `phone`: string
- `preferred_contact_method`: enum (`Phone`, `WhatsApp`, `Email`)
- `status`: enum (`received`, `in_review`, `result_available`, `closed`) (default `received`)
- `estimated_min_value`: decimal(12, 2) (nullable, e.g. 520000)
- `estimated_max_value`: decimal(12, 2) (nullable, e.g. 560000)
- `valuation_date`: date (nullable)
- `summary_notes`: text (nullable)
- `admin_notes`: text (nullable)
- `pdf_report_path`: string (nullable)
- `created_at`, `updated_at`: timestamps

### 1.5 `property_requests` (Sell or Rent Out)
- `id`: unsigned big integer (PK)
- `reference_no`: string (unique, e.g. `PR-0001`)
- `user_id`: FK -> users(id) (nullable)
- `request_type`: enum (`Sell`, `Rent Out`)
- `property_type`: string (e.g. "Single-family house", "Land / plot", "Condominium")
- `address`: string
- `living_area`: decimal(8, 2) (nullable)
- `plot_area`: decimal(8, 2) (nullable)
- `rooms`: decimal(4, 1) (nullable)
- `year_built`: integer (nullable)
- `condition`: string (nullable)
- `additional_info`: text (nullable)
- `full_name`: string
- `email`: string
- `phone`: string
- `preferred_contact_method`: enum (`Phone`, `WhatsApp`, `Email`)
- `status`: enum (`received`, `visit_arranged`, `document_shared`, `in_progress`, `completed`, `cancelled`) (default `received`)
- `latest_update_text`: string (e.g. "Request received", "Property visit arranged", "Document shared")
- `is_new`: boolean (default true)
- `created_at`, `updated_at`: timestamps

### 1.6 `search_requests`
- `id`: unsigned big integer (PK)
- `reference_no`: string (unique, e.g. `SR-0042`)
- `user_id`: FK -> users(id) (nullable)
- `request_type`: enum (`Rent`, `Buy`)
- `property_types`: json (array e.g. `["Apartments", "Houses"]`)
- `preferred_cities`: json (array e.g. `["Hockenheim", "Schwetzingen"]`)
- `search_radius_km`: integer (default 25)
- `max_budget`: decimal(12, 2)
- `min_rooms`: decimal(4, 1)
- `min_living_area`: decimal(8, 2)
- `adults_count`: integer
- `children_count`: integer (default 0)
- `desired_move_in_date`: date (nullable)
- `has_pets`: boolean (default false)
- `has_parking`: boolean (default false)
- `has_balcony`: boolean (default false)
- `has_terrace`: boolean (default false)
- `has_elevator`: boolean (default false)
- `household_net_income`: decimal(12, 2) (nullable)
- `equity_capital`: decimal(12, 2) (nullable)
- `status`: enum (`active`, `paused`, `matched`, `closed`) (default `active`)
- `created_at`, `updated_at`: timestamps

### 1.7 `property_exposes`
- `id`: unsigned big integer (PK)
- `reference_no`: string (e.g. `REF-0102`)
- `user_id`: FK -> users(id)
- `property_id`: FK -> properties(id)
- `status`: enum (`locked`, `signature_pending`, `available`) (default `locked`)
- `requested_at`: timestamp
- `agreement_signed_at`: timestamp (nullable)
- `unlocked_at`: timestamp (nullable)
- `document_path`: string (nullable)
- `created_at`, `updated_at`: timestamps

### 1.8 `appointments`
- `id`: unsigned big integer (PK)
- `booking_reference`: string (unique, e.g. `BK-0001`)
- `user_id`: FK -> users(id)
- `property_id`: FK -> properties(id) (nullable)
- `appointment_type`: string (default "Property Viewing")
- `appointment_date`: date
- `appointment_time`: time
- `location`: string
- `status`: enum (`upcoming`, `pending_confirmation`, `completed`, `cancelled`) (default `pending_confirmation`)
- `notes`: text (nullable)
- `cancellation_reason`: text (nullable)
- `created_at`, `updated_at`: timestamps

### 1.9 `documents`
- `id`: unsigned big integer (PK)
- `user_id`: FK -> users(id) (nullable)
- `property_id`: FK -> properties(id) (nullable)
- `related_type`: string (nullable, e.g. "valuation_request", "property_request", "search_request")
- `related_id`: unsigned big integer (nullable)
- `title`: string
- `original_filename`: string
- `file_path`: string
- `file_size_bytes`: unsigned big integer
- `file_type`: string (e.g. "application/pdf", "image/jpeg")
- `category`: enum (`valuation_report`, `expose`, `floor_plan`, `schufa`, `income_proof`, `energy_cert`, `other`)
- `is_public`: boolean (default false)
- `created_at`, `updated_at`: timestamps

### 1.10 `contact_inquiries`
- `id`: unsigned big integer (PK)
- `name`: string
- `email`: string
- `phone`: string (nullable)
- `subject`: string (nullable)
- `message`: text
- `type`: enum (`general`, `consultation`, `property_inquiry`) (default `general`)
- `property_id`: FK -> properties(id) (nullable)
- `status`: enum (`new`, `in_progress`, `replied`, `closed`) (default `new`)
- `created_at`, `updated_at`: timestamps

---

## 2. Status Workflows & Transitions

### Valuation Request Workflow:
1. `received`: Client submits form from `/services/valuation`. Reference number `REF-xxxx` generated.
2. `in_review`: Staff reviews property details and comparable transactions.
3. `result_available`: Staff enters estimated value range (`€ 520,000 – € 560,000`), summary, notes, and generates PDF.
4. Client receives notification in portal: status turns to "Result available" with green pill, "View Valuation Result" and "Download PDF Report" unlocked.

### Property Exposé Access Workflow:
1. `locked`: Exposé exists or was requested, but broker requires digital brokerage agreement / cancellation terms consent.
2. `signature_pending`: Client requested exposé; system awaits digital signature.
3. `available`: Client signs or staff unlocks exposé; download button becomes active.

### Appointments Workflow:
1. `pending_confirmation`: Client submits viewing request.
2. `upcoming`: Staff confirms date & time.
3. `completed`: Viewing concluded.
4. `cancelled`: Viewing cancelled by client or staff with reason.
