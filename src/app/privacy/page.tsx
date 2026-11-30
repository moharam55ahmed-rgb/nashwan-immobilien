import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SectionRegistry } from "@/components/cms/SectionRegistry";
import { cmsApi } from "@/lib/api";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function PrivacyPage() {
  let cmsPage = null;
  let cmsSections = null;

  try {
    cmsPage = await cmsApi.getPage("privacy");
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
            <span className="text-[#1C1C1C] font-medium">Privacy Policy</span>
          </div>

          <span className="text-xs font-bold uppercase tracking-wider text-[#D10101] block mb-2">
            Data Protection
          </span>
          <h1
            className="text-4xl sm:text-5xl font-bold tracking-tight text-[#1C1C1C]"
            style={{ fontFamily: "var(--font-manrope)" }}
          >
            {cmsPage?.title || "Privacy Policy"}
          </h1>
          <p className="text-sm text-[#8E8B85] mt-2">
            {cmsPage?.seo?.meta_description || "Information regarding the collection and processing of personal data under GDPR / DSGVO"}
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
          {/* Controller */}
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-[#1C1C1C]" style={{ fontFamily: "var(--font-manrope)" }}>
              1. Verantwortliche Stelle (Controller)
            </h2>
            <p>
              Verantwortlicher im Sinne der Datenschutz-Grundverordnung (DSGVO) und anderer nationaler
              Datenschutzgesetze der Mitgliedsstaaten sowie sonstiger datenschutzrechtlicher
              Bestimmungen ist:
            </p>
            <p className="bg-[#F8F7F5] p-5 rounded-2xl border border-[#E5E3E0]">
              <strong className="text-[#1C1C1C]">Nashwan & Partner Immobilien</strong> <br />
              Inhaber: Nashwan Darman <br />
              Hinter Den Bergen 14A, 68766 Hockenheim <br />
              Telefon: +49 176 63262176 <br />
              E-Mail: info@nashwan-immobilien.de
            </p>
          </section>

          {/* Collection of Data */}
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-[#1C1C1C]" style={{ fontFamily: "var(--font-manrope)" }}>
              2. Datenerfassung auf dieser Website
            </h2>
            <p>
              <strong className="text-[#1C1C1C]">Kontaktformular und E-Mail-Anfragen:</strong> Wenn Sie uns per Kontaktformular oder E-Mail Anfragen zukommen lassen, werden Ihre Angaben aus dem Anfrageformular inklusive der von Ihnen dort angegebenen Kontaktdaten zwecks Bearbeitung der Anfrage und für den Fall von Anschlussfragen bei uns gespeichert. Diese Daten geben wir nicht ohne Ihre Einwilligung weiter (Rechtsgrundlage: Art. 6 Abs. 1 lit. b DSGVO).
            </p>
            <p>
              <strong className="text-[#1C1C1C]">Server-Log-Dateien:</strong> Der Provider der Seiten erhebt und speichert automatisch Informationen in so genannten Server-Log-Dateien, die Ihr Browser automatisch an uns übermittelt (Browsertyp, Betriebssystem, Referrer URL, Hostname des zugreifenden Rechners, Uhrzeit der Serveranfrage). Diese Daten sind nicht bestimmten Personen zuordenbar.
            </p>
          </section>

          {/* Rights */}
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-[#1C1C1C]" style={{ fontFamily: "var(--font-manrope)" }}>
              3. Ihre Betroffenenrechte
            </h2>
            <p>
              Sie haben jederzeit das Recht auf unentgeltliche Auskunft über Ihre gespeicherten
              personenbezogenen Daten, deren Herkunft und Empfänger und den Zweck der
              Datenverarbeitung sowie ein Recht auf Berichtigung, Sperrung oder Löschung dieser Daten.
            </p>
            <ul className="list-disc pl-6 space-y-1">
              <li>Recht auf Auskunft (Art. 15 DSGVO)</li>
              <li>Recht auf Berichtigung (Art. 16 DSGVO)</li>
              <li>Recht auf Löschung (Art. 17 DSGVO)</li>
              <li>Recht auf Einschränkung der Verarbeitung (Art. 18 DSGVO)</li>
              <li>Recht auf Datenübertragbarkeit (Art. 20 DSGVO)</li>
              <li>Widerspruchsrecht (Art. 21 DSGVO)</li>
            </ul>
          </section>

          {/* SSL Encryption */}
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-[#1C1C1C]" style={{ fontFamily: "var(--font-manrope)" }}>
              4. SSL- bzw. TLS-Verschlüsselung
            </h2>
            <p>
              Diese Seite nutzt aus Sicherheitsgründen und zum Schutz der Übertragung vertraulicher
              Inhalte eine SSL- bzw. TLS-Verschlüsselung. Eine verschlüsselte Verbindung erkennen Sie
              daran, dass die Adresszeile des Browsers von „http://“ auf „https://“ wechselt und an dem
              Schloss-Symbol in Ihrer Browserzeile.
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
