"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, ChevronDown, ArrowRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface HeroProps {
  content?: Record<string, any>;
}

export function Hero({ content }: HeroProps = {}) {
  const { lang, t, tr, isRtl } = useLanguage();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"buy" | "rent">("buy");
  const [location, setLocation] = useState("City or postcode");
  const [propertyType, setPropertyType] = useState("All types");
  const [priceRange, setPriceRange] = useState("Any price");

  const [isLocationOpen, setIsLocationOpen] = useState(false);
  const [isTypeOpen, setIsTypeOpen] = useState(false);
  const [isPriceOpen, setIsPriceOpen] = useState(false);

  const handleSearch = (e: React.MouseEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    params.set("type", activeTab);
    if (location !== "City or postcode" && location !== "All Locations") {
      params.set("location", location);
    }
    if (propertyType !== "All types") {
      params.set("propertyType", propertyType);
    }
    if (priceRange !== "Any price") {
      params.set("priceRange", priceRange);
    }
    router.push(`/properties?${params.toString()}`);
  };

  const scrollToConsultation = (e: React.MouseEvent) => {
    e.preventDefault();
    const elem = document.getElementById("consultation");
    if (elem) {
      elem.scrollIntoView({ behavior: "smooth", block: "start" });
      if (typeof window !== "undefined" && window.location.hash !== "#consultation") {
        window.history.pushState(null, "", "#consultation");
      }
    } else {
      window.location.href = "/#consultation";
    }
  };

  const locationLabels: Record<string, string> = {
    "City or postcode": tr("Stadt oder PLZ", "City or postcode", "المدينة أو الرمز البريدي"),
    "Hockenheim": tr("Hockenheim", "Hockenheim", "هوكنهايم"),
    "Heidelberg": tr("Heidelberg", "Heidelberg", "هايدلبرغ"),
    "Mannheim": tr("Mannheim", "Mannheim", "مانهايم"),
    "Schwetzingen": tr("Schwetzingen", "Schwetzingen", "شفيتسينغن"),
    "All Locations": tr("Alle Standorte", "All Locations", "جميع المناطق"),
  };
  const typeLabels: Record<string, string> = {
    "All types": tr("Alle Immobilienarten", "All types", "جميع الأنواع"),
    "House": tr("Haus", "House", "منزل"),
    "Apartment": tr("Wohnung", "Apartment", "شقة"),
    "Land & Plots": tr("Grundstücke", "Land & Plots", "أراضي وقطع بناء"),
    "Commercial": tr("Gewerbe", "Commercial", "تجاري"),
  };
  const priceLabels: Record<string, string> = {
    "Any price": tr("Beliebiger Preis", "Any price", "أي سعر"),
    "Up to € 300,000": tr("Bis 300.000 €", "Up to € 300,000", "حتى 300,000 €"),
    "€ 300k - € 600k": tr("300 Tsd. – 600 Tsd. €", "€ 300k - € 600k", "300 ألف - 600 ألف €"),
    "€ 600k - € 1M": tr("600 Tsd. – 1 Mio. €", "€ 600k - € 1M", "600 ألف - 1 مليون €"),
    "Above € 1M": tr("Über 1 Mio. €", "Above € 1M", "أكثر من 1 مليون €"),
  };

  return (
    <section className="relative pt-2 sm:pt-4 pb-6 sm:pb-8 px-3 sm:px-6 lg:px-8 flex justify-center w-full">
      {/* 02 — Hero Media (Figma Dimensions: 1392px x 912px, border-radius: 32px) */}
      <div className="relative w-full max-w-[1392px] min-h-[680px] sm:min-h-[820px] lg:h-[912px] rounded-[24px] sm:rounded-[32px] overflow-hidden flex flex-col justify-between shadow-2xl">
        {/* Background Image: Authentic Figma Hero Image */}
        <div className="absolute inset-0 z-0">
          <Image
            src={content?.background_image || "/images/hero-main.png"}
            alt="Nashwan Immobilien Luxury Real Estate"
            fill
            priority
            className="object-cover object-center"
          />
          {/* Dual Linear Gradient Scrims matching exact Figma values */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: `
                linear-gradient(${isRtl ? "270deg" : "90deg"}, rgba(28, 28, 28, 0.55) 0%, rgba(28, 28, 28, 0.16) 55%, transparent 100%),
                linear-gradient(180deg, rgba(28, 28, 28, 0.22) 0%, rgba(28, 28, 28, 0.12) 20%, rgba(28, 28, 28, 0.35) 60%, rgba(28, 28, 28, 0.78) 100%)
              `,
            }}
          />
        </div>

        {/* Top spacer for floating navbar clearance */}
        <div className="relative z-10 h-24 sm:h-24" />

        {/* Hero Bottom Area containing Copy on start and Search on end */}
        <div className="relative z-20 flex flex-col lg:flex-row lg:items-end justify-between mt-auto">
          {/* Start side: Hero Copy (Right in RTL, Left in LTR) */}
          <div className="flex flex-col gap-4 sm:gap-5 text-white max-w-[650px] lg:max-w-[520px] xl:max-w-[620px] px-5 pt-4 pb-7 sm:p-10 lg:p-14">
            <h1
              className={
                isRtl
                  ? "text-[30px] sm:text-5xl md:text-6xl lg:text-[52px] xl:text-[60px] font-bold leading-[1.32]"
                  : "text-4xl sm:text-6xl md:text-7xl lg:text-[76px] xl:text-[84px] font-bold tracking-tight leading-[1.05]"
              }
              style={{ fontFamily: isRtl ? "var(--font-cairo), sans-serif" : "var(--font-manrope)", letterSpacing: isRtl ? "0" : "-0.035em" }}
            >
              {lang === "ar" ? (
                content?.__hasArHeadline ? (
                  content.headline
                ) : (
                  <>
                    {t("hero.headline_1")} <br />
                    {t("hero.headline_2")}
                  </>
                )
              ) : lang === "de" ? (
                content?.__hasDeHeadline ? (
                  content.headline
                ) : (
                  <>
                    {t("hero.headline_1")} <br />
                    {t("hero.headline_2")}
                  </>
                )
              ) : content?.headline ? (
                content.headline
              ) : (
                <>
                  Find a Place That <br />
                  Feels Like Home.
                </>
              )}
            </h1>

            <p className="text-sm sm:text-lg text-white/95 max-w-[480px] leading-[1.7] font-normal">
              {lang === "ar"
                ? content?.__hasArSubheadline
                  ? content.subheadline
                  : t("hero.subheadline")
                : lang === "de"
                ? content?.__hasDeSubheadline
                  ? content.subheadline
                  : t("hero.subheadline")
                : content?.subheadline || (
                    <>
                      Discover exceptional properties for sale and rent <br className="hidden sm:inline" />
                      across the Rhein-Neckar-Kreis region.
                    </>
                  )}
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5 pt-2 sm:pt-3">
              <Link
                href={content?.primary_cta_link || "/properties"}
                className="flex items-center justify-center gap-2.5 bg-[#D10101] hover:bg-[#B50000] text-white h-[48px] sm:h-[52px] px-7 sm:px-8 rounded-full font-semibold text-sm sm:text-base shadow-xl shadow-red-950/30 transition-all active:scale-95 w-full sm:w-auto"
                style={{ fontFamily: isRtl ? "var(--font-cairo), sans-serif" : "var(--font-manrope)" }}
              >
                <span>
                  {lang === "ar"
                    ? content?.__hasArPrimaryCta
                      ? content.primary_cta_text
                      : t("hero.cta_explore")
                    : lang === "de"
                    ? content?.__hasDePrimaryCta
                      ? content.primary_cta_text
                      : t("hero.cta_explore")
                    : content?.primary_cta_text || "Explore Properties"}
                </span>
                <ArrowRight size={18} className={isRtl ? "rotate-180" : ""} />
              </Link>
              <button
                type="button"
                onClick={scrollToConsultation}
                className="flex items-center justify-center bg-white hover:bg-neutral-100 text-[#1C1C1C] h-[48px] sm:h-[52px] px-7 sm:px-8 rounded-full font-semibold text-sm sm:text-base transition-all shadow-md active:scale-95 cursor-pointer w-full sm:w-auto"
                style={{ fontFamily: isRtl ? "var(--font-cairo), sans-serif" : "var(--font-manrope)" }}
              >
                {lang === "ar"
                  ? content?.__hasArSecondaryCta
                    ? content.secondary_cta_text
                    : t("nav.book_consultation")
                  : lang === "de"
                  ? content?.__hasDeSecondaryCta
                    ? content.secondary_cta_text
                    : t("nav.book_consultation")
                  : content?.secondary_cta_text || "Book a Consultation"}
              </button>
            </div>
          </div>

          {/* End side: Exact Figma Carve — Search Notch (Left in RTL, Right in LTR) */}
          <div className={`w-full lg:w-auto relative z-30 lg:absolute lg:bottom-0 ${isRtl ? "lg:left-0" : "lg:right-0"}`}>
            {/* The #F8F7F5 Carve Notch wrapper */}
            <div
              className={`relative bg-[#F8F7F5] rounded-t-[28px] sm:rounded-t-[32px] lg:rounded-none p-3 sm:p-4 lg:pt-5 lg:pb-4 ${
                isRtl
                  ? "lg:rounded-tr-[32px] lg:pr-5 lg:pl-4"
                  : "lg:rounded-tl-[32px] lg:pl-5 lg:pr-4"
              }`}
              style={{ backgroundColor: "#F8F7F5" }}
            >
              {/* Concave Corner Top */}
              <svg
                className={`hidden lg:block absolute -top-[24px] w-[24px] h-[24px] text-[#F8F7F5] fill-current pointer-events-none ${
                  isRtl ? "left-0 scale-x-[-1]" : "right-0"
                }`}
                viewBox="0 0 24 24"
                style={{ fill: "#F8F7F5", color: "#F8F7F5" }}
              >
                <path d="M24,0 C24,13.255 13.255,24 0,24 L24,24 Z" fill="#F8F7F5" />
              </svg>
              {/* Concave Corner Side */}
              <svg
                className={`hidden lg:block absolute bottom-0 w-[24px] h-[24px] text-[#F8F7F5] fill-current pointer-events-none ${
                  isRtl ? "-right-[24px] scale-x-[-1]" : "-left-[24px]"
                }`}
                viewBox="0 0 24 24"
                style={{ fill: "#F8F7F5", color: "#F8F7F5" }}
              >
                <path d="M0,24 C13.255,24 24,13.255 24,0 L24,24 Z" fill="#F8F7F5" />
              </svg>

              {/* Exact Figma Hero Search Card (#62:854, width: 672px, bg-[#1C1C1C], rounded-[24px]) */}
              <div className="bg-[#1C1C1C] rounded-[24px] p-6 sm:p-7 text-white shadow-2xl flex flex-col gap-6 w-full lg:w-[672px]">
                {/* Buy / Rent Switcher Tabs */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveTab("buy")}
                  className={`w-20 h-9 rounded-full text-xs font-semibold transition-all cursor-pointer flex items-center justify-center ${
                    activeTab === "buy"
                      ? "bg-white text-[#1C1C1C] shadow-sm"
                      : "text-white/65 hover:text-white"
                  }`}
                >
                  {t("hero.search_tab_buy")}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("rent")}
                  className={`w-20 h-9 rounded-full text-xs font-semibold transition-all cursor-pointer flex items-center justify-center ${
                    activeTab === "rent"
                      ? "bg-white text-[#1C1C1C] shadow-sm"
                      : "text-white/65 hover:text-white"
                  }`}
                >
                  {t("hero.search_tab_rent")}
                </button>
              </div>

              {/* Horizontal 3-Column Fields + 64px Red Action Button */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                {/* Field 1: Location */}
                <div
                  className="flex-1 flex flex-col gap-1 cursor-pointer pe-3 relative"
                  onClick={() => {
                    setIsLocationOpen(!isLocationOpen);
                    setIsTypeOpen(false);
                    setIsPriceOpen(false);
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-white/80">
                      {tr("Standort", "Location", "الموقع")}
                    </span>
                    <ChevronDown size={14} className="text-white/60" />
                  </div>
                  <span className="text-sm font-normal text-white truncate">
                    {locationLabels[location] || location}
                  </span>

                  {isLocationOpen && (
                    <div className="absolute bottom-full start-0 mb-2 w-48 bg-[#252525] border border-white/10 rounded-xl p-2 shadow-xl z-50 flex flex-col text-xs text-neutral-200">
                      {["Hockenheim", "Heidelberg", "Mannheim", "Schwetzingen", "All Locations"].map((loc) => (
                        <button
                          key={loc}
                          onClick={(e) => {
                            e.stopPropagation();
                            setLocation(loc);
                            setIsLocationOpen(false);
                          }}
                          className="text-start px-3 py-2 rounded-lg hover:bg-white/10 transition-colors"
                        >
                          {locationLabels[loc] || loc}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="hidden sm:block w-px h-10 bg-white/10 shrink-0" />

                {/* Field 2: Property Type */}
                <div
                  className="flex-1 flex flex-col gap-1 cursor-pointer sm:px-3 relative"
                  onClick={() => {
                    setIsTypeOpen(!isTypeOpen);
                    setIsLocationOpen(false);
                    setIsPriceOpen(false);
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-white/80">
                      {tr("Immobilienart", "Property Type", "نوع العقار")}
                    </span>
                    <ChevronDown size={14} className="text-white/60" />
                  </div>
                  <span className="text-sm font-normal text-white truncate">
                    {typeLabels[propertyType] || propertyType}
                  </span>

                  {isTypeOpen && (
                    <div className="absolute bottom-full start-0 mb-2 w-48 bg-[#252525] border border-white/10 rounded-xl p-2 shadow-xl z-50 flex flex-col text-xs text-neutral-200">
                      {["All types", "House", "Apartment", "Land & Plots", "Commercial"].map((typeVal) => (
                        <button
                          key={typeVal}
                          onClick={(e) => {
                            e.stopPropagation();
                            setPropertyType(typeVal);
                            setIsTypeOpen(false);
                          }}
                          className="text-start px-3 py-2 rounded-lg hover:bg-white/10 transition-colors"
                        >
                          {typeLabels[typeVal] || typeVal}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="hidden sm:block w-px h-10 bg-white/10 shrink-0" />

                {/* Field 3: Price Range */}
                <div
                  className="flex-1 flex flex-col gap-1 cursor-pointer sm:ps-3 relative"
                  onClick={() => {
                    setIsPriceOpen(!isPriceOpen);
                    setIsLocationOpen(false);
                    setIsTypeOpen(false);
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-white/80">
                      {tr("Preisspanne", "Price Range", "نطاق السعر")}
                    </span>
                    <ChevronDown size={14} className="text-white/60" />
                  </div>
                  <span className="text-sm font-normal text-white truncate">
                    {priceLabels[priceRange] || priceRange}
                  </span>

                  {isPriceOpen && (
                    <div className="absolute bottom-full end-0 mb-2 w-48 bg-[#252525] border border-white/10 rounded-xl p-2 shadow-xl z-50 flex flex-col text-xs text-neutral-200">
                      {["Any price", "Up to € 300,000", "€ 300k - € 600k", "€ 600k - € 1M", "Above € 1M"].map((p) => (
                        <button
                          key={p}
                          onClick={(e) => {
                            e.stopPropagation();
                            setPriceRange(p);
                            setIsPriceOpen(false);
                          }}
                          className="text-start px-3 py-2 rounded-lg hover:bg-white/10 transition-colors"
                        >
                          {priceLabels[p] || p}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Red Search Button: Full-width pill on mobile, 64px circle on sm+ */}
                <button
                  type="button"
                  onClick={handleSearch}
                  className="w-full sm:w-16 h-12 sm:h-16 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white flex items-center justify-center gap-2 shrink-0 shadow-lg shadow-red-900/40 active:scale-95 transition-all cursor-pointer sm:ms-2 mt-2 sm:mt-0 font-semibold text-sm"
                  aria-label={t("hero.search_btn")}
                >
                  <Search size={20} className="text-white" />
                  <span className="sm:hidden">{t("hero.search_btn")}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
  );
}
