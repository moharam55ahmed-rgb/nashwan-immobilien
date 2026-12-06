"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export function PropertyTypes({ content }: { content?: Record<string, any> } = {}) {
  const { lang, t, tr } = useLanguage();
  const badgeText =
    lang === "ar"
      ? content?.__hasArBadge
        ? content.badge
        : t("home.types_badge")
      : lang === "de"
      ? content?.__hasDeBadge
        ? content.badge
        : t("home.types_badge")
      : content?.badge || "Property Types";
  const headlineText =
    lang === "ar"
      ? content?.__hasArHeadline
        ? content.headline
        : t("home.types_title")
      : lang === "de"
      ? content?.__hasDeHeadline
        ? content.headline
        : t("home.types_title")
      : content?.headline || "Explore by Property Type";
  const subheadlineText =
    lang === "ar"
      ? content?.__hasArSubheadline
        ? content.subheadline
        : t("home.types_sub")
      : lang === "de"
      ? content?.__hasDeSubheadline
        ? content.subheadline
        : t("home.types_sub")
      : content?.subheadline || "Apartments, houses, land and commercial property for sale and rent.";
  return (
    <section className="pt-24 pb-16 px-4 md:px-8 max-w-[1392px] mx-auto w-full">
      {/* 04 — Explore by Property Type Header */}
      <div className="flex flex-col gap-3 mb-14">
        <span className="text-xs font-bold uppercase tracking-wider text-[#D10101]">
          {badgeText}
        </span>
        <h2
          className="text-3xl sm:text-4xl md:text-5xl font-semibold text-[#1C1C1C] tracking-tight"
          style={{ fontFamily: "var(--font-manrope)" }}
        >
          {headlineText}
        </h2>
        <p className="text-base sm:text-lg text-[#6E6B68] max-w-xl font-normal">
          {subheadlineText}
        </p>
      </div>

      {/* Editorial Grid matching exact Figma composition */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Column: Category — Apartments (Height: 640px, borderRadius: 20px) */}
        <Link
          href="#properties"
          className="lg:col-span-6 group relative min-h-[500px] lg:h-[640px] rounded-[20px] overflow-hidden bg-[#EFECE6] border border-[#E5E3E0] hover:border-[#D10101]/40 shadow-sm transition-all duration-300 block"
        >
          <Image
            src="/images/category-apartments.png"
            alt="Apartments"
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
          />
          {/* Scrim */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent group-hover:from-black/90 transition-colors" />

          {/* Label bottom left & Arrow bottom right */}
          <div className="absolute bottom-0 left-0 right-0 p-8 flex items-end justify-between text-white z-10">
            <div className="flex flex-col gap-1">
              <h3
                className="text-2xl sm:text-3xl font-bold tracking-tight text-white"
                style={{ fontFamily: "var(--font-manrope)" }}
              >
                {tr("Wohnungen", "Apartments", "شقق سكنية")}
              </h3>
              <span className="text-sm text-white/85 font-medium">
                {tr("Wohnungen entdecken", "Browse apartments", "تصفح الشقق")}
              </span>
            </div>

            {/* Circular Arrow Button (Figma: turns Red on hover) */}
            <div className="w-11 h-11 rounded-full bg-white text-[#1C1C1C] group-hover:bg-[#D10101] group-hover:text-white flex items-center justify-center transition-all duration-300 shadow-md">
              <ArrowUpRight size={20} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>
          </div>
        </Link>

        {/* Right Column: Stacked Houses on top, Land & Commercial on bottom */}
        <div className="lg:col-span-6 flex flex-col gap-6 justify-between">
          {/* Top Tile: Category — Houses (Height: 308px) */}
          <Link
            href="#properties"
            className="group relative h-[290px] lg:h-[308px] rounded-[20px] overflow-hidden bg-[#EFECE6] border border-[#E5E3E0] hover:border-[#D10101]/40 shadow-sm transition-all duration-300 block"
          >
            <Image
              src="/images/category-houses.png"
              alt="Houses"
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent group-hover:from-black/90 transition-colors" />

            <div className="absolute bottom-0 left-0 right-0 p-7 flex items-end justify-between text-white z-10">
              <div className="flex flex-col gap-1">
                <h3
                  className="text-2xl font-bold tracking-tight text-white"
                  style={{ fontFamily: "var(--font-manrope)" }}
                >
                  {tr("Häuser", "Houses", "منازل وفلل")}
                </h3>
                <span className="text-sm text-white/85 font-medium">
                  {tr("Häuser entdecken", "Browse houses", "تصفح المنازل")}
                </span>
              </div>
              <div className="w-11 h-11 rounded-full bg-white text-[#1C1C1C] group-hover:bg-[#D10101] group-hover:text-white flex items-center justify-center transition-all duration-300 shadow-md">
                <ArrowUpRight size={19} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </div>
          </Link>

          {/* Bottom Pair: Land & Plots + Commercial (Each Height: 308px) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 h-auto sm:h-[308px]">
            {/* Category — Land & Plots */}
            <Link
              href="#properties"
              className="group relative h-[260px] sm:h-full rounded-[20px] overflow-hidden bg-[#EFECE6] border border-[#E5E3E0] hover:border-[#D10101]/40 shadow-sm transition-all duration-300 block"
            >
              <Image
                src="/images/category-land.png"
                alt="Land & Plots"
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent group-hover:from-black/90 transition-colors" />

              <div className="absolute bottom-0 left-0 right-0 p-6 flex items-end justify-between text-white z-10">
                <div className="flex flex-col gap-0.5">
                  <h3
                    className="text-xl font-bold tracking-tight text-white"
                    style={{ fontFamily: "var(--font-manrope)" }}
                  >
                    {tr("Grundstücke", "Land & Plots", "أراضٍ وقسائم بناء")}
                  </h3>
                  <span className="text-xs text-white/85 font-medium">
                    {tr("Grundstücke entdecken", "Browse land", "تصفح الأراضي")}
                  </span>
                </div>
                <div className="w-10 h-10 rounded-full bg-white text-[#1C1C1C] group-hover:bg-[#D10101] group-hover:text-white flex items-center justify-center transition-all duration-300 shadow-md">
                  <ArrowUpRight size={18} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </div>
            </Link>

            {/* Category — Commercial */}
            <Link
              href="#properties"
              className="group relative h-[260px] sm:h-full rounded-[20px] overflow-hidden bg-[#EFECE6] border border-[#E5E3E0] hover:border-[#D10101]/40 shadow-sm transition-all duration-300 block"
            >
              <Image
                src="/images/category-commercial.png"
                alt="Commercial"
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent group-hover:from-black/90 transition-colors" />

              <div className="absolute bottom-0 left-0 right-0 p-6 flex items-end justify-between text-white z-10">
                <div className="flex flex-col gap-0.5">
                  <h3
                    className="text-xl font-bold tracking-tight text-white"
                    style={{ fontFamily: "var(--font-manrope)" }}
                  >
                    {tr("Gewerbe", "Commercial", "عقارات تجارية")}
                  </h3>
                  <span className="text-xs text-white/85 font-medium">
                    {tr("Gewerbe entdecken", "Browse commercial", "تصفح العقارات التجارية")}
                  </span>
                </div>
                <div className="w-10 h-10 rounded-full bg-white text-[#1C1C1C] group-hover:bg-[#D10101] group-hover:text-white flex items-center justify-center transition-all duration-300 shadow-md">
                  <ArrowUpRight size={18} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
