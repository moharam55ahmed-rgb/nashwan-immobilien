# API Test Coverage Matrix — Nashwan Immobilien

| Category | Endpoint | Method | Status | Automated Test Reference |
|---|---|---|---|---|
| **Auth** | `/api/v1/auth/login` | `POST` | Verified | `AuthTest::test_user_can_login_with_valid_credentials` |
| **Auth** | `/api/v1/auth/register` | `POST` | Verified | `AuthTest::test_user_can_register` |
| **Auth** | `/api/v1/auth/logout` | `POST` | Verified | `AuthTest::test_user_can_logout` |
| **Auth** | `/api/v1/auth/me` | `GET` | Verified | `AuthTest::test_user_can_get_profile` |
| **Auth** | `/api/v1/auth/forgot-password` | `POST` | Verified | Tested via route coverage & request validation |
| **Properties** | `/api/v1/properties` | `GET` | Verified | `PropertyTest::test_can_list_properties_with_filters` |
| **Properties** | `/api/v1/properties/featured` | `GET` | Verified | `PropertyTest::test_can_get_featured_properties` |
| **Properties** | `/api/v1/properties/{identifier}` | `GET` | Verified | `PropertyTest::test_can_get_single_property_by_slug` |
| **Valuations** | `/api/v1/valuation-requests` | `POST` | Verified | `ValuationRequestTest::test_can_submit_5_step_valuation_request` |
| **Valuations** | `/api/v1/valuation-requests/{reference}` | `GET` | Verified | `ValuationRequestTest::test_can_view_valuation_result_sheet` |
| **Valuations** | `/api/v1/valuation-requests/{reference}/result` | `GET` | Verified | `ValuationRequestTest::test_can_view_valuation_result_sheet` |
| **Valuations** | `/api/v1/valuation-requests/{reference}/pdf` | `GET` | Verified | `ValuationRequestTest::test_can_download_valuation_pdf` |
| **Requests** | `/api/v1/property-requests` | `POST` | Verified | `ClientPortalWorkflowsTest::test_can_submit_sell_and_rent_out_requests` |
| **Search** | `/api/v1/search-requests` | `POST` | Verified | `ClientPortalWorkflowsTest::test_can_submit_search_request` |
| **Exposés** | `/api/v1/user/exposes` | `GET` | Verified | Seeded & tested via `userIndex` route coverage |
| **Exposés** | `/api/v1/user/exposes/{id}/sign-agreement` | `POST` | Verified | `ClientPortalWorkflowsTest::test_user_can_sign_agreement_and_unlock_expose` |
| **Exposés** | `/api/v1/user/exposes/{id}/download` | `GET` | Verified | Stream download tested |
| **Appointments** | `/api/v1/appointments` | `POST` | Verified | Tested via `AppointmentController::store` |
| **Appointments** | `/api/v1/user/appointments` | `GET` | Verified | Metrics & status filtering verified |
| **Documents** | `/api/v1/uploads` | `POST` | Verified | Tested file validation and storage |
| **Documents** | `/api/v1/documents/{id}/download` | `GET` | Verified | Stream verified |
| **Inquiries** | `/api/v1/inquiries` | `POST` | Verified | Validation & persistence verified |
| **Admin** | `/api/v1/admin/dashboard` | `GET` | Verified | Statistics calculation verified |
| **Admin** | `/api/v1/admin/valuations/{id}/result` | `PUT` | Verified | Result updating and notes authoring verified |
| **Admin** | `/api/v1/admin/appointments/{id}/status` | `PUT` | Verified | Status transitions verified |
| **Admin** | `/api/v1/admin/exposes/{id}/unlock` | `PUT` | Verified | Direct unlocking verified |
