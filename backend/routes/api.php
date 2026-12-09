<?php

use App\Http\Controllers\Admin\AdminAppointmentController;
use App\Http\Controllers\Admin\AdminDashboardController;
use App\Http\Controllers\Admin\AdminExposeController;
use App\Http\Controllers\Admin\AdminPropertyController;
use App\Http\Controllers\Admin\AdminValuationController;
use App\Http\Controllers\Api\V1\AppointmentController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\ClientMessageController;
use App\Http\Controllers\Api\V1\CmsController;
use App\Http\Controllers\Api\V1\DocumentController;
use App\Http\Controllers\Api\V1\InquiryController;
use App\Http\Controllers\Api\V1\NotificationController;
use App\Http\Controllers\Api\V1\PropertyController;
use App\Http\Controllers\Api\V1\PropertyExposeController;
use App\Http\Controllers\Api\V1\PropertyRequestController;
use App\Http\Controllers\Api\V1\SavedPropertyController;
use App\Http\Controllers\Api\V1\SearchRequestController;
use App\Http\Controllers\Api\V1\SignatureDocumentController;
use App\Http\Controllers\Api\V1\UserProfileController;
use App\Http\Controllers\Api\V1\ValuationRequestController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes (Prefix: /api/v1)
|--------------------------------------------------------------------------
*/

// Public Authentication
Route::prefix('auth')->group(function () {
    Route::post('login', [AuthController::class, 'login']);
    Route::post('register', [AuthController::class, 'register']);
    Route::post('forgot-password', [AuthController::class, 'forgotPassword']);
});

// Public Property Catalog
Route::get('properties', [PropertyController::class, 'index']);
Route::get('properties/featured', [PropertyController::class, 'featured']);
Route::get('properties/{identifier}', [PropertyController::class, 'show']);

// Public Multi-Step Form Submissions
Route::post('valuation-requests', [ValuationRequestController::class, 'store']);
Route::get('valuation-requests/{reference}', [ValuationRequestController::class, 'show']);
Route::get('valuation-requests/{reference}/result', [ValuationRequestController::class, 'result']);
Route::get('valuation-requests/{reference}/pdf', [ValuationRequestController::class, 'downloadPdf']);

Route::post('property-requests', [PropertyRequestController::class, 'store']);
Route::get('property-requests/{id}', [PropertyRequestController::class, 'show']);

Route::post('search-requests', [SearchRequestController::class, 'store']);
Route::get('search-requests/{reference}', [SearchRequestController::class, 'show']);

// Public Inquiries & Booking
Route::post('inquiries', [InquiryController::class, 'store']);
Route::post('appointments', [AppointmentController::class, 'store']);
Route::get('appointments/{id}', [AppointmentController::class, 'show']);
Route::post('exposes/request', [PropertyExposeController::class, 'requestAccess']);
Route::post('uploads', [DocumentController::class, 'upload']);
Route::get('documents/{id}/download', [DocumentController::class, 'download']);

// Client Portal Data (accessible in demo/guest mode as well as authenticated Sanctum session)
Route::get('user/valuation-requests', [ValuationRequestController::class, 'userIndex']);
Route::post('user/valuation-requests/{reference}/cancel', [ValuationRequestController::class, 'cancel']);
Route::get('user/property-requests', [PropertyRequestController::class, 'userIndex']);
Route::post('user/property-requests/{id}/cancel', [PropertyRequestController::class, 'cancel']);
Route::get('user/search-requests', [SearchRequestController::class, 'userIndex']);
Route::get('user/exposes', [PropertyExposeController::class, 'userIndex']);
Route::get('user/exposes/{id}', [PropertyExposeController::class, 'show']);
Route::post('user/exposes/{id}/sign-agreement', [PropertyExposeController::class, 'signAgreement']);
Route::get('user/exposes/{id}/download', [PropertyExposeController::class, 'download']);
Route::get('user/appointments', [AppointmentController::class, 'userIndex']);

// Public CMS Pages, Modular Sections, and Website Settings
Route::get('cms/pages', [CmsController::class, 'index']);
Route::get('cms/pages/{slug}', [CmsController::class, 'show']);
Route::get('settings', [CmsController::class, 'settings']);
Route::get('redirects/check', [CmsController::class, 'checkRedirect']);
Route::get('local-contacts', [CmsController::class, 'localContacts']);
Route::get('service-fields/{serviceKey}', [CmsController::class, 'serviceFields']);

// Authenticated Routes (Sanctum)
Route::middleware('auth:sanctum')->group(function () {
    // Auth & Profile
    Route::get('auth/me', [AuthController::class, 'me']);
    Route::post('auth/logout', [AuthController::class, 'logout']);
    Route::put('user/profile', [UserProfileController::class, 'update']);
    Route::put('user/password', [UserProfileController::class, 'updatePassword']);

    // Client Portal Protected Actions
    Route::get('user/saved-properties', [SavedPropertyController::class, 'index']);
    Route::post('user/saved-properties/{propertyId}/toggle', [SavedPropertyController::class, 'toggle']);
    Route::get('user/messages', [ClientMessageController::class, 'userIndex']);
    Route::post('user/messages/{id}/read', [ClientMessageController::class, 'markRead']);
    Route::get('user/signature-documents', [SignatureDocumentController::class, 'userIndex']);
    Route::post('user/signature-documents/{id}/sign', [SignatureDocumentController::class, 'sign']);
    Route::get('user/signature-documents/{id}/download', [SignatureDocumentController::class, 'download']);
    Route::get('user/documents', [DocumentController::class, 'userIndex']);
    Route::get('user/notifications', [NotificationController::class, 'index']);
    Route::post('user/notifications/mark-read', [NotificationController::class, 'markAllRead']);

    // Admin Endpoints
    Route::prefix('admin')->group(function () {
        Route::get('dashboard', [AdminDashboardController::class, 'stats']);
        Route::get('valuations', [AdminValuationController::class, 'index']);
        Route::get('valuations/{id}', [AdminValuationController::class, 'show']);
        Route::put('valuations/{id}/result', [AdminValuationController::class, 'updateResult']);
        Route::apiResource('properties', AdminPropertyController::class);
        Route::get('appointments', [AdminAppointmentController::class, 'index']);
        Route::put('appointments/{id}/status', [AdminAppointmentController::class, 'updateStatus']);
        Route::get('exposes', [AdminExposeController::class, 'index']);
        Route::put('exposes/{id}/unlock', [AdminExposeController::class, 'unlock']);
    });
});
