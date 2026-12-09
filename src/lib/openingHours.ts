import type { Language } from "@/lib/i18n";

export interface OpeningHoursDisplay {
  weekdays: string;
  saturday: string;
  sunday: string;
}

export function resolveOpeningHours(
  settings: Record<string, any> | null | undefined,
  lang: Language
): OpeningHoursDisplay {
  const oh = settings?.opening_hours || {};

  const pickHour = (
    baseKey: "hours_weekdays" | "hours_saturday" | "hours_sunday",
    fallbackDe: string,
    fallbackEn: string,
    fallbackAr: string
  ): string => {
    if (lang === "de") {
      return oh[`${baseKey}_de`] || oh[baseKey] || fallbackDe;
    }
    if (lang === "ar") {
      return oh[`${baseKey}_ar`] || oh[baseKey] || fallbackAr;
    }
    return oh[baseKey] || fallbackEn;
  };

  return {
    weekdays: pickHour(
      "hours_weekdays",
      "Mo – Fr: 09:00 – 18:00 Uhr",
      "Mon – Fri: 09:00 – 18:00",
      "الإثنين – الجمعة: 09:00 – 18:00"
    ),
    saturday: pickHour(
      "hours_saturday",
      "Sa: Nach Vereinbarung",
      "Sat: By appointment",
      "السبت: بموعد مسبق"
    ),
    sunday: pickHour(
      "hours_sunday",
      "So: Geschlossen",
      "Sun: Closed",
      "الأحد: مغلق"
    ),
  };
}
