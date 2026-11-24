<?php

use App\Http\Controllers\SitemapController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return redirect('/admin');
});

Route::get('sitemap.xml', [SitemapController::class, 'index']);
Route::get('robots.txt', [SitemapController::class, 'robots']);

