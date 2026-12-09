"use client";

import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SectionRegistry } from "@/components/cms/SectionRegistry";
import { CmsPageData, CmsSection } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";

interface ImpressumPageClientProps {
  cmsPage: CmsPageData | null;
  cmsSections: CmsSection[] | null;
}

export function ImpressumPageClient({ cmsPage, cmsSections }: ImpressumPageClientProps) {
  const { lang, t, tr, isRtl } = useLanguage();

  const pageTitle =
    lang === "ar"
      ? cmsPage?.title_ar || tr("Impressum", "Imprint", "البيانات القانونية (Impressum)")
      : lang === "de"
      ? cmsPage?.title_de || "Impressum"
      : cmsPage?.title || "Impressum";

  const pageSubtitle =
    lang === "ar"
      ? cmsPage?.seo?.meta_description_ar ||
        "المعلومات القانونية وفق المادة § 5 TMG والتصريح التنظيمي وفق المادة § 34c GewO"
      : lang === "de"
      ? cmsPage?.seo?.meta_description_de ||
        "Angaben gemäß § 5 TMG und gewerberechtliche Pflichtangaben nach § 34c GewO"
      : cmsPage?.seo?.meta_description ||
        "Information in accordance with § 5 TMG and regulatory disclosure pursuant to § 34c GewO";

  return (
    <div className="min-h-screen bg-[#F8F7F5] text-[#1C1C1C] flex flex-col justify-between selection:bg-[#D10101] selection:text-white overflow-x-clip">
      <Navbar />

      <main className="pt-32 sm:pt-36 pb-24 max-w-[1000px] w-full mx-auto px-6 md:px-8 flex-1">
        {/* Breadcrumb & Header */}
        <div className="mb-12 pb-8 border-b border-[#E5E3E0]">
          <div className="flex items-center gap-2 text-sm text-[#8E8B85] mb-4">
            <Link href="/" className="hover:text-[#1C1C1C] transition-colors">
              {t("nav.home")}
            </Link>
            <span>/</span>
            <span className="text-[#1C1C1C] font-medium">{t("footer.impressum")}</span>
          </div>

          <span className="text-xs font-bold uppercase tracking-wider text-[#D10101] block mb-2">
            {tr("Rechtliche Hinweise", "Legal Disclosure", "الإفصاح القانوني")}
          </span>
          <h1
            className="text-4xl sm:text-5xl font-bold tracking-tight text-[#1C1C1C]"
            style={{ fontFamily: isRtl ? "var(--font-cairo), sans-serif" : "var(--font-manrope)" }}
          >
            {pageTitle}
          </h1>
          <p className="text-sm text-[#8E8B85] mt-2">{pageSubtitle}</p>
        </div>

        {cmsSections && cmsSections.length > 0 ? (
          <div className="space-y-8">
            {cmsSections.map((section) => (
              <SectionRegistry key={section.id} section={section} />
            ))}
          </div>
        ) : (
          /* Content Card */
          <div className="bg-white rounded-[32px] p-8 sm:p-12 border border-[#E5E3E0] shadow-sm space-y-10 text-sm sm:text-base text-[#6E6B68] leading-relaxed">
            {/* Company & Owner */}
            <section className="space-y-3">
              <h2
                className="text-xl font-bold text-[#1C1C1C]"
                style={{ fontFamily: isRtl ? "var(--font-cairo), sans-serif" : "var(--font-manrope)" }}
              >
                {tr(
                  "Angaben gemäß § 5 TMG",
                  "Information Pursuant to § 5 TMG",
                  "البيانات وفق المادة § 5 TMG"
                )}
              </h2>
              <p>
                <strong className="text-[#1C1C1C]">
                  {tr("Nashwan Immobilien", "Nashwan Immobilien", "نشوان للعقارات")}
                </strong>{" "}
                <br />
                {tr("Inhaber: Nashwan Darman", "Owner: Nashwan Darman", "المالك: نشوان درمان")} <br />
                {tr("Hinter Den Bergen 14A", "Hinter Den Bergen 14A", "هينتر دين بيرغن 14A")} <br />
                {tr("68766 Hockenheim", "68766 Hockenheim", "68766 هوكنهايم")} <br />
                {tr("Deutschland", "Germany", "ألمانيا")}
              </p>
            </section>

            {/* Contact Details */}
            <section className="space-y-3">
              <h2
                className="text-xl font-bold text-[#1C1C1C]"
                style={{ fontFamily: isRtl ? "var(--font-cairo), sans-serif" : "var(--font-manrope)" }}
              >
                {tr("Kontakt", "Contact", "معلومات التواصل")}
              </h2>
              <div className="space-y-1">
                <p>
                  {tr("Telefon:", "Phone:", "الهاتف:")}{" "}
                  <a
                    href="tel:+4917663262176"
                    dir="ltr"
                    className="text-[#D10101] font-semibold hover:underline inline-block"
                  >
                    +49 176 63262176
                  </a>
                </p>
                <p>
                  {tr("E-Mail:", "Email:", "البريد الإلكتروني:")}{" "}
                  <a
                    href="mailto:info@nashwan-immobilien.de"
                    dir="ltr"
                    className="text-[#D10101] font-semibold hover:underline inline-block"
                  >
                    info@nashwan-immobilien.de
                  </a>
                </p>
                <p>
                  {tr("Website:", "Website:", "الموقع الإلكتروني:")}{" "}
                  <a
                    href="https://nashwan-immobilien.de"
                    dir="ltr"
                    className="text-[#D10101] font-semibold hover:underline inline-block"
                  >
                    www.nashwan-immobilien.de
                  </a>
                </p>
              </div>
            </section>

            {/* Supervisory Authority & §34c GewO */}
            <section className="space-y-3 bg-[#F8F7F5] p-6 rounded-2xl border border-[#E5E3E0]">
              <h2
                className="text-xl font-bold text-[#1C1C1C]"
                style={{ fontFamily: isRtl ? "var(--font-cairo), sans-serif" : "var(--font-manrope)" }}
              >
                {tr(
                  "Gewerbeerlaubnis nach § 34c GewO",
                  "Brokerage Licence under § 34c GewO",
                  "الترخيص المهني وفق المادة § 34c GewO"
                )}
              </h2>
              <p>
                {tr(
                  "Erlaubnis zur Ausübung eines Gewerbes nach § 34c Abs. 1 der Gewerbeordnung (GewO) als Immobilienmakler erteilt.",
                  "Licensed to operate as a real estate broker pursuant to § 34c Abs. 1 of the German Trade Regulation Act (Gewerbeordnung – GewO).",
                  "حائز على ترخيص لمزاولة مهنة الوساطة العقارية بموجب المادة § 34c الفقرة 1 من قانون التجارة الألماني (GewO)."
                )}
              </p>
              <p className="pt-2">
                <strong className="text-[#1C1C1C]">
                  {tr(
                    "Zuständige Aufsichtsbehörde:",
                    "Competent Supervisory Authority:",
                    "الجهة الرقابية المختصة:"
                  )}
                </strong>{" "}
                <br />
                {tr(
                  "Industrie- und Handelskammer (IHK) Rhein-Neckar",
                  "Chamber of Industry and Commerce (IHK) Rhein-Neckar",
                  "غرفة الصناعة والتجارة (IHK) راين-نيكار"
                )}{" "}
                <br />
                L 1, 2 <br />
                68161 Mannheim <br />
                {tr("Deutschland", "Germany", "ألمانيا")}
              </p>
            </section>

            {/* Dispute Resolution */}
            <section className="space-y-3">
              <h2
                className="text-xl font-bold text-[#1C1C1C]"
                style={{ fontFamily: isRtl ? "var(--font-cairo), sans-serif" : "var(--font-manrope)" }}
              >
                {tr(
                  "Verbraucherstreitbeilegung / Universalschlichtungsstelle",
                  "Consumer Dispute Resolution",
                  "تسوية نزاعات المستهلكين"
                )}
              </h2>
              <p>
                {tr(
                  "Die Europäische Kommission stellt eine Plattform zur Online-Streitbeilegung (OS) bereit:",
                  "The European Commission provides an Online Dispute Resolution (ODR) platform:",
                  "توفر المفوضية الأوروبية منصة لتسوية النزاعات عبر الإنترنت (OS):"
                )}{" "}
                <a
                  href="https://ec.europa.eu/consumers/odr"
                  target="_blank"
                  rel="noopener noreferrer"
                  dir="ltr"
                  className="text-[#D10101] underline font-medium inline-block"
                >
                  https://ec.europa.eu/consumers/odr
                </a>
                {tr(
                  ". Unsere E-Mail-Adresse finden Sie oben im Impressum.",
                  ". You can find our email address above in this legal notice.",
                  ". تجدون عنوان بريدنا الإلكتروني أعلاه في هذه الصفحة."
                )}
              </p>
              <p>
                {tr(
                  "Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.",
                  "We are neither willing nor obliged to participate in dispute resolution proceedings before a consumer arbitration board.",
                  "نحن غير مستعدين ولا ملزمين بالمشاركة في إجراءات تسوية النزاعات أمام هيئة تحكيم استهلاكية."
                )}
              </p>
            </section>

            {/* Liability for Contents & Links */}
            <section className="space-y-3">
              <h2
                className="text-xl font-bold text-[#1C1C1C]"
                style={{ fontFamily: isRtl ? "var(--font-cairo), sans-serif" : "var(--font-manrope)" }}
              >
                {tr("Haftung für Inhalte", "Liability for Content", "المسؤولية عن المحتوى")}
              </h2>
              <p>
                {tr(
                  "Als Diensteanbieter sind wir gemäß § 7 Abs.1 TMG für eigene Inhalte auf diesen Seiten nach den allgemeinen Gesetzen verantwortlich. Nach §§ 8 bis 10 TMG sind wir als Diensteanbieter jedoch nicht verpflichtet, übermittelte oder gespeicherte fremde Informationen zu überwachen oder nach Umständen zu forschen, die auf eine rechtswidrige Tätigkeit hinweisen.",
                  "As a service provider, we are responsible for our own content on these pages under § 7 Abs. 1 TMG in accordance with general laws. Under §§ 8 to 10 TMG, however, we are not obligated to monitor transmitted or stored third-party information or to investigate circumstances indicating illegal activity.",
                  "بصفتنا مزود خدمة، فإننا مسؤولون عن محتوانا الخاص على هذه الصفحات وفقاً للقوانين العامة والمادة § 7 Abs. 1 TMG. ومع ذلك، ووفقاً للمواد §§ 8 إلى 10 TMG، لسنا ملزمين بمراقبة المعلومات المنقولة أو المخزنة من جهات خارجية."
                )}
              </p>
            </section>
          </div>
        )}
      </main>

      <div className="h-24" />
      <Footer />
    </div>
  );
}
