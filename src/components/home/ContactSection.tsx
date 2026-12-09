"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { MapPin, Phone, Mail, Globe, Clock, ArrowRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { cmsApi } from "@/lib/api";
import { resolveOpeningHours } from "@/lib/openingHours";

export function ContactSection({ content }: { content?: Record<string, any> } = {}) {
  const { lang, t, isRtl } = useLanguage();
  const [settings, setSettings] = useState<Record<string, any> | null>(null);

  useEffect(() => {
    cmsApi.getSettings().then((data) => {
      if (data) setSettings(data);
    });
  }, []);

  const openingHours = resolveOpeningHours(settings, lang);
  const badge =
    lang === "ar"
      ? content?.__hasArBadge
        ? content.badge
        : t("home.contact_badge")
      : lang === "de"
      ? content?.__hasDeBadge
        ? content.badge
        : t("home.contact_badge")
      : content?.badge || "Contact & Location";
  const headline =
    lang === "ar"
      ? content?.__hasArHeadline
        ? content.headline
        : t("home.contact_title")
      : lang === "de"
      ? content?.__hasDeHeadline
        ? content.headline
        : t("home.contact_title")
      : content?.headline || (
          <>
            Visit Us in <br className="hidden sm:inline" />
            Hockenheim.
          </>
        );
  const subheadline =
    lang === "ar"
      ? content?.__hasArSubheadline
        ? content.subheadline
        : t("home.contact_sub")
      : lang === "de"
      ? content?.__hasDeSubheadline
        ? content.subheadline
        : t("home.contact_sub")
      : content?.subheadline || "Get in touch about buying, renting or a free property valuation in the Rhein-Neckar-Kreis region.";
  const address =
    lang === "ar"
      ? "هينتر دين بيرغن 14A، 68766 هوكنهايم، ألمانيا"
      : lang === "de"
      ? "Hinter Den Bergen 14A, 68766 Hockenheim, Deutschland"
      : content?.address || "Hinter Den Bergen 14A, 68766 Hockenheim, Germany";
  const phone = content?.phone || "+49 176 63262176";
  const email = content?.email || "info@nashwan-immobilien.de";

  return (
    <section id="contact" className="pt-20 pb-28 px-4 md:px-8 max-w-[1392px] mx-auto w-full">
      {/* 10 — Contact & Location Composition */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
        {/* Left Column: Contact Details (Figma: width 520px) */}
        <div className="lg:col-span-6 flex flex-col gap-8">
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
            <p className="text-base sm:text-lg text-[#6E6B68] max-w-lg font-normal leading-relaxed pt-1">
              {subheadline}
            </p>
          </div>

          {/* Details List */}
          <div className="flex flex-col divide-y divide-[#E5E3E0] border-t border-b border-[#E5E3E0]">
            {/* Address */}
            <div className="py-4.5 flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-[#FFF1F1] text-[#D10101] flex items-center justify-center shrink-0">
                <MapPin size={18} />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#8E8B85]">
                  {t("home.address_label")}
                </span>
                <span className="text-sm sm:text-base font-semibold text-[#1C1C1C] pt-0.5">
                  {address}
                </span>
              </div>
            </div>

            {/* Phone */}
            <div className="py-4.5 flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-[#FFF1F1] text-[#D10101] flex items-center justify-center shrink-0">
                <Phone size={18} />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#8E8B85]">
                  {t("home.phone_label")}
                </span>
                <a
                  href={`tel:${phone.replace(/\s+/g, "")}`}
                  dir="ltr"
                  className="text-sm sm:text-base font-semibold text-[#1C1C1C] hover:text-[#D10101] transition-colors pt-0.5 w-fit inline-block"
                >
                  {phone}
                </a>
              </div>
            </div>

            {/* Email */}
            <div className="py-4.5 flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-[#FFF1F1] text-[#D10101] flex items-center justify-center shrink-0">
                <Mail size={18} />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#8E8B85]">
                  {t("home.email_label")}
                </span>
                <a
                  href={`mailto:${email}`}
                  dir="ltr"
                  className="text-sm sm:text-base font-semibold text-[#1C1C1C] hover:text-[#D10101] transition-colors pt-0.5 w-fit"
                >
                  {email}
                </a>
              </div>
            </div>

            {/* Opening Hours */}
            <div className="py-4.5 flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-[#FFF1F1] text-[#D10101] flex items-center justify-center shrink-0">
                <Clock size={18} />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#8E8B85]">
                  {t("contact.office_hours")}
                </span>
                <div className="text-sm font-semibold text-[#1C1C1C] pt-0.5 space-y-0.5">
                  <p>{openingHours.weekdays}</p>
                  <p className="text-xs text-[#6E6B68] font-medium">
                    {openingHours.saturday} · {openingHours.sunday}
                  </p>
                </div>
              </div>
            </div>

            {/* Service Area */}
            <div className="py-4.5 flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-[#FFF1F1] text-[#D10101] flex items-center justify-center shrink-0">
                <Globe size={18} />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#8E8B85]">
                  {t("home.service_area_label")}
                </span>
                <span className="text-sm sm:text-base font-semibold text-[#1C1C1C] pt-0.5">
                  {t("home.service_area_value")}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 pt-2">
            <Link
              href="/contact"
              className="bg-[#D10101] hover:bg-[#B50000] text-white px-8 py-3.5 rounded-full font-bold text-sm shadow-md transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              <span>{t("common.contact_us")}</span>
              <ArrowRight size={16} className={isRtl ? "rotate-180" : ""} />
            </Link>
            <Link
              href="/contact?topic=consultation#contact-form"
              className="border border-[#1C1C1C] text-[#1C1C1C] hover:bg-[#1C1C1C] hover:text-white px-8 py-3.5 rounded-full font-bold text-sm transition-all active:scale-95 text-center"
            >
              {t("nav.book_consultation")}
            </Link>
          </div>
        </div>

        {/* Right Column: Authentic Map Card from Figma with Location Pin */}
        <div className="lg:col-span-6 relative w-full h-[460px] sm:h-[540px] rounded-[32px] overflow-hidden border border-[#E5E3E0] shadow-xl bg-[#EFECE6]">
          <Image
            src="/images/map-placeholder.png"
            alt="Office Location Map Hockenheim"
            fill
            className="object-cover"
          />

          {/* Interactive Pin Marker matching Figma #53:832 */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-3 z-10 select-none pointer-events-none">
            {/* Red Circle Marker */}
            <div className="w-11 h-11 rounded-full bg-[#D10101] text-white flex items-center justify-center shadow-2xl border-2 border-white animate-bounce duration-1000">
              <MapPin size={22} className="fill-white" />
            </div>

            {/* White Label Card */}
            <div className="bg-white/95 backdrop-blur-md px-4 py-2.5 rounded-xl shadow-xl border border-[#E5E3E0] text-center flex flex-col gap-0.5">
              <span className="text-xs font-bold text-[#1C1C1C]">
                Nashwan Immobilien
              </span>
              <span className="text-[11px] text-[#6E6B68]">
                Hinter Den Bergen 14A, Hockenheim
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
