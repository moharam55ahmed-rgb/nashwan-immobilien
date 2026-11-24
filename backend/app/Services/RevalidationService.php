<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class RevalidationService
{
    protected string $frontendUrl;
    protected string $secret;

    public function __construct()
    {
        $this->frontendUrl = rtrim(env('NEXTJS_URL', 'http://localhost:3000'), '/');
        $this->secret = env('REVALIDATION_SECRET', 'nashwan_cms_secret_2026');
    }

    /**
     * Trigger cache revalidation on Next.js frontend for a given path.
     */
    public function revalidate(string $path): bool
    {
        $normalizedPath = '/' . ltrim($path, '/');
        $endpoint = "{$this->frontendUrl}/api/revalidate";

        try {
            $response = Http::timeout(2)
                ->acceptJson()
                ->post($endpoint, [
                    'path' => $normalizedPath,
                    'secret' => $this->secret,
                ]);

            if ($response->successful()) {
                Log::info("[RevalidationService] Revalidated path successfully: {$normalizedPath}");
                return true;
            }

            Log::warning("[RevalidationService] Failed to revalidate {$normalizedPath}: " . $response->body());
            return false;
        } catch (\Throwable $e) {
            // Non-blocking catch to avoid interrupting Filament saves if Next.js dev server is momentarily busy
            Log::info("[RevalidationService] Next.js revalidation skipped for {$normalizedPath}: " . $e->getMessage());
            return false;
        }
    }

    /**
     * Batch revalidate multiple paths.
     */
    public function revalidateMany(array $paths): void
    {
        foreach (array_unique($paths) as $path) {
            $this->revalidate($path);
        }
    }
}
