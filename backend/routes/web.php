<?php

use App\Http\Controllers\SitemapController;
use App\Http\Middleware\SetAdminLocale;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return redirect('/admin');
});

Route::get('/admin/locale/{locale}', function (Request $request, string $locale) {
    if (! in_array($locale, SetAdminLocale::SUPPORTED, true)) {
        $locale = 'de';
    }
    $request->session()->put('admin_locale', $locale);

    return redirect()->back()->withCookie(cookie('admin_locale', $locale, 60 * 24 * 365));
})->name('admin.locale.switch');

Route::get('sitemap.xml', [SitemapController::class, 'index']);
Route::get('robots.txt', [SitemapController::class, 'robots']);

