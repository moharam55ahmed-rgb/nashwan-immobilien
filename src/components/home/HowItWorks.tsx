"use client";

import React, { useState, useEffect, useRef } from "react";
import { useLanguage } from "@/context/LanguageContext";

interface StepItem {
  num: string;
  stepIndex: number;
  title: string;
  desc: string;
  badge: string;
  x: number;
  y: number;
}

const stepsData: StepItem[] = [
  {
    num: "01",
    stepIndex: 1,
    title: "Explore Properties",
    desc: "Browse homes for sale and rent and view the public property summary.",
    badge: "Open to everyone",
    x: 0,
    y: 0,
  },
  {
    num: "02",
    stepIndex: 2,
    title: "Create an Account",
    desc: "Register and confirm your email address to request full property details.",
    badge: "Email confirmation",
    x: 328,
    y: 72,
  },
  {
    num: "03",
    stepIndex: 3,
    title: "Review & Sign",
    desc: "Review and electronically sign the required brokerage documents to unlock the full exposé.",
    badge: "Secure document access",
    x: 656,
    y: 144,
  },
  {
    num: "04",
    stepIndex: 4,
    title: "Book a Viewing",
    desc: "Choose a free viewing slot that suits you — and reschedule online if plans change.",
    badge: "Free of charge",
    x: 984,
    y: 216,
  },
];

const stepsDataAr: StepItem[] = [
  {
    num: "01",
    stepIndex: 1,
    title: "تصفح العقارات",
    desc: "استعرض المنازل والشقق المتاحة للبيع والإيجار واطلع على ملخص العقار العام.",
    badge: "متاح للجميع",
    x: 0,
    y: 0,
  },
  {
    num: "02",
    stepIndex: 2,
    title: "إنشاء حساب",
    desc: "سجّل حسابك وأكّد بريدك الإلكتروني لطلب التفاصيل الكاملة للعقار.",
    badge: "تأكيد البريد الإلكتروني",
    x: 328,
    y: 72,
  },
  {
    num: "03",
    stepIndex: 3,
    title: "المراجعة والتوقيع",
    desc: "راجع ووقّع مستندات الوساطة إلكترونياً لفتح ملف العقار الكامل (Exposé).",
    badge: "وصول آمن للمستندات",
    x: 656,
    y: 144,
  },
  {
    num: "04",
    stepIndex: 4,
    title: "حجز موعد معاينة",
    desc: "اختر موعد المعاينة المجاني المناسب لك — ويمكنك تعديله أونلاين بسهولة.",
    badge: "مجاناً بالكامل",
    x: 984,
    y: 216,
  },
];

const stepsDataDe: StepItem[] = [
  {
    num: "01",
    stepIndex: 1,
    title: "Immobilien entdecken",
    desc: "Stöbern Sie durch Häuser und Wohnungen zum Kauf und zur Miete und sehen Sie die öffentliche Objektübersicht.",
    badge: "Für alle zugänglich",
    x: 0,
    y: 0,
  },
  {
    num: "02",
    stepIndex: 2,
    title: "Konto erstellen",
    desc: "Registrieren Sie sich und bestätigen Sie Ihre E-Mail-Adresse, um vollständige Objektdetails anzufordern.",
    badge: "E-Mail-Bestätigung",
    x: 328,
    y: 72,
  },
  {
    num: "03",
    stepIndex: 3,
    title: "Prüfen & Signieren",
    desc: "Prüfen und unterzeichnen Sie die erforderlichen Maklerunterlagen elektronisch, um das vollständige Exposé freizuschalten.",
    badge: "Sicherer Dokumentenzugang",
    x: 656,
    y: 144,
  },
  {
    num: "04",
    stepIndex: 4,
    title: "Besichtigung buchen",
    desc: "Wählen Sie einen passenden Besichtigungstermin – und verschieben Sie ihn bei Bedarf flexibel online.",
    badge: "Kostenfrei",
    x: 984,
    y: 216,
  },
];

