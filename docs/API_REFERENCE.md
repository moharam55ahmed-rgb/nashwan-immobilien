# Nashwan Immobilien — Complete API Reference (v1)

This reference documents all REST API endpoints available in the Nashwan Immobilien Laravel backend under prefix `/api/v1`.

- **Base URL (Local):** `http://localhost:8000/api/v1`
- **Interactive Swagger UI:** `http://localhost:8000/api/documentation`
- **OpenAPI 3.1 Specification:** [`docs/openapi.yaml`](./openapi.yaml)
- **Authentication:** Laravel Sanctum Bearer Token (`Authorization: Bearer <token>`)

---

## 1. Authentication Endpoints

### 1.1 Login
- **Method & Route:** `POST /api/v1/auth/login`
- **Access:** Public
- **Request Body:**
  ```json
  {
    "email": "name@example.com",
    "password": "password123"
  }
  ```
- **Success Response (200 OK):**
  ```json
  {
    "message": "Login successful",
    "token": "1|sanctum_plain_text_token_string",
    "token_type": "Bearer",
    "user": {
      "id": 2,
      "name": "Marwa Elsodany",
      "email": "name@example.com",
      "role": "client",
      "phone": "+49 176 63262176",
      "avatar_initials": "ME",
      "email_verified": true,
      "notification_preferences": {
        "email_updates": true,
        "sms_updates": false,
        "new_matches": true
      }
    }
  }
  ```

### 1.2 Register
- **Method & Route:** `POST /api/v1/auth/register`
- **Access:** Public
- **Request Body:**
  ```json
  {
    "name": "Marwa Elsodany",
    "email": "marwa@example.com",
    "password": "password123",
    "password_confirmation": "password123",
    "phone": "+49 176 63262176"
  }
  ```
- **Success Response (201 Created):** Returns user profile and initial Bearer token.

### 1.3 Logout
- **Method & Route:** `POST /api/v1/auth/logout`
- **Access:** Authenticated (Sanctum)
- **Response (200 OK):** `{"message": "Logged out successfully"}`

### 1.4 Current User
- **Method & Route:** `GET /api/v1/auth/me`
- **Access:** Authenticated (Sanctum)
- **Response (200 OK):** Returns current user object.

---

## 2. Properties Catalog & Search

### 2.1 Properties List
- **Method & Route:** `GET /api/v1/properties`
- **Access:** Public
- **Query Parameters:**
  - `type`: `Buy` or `Rent`
  - `category`: Property type (`House`, `Apartment`, `Commercial`, `Land`, etc.)
  - `location`: City or postal code search string (e.g. `Hockenheim`, `Schwetzingen`)
  - `min_price`: Minimum price numeric filter
  - `max_price`: Maximum price numeric filter
  - `rooms`: Minimum rooms filter (e.g. `3`)
  - `is_featured`: Boolean (`true`/`false`)
  - `per_page`: Number of records per page (default: 12)
- **Response (200 OK):** Paginated collection of properties with images.

### 2.2 Featured Properties
- **Method & Route:** `GET /api/v1/properties/featured`
- **Access:** Public
- **Response (200 OK):** List of up to 6 featured active properties for homepage.

### 2.3 Property Details
- **Method & Route:** `GET /api/v1/properties/{identifier}`
- **Access:** Public
- **Parameters:** `identifier` can be slug (e.g. `detached-house-sample`) or numeric ID.

---

## 3. Multi-Step Form Endpoints

### 3.1 Property Valuation Submission
- **Method & Route:** `POST /api/v1/valuation-requests`
- **Access:** Public / Guest / Client
- **Request Body:**
  ```json
  {
    "property_type": "Single-family house (Einfamilienhaus)",
    "address": "Lindenstraße 8, 68766 Hockenheim",
    "year_built": 1998,
    "living_area": 145,
    "plot_area": 480,
    "rooms": 5,
    "bathrooms": 2,
    "floors": 2,
    "has_basement": true,
    "has_garage": true,
    "has_balcony": false,
    "condition": "Well maintained",
    "usage": "Owner-occupied (Eigennutzung)",
    "considering_selling": true,
    "selling_timeframe": "In 6 months",
    "valuation_reason": "Market value inquiry (Marktwert)",
    "full_name": "Marwa Elsodany",
    "email": "name@example.com",
    "phone": "+49 176 63262176",
    "preferred_contact_method": "Email"
  }
  ```
- **Success Response (201 Created):**
  ```json
  {
    "message": "Valuation request submitted successfully",
    "reference_no": "REF-0004",
    "data": { ... }
  }
  ```

