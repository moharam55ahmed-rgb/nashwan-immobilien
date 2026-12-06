<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\LocalContact;
use App\Models\Page;
use App\Models\Redirect;
use App\Models\ServiceFormField;
use App\Models\SiteSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CmsController extends Controller
{
    /**
     * Get list of all published pages for frontend navigation and sitemap.
     */
    public function index(): JsonResponse
    {
        $pages = Page::where('status', 'published')
            ->where(function ($q) {
                $q->whereNull('published_at')->orWhere('published_at', '<=', now());
            })
            ->orderBy('sort_order')
            ->get([
                'id', 'title', 'title_de', 'title_ar', 'slug', 'template',
                'meta_title', 'meta_title_de', 'meta_title_ar',
                'meta_description', 'meta_description_de', 'meta_description_ar',
                'canonical_url', 'updated_at',
            ]);

        return response()->json([
            'status' => 'success',
            'data' => $pages,
        ]);
    }

    /**
     * Get single page by slug with its active modular sections and SEO meta.
     */
    public function show(string $slug, Request $request): JsonResponse
    {
        $slugAliases = match ($slug) {
            'impressum', 'imprint' => ['imprint', 'impressum'],
            'privacy', 'datenschutz' => ['privacy', 'datenschutz'],
            default => [$slug],
        };
        $query = Page::whereIn('slug', $slugAliases);

        // Allow previewing draft pages when ?preview=1 is passed from the CMS admin
        $isPreview = $request->boolean('preview');
        if (! $isPreview) {
            $query->where('status', 'published')
                ->where(function ($q) {
                    $q->whereNull('published_at')->orWhere('published_at', '<=', now());
                });
        }

        $page = $query->with(['activeSections' => function ($q) {
            $q->orderBy('sort_order');
        }])->first();

        if (!$page) {
            // Check if there is an active 301/302 redirect for this slug
            $redirect = Redirect::where('from_path', '/' . ltrim($slug, '/'))
                ->where('is_active', true)
                ->first();

            if ($redirect) {
                return response()->json([
                    'status' => 'redirect',
                    'redirect_to' => $redirect->to_path,
                    'status_code' => $redirect->status_code,
                ], $redirect->status_code);
            }

            return response()->json([
                'status' => 'error',
                'message' => 'Page not found',
            ], 404);
        }

        return response()->json([
            'status' => 'success',
            'data' => [
                'id' => $page->id,
                'title' => $page->title,
                'title_de' => $page->title_de,
                'title_ar' => $page->title_ar,
                'slug' => $page->slug,
                'template' => $page->template,
                'status' => $page->status,
                'seo' => [
                    'meta_title' => $page->meta_title ?: $page->title,
                    'meta_title_de' => $page->meta_title_de ?: $page->title_de,
                    'meta_title_ar' => $page->meta_title_ar ?: $page->title_ar,
                    'meta_description' => $page->meta_description,
                    'meta_description_de' => $page->meta_description_de,
                    'meta_description_ar' => $page->meta_description_ar,
                    'canonical_url' => $page->canonical_url,
                    'og_image' => $page->og_image,
                    'no_index' => (bool)$page->no_index,
                    'schema_markup' => $page->schema_markup,
                ],
                'sections' => $page->activeSections->map(function ($section) {
                    return [
                        'id' => $section->id,
                        'section_type' => $section->section_type,
                        'title' => $section->title,
                        'title_de' => $section->title_de,
                        'title_ar' => $section->title_ar,
                        'content' => $section->content,
                        'content_de' => $section->content_de,
                        'content_ar' => $section->content_ar,
                        'settings' => $section->settings,
                        'sort_order' => $section->sort_order,
                        'is_active' => (bool)$section->is_active,
                    ];
                }),
                'updated_at' => $page->updated_at->toIso8601String(),
            ],
        ]);
    }

    /**
     * Get global site settings (branding, navigation, footer, contact, social).
     */
    public function settings(): JsonResponse
    {
        $settings = SiteSetting::all();
        $grouped = [];

        foreach ($settings as $setting) {
            $val = $setting->value;
            if ($setting->type === 'json' || $setting->type === 'array') {
                $val = json_decode($setting->value, true);
            } elseif ($setting->type === 'boolean') {
                $val = filter_var($setting->value, FILTER_VALIDATE_BOOLEAN);
            }
            $grouped[$setting->group][$setting->key] = $val;

            if ($setting->value_de !== null) {
                $valDe = $setting->value_de;
                if ($setting->type === 'json' || $setting->type === 'array') {
                    $valDe = json_decode($setting->value_de, true);
                } elseif ($setting->type === 'boolean') {
                    $valDe = filter_var($setting->value_de, FILTER_VALIDATE_BOOLEAN);
                }
                $grouped[$setting->group][$setting->key . '_de'] = $valDe;
            }

            if ($setting->value_ar !== null) {
                $valAr = $setting->value_ar;
                if ($setting->type === 'json' || $setting->type === 'array') {
                    $valAr = json_decode($setting->value_ar, true);
                } elseif ($setting->type === 'boolean') {
                    $valAr = filter_var($setting->value_ar, FILTER_VALIDATE_BOOLEAN);
                }
                $grouped[$setting->group][$setting->key . '_ar'] = $valAr;
            }
        }

        return response()->json([
            'status' => 'success',
            'data' => $grouped,
        ]);
    }

    /**
     * Check redirects table.
     */
    public function checkRedirect(Request $request): JsonResponse
    {
        $path = $request->query('path', '/');
        $redirect = Redirect::where('from_path', $path)
            ->where('is_active', true)
            ->first();

        if ($redirect) {
            return response()->json([
                'status' => 'redirect',
                'redirect_to' => $redirect->to_path,
                'status_code' => $redirect->status_code,
            ]);
        }

        return response()->json([
            'status' => 'none',
        ]);
    }

    /**
     * Get active Local Contacts & Service Areas ordered by sort_order.
     */
    public function localContacts(): JsonResponse
    {
        $contacts = LocalContact::where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return response()->json([
            'status' => 'success',
            'data' => $contacts,
        ]);
    }

    /**
     * Get configurable form fields & custom questions for a service.
     */
    public function serviceFields(string $serviceKey): JsonResponse
    {
        $fields = ServiceFormField::where('service_key', $serviceKey)
            ->orderBy('step_number')
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return response()->json([
            'status' => 'success',
            'data' => $fields,
        ]);
    }
}
