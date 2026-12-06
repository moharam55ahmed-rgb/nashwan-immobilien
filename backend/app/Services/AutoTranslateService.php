<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class AutoTranslateService
{
    /**
     * Keys inside CMS JSON content arrays that must NEVER be translated.
     */
    protected const SKIP_KEYS = [
        'image',
        'background_image',
        'photo',
        'avatar',
        'icon',
        'link',
        'href',
        'url',
        'primary_cta_link',
        'secondary_cta_link',
        'cta_link',
        'slug',
        'email',
        'phone',
        'num',
        'dark_mode',
        'license_highlight',
    ];

    /**
     * Translate a plain string from $sourceLang to $targetLang (e.g. 'de' -> 'en', 'de' -> 'ar').
     * Returns null on failure so saving never crashes.
     */
    public function translate(?string $text, string $sourceLang = 'de', string $targetLang = 'en'): ?string
    {
        if ($text === null) {
            return null;
        }

        $trimmed = trim($text);
        if ($trimmed === '' || $sourceLang === $targetLang || $this->shouldSkipValue($trimmed)) {
            return $text;
        }

        $cacheKey = 'auto_tr_' . md5($sourceLang . '|' . $targetLang . '|' . $trimmed);

        if (Cache::has($cacheKey)) {
            return Cache::get($cacheKey);
        }

        $translated = $this->translateWithDeepL($trimmed, $sourceLang, $targetLang)
            ?? $this->translateWithGoogleGtx($trimmed, $sourceLang, $targetLang)
            ?? $this->translateWithMyMemory($trimmed, $sourceLang, $targetLang);

        if ($translated !== null && trim($translated) !== '') {
            $clean = trim($translated);
            Cache::put($cacheKey, $clean, now()->addDays(7));

            return $clean;
        }

        return null;
    }

    /**
     * Recursively translate translatable string values inside a JSON array (CMS content / options).
     */
    public function translateArray(array $data, string $sourceLang = 'de', string $targetLang = 'en'): array
    {
        $result = [];

        foreach ($data as $key => $value) {
            if (is_string($key) && in_array(strtolower($key), self::SKIP_KEYS, true)) {
                $result[$key] = $value;
                continue;
            }

            if (is_array($value)) {
                $result[$key] = $this->translateArray($value, $sourceLang, $targetLang);
            } elseif (is_string($value)) {
                $result[$key] = $this->translate($value, $sourceLang, $targetLang) ?? $value;
            } else {
                $result[$key] = $value;
            }
        }

        return $result;
    }

    protected function shouldSkipValue(string $value): bool
    {
        // Skip URLs, paths, emails, pure numbers/prices/postcodes
        if (preg_match('#^(https?://|/|mailto:|tel:)#i', $value)) {
            return true;
        }
        if (filter_var($value, FILTER_VALIDATE_EMAIL)) {
            return true;
        }
        if (preg_match('/^[\d\s.,€$%+\-\/()]+$/u', $value)) {
            return true;
        }

        return false;
    }

    protected function translateWithDeepL(string $text, string $sourceLang, string $targetLang): ?string
    {
        $apiKey = env('DEEPL_API_KEY');
        if (empty($apiKey)) {
            return null;
        }

        try {
            $endpoint = str_ends_with($apiKey, ':fx')
                ? 'https://api-free.deepl.com/v2/translate'
                : 'https://api.deepl.com/v2/translate';

            $response = Http::timeout(4)
                ->withHeaders(['Authorization' => 'DeepL-Auth-Key ' . $apiKey])
                ->asForm()
                ->post($endpoint, [
                    'text' => $text,
                    'source_lang' => strtoupper($sourceLang),
                    'target_lang' => strtoupper($targetLang),
                ]);

            if ($response->successful()) {
                return $response->json('translations.0.text');
            }
        } catch (\Throwable $e) {
            Log::warning('[AutoTranslateService] DeepL failed: ' . $e->getMessage());
        }

        return null;
    }

    protected function translateWithGoogleGtx(string $text, string $sourceLang, string $targetLang): ?string
    {
        try {
            $response = Http::timeout(4)
                ->withHeaders(['User-Agent' => 'Mozilla/5.0'])
                ->get('https://translate.googleapis.com/translate_a/single', [
                    'client' => 'gtx',
                    'sl' => $sourceLang,
                    'tl' => $targetLang,
                    'dt' => 't',
                    'q' => $text,
                ]);

            if ($response->successful()) {
                $payload = $response->json();
                if (is_array($payload) && isset($payload[0]) && is_array($payload[0])) {
                    $chunks = [];
                    foreach ($payload[0] as $segment) {
                        if (is_array($segment) && isset($segment[0]) && is_string($segment[0])) {
                            $chunks[] = $segment[0];
                        }
                    }
                    $joined = implode('', $chunks);
                    if (trim($joined) !== '') {
                        return $joined;
                    }
                }
            }
        } catch (\Throwable $e) {
            Log::warning('[AutoTranslateService] Google GTX failed: ' . $e->getMessage());
        }

        return null;
    }

    protected function translateWithMyMemory(string $text, string $sourceLang, string $targetLang): ?string
    {
        try {
            $response = Http::timeout(4)->get('https://api.mymemory.translated.net/get', [
                'q' => mb_substr($text, 0, 500),
                'langpair' => "{$sourceLang}|{$targetLang}",
            ]);

            if ($response->successful()) {
                $translated = $response->json('responseData.translatedText');
                if (is_string($translated) && trim($translated) !== '' && ! str_contains($translated, 'MYMEMORY WARNING')) {
                    return html_entity_decode($translated, ENT_QUOTES | ENT_HTML5, 'UTF-8');
                }
            }
        } catch (\Throwable $e) {
            Log::warning('[AutoTranslateService] MyMemory failed: ' . $e->getMessage());
        }

        return null;
    }
}