### 3.2 Valuation Result Report Sheet
- **Method & Route:** `GET /api/v1/valuation-requests/{reference}/result`
- **Access:** Public / Client
- **Response (200 OK):**
  ```json
  {
    "reference_no": "REF-0003",
    "report_date": "28.10.2026",
    "property_summary": {
      "type": "Single-family house (Einfamilienhaus)",
      "address": "Lindenstraße 8, 68766 Hockenheim",
      "living_area": "145 m²",
      "plot_area": "480 m²",
      "year_built": 1998
    },
    "valuation_result": {
      "estimated_min_value": 520000,
      "estimated_max_value": 560000,
      "formatted_range": "€ 520,000 – € 560,000",
      "completed_on": "28.10.2026"
    },
    "summary": "Based on the location, size and condition of your property and recent comparable sales in Hockenheim, we estimate its market value within the range shown above.",
    "broker_notes": "The renovated kitchen and bathroom have a positive effect on the value. We would be happy to discuss the result with you in person."
  }
  ```

### 3.3 Download Valuation PDF
- **Method & Route:** `GET /api/v1/valuation-requests/{reference}/pdf`
- **Access:** Public / Client
- **Response (200 OK):** Attachment stream with header `Content-Disposition: attachment; filename="valuation-report-REF-0003.pdf"`.

### 3.4 Sell or Rent Out Request
- **Method & Route:** `POST /api/v1/property-requests`
- **Access:** Public / Client
- **Request Body:**
  ```json
  {
    "request_type": "Sell",
    "property_type": "Single-family house",
    "address": "Lindenstraße 8, 68766 Hockenheim",
    "living_area": 145,
    "plot_area": 480,
    "rooms": 5,
    "year_built": 1998,
    "condition": "Well maintained",
    "full_name": "Marwa Elsodany",
    "email": "name@example.com",
    "phone": "+49 176 63262176",
    "preferred_contact_method": "Phone"
  }
  ```
- **Response (201 Created):** Returns reference e.g. `PR-0004`.

### 3.5 Search Request (Rent / Buy)
- **Method & Route:** `POST /api/v1/search-requests`
- **Access:** Public / Client
- **Request Body:**
  ```json
  {
    "request_type": "Buy",
    "property_types": ["Houses", "Apartments"],
    "preferred_cities": ["Hockenheim", "Schwetzingen"],
    "search_radius_km": 25,
    "max_budget": 850000,
    "min_rooms": 4,
    "min_living_area": 140,
    "adults_count": 2,
    "children_count": 1,
    "desired_move_in_date": "01.02.2027",
    "has_pets": false,
    "has_parking": true,
    "has_balcony": true,
    "has_terrace": true
  }
  ```
- **Response (201 Created):** Returns reference e.g. `SR-0043`.

---

## 4. Client Portal Endpoints

| Endpoint | Method | Description |
|---|---|---|
| `/api/v1/user/property-requests` | `GET` | List user's sell/rent requests with stats (`total`, `sell_requests`, `rent_out_requests`) |
| `/api/v1/user/valuation-requests` | `GET` | List user's submitted valuations |
| `/api/v1/user/search-requests` | `GET` | Active search criteria records |
| `/api/v1/user/exposes` | `GET` | 6 property exposés with status counters (`total`, `awaiting_signature`, `available`) |
| `/api/v1/user/exposes/{id}/sign-agreement` | `POST` | Electronically signs brokerage agreement and unlocks exposé |
| `/api/v1/user/exposes/{id}/download` | `GET` | Downloads full property exposé document |
| `/api/v1/user/appointments` | `GET` | Viewings list with status counters (`total: 5`, `upcoming: 2`, `completed: 2`) |
| `/api/v1/user/documents` | `GET` | List user documents by category |
| `/api/v1/user/notifications` | `GET` | List unread and recent notifications |
| `/api/v1/user/notifications/mark-read` | `POST` | Mark all notifications as read |
| `/api/v1/user/profile` | `PUT` | Update user name, email, phone |
| `/api/v1/user/password` | `PUT` | Change account password |

---

## 5. Administrative Endpoints

| Endpoint | Method | Description |
|---|---|---|
| `/api/v1/admin/dashboard` | `GET` | Key performance indicators, counts, recent submissions |
| `/api/v1/admin/valuations` | `GET` | List all valuation requests |
| `/api/v1/admin/valuations/{id}` | `GET` | View valuation request details |
| `/api/v1/admin/valuations/{id}/result` | `PUT` | Enter estimated value range, notes, set status to `result_available` |
| `/api/v1/admin/properties` | `GET`, `POST` | List and create properties |
| `/api/v1/admin/properties/{id}` | `PUT`, `DELETE` | Update and delete property |
| `/api/v1/admin/appointments` | `GET` | List all viewing requests |
| `/api/v1/admin/appointments/{id}/status` | `PUT` | Update viewing status (confirm, reschedule, cancel) |
| `/api/v1/admin/exposes` | `GET` | View exposé access requests |
| `/api/v1/admin/exposes/{id}/unlock` | `PUT` | Directly unlock property exposé |
