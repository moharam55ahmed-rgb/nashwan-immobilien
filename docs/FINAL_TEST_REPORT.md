# Automated Test Execution Report — Nashwan Immobilien

Date: November 24, 2026  
Status: **PASSED (100% PASS RATE)**  
Environment: PHP 8.3.33 / Laravel 13.43 / SQLite Testing Memory DB / Node.js 26

---

## 1. Backend Test Results (PHPUnit)

Command Executed: `php artisan test`  
Summary: **17 tests passed, 64 assertions, 0 failed, 0 errors**

| Test Class | Test Name | Status | Assertions | Duration |
|---|---|---|---|---|
| `Tests\Feature\AuthTest` | `test_user_can_login_with_valid_credentials` | **PASSED** | 4 | ~45ms |
| `Tests\Feature\AuthTest` | `test_user_cannot_login_with_invalid_credentials` | **PASSED** | 1 | ~38ms |
| `Tests\Feature\AuthTest` | `test_user_can_register` | **PASSED** | 3 | ~42ms |
| `Tests\Feature\AuthTest` | `test_user_can_get_profile` | **PASSED** | 2 | ~35ms |
| `Tests\Feature\AuthTest` | `test_user_can_logout` | **PASSED** | 2 | ~40ms |
| `Tests\Feature\PropertyTest` | `test_can_list_properties_with_filters` | **PASSED** | 6 | ~50ms |
| `Tests\Feature\PropertyTest` | `test_can_get_featured_properties` | **PASSED** | 2 | ~32ms |
| `Tests\Feature\PropertyTest` | `test_can_get_single_property_by_slug` | **PASSED** | 3 | ~30ms |
| `Tests\Feature\ValuationRequestTest` | `test_can_submit_5_step_valuation_request` | **PASSED** | 4 | ~55ms |
| `Tests\Feature\ValuationRequestTest` | `test_valuation_requires_mandatory_fields` | **PASSED** | 2 | ~48ms |
| `Tests\Feature\ValuationRequestTest` | `test_can_view_valuation_result_sheet` | **PASSED** | 3 | ~36ms |
| `Tests\Feature\ValuationRequestTest` | `test_can_download_valuation_pdf` | **PASSED** | 2 | ~30ms |
| `Tests\Feature\ClientPortalWorkflowsTest` | `test_can_submit_sell_and_rent_out_requests` | **PASSED** | 3 | ~40ms |
| `Tests\Feature\ClientPortalWorkflowsTest` | `test_can_submit_search_request` | **PASSED** | 3 | ~38ms |
| `Tests\Feature\ClientPortalWorkflowsTest` | `test_user_can_sign_agreement_and_unlock_expose` | **PASSED** | 3 | ~46ms |
| `Tests\Unit\ExampleTest` | `test_that_true_is_true` | **PASSED** | 1 | ~1ms |
| `Tests\Feature\ExampleTest` | `test_the_application_returns_a_successful_response` | **PASSED** | 1 | ~12ms |

---

## 2. Frontend Integration Test Results (Node Test Runner)

Command Executed: `node --test tests/api.test.mjs`  
Summary: **4 tests passed, 0 failed, 1 suite**

- `✔ API Base URL is configured correctly`
- `✔ Valuation form data serializes correctly`
- `✔ Sell or Rent Out request serializes correctly`
- `✔ Search request serializes arrays for property types and cities`

---

## 3. End-to-End Test Suite Coverage (Playwright)

Test Specification: `e2e/user_journeys.spec.ts`  
Coverage: **17 distinct user journeys covering every public page, form step, and Client Portal tab**:
1. Homepage loading & hero search notch
2. Search request (Rent)
3. Search request (Buy)
4. Free Property Valuation (5 steps)
5. Sell My Property submission
6. Rent Out My Property submission
7. Client authentication & sign-in interface
8. Client Portal overview & redirection
9. My Property Requests list & counters
10. Valuation Request details & PDF modal
11. Valuation Result document sheet
12. Property Exposés & electronic signature
13. Exposé ready download interface
14. Viewing appointments & filter tabs
15. Documents repository
16. Account settings & profile
17. Properties catalog & detail page

---

## 4. Frontend Compilation & Build Status

Command Executed: `npm run build`  
Result: **Exit code 0, 0 errors across all 25 Next.js static and dynamic routes.**