export function HowItWorks({ content }: { content?: any } = {}) {
  const { lang, t, isRtl } = useLanguage();
  const activeStepsData = lang === "ar" ? stepsDataAr : lang === "de" ? stepsDataDe : stepsData;
  const sectionRef = useRef<HTMLElement>(null);
  const [activeStep, setActiveStep] = useState<number>(1);
  const [hoveredStep, setHoveredStep] = useState<number | null>(null);

  const badge =
    lang === "ar"
      ? content?.__hasArBadge
        ? content.badge
        : t("home.how_badge")
      : lang === "de"
      ? content?.__hasDeBadge
        ? content.badge
        : t("home.how_badge")
      : content?.badge || "How It Works";
  const headline =
    lang === "ar"
      ? content?.__hasArHeadline
        ? content.headline
        : "من أول بحث حتى استلام المفتاح."
      : lang === "de"
      ? content?.__hasDeHeadline
        ? content.headline
        : (
            <>
              Von der ersten Suche <br className="hidden sm:inline" />
              bis zur Besichtigung.
            </>
          )
      : content?.headline || (
          <>
            From First Search <br className="hidden sm:inline" />
            to Viewing.
          </>
        );
  const subheadline =
    lang === "ar"
      ? content?.__hasArSubheadline
        ? content.subheadline
        : "أربع خطوات واضحة. الاستشارات الأولية ومعاينات العقارات مجانية بالكامل."
      : lang === "de"
      ? content?.__hasDeSubheadline
        ? content.subheadline
        : "Vier klare Schritte. Erstberatungen und Objektbesichtigungen sind für Sie kostenfrei."
      : content?.subheadline || "Four clear steps. Initial consultations and property viewings are free of charge.";

  useEffect(() => {
    // Check reduced motion
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      setActiveStep(4);
      return;
    }

    const handleScroll = () => {
      if (!sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      // Section scroll progress from entry to center
      const sectionTop = rect.top;
      const sectionHeight = rect.height;

      // Trigger line at 55% from the top of the viewport
      const triggerY = windowHeight * 0.55;
      const distanceScrolledIntoSection = triggerY - sectionTop;
      const progress = Math.max(0, Math.min(1, distanceScrolledIntoSection / (sectionHeight * 0.8)));

      if (progress < 0.25) {
        setActiveStep(1);
      } else if (progress < 0.50) {
        setActiveStep(2);
      } else if (progress < 0.75) {
        setActiveStep(3);
      } else {
        setActiveStep(4);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const currentStep = hoveredStep ?? activeStep;

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      className="pt-24 lg:pt-32 pb-24 lg:pb-36 px-6 sm:px-8 md:px-12 max-w-[1392px] mx-auto w-full"
    >
      {/* 07 — How It Works Header (Figma #81:775: gap 96px to staircase) */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16 lg:mb-24">
        <div className="flex flex-col gap-4">
          <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#D10101]">
            {badge}
          </span>
          <h2
            className="text-4xl sm:text-5xl lg:text-[64px] font-bold text-[#1C1C1C] tracking-[-0.03em] leading-[1.06]"
            style={{ fontFamily: "var(--font-manrope)" }}
          >
            {headline}
          </h2>
        </div>
        <p className="text-base sm:text-lg text-[#6E6B68] max-w-[392px] font-normal leading-[1.6]">
          {subheadline}
        </p>
      </div>

      {/* Desktop Stepped Staircase Timeline (Figma #104:815: width: 1280px, height: 550px) */}
      <div className="hidden lg:block relative w-full max-w-[1280px] h-[550px] mx-auto select-none">
        {activeStepsData.map((step, idx) => {
          const isActive = currentStep >= step.stepIndex;
          const isConnectorPassed = currentStep >= step.stepIndex + 1;
          const posStyle = isRtl
            ? { right: step.x, top: step.y }
            : { left: step.x, top: step.y };
          const connectorOffset = step.x + 296;
          const connectorTop = step.y + 7;
          const connectorStyle = isRtl
            ? { right: connectorOffset, top: connectorTop }
            : { left: connectorOffset, top: connectorTop };

          return (
            <React.Fragment key={step.num}>
              <div
                className="absolute w-[296px] flex flex-col gap-6 cursor-pointer"
                style={posStyle}
                onMouseEnter={() => setHoveredStep(step.stepIndex)}
                onMouseLeave={() => setHoveredStep(null)}
              >
                {/* Dynamic Rail SVG */}
                <div className="w-[296px] h-[13px] relative">
                  <svg
                    width="296"
                    height="13"
                    viewBox="0 0 296 13"
                    fill="none"
                    className={`w-full h-full ${isRtl ? "scale-x-[-1]" : ""}`}
                  >
                    <rect
                      y={isActive ? "5.5" : "6"}
                      width="296"
                      height={isActive ? "2" : "1"}
                      fill={isActive ? "#D10101" : "#1C1C1C"}
                      className="transition-colors duration-500"
                    />
                    <circle
                      cx="6.5"
                      cy="6.5"
                      r={isActive ? "6.5" : "6"}
                      fill={isActive ? "#D10101" : "#F8F7F5"}
                      stroke={isActive ? "#D10101" : "#1C1C1C"}
                      strokeWidth="1"
                      className="transition-all duration-500"
                    />
                  </svg>
                </div>

                {/* Numeral */}
                <div
                  className={`text-[120px] font-bold leading-none tracking-[-0.04em] select-none -mt-3 transition-colors duration-500 ${
                    isActive ? "text-[#D10101]" : "text-[#1C1C1C]/16"
                  }`}
                  style={{ fontFamily: "var(--font-manrope)" }}
                >
                  {step.num}
                </div>

                {/* Body */}
                <div className="flex flex-col gap-3">
                  <h3
                    className={`text-[28px] font-semibold tracking-[-0.015em] leading-[1.3] transition-colors duration-300 ${
                      isActive ? "text-[#1C1C1C]" : "text-[#1C1C1C]/75"
                    }`}
                    style={{ fontFamily: isRtl ? "var(--font-cairo), sans-serif" : "var(--font-manrope)" }}
                  >
                    {step.title}
                  </h3>
                  <p className="text-base text-[#6E6B68] leading-[1.65]">
                    {step.desc}
                  </p>
                  <span
                    className={`text-xs font-semibold uppercase tracking-[0.08em] pt-1 transition-colors duration-500 ${
                      isActive ? "text-[#D10101]" : "text-[#8E8B85]"
                    }`}
                  >
                    {step.badge}
                  </span>
                </div>
              </div>

              {/* Connector to next step */}
              {idx < activeStepsData.length - 1 && (
                <div className="absolute w-[32px] h-[73px]" style={connectorStyle}>
                  <svg
                    width="32"
                    height="73"
                    viewBox="0 0 32 73"
                    fill="none"
                    className={`w-full h-full ${isRtl ? "scale-x-[-1]" : ""}`}
                  >
                    <rect
                      width="16"
                      height={isConnectorPassed ? "2" : "1"}
                      fill={isConnectorPassed ? "#D10101" : "#1C1C1C"}
                      className="transition-colors duration-500"
                    />
                    <rect
                      x="16"
                      width={isConnectorPassed ? "2" : "1"}
                      height="73"
                      fill={isConnectorPassed ? "#D10101" : "#1C1C1C"}
                      className="transition-colors duration-500"
                    />
                    <rect
                      x="16"
                      y={isConnectorPassed ? "71" : "72"}
                      width="16"
                      height={isConnectorPassed ? "2" : "1"}
                      fill={isConnectorPassed ? "#D10101" : "#1C1C1C"}
                      className="transition-colors duration-500"
                    />
                  </svg>
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Mobile & Tablet Responsive Vertical Progression (< lg) */}
      <div className="lg:hidden flex flex-col gap-12 sm:gap-16">
        {activeStepsData.map((item) => {
          const isActive = currentStep >= item.stepIndex;
          return (
            <div key={item.num} className="flex flex-col gap-4 max-w-lg">
              {/* Rail */}
              <div className="w-full max-w-[296px] h-[13px] relative">
                <svg width="296" height="13" viewBox="0 0 296 13" fill="none" className="w-full h-full">
                  <rect
                    y={isActive ? "5.5" : "6"}
                    width="296"
                    height={isActive ? "2" : "1"}
                    fill={isActive ? "#D10101" : "#1C1C1C"}
                    className="transition-colors duration-500"
                  />
                  <circle
                    cx="6.5"
                    cy="6.5"
                    r={isActive ? "6.5" : "6"}
                    fill={isActive ? "#D10101" : "#F8F7F5"}
                    stroke={isActive ? "#D10101" : "#1C1C1C"}
                    className="transition-all duration-500"
                  />
                </svg>
              </div>

              {/* Numeral */}
              <div
                className={`text-7xl sm:text-8xl font-bold leading-none tracking-tight select-none transition-colors duration-500 ${
                  isActive ? "text-[#D10101]" : "text-[#1C1C1C]/16"
                }`}
                style={{ fontFamily: "var(--font-manrope)" }}
              >
                {item.num}
              </div>

              {/* Body */}
              <div className="flex flex-col gap-2">
                <h3
                  className="text-2xl font-bold text-[#1C1C1C]"
                  style={{ fontFamily: "var(--font-manrope)" }}
                >
                  {item.title}
                </h3>
                <p className="text-base text-[#6E6B68] leading-relaxed">
                  {item.desc}
                </p>
                <span
                  className={`text-xs font-semibold uppercase tracking-[0.08em] pt-1 transition-colors duration-500 ${
                    isActive ? "text-[#D10101]" : "text-[#8E8B85]"
                  }`}
                >
                  {item.badge}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
