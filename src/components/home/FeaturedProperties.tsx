"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { ArrowRight, ArrowUpRight, Heart } from "lucide-react";
import { ALL_PROPERTIES, Property } from "@/data/properties";
import { propertyApi, portalApi } from "@/lib/api";
import { adaptBackendProperty } from "@/lib/propertyAdapter";
import { useLanguage } from "@/context/LanguageContext";

export function FeaturedProperties({ content }: { content?: Record<string, any> } = {}) {
  const router = useRouter();
  const pathname = usePathname();
  const { lang, t, tr, isRtl } = useLanguage();
  const [properties, setProperties] = useState<Property[]>(ALL_PROPERTIES);
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const badgeText =
    lang === "ar"
      ? content?.__hasArBadge
        ? content.badge
        : t("home.featured_badge")
      : lang === "de"
      ? content?.__hasDeBadge
        ? content.badge
        : t("home.featured_badge")
      : content?.badge || "Featured Properties";
  const headlineText =
    lang === "ar"
      ? content?.__hasArHeadline
        ? content.headline
        : t("home.featured_title")
      : lang === "de"
      ? content?.__hasDeHeadline
        ? content.headline
        : t("home.featured_title")
      : content?.headline || "Discover Exceptional Spaces.";
  const subheadlineText =
    lang === "ar"
      ? content?.__hasArSubheadline
        ? content.subheadline
        : t("home.featured_sub")
      : lang === "de"
      ? content?.__hasDeSubheadline
        ? content.subheadline
        : t("home.featured_sub")
      : content?.subheadline || "A curated selection of homes for sale and rent across the Rhein-Neckar-Kreis region.";
  const ctaText =
    lang === "ar"
      ? content?.__hasArPrimaryCta
        ? content.primary_cta_text
        : t("common.view_all")
      : lang === "de"
      ? content?.__hasDePrimaryCta
        ? content.primary_cta_text
        : t("common.view_all")
      : content?.primary_cta_text || content?.cta_text || "View All Properties";
  const ctaLink = content?.primary_cta_link || content?.cta_link || "/properties";

  useEffect(() => {
    let isMounted = true;
    async function fetchFeatured() {
      try {
        const res = await propertyApi.getFeatured();
        const rawItems = (res as any)?.data || (Array.isArray(res) ? res : []);
        if (Array.isArray(rawItems) && rawItems.length > 0 && isMounted) {
          const adapted = rawItems.map(adaptBackendProperty);
          setProperties(adapted);
          setCurrentIndex(0);
        }
      } catch (err) {
        console.warn("[FeaturedProperties] Using initial properties:", err);
      }
    }
    fetchFeatured();
    if (typeof window !== "undefined" && localStorage.getItem("nashwan_token")) {
      portalApi
        .getSavedProperties()
        .then((res) => {
          if (!isMounted) return;
          const map: Record<string, boolean> = {};
          (res?.ids || []).forEach((id) => {
            map[String(id)] = true;
          });
          setFavorites(map);
        })
        .catch(() => {});
    }
    return () => {
      isMounted = false;
    };
  }, []);

  const visibleCount = 3;
  const maxIndex = Math.max(0, properties.length - visibleCount);
  const safeIndex = Math.min(currentIndex, maxIndex);
  const visibleProperties =
    properties.length <= visibleCount
      ? properties
      : properties.slice(safeIndex, safeIndex + visibleCount);
  const totalSteps = maxIndex + 1;
  const progressPercent = totalSteps > 0 ? ((safeIndex + 1) / totalSteps) * 100 : 100;

  const toggleFavorite = async (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const token = typeof window !== "undefined" ? localStorage.getItem("nashwan_token") : null;
    if (!token) {
      router.push(`/auth/signin?redirect=${encodeURIComponent(pathname || "/")}`);
      return;
    }
    try {
      const res = await portalApi.toggleSavedProperty(id);
      if (Array.isArray(res?.ids)) {
        const map: Record<string, boolean> = {};
        res.ids.forEach((pid) => {
          map[String(pid)] = true;
        });
        setFavorites(map);
      } else {
        setFavorites((prev) => ({ ...prev, [id]: Boolean(res?.saved) }));
      }
    } catch {
      router.push(`/auth/signin?redirect=${encodeURIComponent(pathname || "/")}`);
    }
  };

  return (
    <section id="properties" className="pt-28 pb-16 px-4 md:px-8 max-w-[1392px] mx-auto w-full">
      {/* 03 — Featured Properties Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
        <div className="flex flex-col gap-3">
          <span className="text-xs font-bold uppercase tracking-wider text-[#D10101]">
            {badgeText}
          </span>
          <h2
            className="text-3xl sm:text-4xl md:text-5xl lg:text-[60px] font-semibold text-[#1C1C1C] tracking-tight leading-[1.08]"
            style={{ fontFamily: "var(--font-manrope)" }}
          >
            {headlineText}
          </h2>
          <p className="text-base sm:text-lg text-[#6E6B68] max-w-xl font-normal pt-1">
            {subheadlineText}
          </p>
        </div>

        {/* View All Properties Action */}
        <Link
          href={ctaLink}
          className="h-11 px-6 rounded-full border border-[#1C1C1C] text-[#1C1C1C] hover:bg-[#1C1C1C] hover:text-white text-sm font-semibold flex items-center gap-2 transition-all group shrink-0"
        >
          <span>{ctaText}</span>
          <ArrowRight size={15} className={isRtl ? "rotate-180 transition-transform group-hover:-translate-x-1" : "transition-transform group-hover:translate-x-1"} />
        </Link>
      </div>

      {/* Property Carousel Cards: 3 columns with 40px gap matching Figma */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 xl:gap-10">
        {visibleProperties.map((property) => {
          const isFav = !!favorites[property.id];

          return (
            <Link
              key={property.id}
              href={`/properties/${property.slug}`}
              className="group flex flex-col justify-between cursor-pointer"
            >
              {/* Media Card (Figma: height 480px, borderRadius 24px) */}
              <div className="relative w-full h-[420px] sm:h-[480px] rounded-[24px] overflow-hidden bg-[#EFECE6] shadow-sm">
                <Image
                  src={property.image}
                  alt={property.title}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                />

                {/* Badge Top Left */}
                <div className="absolute top-4 left-4 z-10">
                  {property.type === "Rent" ? (
                    <span className="px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide bg-white text-[#1C1C1C] border border-[#E5E3E0] shadow-sm">
                      {t("common.for_rent")}
                    </span>
                  ) : (
                    <span className="px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide bg-[#1C1C1C] text-white">
                      {t("common.for_sale")}
                    </span>
                  )}
                </div>

                {/* Favorite Heart Top Right */}
                <button
                  onClick={(e) => toggleFavorite(property.id, e)}
                  className={`absolute top-4 right-4 z-10 w-11 h-11 rounded-full flex items-center justify-center transition-all ${
                    isFav
                      ? "bg-[#D10101] text-white shadow-md"
                      : "bg-white/80 hover:bg-white text-[#1C1C1C] backdrop-blur-sm"
                  }`}
                  aria-label={tr("Zu Favoriten hinzufügen", "Add to favorites", "إضافة إلى المفضلة")}
                >
                  <Heart
                    size={18}
                    className={`transition-colors ${isFav ? "fill-white" : ""}`}
                  />
                </button>

                {/* Figma #68:784 Carve — Notch (92px x 92px, rounded-tl-[46px], bg-[#F8F7F5]) with concave corners */}
                <div className="absolute bottom-0 right-0 w-[92px] h-[92px] bg-[#F8F7F5] rounded-tl-[46px] pointer-events-none z-10 flex items-center justify-center">
                  {/* Concave Corner Top: right: 0, top: -20px */}
                  <svg
                    className="absolute -top-[20px] right-0 w-[20px] h-[20px] text-[#F8F7F5] fill-current"
                    viewBox="0 0 20 20"
                  >
                    <path d="M20,0 C20,11.046 11.046,20 0,20 L20,20 Z" />
                  </svg>
                  {/* Concave Corner Left: bottom: 0, left: -20px */}
                  <svg
                    className="absolute bottom-0 -left-[20px] w-[20px] h-[20px] text-[#F8F7F5] fill-current"
                    viewBox="0 0 20 20"
                  >
                    <path d="M0,20 C11.046,20 20,11.046 20,0 L20,20 Z" />
                  </svg>

                  {/* Circular Arrow Button (68px x 68px, centered inside 92px notch) */}
                  <div
                    className={`pointer-events-auto w-[68px] h-[68px] rounded-full flex items-center justify-center transition-all shadow-sm ${
                      property.id === "1"
                        ? "bg-[#FDD8D8] text-[#1C1C1C] group-hover:bg-[#D10101] group-hover:text-white"
                        : property.id === "2"
                        ? "bg-[#FFF1F1] text-[#1C1C1C] group-hover:bg-[#D10101] group-hover:text-white"
                        : "bg-white border border-[#E5E3E0] text-[#1C1C1C] group-hover:bg-[#FFF1F1] group-hover:text-[#D10101]"
                    }`}
                  >
                    <ArrowUpRight
                      size={24}
                      className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </div>
                </div>
              </div>

              {/* Property Details Under Card */}
              <div className="pt-6 flex flex-col gap-2">
                <span className="text-xs font-semibold tracking-wide uppercase text-[#8E8B85]">
                  {lang === "ar"
                    ? property.ar?.facts || property.facts
                    : lang === "de"
                    ? property.de?.facts || property.facts
                    : property.facts}
                </span>

                <h3
                  className="text-2xl font-semibold text-[#1C1C1C] tracking-tight group-hover:text-[#D10101] transition-colors"
                  style={{ fontFamily: "var(--font-manrope)" }}
                >
                  {lang === "ar"
                    ? property.ar?.title || property.title
                    : lang === "de"
                    ? property.de?.title || property.title
                    : property.title}
                </h3>

                <p className="text-sm text-[#6E6B68] font-normal">
                  {lang === "ar"
                    ? property.ar?.location || property.location
                    : lang === "de"
                    ? property.de?.location || property.location
                    : property.location}
                </p>

                <div className="pt-2 flex items-baseline justify-between border-t border-[#E5E3E0] mt-2">
                  <span className="text-xs text-[#8E8B85] font-medium">
                    {lang === "ar"
                      ? property.ar?.priceLabel || property.priceLabel
                      : lang === "de"
                      ? property.de?.priceLabel || property.priceLabel
                      : property.priceLabel}
                  </span>
                  <span
                    dir="ltr"
                    className="text-2xl font-bold text-[#1C1C1C]"
                    style={{ fontFamily: "var(--font-manrope)" }}
                  >
                    {lang === "ar"
                      ? property.ar?.price || property.price
                      : lang === "de"
                      ? property.de?.price || property.price
                      : property.price}
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Carousel Progress Controls (Figma #139:795) */}
      <div className="pt-14 flex items-center justify-between border-t border-[#E5E3E0] mt-16">
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-[#D10101]">
            {String(safeIndex + 1).padStart(2, "0")}
          </span>
          <div className="w-24 sm:w-32 h-[3px] bg-[#E5E3E0] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#D10101] rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="text-xs font-bold text-[#8E8B85]">
            {String(totalSteps).padStart(2, "0")}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
            disabled={safeIndex <= 0}
            className="w-11 h-11 rounded-full border border-[#E5E3E0] bg-white hover:border-[#1C1C1C] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors text-[#1C1C1C]"
            aria-label={tr("Vorherige Immobilie", "Previous property", "العقار السابق")}
          >
            <ArrowRight size={16} className={isRtl ? "" : "rotate-180"} />
          </button>
          <button
            type="button"
            onClick={() => setCurrentIndex((prev) => Math.min(maxIndex, prev + 1))}
            disabled={safeIndex >= maxIndex}
            className="w-11 h-11 rounded-full border border-[#1C1C1C] bg-[#1C1C1C] hover:bg-[#D10101] hover:border-[#D10101] disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center justify-center transition-colors"
            aria-label={tr("Nächste Immobilie", "Next property", "العقار التالي")}
          >
            <ArrowRight size={16} className={isRtl ? "rotate-180" : ""} />
          </button>
        </div>
      </div>
    </section>
  );
}
