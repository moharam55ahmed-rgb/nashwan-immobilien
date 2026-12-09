"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SectionRegistry } from "@/components/cms/SectionRegistry";
import { CmsSection } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";

interface AboutPageClientProps {
  cmsSections: CmsSection[] | null;
}

export function AboutPageClient({ cmsSections }: AboutPageClientProps) {
  const { lang, t, tr, isRtl } = useLanguage();

  const services = [
    {
      num: "01",
      title: tr("Immobilie kaufen", "Buy Properties", "شراء عقار"),
      desc: tr(
        "Entdecken Sie verfügbare Immobilien zum Kauf in der gesamten Region.",
        "Browse available properties for purchase across the region.",
        "تصفح العقارات المتاحة للشراء في مختلف أنحاء المنطقة."
      ),
      action: tr("Immobilien entdecken", "Browse properties", "تصفح العقارات"),
      href: "/properties?type=buy",
    },
    {
      num: "02",
      title: tr("Immobilie mieten", "Rent Properties", "استئجار عقار"),
      desc: tr(
        "Entdecken Sie verfügbare Mietwohnungen, Häuser und Gewerbeflächen.",
        "Browse available rental apartments, houses, and commercial spaces.",
        "استعرض الشقق والمنازل والمساحات التجارية المتاحة للإيجار."
      ),
      action: tr("Mietobjekte ansehen", "View rentals", "عرض الإيجارات"),
      href: "/properties?type=rent",
    },
    {
      num: "03",
      title: tr("Suchauftrag aufgeben", "Property Search Request", "طلب بحث عن عقار"),
      desc: tr(
        "Übermitteln Sie Ihre detaillierten Suchkriterien für Kauf- oder Mietobjekte.",
        "Submit your detailed criteria for a property to buy or rent.",
        "أرسل معاييرك التفصيلية للعقار الذي تبحث عنه للشراء أو الإيجار."
      ),
      action: tr("Suchauftrag senden", "Submit request", "إرسال الطلب"),
      href: "/services/search-request",
    },
    {
      num: "04",
      title: tr("Kostenlose Bewertung", "Free Property Valuation", "تقييم عقاري مجاني"),
      desc: tr(
        "Fordern Sie eine fundierte Marktwertermittlung durch unser Büro an.",
        "Request an accurate market valuation, prepared manually by our office.",
        "اطلب تقييماً سوقياً دقيقاً يُعد يدوياً بواسطة مكتبنا."
      ),
      action: tr("Bewertung anfragen", "Request valuation", "طلب تقييم"),
      href: "/services/valuation",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8F7F5] text-[#1C1C1C] flex flex-col justify-between selection:bg-[#D10101] selection:text-white overflow-x-clip">
      <Navbar />

      <main className="pt-32 sm:pt-36 pb-24 max-w-[1392px] w-full mx-auto px-6 md:px-8 flex-1">
        {cmsSections && cmsSections.length > 0 ? (
          cmsSections.map((section) => (
            <SectionRegistry key={section.id} section={section} />
          ))
        ) : (
          <>
            {/* Breadcrumb & Header */}
            <div className="mb-12">
              <div className="flex items-center gap-2 text-sm text-[#8E8B85] mb-4">
                <Link href="/" className="hover:text-[#1C1C1C] transition-colors">
                  {t("nav.home")}
                </Link>
                <span>/</span>
                <span className="text-[#1C1C1C] font-medium">{t("nav.about")}</span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-10 border-b border-[#E5E3E0]">
                <div className="lg:col-span-8">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#D10101] block mb-3">
                    {tr("Über Nashwan Immobilien", "About Nashwan Immobilien", "عن نشوان للعقارات")}
                  </span>
                  <h1
                    className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-[#1C1C1C] leading-[1.08]"
                    style={{ fontFamily: isRtl ? "var(--font-cairo), sans-serif" : "var(--font-manrope)" }}
                  >
                    {lang === "ar" ? (
                      <>
                        عقاراتك. <br />
                        بوضوح تام <br />
                        وثقة راسخة.
                      </>
                    ) : lang === "de" ? (
                      <>
                        Immobilien. <br />
                        Mit Klarheit <br />
                        und Vertrauen.
                      </>
                    ) : (
                      <>
                        Real Estate. <br />
                        With Clarity <br />
                        and Confidence.
                      </>
                    )}
                  </h1>
                </div>

                <div className="lg:col-span-4 pb-2">
                  <p className="text-base sm:text-lg text-[#6E6B68] leading-relaxed">
                    {tr(
                      "Nashwan Immobilien ist ein Immobilienmakler in Hockenheim und vermittelt Wohnungen, Häuser, Grundstücke und Gewerbeimmobilien zum Kauf und zur Miete im gesamten Rhein-Neckar-Kreis.",
                      "Nashwan Immobilien is a real estate brokerage in Hockenheim, brokering apartments, houses, land and commercial properties for sale and rent across the Rhein-Neckar-Kreis region.",
                      "نشوان للعقارات مكتب وساطة عقارية في هوكنهايم، متخصص في بيع وتأجير الشقق والمنازل والأراضي والعقارات التجارية في جميع أنحاء منطقة راين-نيكار-كرايس."
                    )}
                  </p>
                </div>
              </div>
            </div>

            {/* 01 — Header Hero Image with Carved Bottom-Left Notch */}
            <div className="relative w-full h-[360px] sm:h-[480px] lg:h-[560px] rounded-[32px] overflow-hidden bg-[#EAE8E4] shadow-md mb-24">
              <Image
                src="/images/about-office.png"
                alt={tr("Büro von Nashwan Immobilien in Hockenheim", "Nashwan Immobilien office in Hockenheim", "مكتب نشوان للعقارات في هوكنهايم")}
                fill
                priority
                className="object-cover object-center"
              />

              {/* Bottom-Start Carved Location Notch */}
              <div className="absolute bottom-0 start-0 bg-[#F8F7F5] rounded-tr-[32px] pt-4 pe-8 pb-4 ps-6 sm:ps-8 flex items-center gap-4 shadow-sm z-10">
                <div className="w-12 h-12 rounded-full bg-[#1C1C1C] text-white flex items-center justify-center shrink-0">
                  <MapPin size={22} className="text-[#D10101]" />
                </div>
                <div>
                  <h4
                    className="text-lg sm:text-xl font-bold text-[#1C1C1C]"
                    style={{ fontFamily: isRtl ? "var(--font-cairo), sans-serif" : "var(--font-manrope)" }}
                  >
                    {tr("Standort Hockenheim", "Based in Hockenheim", "مقرنا في هوكنهايم")}
                  </h4>
                  <p className="text-xs sm:text-sm text-[#8E8B85]">
                    {tr("Region Rhein-Neckar-Kreis, Deutschland", "Rhein-Neckar-Kreis region, Germany", "منطقة راين-نيكار-كرايس، ألمانيا")}
                  </p>
                </div>
              </div>

              {/* Bottom-End Illustrative Badge */}
              <div className="absolute bottom-6 end-6 z-10">
                <span className="px-3 py-1.5 rounded-full text-xs font-medium bg-black/60 backdrop-blur-md text-white/90">
                  {tr("Symbolbild", "Illustrative image", "صورة توضيحية")}
                </span>
              </div>
            </div>

            {/* 02 — Company Introduction */}
            <section className="mb-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-5 space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#D10101]">
                  {tr("Wer wir sind", "Who We Are", "من نحن")}
                </span>
                <h2
                  className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1C1C1C] leading-tight"
                  style={{ fontFamily: isRtl ? "var(--font-cairo), sans-serif" : "var(--font-manrope)" }}
                >
                  {tr(
                    "Ihr lokaler Makler für den Rhein-Neckar-Kreis.",
                    "A Local Brokerage for the Rhein-Neckar-Kreis Region.",
                    "وسيطك العقاري المحلي في منطقة راين-نيكار-كرايس."
                  )}
                </h2>
              </div>

              <div className="lg:col-span-7 lg:pt-4 space-y-6">
                <p className="text-xl sm:text-2xl font-medium text-[#1C1C1C] leading-relaxed">
                  {tr(
                    "Nashwan Immobilien begleitet Kundinnen und Kunden beim Kauf und bei der Miete von Immobilien in Hockenheim und dem gesamten Rhein-Neckar-Kreis – von der ersten Suche bis zur Besichtigung, mit klaren digitalen Prozessen.",
                    "Nashwan Immobilien supports clients who want to buy or rent property in Hockenheim and the wider Rhein-Neckar-Kreis region — from the first search to the viewing, with clear digital processes along the way.",
                    "ترافق نشوان للعقارات عملاءها الراغبين في شراء أو استئجار العقارات في هوكنهايم ومنطقة راين-نيكار-كرايس — منذ البحث الأول وحتى المعاينة، عبر إجراءات رقمية واضحة وشفافة."
                  )}
                </p>
                <p className="text-base text-[#6E6B68] leading-relaxed">
                  {tr(
                    "Wir legen Wert auf persönliche Beratung und vollständige Transparenz. Ob Sie Ihr erstes Eigenheim suchen, eine Mietwohnung in Arbeitsnähe benötigen oder eine bestehende Immobilie verkaufen möchten – unser zugelassenes Maklerbüro sorgt für einen geordneten und verlässlichen Ablauf.",
                    "We focus on personal guidance and complete transparency. Whether you are searching for your first family home, a rental apartment close to work, or looking to sell an existing property, our licensed brokerage ensures a compliant, organized, and stress-free experience.",
                    "نركّز على التوجيه الشخصي والشفافية الكاملة. سواء كنت تبحث عن منزل عائلي، أو شقة قريبة من عملك، أو ترغب في بيع عقارك، يضمن لك مكتبنا المرخص تجربة منظمة وموثوقة."
                  )}
                </p>
              </div>
            </section>

            {/* 03 — Services Overview (4 Service Cards) */}
            <section className="mb-28">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#D10101] block mb-2">
                    {tr("Unser Angebot", "What We Offer", "ماذا نقدم")}
                  </span>
                  <h2
                    className="text-3xl sm:text-4xl font-bold text-[#1C1C1C]"
                    style={{ fontFamily: isRtl ? "var(--font-cairo), sans-serif" : "var(--font-manrope)" }}
                  >
                    {tr("Unsere Leistungen", "Our Services", "خدماتنا")}
                  </h2>
                </div>
                <p className="text-sm text-[#6E6B68] max-w-md">
                  {tr(
                    "Vier Wege der Zusammenarbeit – jeder führt zu einem klar strukturierten Prozess.",
                    "Four ways to work with us — each leads to its own tailored process or consultation.",
                    "أربعة مسارات للتعاون معنا — كل مسار يقود إلى إجراء واضح أو استشارة مخصصة."
                  )}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {services.map((svc) => (
                  <Link
                    key={svc.num}
                    href={svc.href}
                    className="group bg-white rounded-3xl p-8 border border-[#E5E3E0] hover:border-[#D10101] shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
                  >
                    <div className="space-y-4">
                      <span className="text-2xl font-bold text-[#D10101] block">
                        {svc.num}
                      </span>
                      <h3
                        className="text-xl font-bold text-[#1C1C1C] group-hover:text-[#D10101] transition-colors"
                        style={{ fontFamily: isRtl ? "var(--font-cairo), sans-serif" : "var(--font-manrope)" }}
                      >
                        {svc.title}
                      </h3>
                      <p className="text-sm text-[#6E6B68] leading-relaxed">
                        {svc.desc}
                      </p>
                    </div>

                    <div className="pt-8 flex items-center gap-2 text-sm font-bold text-[#1C1C1C] group-hover:text-[#D10101] transition-colors">
                      <span>{svc.action}</span>
                      <ArrowRight
                        size={16}
                        className={`transition-transform ${
                          isRtl ? "rotate-180 group-hover:-translate-x-1" : "group-hover:translate-x-1"
                        }`}
                      />
                    </div>
                  </Link>
                ))}
              </div>
            </section>

            {/* 04 — Professional Information Panel (§34c) */}
            <section className="mb-24 bg-[#F0EFED] rounded-[32px] p-8 sm:p-12 lg:p-16 border border-[#E5E3E0]">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                {/* Left Column: Big §34c */}
                <div className="lg:col-span-5 space-y-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#D10101]">
                    {tr("Pflichtangaben", "Professional Information", "المعلومات المهنية والقانونية")}
                  </span>
                  <div
                    dir="ltr"
                    className="text-7xl sm:text-9xl font-bold text-[#D10101] leading-none select-none w-fit"
                    style={{ fontFamily: "var(--font-manrope)" }}
                  >
                    §34c
                  </div>
                  <h3
                    className="text-2xl sm:text-3xl font-bold text-[#1C1C1C]"
                    style={{ fontFamily: isRtl ? "var(--font-cairo), sans-serif" : "var(--font-manrope)" }}
                  >
                    {tr(
                      "Zugelassener Immobilienmakler in Hockenheim.",
                      "Licensed real estate broker in Hockenheim, Germany.",
                      "وسيط عقاري مرخّص رسمياً في هوكنهايم، ألمانيا."
                    )}
                  </h3>
                  <p className="text-sm text-[#6E6B68] leading-relaxed">
                    {tr(
                      "Tätig in strikter Übereinstimmung mit den gesetzlichen Vorgaben gemäß § 34c Abs. 1 Gewerbeordnung (GewO).",
                      "Operating in strict compliance with German regulatory standards under § 34c Abs. 1 Gewerbeordnung (GewO).",
                      "نعمل وفقاً للمعايير التنظيمية الألمانية الصارمة بموجب المادة § 34c الفقرة 1 من قانون التجارة (GewO)."
                    )}
                  </p>
                </div>

                {/* Right Column: Key Details Rows */}
                <div className="lg:col-span-7 bg-white rounded-2xl p-6 sm:p-8 border border-[#E5E3E0] shadow-sm divide-y divide-[#E5E3E0]">
                  <div className="py-4 first:pt-0 flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#8E8B85]">
                      {tr("Unternehmen", "Company", "الشركة")}
                    </span>
                    <span className="text-sm font-semibold text-[#1C1C1C]">
                      {tr("Nashwan Immobilien", "Nashwan Immobilien", "نشوان للعقارات")}
                    </span>
                  </div>

                  <div className="py-4 flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#8E8B85]">
                      {tr("Inhaber", "Owner", "المالك")}
                    </span>
                    <span className="text-sm font-semibold text-[#1C1C1C]">
                      {tr("Nashwan Darman", "Nashwan Darman", "نشوان درمان")}
                    </span>
                  </div>

                  <div className="py-4 flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#8E8B85]">
                      {tr("Büro", "Office", "المكتب")}
                    </span>
                    <span className="text-sm font-semibold text-[#1C1C1C] text-start sm:text-end">
                      {tr(
                        "Hinter Den Bergen 14A, 68766 Hockenheim, Deutschland",
                        "Hinter Den Bergen 14A, 68766 Hockenheim, Germany",
                        "هينتر دين بيرغن 14A، 68766 هوكنهايم، ألمانيا"
                      )}
                    </span>
                  </div>

                  <div className="py-4 flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#8E8B85]">
                      {tr("Telefon", "Phone", "الهاتف")}
                    </span>
                    <a
                      href="tel:+4917663262176"
                      dir="ltr"
                      className="text-sm font-semibold text-[#D10101] hover:underline inline-block w-fit"
                    >
                      +49 176 63262176
                    </a>
                  </div>

                  <div className="py-4 flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#8E8B85]">
                      {tr("E-Mail", "Email", "البريد الإلكتروني")}
                    </span>
                    <a
                      href="mailto:info@nashwan-immobilien.de"
                      dir="ltr"
                      className="text-sm font-semibold text-[#D10101] hover:underline inline-block w-fit"
                    >
                      info@nashwan-immobilien.de
                    </a>
                  </div>

                  <div className="py-4 flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#8E8B85]">
                      {tr("Erlaubnis (§ 34c GewO)", "Licence (§ 34c GewO)", "الترخيص (§ 34c GewO)")}
                    </span>
                    <span className="text-sm font-semibold text-[#1C1C1C] text-start sm:text-end">
                      {tr(
                        "Aufsichtsbehörde: IHK Rhein-Neckar, L 1, 2, 68161 Mannheim",
                        "Supervisory Authority: IHK Rhein-Neckar, L 1, 2, 68161 Mannheim",
                        "الجهة الرقابية: غرفة الصناعة والتجارة IHK راين-نيكار، L 1, 2، 68161 مانهايم"
                      )}
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* 05 — Full-Width Image */}
            <div className="relative w-full h-[320px] sm:h-[440px] rounded-[32px] overflow-hidden bg-[#EAE8E4] shadow-md mb-24">
              <Image
                src="/images/hero-main.png"
                alt={tr("Immobilien im Rhein-Neckar-Kreis", "Rhein-Neckar-Kreis Properties", "عقارات منطقة راين-نيكار-كرايس")}
                fill
                className="object-cover object-center"
              />
            </div>

            {/* 06 — Call to Action Banner */}
            <section className="mb-16 bg-[#1C1C1C] rounded-[32px] p-8 sm:p-14 lg:p-20 text-white shadow-2xl relative overflow-hidden">
              <div className="relative z-10 max-w-2xl space-y-6">
                <span className="text-xs font-bold uppercase tracking-wider text-[#EB4545]">
                  {tr("Kontakt aufnehmen", "Get in Touch", "تواصل معنا")}
                </span>
                <h2
                  className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight"
                  style={{ fontFamily: isRtl ? "var(--font-cairo), sans-serif" : "var(--font-manrope)" }}
                >
                  {tr(
                    "Bereit für Ihre Immobilienpläne?",
                    "Ready to Discuss Your Property Plans?",
                    "هل أنت مستعد لمناقشة خططك العقارية؟"
                  )}
                </h2>
                <p className="text-base sm:text-lg text-white/80 leading-relaxed font-normal">
                  {tr(
                    "Kontaktieren Sie uns noch heute für ein Beratungsgespräch oder um mehr über unsere aktuellen Immobilien im Rhein-Neckar-Kreis zu erfahren.",
                    "Contact us today to schedule a consultation or learn more about available properties across the Rhein-Neckar-Kreis region.",
                    "تواصل معنا اليوم لحجز استشارة أو للتعرف على أحدث العقارات المتاحة في منطقة راين-نيكار-كرايس."
                  )}
                </p>
                <div className="pt-4 flex flex-wrap items-center gap-4">
                  <Link
                    href="/contact?topic=consultation#contact-form"
                    className="h-[52px] px-8 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-base font-semibold transition-all shadow-md active:scale-95 flex items-center justify-center gap-3"
                  >
                    <span>{t("common.contact_us")}</span>
                    <ArrowRight size={18} className={isRtl ? "rotate-180" : ""} />
                  </Link>
                  <Link
                    href="/properties"
                    className="h-[52px] px-8 rounded-full bg-white/10 hover:bg-white/20 text-white text-base font-semibold transition-all active:scale-95 flex items-center justify-center"
                  >
                    {t("common.view_all")}
                  </Link>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
