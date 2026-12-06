"use client";

import React from "react";
import { ShieldCheck, MapPin, Calendar, FileText } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

const benefitsAr = [
  {
    num: "01",
    title: "خبرة محلية متخصصة",
    desc: "مقرنا في هوكنهايم ونركز على العقارات في جميع مدن منطقة راين-نيكار-كرايس.",
    icon: <MapPin size={20} className="text-white" />,
  },
  {
    num: "02",
    title: "حجز مواعيد بسهولة",
    desc: "احجز الاستشارات والمعاينات المجانية أونلاين، وعدّل الموعد بسهولة عند تغير خططك.",
    icon: <Calendar size={20} className="text-white" />,
  },
  {
    num: "03",
    title: "إجراءات رقمية واضحة",
    desc: "راجع مستندات الوساطة وتابع جميع طلباتك ومواعيدك من مكان واحد عبر بوابة العميل.",
    icon: <FileText size={20} className="text-white" />,
  },
  {
    num: "04",
    title: "حماية كاملة للمستندات",
    desc: "لا تُفتح ملفات العقارات السرية إلا بعد موافقة المكتب والتحقق من الصلاحية.",
    icon: <ShieldCheck size={20} className="text-white" />,
  },
];

const benefitsDe = [
  {
    num: "01",
    title: "Regionale Expertise",
    desc: "Ansässig in Hockenheim und spezialisiert auf Immobilien im gesamten Rhein-Neckar-Kreis.",
    icon: <MapPin size={20} className="text-white" />,
  },
  {
    num: "02",
    title: "Einfache Terminbuchung",
    desc: "Buchen Sie kostenlose Beratungen und Besichtigungen online und verschieben Sie Termine bei Bedarf flexibel.",
    icon: <Calendar size={20} className="text-white" />,
  },
  {
    num: "03",
    title: "Digitale Prozesse",
    desc: "Prüfen und unterzeichnen Sie Maklerunterlagen elektronisch und verfolgen Sie alle Anfragen an einem Ort.",
    icon: <FileText size={20} className="text-white" />,
  },
  {
    num: "04",
    title: "Sicherer Dokumentenzugang",
    desc: "Vertrauliche Objektunterlagen werden erst nach der erforderlichen Freigabe zugänglich.",
    icon: <ShieldCheck size={20} className="text-white" />,
  },
];

const benefits = [
  {
    num: "01",
    title: "Local Focus",
    desc: "Based in Hockenheim and focused on properties across the Rhein-Neckar-Kreis region.",
    icon: <MapPin size={20} className="text-white" />,
  },
  {
    num: "02",
    title: "Easy Scheduling",
    desc: "Book free consultations and viewings online, and reschedule when plans change.",
    icon: <Calendar size={20} className="text-white" />,
  },
  {
    num: "03",
    title: "Digital Processes",
    desc: "Review and electronically sign brokerage documents and follow your requests in one place.",
    icon: <FileText size={20} className="text-white" />,
  },
  {
    num: "04",
    title: "Secure Document Access",
    desc: "Confidential property documents unlock only after the required authorisation.",
    icon: <ShieldCheck size={20} className="text-white" />,
  },
];

interface WhyChooseUsProps {
  content?: {
    badge?: string;
    headline?: string;
    subheadline?: string;
    pillars?: Array<{ title: string; description: string }>;
  };
}

