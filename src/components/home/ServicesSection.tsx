"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface ServiceItem {
  number: string;
  title: string;
  description: string;
  actionText: string;
  image: string;
  link: string;
}

const servicesData: ServiceItem[] = [
  {
    number: "01",
    title: "Buy a Property",
    description: "Browse available apartments, houses, land and commercial properties for purchase.",
    actionText: "Browse Properties",
    image: "/images/category-houses.png",
    link: "/properties?type=buy",
  },
  {
    number: "02",
    title: "Rent a Property",
    description: "Browse available rental properties across the Rhein-Neckar-Kreis region.",
    actionText: "Browse Rentals",
    image: "/images/category-apartments.png",
    link: "/properties?type=rent",
  },
  {
    number: "03",
    title: "Property Search Request",
    description: "Submit your detailed requirements for a property you would like to buy or rent.",
    actionText: "Submit Search Request",
    image: "/images/featured-apartment.png",
    link: "/services/search-request",
  },
  {
    number: "04",
    title: "Free Property Valuation",
    description: "Submit your property details and documents to request a free valuation, prepared manually by our office.",
    actionText: "Request Free Valuation",
    image: "/images/featured-townhouse.png",
    link: "/services/valuation",
  },
  {
    number: "05",
    title: "Sell or Rent Out Your Property",
    description: "Planning to sell or rent out your property? Share your property details with our team, and we’ll guide you through the next steps.",
    actionText: "Submit Property Request",
    image: "/images/category-commercial.png",
    link: "/services/sell-or-rent",
  },
];

const servicesDataAr: ServiceItem[] = [
  {
    number: "01",
    title: "شراء عقار",
    description: "تصفح الشقق والمنازل والأراضي والعقارات التجارية المتاحة للشراء.",
    actionText: "تصفح العقارات",
    image: "/images/category-houses.png",
    link: "/properties?type=buy",
  },
  {
    number: "02",
    title: "استئجار عقار",
    description: "تصفح العقارات المتاحة للإيجار في جميع أنحاء منطقة راين-نيكار-كرايس.",
    actionText: "تصفح الإيجارات",
    image: "/images/category-apartments.png",
    link: "/properties?type=rent",
  },
  {
    number: "03",
    title: "طلب بحث عن عقار",
    description: "أرسل مواصفات العقار الذي تبحث عنه للشراء أو الإيجار وسنتابع لك أفضل الفرص.",
    actionText: "إرسال طلب بحث",
    image: "/images/featured-apartment.png",
    link: "/services/search-request",
  },
  {
    number: "04",
    title: "تقييم عقاري مجاني",
    description: "أرسل تفاصيل عقارك ومستنداته للحصول على تقييم سوقي مجاني يُعد يدوياً بواسطة مكتبنا.",
    actionText: "طلب تقييم مجاني",
    image: "/images/featured-townhouse.png",
    link: "/services/valuation",
  },
  {
    number: "05",
    title: "بيع أو تأجير عقارك",
    description: "تخطط لبيع أو تأجير عقارك؟ شارك تفاصيله مع فريقنا وسنرشدك في كل خطوة.",
    actionText: "إرسال طلب عرض عقار",
    image: "/images/category-commercial.png",
    link: "/services/sell-or-rent",
  },
];

const servicesDataDe: ServiceItem[] = [
  {
    number: "01",
    title: "Immobilie kaufen",
    description: "Entdecken Sie verfügbare Wohnungen, Häuser, Grundstücke und Gewerbeimmobilien zum Kauf.",
    actionText: "Immobilien ansehen",
    image: "/images/category-houses.png",
    link: "/properties?type=buy",
  },
  {
    number: "02",
    title: "Immobilie mieten",
    description: "Entdecken Sie verfügbare Mietobjekte im gesamten Rhein-Neckar-Kreis.",
    actionText: "Mietobjekte ansehen",
    image: "/images/category-apartments.png",
    link: "/properties?type=rent",
  },
  {
    number: "03",
    title: "Suchauftrag aufgeben",
    description: "Übermitteln Sie Ihre genauen Anforderungen für eine Immobilie zum Kauf oder zur Miete.",
    actionText: "Suchauftrag absenden",
    image: "/images/featured-apartment.png",
    link: "/services/search-request",
  },
  {
    number: "04",
    title: "Kostenlose Immobilienbewertung",
    description: "Übermitteln Sie Ihre Objektdaten und Unterlagen für eine kostenfreie Bewertung, individuell erstellt durch unser Büro.",
    actionText: "Kostenlose Bewertung anfragen",
    image: "/images/featured-townhouse.png",
    link: "/services/valuation",
  },
  {
    number: "05",
    title: "Immobilie verkaufen oder vermieten",
    description: "Sie planen den Verkauf oder die Vermietung Ihrer Immobilie? Teilen Sie uns Ihre Objektdaten mit – wir begleiten Sie durch alle Schritte.",
    actionText: "Objektanfrage absenden",
    image: "/images/category-commercial.png",
    link: "/services/sell-or-rent",
  },
];

