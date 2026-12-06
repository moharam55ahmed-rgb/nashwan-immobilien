<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SetAdminLocale
{
    public const SUPPORTED = ['de', 'en', 'ar'];

    public function handle(Request $request, Closure $next): Response
    {
        $locale = $request->session()->get('admin_locale')
            ?? $request->cookie('admin_locale')
            ?? 'de';

        if (! in_array($locale, self::SUPPORTED, true)) {
            $locale = 'de';
        }

        app()->setLocale($locale);

        return $next($request);
    }
}
