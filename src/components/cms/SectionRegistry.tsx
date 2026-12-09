"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin, Phone, Mail, FileText, ShieldCheck } from "lucide-react";
import { Hero } from "@/components/home/Hero";
import { FeaturedProperties } from "@/components/home/FeaturedProperties";
import { PropertyTypes } from "@/components/home/PropertyTypes";
import { AboutSection } from "@/components/home/AboutSection";
import { ServicesSection } from "@/components/home/ServicesSection";
import { HowItWorks } from "@/components/home/HowItWorks";
import { WhyChooseUs } from "@/components/home/WhyChooseUs";
import { ConsultationCTA } from "@/components/home/ConsultationCTA";
import { ContactSection } from "@/components/home/ContactSection";
import { CmsSection } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";

interface SectionProps {
  section: CmsSection;
}

export function SectionRegistry({ section }: SectionProps) {
  const { lang, tr, isRtl } = useLanguage();
  const { section_type } = section;
  const baseContent = section.content || {};
  const arOverrides = section.content_ar || {};
  const deOverrides = section.content_de || {};
  const content: Record<string, any> =
    lang === "ar"
      ? {
          ...baseContent,
          ...Object.fromEntries(
            Object.entries(arOverrides).filter(([, v]) => v !== null && v !== undefined && v !== "")
          ),
          __isAr: true,
          __hasArHeadline: Boolean(arOverrides?.headline),
          __hasArSubheadline: Boolean(arOverrides?.subheadline),
          __hasArBadge: Boolean(arOverrides?.badge),
          __hasArBody: Boolean(arOverrides?.body),
          __hasArPrimaryCta: Boolean(arOverrides?.primary_cta_text),
          __hasArSecondaryCta: Boolean(arOverrides?.secondary_cta_text),
        }
      : lang === "de"
      ? {
          ...baseContent,
          ...Object.fromEntries(
            Object.entries(deOverrides).filter(([, v]) => v !== null && v !== undefined && v !== "")
          ),
          __isDe: true,
          __hasDeHeadline: Boolean(deOverrides?.headline),
          __hasDeSubheadline: Boolean(deOverrides?.subheadline),
          __hasDeBadge: Boolean(deOverrides?.badge),
          __hasDeBody: Boolean(deOverrides?.body),
          __hasDePrimaryCta: Boolean(deOverrides?.primary_cta_text),
          __hasDeSecondaryCta: Boolean(deOverrides?.secondary_cta_text),
        }
      : baseContent;
  const title =
    lang === "ar" && section.title_ar
      ? section.title_ar
      : lang === "de" && section.title_de
      ? section.title_de
      : section.title;

  switch (section_type) {
    // 01: Homepage Sections
    case "hero":
      return <Hero content={content} />;

    case "featured_properties":
      return <FeaturedProperties content={content} />;

    case "property_types":
      return <PropertyTypes content={content} />;

    case "about_us":
      return <AboutSection content={content} />;

    case "services":
      return <ServicesSection content={content} />;

    case "how_it_works":
      return <HowItWorks content={content} />;

    case "why_choose_us":
      return <WhyChooseUs content={content} />;

    case "consultation_cta":
      return <ConsultationCTA content={content} />;

    case "contact_location":
      return <ContactSection content={content} />;

    // 02: About Us & Services Modular Sections
    case "about_hero":
    case "services_hero":
      return (
        <section className="mb-24 w-full">
          {/* Header Title & Subtitle */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-10 border-b border-[#E5E3E0] mb-12">
            <div className="lg:col-span-8">
              {content.badge && (
                <span className="text-xs font-bold uppercase tracking-wider text-[#D10101] block mb-3">
                  {content.badge}
                </span>
              )}
              <h1
                className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-[#1C1C1C] leading-[1.05]"
                style={{ fontFamily: "var(--font-manrope)" }}
              >
                {content.headline || title}
              </h1>
            </div>

            {content.subheadline && (
              <div className="lg:col-span-4 pb-2">
                <p className="text-base sm:text-lg text-[#6E6B68] leading-relaxed">
                  {content.subheadline}
                </p>
              </div>
            )}
          </div>

          {/* Hero Image with Carved Bottom-Left Notch */}
          <div className="relative w-full h-[360px] sm:h-[480px] lg:h-[560px] rounded-[32px] overflow-hidden bg-[#EAE8E4] shadow-md">
            <Image
              src={content.image || content.background_image || "/images/about-office.png"}
              alt={content.headline || "Nashwan Immobilien office in Hockenheim"}
              fill
              priority
              className="object-cover object-center"
            />

            {/* Bottom-Left Carved Location Notch */}
            <div className="absolute bottom-0 left-0 bg-[#F8F7F5] rounded-tr-[32px] pt-4 pr-8 pb-4 pl-6 sm:pl-8 flex items-center gap-4 shadow-sm z-10">
              <div className="w-12 h-12 rounded-full bg-[#1C1C1C] text-white flex items-center justify-center shrink-0">
                <MapPin size={22} className="text-[#D10101]" />
              </div>
              <div>
                <h4
                  className="text-lg sm:text-xl font-bold text-[#1C1C1C]"
                  style={{ fontFamily: "var(--font-manrope)" }}
                >
                  {content.location_title || tr("Standort Hockenheim", "Based in Hockenheim", "مقرنا في هوكنهايم")}
                </h4>
                <p className="text-xs sm:text-sm text-[#8E8B85]">
                  {content.location_subtitle || tr("Region Rhein-Neckar-Kreis, Deutschland", "Rhein-Neckar-Kreis region, Germany", "منطقة راين-نيكار-كرايس، ألمانيا")}
                </p>
              </div>
            </div>

            {/* Bottom-Right Illustrative Badge */}
            <div className="absolute bottom-6 right-6 z-10">
              <span className="px-3 py-1.5 rounded-full text-xs font-medium bg-black/60 backdrop-blur-md text-white/90">
                {tr("Symbolbild", "Illustrative image", "صورة توضيحية")}
              </span>
            </div>
          </div>
        </section>
      );

    case "about_intro":
      return (
        <section className="mb-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-3">
            {content.badge && (
              <span className="text-xs font-bold uppercase tracking-wider text-[#D10101]">
                {content.badge}
              </span>
            )}
            <h2
              className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1C1C1C] leading-tight"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              {content.headline || title}
            </h2>
          </div>

          <div className="lg:col-span-7 lg:pt-4 space-y-6">
            {content.lead_text && (
              <p className="text-xl sm:text-2xl font-medium text-[#1C1C1C] leading-relaxed">
                {content.lead_text}
              </p>
            )}
            {content.body && (
              <p className="text-base text-[#6E6B68] leading-relaxed whitespace-pre-line">
                {content.body}
              </p>
            )}
          </div>
        </section>
      );

    case "services_overview": {
      const servicesList = Array.isArray(content.services) && content.services.length > 0
        ? content.services
        : [
            { num: "01", title: "Buy Properties", desc: "Browse available properties for purchase across the region.", action: "Browse properties", href: "/properties?type=buy" },
            { num: "02", title: "Rent Properties", desc: "Browse available rental apartments, houses, and commercial spaces.", action: "View rentals", href: "/properties?type=rent" },
            { num: "03", title: "Property Search Request", desc: "Submit your detailed criteria for a property to buy or rent.", action: "Submit request", href: "/services/search-request" },
            { num: "04", title: "Free Property Valuation", desc: "Request an accurate market valuation, prepared manually by our office.", action: "Request valuation", href: "/services/valuation" },
          ];

      return (
        <section className="mb-28 w-full">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              {content.badge && (
                <span className="text-xs font-bold uppercase tracking-wider text-[#D10101] block mb-2">
                  {content.badge}
                </span>
              )}
              <h2
                className="text-3xl sm:text-4xl font-bold text-[#1C1C1C]"
                style={{ fontFamily: "var(--font-manrope)" }}
              >
                {content.headline || title || tr("Unsere Leistungen", "Our Services", "خدماتنا")}
              </h2>
            </div>
            {content.subheadline && (
              <p className="text-sm text-[#6E6B68] max-w-md">
                {content.subheadline}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {servicesList.map((svc: any, idx: number) => (
              <Link
                key={idx}
                href={svc.href || "/services"}
                className="group bg-white rounded-3xl p-8 border border-[#E5E3E0] hover:border-[#D10101] shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <span className="text-2xl font-bold text-[#D10101] block">
                    {svc.num || `0${idx + 1}`}
                  </span>
                  <h3
                    className="text-xl font-bold text-[#1C1C1C] group-hover:text-[#D10101] transition-colors"
                    style={{ fontFamily: "var(--font-manrope)" }}
                  >
                    {svc.title}
                  </h3>
                  <p className="text-sm text-[#6E6B68] leading-relaxed">
                    {svc.desc || svc.description}
                  </p>
                </div>

                <div className="pt-8 flex items-center gap-2 text-sm font-bold text-[#1C1C1C] group-hover:text-[#D10101] transition-colors">
                  <span>{svc.action || "Explore"}</span>
                  <ArrowRight
                    size={16}
                    className={isRtl ? "rotate-180 group-hover:-translate-x-1 transition-transform" : "group-hover:translate-x-1 transition-transform"}
                  />
                </div>
              </Link>
            ))}
          </div>
        </section>
      );
    }

    case "legal_compliance": {
      const detailsList = Array.isArray(content.details) && content.details.length > 0
        ? content.details
        : [
            { label: tr("Unternehmen", "Company", "الشركة"), value: "Nashwan Immobilien" },
            { label: tr("Inhaber", "Owner", "المالك"), value: tr("Nashwan Darman", "Nashwan Darman", "نشوان درمان") },
            { label: tr("Büro", "Office", "المكتب"), value: tr("Hinter Den Bergen 14A, 68766 Hockenheim, Deutschland", "Hinter Den Bergen 14A, 68766 Hockenheim, Germany", "هينتر دين بيرغن 14A، 68766 هوكنهايم، ألمانيا") },
            { label: tr("Telefon", "Phone", "الهاتف"), value: "+49 176 63262176", ltr: true },
            { label: tr("E-Mail", "Email", "البريد الإلكتروني"), value: "info@nashwan-immobilien.de", ltr: true },
            { label: tr("Erlaubnis (§ 34c GewO)", "Licence (§ 34c GewO)", "الترخيص (§ 34c GewO)"), value: tr("Aufsichtsbehörde: IHK Rhein-Neckar", "Supervisory Authority: IHK Rhein-Neckar", "الجهة الرقابية: غرفة التجارة والصناعة IHK راين-نيكار") },
          ];

      return (
        <section className="mb-24 bg-[#F0EFED] rounded-[32px] p-8 sm:p-12 lg:p-16 border border-[#E5E3E0] w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 space-y-4">
              {content.badge && (
                <span className="text-xs font-bold uppercase tracking-wider text-[#D10101]">
                  {content.badge}
                </span>
              )}
              <div
                className="text-7xl sm:text-9xl font-bold text-[#D10101] leading-none select-none"
                style={{ fontFamily: "var(--font-manrope)" }}
              >
                {content.license_highlight || "§34c"}
              </div>
              <h3
                className="text-2xl sm:text-3xl font-bold text-[#1C1C1C]"
                style={{ fontFamily: "var(--font-manrope)" }}
              >
                {content.headline || tr("Lizenzierter Immobilienmakler in Hockenheim, Deutschland.", "Licensed real estate broker in Hockenheim, Germany.", "وسيط عقاري مرخص في هوكنهايم، ألمانيا.")}
              </h3>
              {content.subheadline && (
                <p className="text-sm text-[#6E6B68] leading-relaxed">
                  {content.subheadline}
                </p>
              )}
            </div>

            <div className="lg:col-span-7 bg-white rounded-2xl p-6 sm:p-8 border border-[#E5E3E0] shadow-sm divide-y divide-[#E5E3E0]">
              {detailsList.map((item: any, idx: number) => (
                <div key={idx} className="py-4 first:pt-0 flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#8E8B85]">
                    {item.label}
                  </span>
                  <span
                    dir={item.ltr || /^\+?\d[\d\s\-()]{5,}$/.test(String(item.value || "")) || String(item.value || "").includes("@") ? "ltr" : undefined}
                    className="text-sm font-semibold text-[#1C1C1C] inline-block"
                  >
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case "about_cta":
      return (
        <section className="mb-16 bg-[#1C1C1C] rounded-[32px] p-8 sm:p-14 lg:p-20 text-white shadow-2xl relative overflow-hidden w-full">
          <div className="relative z-10 max-w-2xl space-y-6">
            {content.badge && (
              <span className="text-xs font-bold uppercase tracking-wider text-[#D10101]">
                {content.badge}
              </span>
            )}
            <h2
              className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              {content.headline || tr("Bereit für Ihr Immobilienvorhaben?", "Ready to Discuss Your Property Plans?", "جاهز لمناقشة خطتك العقارية؟")}
            </h2>
            {content.subheadline && (
              <p className="text-base sm:text-lg text-white/80 leading-relaxed font-normal">
                {content.subheadline}
              </p>
            )}
            <div className="pt-4 flex flex-wrap items-center gap-4">
              <Link
                href={content.primary_cta_link || "/contact"}
                className="h-[52px] px-8 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-base font-semibold transition-all shadow-md active:scale-95 flex items-center justify-center gap-3"
              >
                <span>{content.primary_cta_text || tr("Kontakt aufnehmen", "Contact Us", "تواصل معنا")}</span>
                <ArrowRight size={18} className={isRtl ? "rotate-180" : ""} />
              </Link>
              {content.secondary_cta_link && (
                <Link
                  href={content.secondary_cta_link}
                  className="h-[52px] px-8 rounded-full bg-white/10 hover:bg-white/20 text-white text-base font-semibold transition-all active:scale-95 flex items-center justify-center"
                >
                  {content.secondary_cta_text || tr("Immobilien ansehen", "View Properties", "عرض العقارات")}
                </Link>
              )}
            </div>
          </div>
        </section>
      );

    case "contact_hero":
      return (
        <section className="mb-16 pb-10 border-b border-[#E5E3E0] w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8">
              {content.badge && (
                <span className="text-xs font-bold uppercase tracking-wider text-[#D10101] block mb-3">
                  {content.badge}
                </span>
              )}
              <h1
                className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-[#1C1C1C] leading-[1.05]"
                style={{ fontFamily: "var(--font-manrope)" }}
              >
                {content.headline || title}
              </h1>
            </div>
            {content.subheadline && (
              <div className="lg:col-span-4 pb-2">
                <p className="text-base sm:text-lg text-[#6E6B68] leading-relaxed">
                  {content.subheadline}
                </p>
              </div>
            )}
          </div>
        </section>
      );

    case "text_image": {
      const isDark = Boolean(content.dark_mode);
      return (
        <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-[1392px] mx-auto w-full">
          <div className={`rounded-3xl p-8 sm:p-12 border shadow-sm ${isDark ? 'bg-[#1C1C1C] text-white border-neutral-800' : 'bg-white text-[#1C1C1C] border-[#E5E3E0]'}`}>
            {content.badge && (
              <span className="text-xs font-bold uppercase tracking-wider text-[#D10101] block mb-3">
                {content.badge}
              </span>
            )}
            {(content.headline || title) && (
              <h2
                className={`text-3xl sm:text-4xl font-bold tracking-tight mb-6 ${isDark ? 'text-white' : 'text-[#1C1C1C]'}`}
                style={{ fontFamily: "var(--font-manrope)" }}
              >
                {content.headline || title}
              </h2>
            )}
            <div className={`prose prose-lg max-w-none leading-relaxed whitespace-pre-line ${isDark ? 'text-white/80' : 'text-[#6E6B68]'}`}>
              {content.body || content.text || "Content from CMS."}
            </div>
          </div>
        </section>
      );
    }

    case "legal_content":
    case "privacy_content":
      return (
        <section className="py-8 px-4 sm:px-6 max-w-[1100px] mx-auto w-full">
          <div className="bg-white rounded-3xl p-8 sm:p-12 border border-[#E5E3E0] shadow-sm">
            {(content.headline || title) && (
              <h2
                className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1C1C1C] mb-8 pb-4 border-b border-[#E5E3E0]"
                style={{ fontFamily: "var(--font-manrope)" }}
              >
                {content.headline || title}
              </h2>
            )}
            <div className="prose prose-base sm:prose-lg max-w-none text-[#4A4846] leading-relaxed whitespace-pre-line">
              {content.body || content.text || "Legal policy statement."}
            </div>
          </div>
        </section>
      );

    case "faq_accordion": {
      const faqs = Array.isArray(content.faqs) && content.faqs.length > 0
        ? content.faqs
        : Array.isArray(content.items) ? content.items : [];

      return (
        <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-[1100px] mx-auto w-full">
          <h2
            className="text-3xl sm:text-4xl font-bold tracking-tight text-center text-[#1C1C1C] mb-12"
            style={{ fontFamily: "var(--font-manrope)" }}
          >
            {content.headline || title || "Frequently Asked Questions"}
          </h2>
          <div className="flex flex-col gap-4">
            {faqs.length > 0 ? (
              faqs.map((item: any, idx: number) => (
                <div key={idx} className="bg-white border border-[#E5E3E0] rounded-2xl p-6 shadow-sm">
                  <h3 className="text-lg font-bold text-[#1C1C1C] mb-2">{item.question}</h3>
                  <p className="text-[#6E6B68] leading-relaxed">{item.answer}</p>
                </div>
              ))
            ) : (
              <p className="text-center text-[#6E6B68]">No FAQ items configured.</p>
            )}
          </div>
        </section>
      );
    }

    default:
      return (
        <div className="py-8 px-4 max-w-[1392px] mx-auto w-full">
          {title && <h3 className="text-2xl font-bold mb-4">{title}</h3>}
          {content?.body && <p className="text-[#6E6B68]">{content.body}</p>}
        </div>
      );
  }
}
