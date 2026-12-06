<?php

namespace App\Traits;

use App\Services\AutoTranslateService;

/**
 * Automatically translates German (_de) fields into English (base) and Arabic (_ar)
 * on model save (and vice versa if only English is provided), without overwriting
 * manual translations entered in the same save.
 */
trait AutoTranslatesFields
{
    public static bool $disableAutoTranslation = false;

    public static function bootAutoTranslatesFields(): void
    {
        static::saving(function ($model) {
            if (static::$disableAutoTranslation) {
                return;
            }

            if (method_exists($model, 'shouldAutoTranslate') && ! $model->shouldAutoTranslate()) {
                return;
            }

            /** @var AutoTranslateService $translator */
            $translator = app(AutoTranslateService::class);

            $textFields = property_exists($model, 'translatableTextFields')
                ? $model->translatableTextFields
                : [];

            foreach ($textFields as $base) {
                $deCol = "{$base}_de";
                $arCol = "{$base}_ar";

                $deVal = $model->getAttribute($deCol);
                $enVal = $model->getAttribute($base);
                $arVal = $model->getAttribute($arCol);

                $deDirty = $model->isDirty($deCol) && filled($deVal);
                $enDirty = $model->isDirty($base) && filled($enVal);
                $arDirty = $model->isDirty($arCol) && filled($arVal);

                // Primary direction: German -> English & Arabic
                if (filled($deVal)) {
                    if (! filled($enVal) || ($deDirty && ! $enDirty)) {
                        $model->setAttribute($base, $translator->translate((string) $deVal, 'de', 'en') ?? $deVal);
                    }
                    if (! filled($arVal) || ($deDirty && ! $arDirty)) {
                        $model->setAttribute($arCol, $translator->translate((string) $deVal, 'de', 'ar') ?? $deVal);
                    }
                } elseif (filled($enVal)) {
                    // Fallback direction: English -> German & Arabic (only when empty)
                    if (! filled($deVal)) {
                        $model->setAttribute($deCol, $translator->translate((string) $enVal, 'en', 'de') ?? $enVal);
                    }
                    if (! filled($arVal)) {
                        $model->setAttribute($arCol, $translator->translate((string) $enVal, 'en', 'ar') ?? $enVal);
                    }
                }
            }

            // Copy-only fields (e.g. formatted_price, agent_name) when empty
            $copyFields = property_exists($model, 'translatableCopyFields')
                ? $model->translatableCopyFields
                : [];

            foreach ($copyFields as $base) {
                $deCol = "{$base}_de";
                $arCol = "{$base}_ar";

                $deVal = $model->getAttribute($deCol);
                $enVal = $model->getAttribute($base);
                $arVal = $model->getAttribute($arCol);

                if (filled($deVal)) {
                    if (! filled($enVal)) {
                        $model->setAttribute($base, $deVal);
                    }
                    if (! filled($arVal)) {
                        $model->setAttribute($arCol, $deVal);
                    }
                } elseif (filled($enVal)) {
                    if (! filled($deVal)) {
                        $model->setAttribute($deCol, $enVal);
                    }
                    if (! filled($arVal)) {
                        $model->setAttribute($arCol, $enVal);
                    }
                }
            }

            // JSON array fields (e.g. content, options)
            $jsonFields = property_exists($model, 'translatableJsonFields')
                ? $model->translatableJsonFields
                : [];

            foreach ($jsonFields as $base) {
                $deCol = "{$base}_de";
                $arCol = "{$base}_ar";

                $deVal = $model->getAttribute($deCol);
                $enVal = $model->getAttribute($base);
                $arVal = $model->getAttribute($arCol);

                $hasDe = is_array($deVal) && ! empty($deVal);
                $hasEn = is_array($enVal) && ! empty($enVal);
                $hasAr = is_array($arVal) && ! empty($arVal);

                $deDirty = $model->isDirty($deCol) && $hasDe;
                $enDirty = $model->isDirty($base) && $hasEn;
                $arDirty = $model->isDirty($arCol) && $hasAr;

                if ($hasDe) {
                    if (! $hasEn || ($deDirty && ! $enDirty)) {
                        $model->setAttribute($base, $translator->translateArray($deVal, 'de', 'en'));
                    }
                    if (! $hasAr || ($deDirty && ! $arDirty)) {
                        $model->setAttribute($arCol, $translator->translateArray($deVal, 'de', 'ar'));
                    }
                } elseif ($hasEn) {
                    if (! $hasDe) {
                        $model->setAttribute($deCol, $translator->translateArray($enVal, 'en', 'de'));
                    }
                    if (! $hasAr) {
                        $model->setAttribute($arCol, $translator->translateArray($enVal, 'en', 'ar'));
                    }
                }
            }
        });
    }
}