export function WhyChooseUs({ content }: { content?: Record<string, any> } = {}) {
  const { lang, t, tr } = useLanguage();
  const badge =
    lang === "ar"
      ? content?.__hasArBadge
        ? content.badge
        : t("home.why_badge")
      : lang === "de"
      ? content?.__hasDeBadge
        ? content.badge
        : t("home.why_badge")
      : content?.badge || "Why Choose Us";
  const headline =
    lang === "ar"
      ? content?.__hasArHeadline
        ? content.headline
        : t("home.why_title")
      : lang === "de"
      ? content?.__hasDeHeadline
        ? content.headline
        : t("home.why_title")
      : content?.headline || (
          <>
            Local Expertise. <br />
            Clear Digital <br />
            Processes<span className="text-[#D10101]">.</span>
          </>
        );
  const subheadline =
    lang === "ar"
      ? content?.__hasArSubheadline
        ? content.subheadline
        : "تجربة وساطة عقارية مصممة حول الوضوح والأمان — من أول بحث وحتى استلام المفتاح."
      : lang === "de"
      ? content?.__hasDeSubheadline
        ? content.subheadline
        : "Eine Immobilienvermittlung, die auf Klarheit und Sicherheit setzt – von der ersten Suche bis zur Besichtigung."
      : content?.subheadline || "A brokerage experience designed around clarity and security — from your first search to the viewing.";
  const items =
    lang === "ar"
      ? benefitsAr
      : lang === "de"
      ? benefitsDe
      : Array.isArray(content?.pillars) && content.pillars.length > 0
      ? content.pillars.map((p: any, idx: number) => ({
          num: `0${idx + 1}`,
          title: p.title,
          desc: p.description || p.desc || "",
          icon: benefits[idx % benefits.length].icon,
        }))
      : benefits;

  return (
    <section className="pt-20 pb-20 px-4 md:px-8 max-w-[1392px] mx-auto w-full">
      {/* 08 — Why Choose Us Dark Panel (Figma: bg-[#1C1C1C], borderRadius: 32px, padding: 104px 80px) */}
      <div className="bg-[#1C1C1C] rounded-[32px] p-8 sm:p-14 lg:p-20 text-white border border-neutral-800 shadow-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Statement & Licence Note */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-10 h-full">
            <div className="flex flex-col gap-6">
              <span className="text-xs font-bold uppercase tracking-wider text-[#EB4545]">
                {badge}
              </span>
              <h2
                className="text-4xl sm:text-5xl md:text-6xl lg:text-[68px] font-bold tracking-tight text-white leading-[1.04]"
                style={{ fontFamily: "var(--font-manrope)" }}
              >
                {headline}
              </h2>
              <p className="text-base sm:text-lg text-white/80 leading-relaxed font-normal max-w-lg pt-2">
                {subheadline}
              </p>
            </div>

            {/* Licence Note */}
            <div className="pt-6 border-t border-white/20 flex items-center gap-3.5">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                <ShieldCheck size={18} className="text-white" />
              </div>
              <span className="text-xs sm:text-sm text-white/90 font-medium">
                {tr(
                  "Erlaubnis nach §34c Abs. 1 GewO · IHK Rhein-Neckar",
                  "Licensed under §34c Abs. 1 GewO · IHK Rhein-Neckar-Kreis",
                  "مرخّص بموجب المادة §34c الفقرة 1 من قانون التجارة الألماني · غرفة التجارة IHK راين-نيكار"
                )}
              </span>
            </div>
          </div>

          {/* Right Column: 4 Benefits Rows */}
          <div className="lg:col-span-6 flex flex-col divide-y divide-white/15">
            {items.map((item) => (
              <div
                key={item.num}
                className="py-7 first:pt-0 last:pb-0 flex items-start gap-6 group"
              >
                {/* Round Icon */}
                <div className="w-12 h-12 rounded-full border border-white/30 group-hover:border-white group-hover:bg-white/10 flex items-center justify-center shrink-0 transition-colors">
                  {item.icon}
                </div>

                {/* Text Content */}
                <div className="flex-1 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <h3
                      className="text-xl sm:text-2xl font-bold text-white"
                      style={{ fontFamily: "var(--font-manrope)" }}
                    >
                      {item.title}
                    </h3>
                    <span className="text-xs font-mono font-bold text-[#EB4545]">
                      {item.num}
                    </span>
                  </div>
                  <p className="text-sm text-white/70 leading-relaxed max-w-md">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
