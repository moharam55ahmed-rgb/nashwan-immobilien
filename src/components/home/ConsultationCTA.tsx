"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export function ConsultationCTA({ content }: { content?: Record<string, any> } = {}) {
  const { lang, t, tr, isRtl } = useLanguage();
  const imgSrc = content?.background_image || content?.image || "/images/cta-consultation.png";
  const badgeText =
    lang === "ar"
      ? content?.__hasArBadge
        ? content.badge
        : t("home.cta_badge")
      : lang === "de"
      ? content?.__hasDeBadge
        ? content.badge
        : t("home.cta_badge")
      : content?.badge || "Free Consultation";
  const headline =
    lang === "ar"
      ? content?.__hasArHeadline
        ? content.headline
        : t("home.cta_title")
      : lang === "de"
      ? content?.__hasDeHeadline
        ? content.headline
        : t("home.cta_title")
      : content?.headline || (
          <>
            Your Next Move <br />
            Starts Here.
          </>
        );
  const subheadline =
    lang === "ar"
      ? content?.__hasArSubheadline
        ? content.subheadline
        : t("home.cta_sub")
      : lang === "de"
      ? content?.__hasDeSubheadline
        ? content.subheadline
        : t("home.cta_sub")
      : content?.subheadline || "Book a free initial consultation and talk to us about your property plans in the Rhein-Neckar-Kreis region.";
  const ctaText =
    lang === "ar"
      ? content?.__hasArPrimaryCta
        ? content.primary_cta_text
        : t("nav.book_consultation")
      : lang === "de"
      ? content?.__hasDePrimaryCta
        ? content.primary_cta_text
        : t("nav.book_consultation")
      : content?.primary_cta_text || "Book a Free Consultation";
  const ctaLink = content?.primary_cta_link || "/contact?topic=consultation#contact-form";
  const phone = content?.phone || "+49 176 63262176";

  return (
    <section
      id="consultation"
      className="pt-20 sm:pt-28 pb-20 px-4 sm:px-6 lg:px-20 max-w-[1440px] mx-auto w-full scroll-mt-28"
    >
      {/* 09 — Consultation CTA Composition (Figma #53:710 / #84:757) */}
      <div className="relative w-full max-w-[1280px] mx-auto lg:h-[640px] flex flex-col lg:block">
        {/* Right Media: Figma #84:758 (x: 440, y: 0, w: 840, h: 640, r: 32px) */}
        <div className="w-full lg:w-[840px] h-[340px] sm:h-[440px] md:h-[500px] lg:h-[640px] lg:absolute lg:right-0 lg:top-0 rounded-[32px] overflow-hidden shadow-xl bg-[#EFECE6] relative order-1 lg:order-none">
          <Image
            src={imgSrc}
            alt="Nashwan Immobilien Luxury Villa Consultation"
            fill
            priority
            className="object-cover object-center"
            sizes="(max-width: 1024px) 100vw, 840px"
          />
        </div>

        {/* Left Card: Figma #84:761 (x: 0, y: 67, w: 640, r: 32px, bg: #D10101, p: 64px) */}
        <div className="relative z-10 w-full lg:w-[640px] bg-[#D10101] rounded-[32px] p-8 sm:p-12 lg:p-16 text-white shadow-2xl flex flex-col justify-between -mt-16 sm:-mt-20 lg:mt-0 lg:absolute lg:left-0 lg:top-[67px] order-2 lg:order-none">
          <div className="flex flex-col gap-5 sm:gap-6">
            <span className="text-xs font-semibold uppercase tracking-[0.08em] text-white">
              {badgeText}
            </span>
            <h2
              className="text-4xl sm:text-5xl lg:text-[68px] font-bold tracking-tight text-white leading-[1.02]"
              style={{ fontFamily: "var(--font-manrope)", letterSpacing: "-0.035em" }}
            >
              {headline}
            </h2>
            <p className="text-base sm:text-lg text-white/95 max-w-[460px] leading-[1.6] font-normal pt-1">
              {subheadline}
            </p>
          </div>

          <div className="pt-8 sm:pt-10 flex flex-wrap items-center gap-6">
            <Link
              href={ctaLink}
              className="h-[52px] px-8 rounded-full bg-white hover:bg-neutral-100 text-[#1C1C1C] text-base font-semibold transition-all shadow-[0_1px_2px_rgba(28,28,28,0.04),0_8px_24px_rgba(28,28,28,0.06)] active:scale-95 flex items-center justify-center gap-3"
            >
              <span>{ctaText}</span>
              <ArrowRight size={20} className={isRtl ? "rotate-180" : ""} />
            </Link>
            <a
              href={`tel:${phone.replace(/\s+/g, "")}`}
              className="text-sm font-medium text-white underline underline-offset-4 hover:text-white/80 transition-colors"
            >
              {tr("oder telefonisch unter", "or call", "أو اتصل على")} <span dir="ltr" className="inline-block">{phone}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