export function ServicesSection({ content }: { content?: any } = {}) {
  const { lang, t } = useLanguage();
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const badge =
    lang === "ar"
      ? content?.__hasArBadge
        ? content.badge
        : t("home.services_badge")
      : lang === "de"
      ? content?.__hasDeBadge
        ? content.badge
        : t("home.services_badge")
      : content?.badge || "Our Services";
  const headline =
    lang === "ar"
      ? content?.__hasArHeadline
        ? content.headline
        : t("home.services_title")
      : lang === "de"
      ? content?.__hasDeHeadline
        ? content.headline
        : t("home.services_title")
      : content?.headline || (
          <>
            Our Real Estate <br className="hidden sm:inline" />
            Services.
          </>
        );
  const subheadline =
    lang === "ar"
      ? content?.__hasArSubheadline
        ? content.subheadline
        : t("home.services_sub")
      : lang === "de"
      ? content?.__hasDeSubheadline
        ? content.subheadline
        : t("home.services_sub")
      : content?.subheadline || "Personal brokerage for buying and renting property in the Rhein-Neckar-Kreis region — clear advice at every step.";
  const baseList = lang === "ar" ? servicesDataAr : lang === "de" ? servicesDataDe : servicesData;
  const items: ServiceItem[] =
    lang === "en" && Array.isArray(content?.services) && content.services.length > 0
      ? content.services.map((s: any, idx: number) => ({
          number: s.num || `0${idx + 1}`,
          title: s.title || baseList[idx]?.title || "Service",
          description: s.description || s.desc || baseList[idx]?.description || "",
          actionText: s.action || baseList[idx]?.actionText || "Explore",
          image: s.image || baseList[idx % baseList.length]?.image || "/images/category-houses.png",
          link: s.href || baseList[idx]?.link || "/services",
        }))
      : baseList;

  return (
    <section id="services" className="pt-28 pb-20 px-6 sm:px-8 md:px-12 max-w-[1392px] mx-auto w-full">
      {/* 06 — Our Real Estate Services Header (Figma #80:764) */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16 lg:mb-20">
        <div className="flex flex-col gap-3">
          <span className="text-xs font-bold uppercase tracking-wider text-[#D10101]">
            {badge}
          </span>
          <h2
            className="text-3xl sm:text-4xl md:text-5xl lg:text-[60px] font-semibold text-[#1C1C1C] tracking-tight leading-[1.08]"
            style={{ fontFamily: "var(--font-manrope)" }}
          >
            {headline}
          </h2>
        </div>
        <p className="text-base sm:text-lg text-[#6E6B68] max-w-md font-normal leading-relaxed">
          {subheadline}
        </p>
      </div>

      {/* Service Directory Rows (Figma #80:770: editorial directory layout) */}
      <div className="flex flex-col border-t border-[#1C1C1C]/10">
        {items.map((item, index) => {
          const isHovered = hoveredIndex === index;

          return (
            <Link
              key={item.number}
              href={item.link}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
              className="group py-10 lg:py-12 border-b border-[#1C1C1C]/10 transition-colors duration-300 block cursor-pointer"
            >
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 lg:gap-8">
                {/* 1. Small Service Index Number on the far left (width: 96px) */}
                <div className="w-16 lg:w-24 shrink-0">
                  <span className="text-lg sm:text-xl font-medium text-[#8E8B85] tracking-tight">
                    {item.number}
                  </span>
                </div>

                {/* 2. Large Editorial Service Title (Figma style_83585c62: 56px Manrope SemiBold) */}
                <div className="w-full lg:w-[456px] shrink-0">
                  <h3
                    className="text-3xl sm:text-4xl md:text-5xl lg:text-[56px] font-semibold text-[#1C1C1C] group-hover:text-[#D10101] tracking-[-0.03em] leading-[1.04] transition-colors duration-300"
                    style={{ fontFamily: "var(--font-manrope)" }}
                  >
                    {item.title}
                  </h3>
                </div>

                {/* 3. Central Image Reveal Area (ZERO background / shadow in default state; reveals prominently on hover) */}
                <div className="hidden md:block w-[200px] lg:w-[240px] h-[112px] lg:h-[135px] shrink-0 relative pointer-events-none">
                  <div
                    className={`w-full h-full relative rounded-[16px] overflow-hidden shadow-2xl transition-all duration-300 ease-out ${
                      isHovered ? "opacity-100 scale-100" : "opacity-0 scale-95"
                    }`}
                  >
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                </div>

                {/* 4. Service Description and Text Link (width: 320px) */}
                <div className="w-full lg:w-[320px] shrink-0 flex flex-col gap-3.5">
                  <p className="text-sm sm:text-base text-[#6E6B68] font-normal leading-[1.6]">
                    {item.description}
                  </p>
                  <span className="text-sm font-semibold text-[#1C1C1C] underline underline-offset-4 group-hover:text-[#D10101] transition-colors flex items-center gap-1.5">
                    {item.actionText}
                  </span>
                </div>

                {/* 5. Circular Arrow Button on the far right (Figma layout_a56f717b: 80px x 80px) */}
                <div className="w-16 h-16 lg:w-20 lg:h-20 rounded-full border border-[#1C1C1C]/20 group-hover:border-[#D10101] group-hover:bg-[#D10101] text-[#1C1C1C] group-hover:text-white flex items-center justify-center shrink-0 transition-all duration-300 self-end lg:self-center">
                  <ArrowUpRight
                    size={28}
                    className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                  />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
