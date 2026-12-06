"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { Language, TRANSLATIONS } from "@/lib/i18n";

interface LanguageContextValue {
  lang: Language;
  isDe: boolean;
  isAr: boolean;
  isRtl: boolean;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: (key: string, fallback?: string) => string;
  pick: <T = string>(enVal: T, arVal?: T | null, deVal?: T | null) => T;
  tr: (de: string, en: string, ar: string) => string;
}

const STORAGE_KEY = "nashwan_lang_v2";

const LanguageContext = createContext<LanguageContextValue>({
  lang: "de",
  isDe: true,
  isAr: false,
  isRtl: false,
  setLang: () => {},
  toggleLang: () => {},
  t: (key, fallback) => TRANSLATIONS.de[key] ?? TRANSLATIONS.en[key] ?? fallback ?? key,
  pick: (enVal, _arVal, deVal) => (deVal !== undefined && deVal !== null && deVal !== "" ? deVal : enVal),
  tr: (de) => de,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>("de");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "de" || saved === "ar" || saved === "en") {
        setLangState(saved);
        document.documentElement.lang = saved;
        document.documentElement.dir = saved === "ar" ? "rtl" : "ltr";
      } else {
        document.documentElement.lang = "de";
        document.documentElement.dir = "ltr";
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore
    }
    if (typeof document !== "undefined") {
      document.documentElement.lang = next;
      document.documentElement.dir = next === "ar" ? "rtl" : "ltr";
    }
  }, []);

  const toggleLang = useCallback(() => {
    const order: Language[] = ["de", "en", "ar"];
    const next = order[(order.indexOf(lang) + 1) % order.length];
    setLang(next);
  }, [lang, setLang]);

  const t = useCallback(
    (key: string, fallback?: string): string => {
      return TRANSLATIONS[lang]?.[key] ?? TRANSLATIONS.de[key] ?? TRANSLATIONS.en[key] ?? fallback ?? key;
    },
    [lang]
  );

  const pick = useCallback(
    <T = string,>(enVal: T, arVal?: T | null, deVal?: T | null): T => {
      if (lang === "ar" && arVal !== undefined && arVal !== null && arVal !== "") {
        return arVal;
      }
      if (lang === "de" && deVal !== undefined && deVal !== null && deVal !== "") {
        return deVal;
      }
      return enVal;
    },
    [lang]
  );

  const tr = useCallback(
    (de: string, en: string, ar: string): string => {
      if (lang === "ar") return ar;
      if (lang === "en") return en;
      return de;
    },
    [lang]
  );

  return (
    <LanguageContext.Provider
      value={{
        lang,
        isDe: lang === "de",
        isAr: lang === "ar",
        isRtl: lang === "ar",
        setLang,
        toggleLang,
        t,
        pick,
        tr,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
