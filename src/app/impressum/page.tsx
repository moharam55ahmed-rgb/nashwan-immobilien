import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SectionRegistry } from "@/components/cms/SectionRegistry";
import { cmsApi } from "@/lib/api";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function ImpressumPage() {
  let cmsPage = null;
  let cmsSections = null;

  try {
    cmsPage = await cmsApi.getPage("imprint");
    if (cmsPage?.sections && cmsPage.sections.length > 0) {
      cmsSections = cmsPage.sections.filter((s) => s.is_active !== false);
    }
  } catch {
    // Fall back to static content if backend is unreachable
  }

  return (
    <div className="min-h-screen bg-[#F8F7F5] text-[#1C1C1C] flex flex-col justify-between selection:bg-[#D10101] selection:text-white">
      <Navbar />

      <main className="pt-32 sm:pt-36 pb-24 max-w-[1000px] w-full mx-auto px-6 md:px-8 flex-1">
        {/* Breadcrumb & Header */}
        <div className="mb-12 pb-8 border-b border-[#E5E3E0]">
          <div className="flex items-center gap-2 text-sm text-[#8E8B85] mb-4">
            <Link href="/" className="hover:text-[#1C1C1C] transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#1C1C1C] font-medium">Impressum</span>
          </div>

          <span className="text-xs font-bold uppercase tracking-wider text-[#D10101] block mb-2">
            Legal Disclosure
          </span>
          <h1
            className="text-4xl sm:text-5xl font-bold tracking-tight text-[#1C1C1C]"
            style={{ fontFamily: "var(--font-manrope)" }}
          >
            {cmsPage?.title || "Impressum"}
          </h1>
          <p className="text-sm text-[#8E8B85] mt-2">
            {cmsPage?.seo?.meta_description || "Information in accordance with § 5 TMG and regulatory disclosure pursuant to § 34c GewO"}
          </p>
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
            <h2 className="text-xl font-bold text-[#1C1C1C]" style={{ fontFamily: "var(--font-manrope)" }}>
              Angaben gemäß § 5 TMG
            </h2>
            <p>
              <strong className="text-[#1C1C1C]">Nashwan & Partner Immobilien</strong> <br />
              Inhaber: Nashwan Darman <br />
              Hinter Den Bergen 14A <br />
              68766 Hockenheim <br />
              Deutschland
            </p>
          </section>

          {/* Contact Details */}
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-[#1C1C1C]" style={{ fontFamily: "var(--font-manrope)" }}>
              Kontakt
            </h2>
            <p>
              Telefon: <a href="tel:+4917663262176" className="text-[#D10101] font-semibold hover:underline">+49 176 63262176</a> <br />
              E-Mail: <a href="mailto:info@nashwan-immobilien.de" className="text-[#D10101] font-semibold hover:underline">info@nashwan-immobilien.de</a> <br />
              Website: <a href="https://nashwan-immobilien.de" className="text-[#D10101] font-semibold hover:underline">www.nashwan-immobilien.de</a>
            </p>
          </section>

          {/* Supervisory Authority & §34c GewO */}
          <section className="space-y-3 bg-[#F8F7F5] p-6 rounded-2xl border border-[#E5E3E0]">
            <h2 className="text-xl font-bold text-[#1C1C1C]" style={{ fontFamily: "var(--font-manrope)" }}>
              Gewerbeerlaubnis nach § 34c GewO
            </h2>
            <p>
              Erlaubnis zur Ausübung eines Gewerbes nach § 34c Abs. 1 der Gewerbeordnung (GewO) als Immobilienmakler erteilt.
            </p>
            <p className="pt-2">
              <strong className="text-[#1C1C1C]">Zuständige Aufsichtsbehörde:</strong> <br />
              Industrie- und Handelskammer (IHK) Rhein-Neckar-Kreis <br />
              L 1, 2 <br />
              68161 Mannheim <br />
              Deutschland
            </p>
          </section>

          {/* Dispute Resolution */}
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-[#1C1C1C]" style={{ fontFamily: "var(--font-manrope)" }}>
              Verbraucherstreitbeilegung / Universalschlichtungsstelle
            </h2>
            <p>
              Die Europäische Kommission stellt eine Plattform zur Online-Streitbeilegung (OS) bereit:{" "}
              <a
                href="https://ec.europa.eu/consumers/odr"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#D10101] underline font-medium"
              >
                https://ec.europa.eu/consumers/odr
              </a>
              . Unsere E-Mail-Adresse finden Sie oben im Impressum.
            </p>
            <p>
              Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer
              Verbraucherschlichtungsstelle teilzunehmen.
            </p>
          </section>

          {/* Liability for Contents & Links */}
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-[#1C1C1C]" style={{ fontFamily: "var(--font-manrope)" }}>
              Haftung für Inhalte
            </h2>
            <p>
              Als Diensteanbieter sind wir gemäß § 7 Abs.1 TMG für eigene Inhalte auf diesen Seiten
              nach den allgemeinen Gesetzen verantwortlich. Nach §§ 8 bis 10 TMG sind wir als
              Diensteanbieter jedoch nicht verpflichtet, übermittelte oder gespeicherte fremde
              Informationen zu überwachen oder nach Umständen zu forschen, die auf eine rechtswidrige
              Tätigkeit hinweisen.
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
