"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface AboutSectionProps {
  content?: Record<string, any>;
}

export function AboutSection({ content }: AboutSectionProps = {}) {
  const { lang, t, tr, isRtl } = useLanguage();
  return (
    <section id="about" className="pt-28 pb-20 px-4 md:px-8 max-w-[1392px] mx-auto w-full">
      {/* 05 — About Nashwan Immobilien Header */}
      <div className="text-center max-w-3xl mx-auto mb-20 flex flex-col gap-3">
        <span className="text-xs font-bold uppercase tracking-wider text-[#D10101]">
          {lang === "ar"
            ? content?.__hasArBadge
              ? content.badge
              : t("home.about_badge")
            : lang === "de"
            ? content?.__hasDeBadge
              ? content.badge
              : t("home.about_badge")
            : content?.badge || "About Nashwan Immobilien"}
        </span>
        <h2
          className="text-3xl sm:text-4xl md:text-5xl lg:text-[64px] font-bold text-[#1C1C1C] tracking-tight leading-[1.1]"
          style={{ fontFamily: "var(--font-manrope)" }}
        >
          {lang === "ar" ? (
            content?.__hasArHeadline ? content.headline : t("home.about_title")
          ) : lang === "de" ? (
            content?.__hasDeHeadline ? content.headline : t("home.about_title")
          ) : content?.headline ? (
            content.headline
          ) : (
            <>
              More Than Property. <br />
              A Partner You Can Trust.
            </>
          )}
        </h2>
      </div>

      {/* Composition */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <div className="lg:col-span-4 flex flex-col justify-between gap-10 h-full py-4">
          <div className="bg-white rounded-[20px] p-7 md:p-8 border border-[#E5E3E0] shadow-[0px_12px_32px_0px_rgba(28,28,28,0.06)] flex flex-col gap-2 max-w-sm">
            <span
              dir="ltr"
              className="text-4xl sm:text-5xl font-bold text-[#D10101] tracking-tight w-fit"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              §34c
            </span>
            <p className="text-sm text-[#6E6B68] leading-relaxed font-normal pt-1">
              {lang === "ar" ? (
                <>وسيط عقاري مرخّص رسمياً <br /> وفق GewO · غرفة IHK راين-نيكار</>
              ) : lang === "de" ? (
                <>Zugelassener Immobilienmakler <br /> nach GewO · IHK Rhein-Neckar</>
              ) : (
                <>Licensed real estate broker <br /> GewO · IHK Rhein-Neckar-Kreis</>
              )}
            </p>
          </div>

          <div className="flex flex-col gap-3 max-w-sm">
            <h3
              className="text-xl sm:text-2xl font-bold text-[#1C1C1C]"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              {tr("Persönliche Beratung", "Personal Guidance", "توجيه شخصي متكامل")}
            </h3>
            <p className="text-base text-[#6E6B68] leading-relaxed">
              {lang === "ar"
                ? content?.__hasArBody
                  ? content.body
                  : "من البحث الأول وحتى المعاينة وإتمام العقد، نقدم لك استشارة شخصية واضحة وشفافة بدون أي ضغط."
                : lang === "de"
                ? content?.__hasDeBody
                  ? content.body
                  : "Von der ersten Suche bis zur Besichtigung beraten wir Sie persönlich – klar, transparent und ohne Zeitdruck."
                : content?.body || "From the first search to the viewing, we advise you personally — clearly and without pressure."}
            </p>
          </div>
        </div>

        <div className="lg:col-span-4 relative flex justify-center">
          <div className="relative w-full max-w-[410px] h-[520px] sm:h-[600px] rounded-[24px] overflow-hidden shadow-lg bg-[#EFECE6] border border-[#E5E3E0]">
            <Image
              src={content?.image || "/images/about-office.png"}
              alt="Nashwan Immobilien Office Hockenheim"
              fill
              className="object-cover"
            />
          </div>

          <div className={`absolute -bottom-8 ${isRtl ? "-left-4 sm:-left-8" : "-right-4 sm:-right-8"} z-20 w-[240px] sm:w-[260px] bg-[#D10101] text-white p-6 rounded-[20px] shadow-2xl flex flex-col justify-between gap-5`}>
            <p className="text-base font-semibold leading-snug">
              {tr(
                "Ihr regionaler Immobilienpartner im Rhein-Neckar-Kreis.",
                "Your local real estate partner in the Rhein-Neckar-Kreis region.",
                "شريكك العقاري المحلي الموثوق في منطقة راين-نيكار-كرايس."
              )}
            </p>
            <div className="flex justify-end">
              <div className="w-10 h-10 rounded-full bg-white text-[#D10101] flex items-center justify-center shadow-md">
                <ArrowRight size={18} className={isRtl ? "rotate-180" : ""} />
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col justify-between gap-10 h-full py-4 ps-0 lg:ps-6">
          <div className="flex flex-col gap-3 max-w-sm">
            <h3
              className="text-xl sm:text-2xl font-bold text-[#1C1C1C]"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              {tr("Standort in Hockenheim", "Based in Hockenheim", "مقرنا في هوكنهايم")}
            </h3>
            <p className="text-base text-[#6E6B68] leading-relaxed">
              {tr(
                "Wohnungen, Häuser, Grundstücke und Gewerbeimmobilien zum Kauf und zur Miete im gesamten Rhein-Neckar-Kreis.",
                "Apartments, houses, land and commercial property for sale and rent across the Rhein-Neckar-Kreis region.",
                "شقق ومنازل وأراضٍ وعقارات تجارية للبيع والإيجار في مختلف مدن منطقة راين-نيكار-كرايس."
              )}
            </p>
          </div>

          <div className="flex flex-col gap-6 max-w-sm">
            <p className="text-base sm:text-lg font-medium text-[#1C1C1C] leading-relaxed">
              {tr(
                "Persönliche Vermittlung verbunden mit klaren digitalen Prozessen – damit jeder Schritt transparent bleibt.",
                "Personal brokerage combined with clear digital processes — so every step of your move stays transparent.",
                "وساطة عقارية شخصية مقترنة بإجراءات رقمية واضحة — لكي تبقى كل خطوة في رحلتك شفافة ومضمونة."
              )}
            </p>
            <div>
              <Link
                href="#contact"
                className="inline-flex items-center gap-2.5 bg-[#1C1C1C] hover:bg-black text-white px-7 py-3.5 rounded-full font-bold text-sm shadow-md transition-all active:scale-95"
              >
                <span>{tr("Mehr über uns erfahren", "Discover Our Story", "تعرّف على قصتنا")}</span>
                <ArrowRight size={16} className={isRtl ? "rotate-180" : ""} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
