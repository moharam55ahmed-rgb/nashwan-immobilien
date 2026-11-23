import React from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";

const services = [
  {
    num: "01",
    title: "Immobilienverkauf zum Bestpreis",
    subtitle: "Verkaufsservice mit Rundum-Betreuung",
    desc: "Wir ermitteln den optimalen Marktwert, erstellen hochwertige Exposés und führen qualifizierte Verhandlungen bis zum Notartermin.",
    points: ["Zielgruppenanalyse", "360°-Rundgänge & Profi-Fotos", "Bonitätsprüfung der Interessenten"],
    link: "#contact",
  },
  {
    num: "02",
    title: "Vermietungsservice für Eigentümer",
    subtitle: "Zuverlässige und solvente Mieter finden",
    desc: "Vermeiden Sie Leerstand. Wir übernehmen die komplette Vermarktung, Mieterselbstauskunft, Bonitätsprüfung (SCHUFA) und Mietvertragsgestaltung.",
    points: ["Rechtssichere Mietverträge", "Professionelle Übergabeprotokolle", "SCHUFA- & Bonitätsprüfung"],
    link: "#contact",
  },
  {
    num: "03",
    title: "Kostenlose Immobilienbewertung",
    subtitle: "Fundierte Marktwertermittlung",
    desc: "Erfahren Sie den realistischen Verkehrswert Ihrer Immobilie auf Basis aktueller Marktdaten im Rhein-Neckar-Kreis – unverbindlich und kostenfrei.",
    points: ["Vergleichswert- & Sachwertverfahren", "Lokale Marktpreisanalyse", "Transparenter Bewertungsbericht"],
    link: "#valuation",
  },
  {
    num: "04",
    title: "Individueller Suchauftrag",
    subtitle: "Ihre Wunschimmobilie vor allen anderen finden",
    desc: "Teilen Sie uns Ihre exakten Suchkriterien mit. Sie erhalten passende Immobilienangebote noch vor der offiziellen Online-Veröffentlichung.",
    points: ["Exklusiver VIP-Vorabzugang", "Diskrete Off-Market-Objekte", "Persönliche Benachrichtigung"],
    link: "#search",
  },
  {
    num: "05",
    title: "Digitale Vertragsabwicklung & Kundenportal",
    subtitle: "Modernste Technologie für maximale Transparenz",
    desc: "Verfolgen Sie jeden Schritt online in Ihrem persönlichen Kundenportal. Unterzeichnen Sie Maklerverträge und Vereinbarungen rechtssicher digital.",
    points: ["24/7 Statusübersicht", "Sichere e-Signatur", "Zentrales Dokumentenarchiv"],
    link: "#portal",
  },
];

export function ServicesSection() {
  return (
    <section id="services" className="py-24 px-4 md:px-8 max-w-[1392px] mx-auto">
      {/* Header */}
      <div className="flex flex-col gap-3 mb-16">
        <span className="text-xs font-bold uppercase tracking-wider text-[#D10101]">
          Our Services
        </span>
        <h2
          className="text-3xl sm:text-4xl md:text-5xl font-bold text-[#1C1C1C] tracking-tight"
          style={{ fontFamily: "var(--font-manrope)" }}
        >
          Maßgeschneiderte Immobiliendienstleistungen.
        </h2>
        <p className="text-base text-[#626262] max-w-2xl">
          Egal ob Sie eine Immobilie kaufen, verkaufen, mieten oder bewerten lassen möchten –
          wir bieten Ihnen einen ganzheitlichen Service mit modernster digitaler Unterstützung.
        </p>
      </div>

      {/* Services List / Rows */}
      <div className="flex flex-col border-t border-[#E5E3E0]">
        {services.map((item, idx) => (
          <Link
            key={idx}
            href={item.link}
            className="group py-10 border-b border-[#E5E3E0] hover:bg-[#FFF1F1]/50 px-4 sm:px-8 rounded-2xl transition-all duration-300 block"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              {/* Number & Titles */}
              <div className="lg:col-span-5 flex items-start gap-6">
                <span className="text-2xl font-black text-[#D10101] tracking-tight">
                  {item.num}
                </span>
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold text-[#1C1C1C] group-hover:text-[#D10101] transition-colors">
                    {item.title}
                  </h3>
                  <div className="text-xs sm:text-sm font-semibold text-[#626262] mt-1">
                    {item.subtitle}
                  </div>
                </div>
              </div>

              {/* Description & Points */}
              <div className="lg:col-span-5 flex flex-col gap-3">
                <p className="text-sm text-[#626262] leading-relaxed">
                  {item.desc}
                </p>
                <div className="flex flex-wrap gap-x-4 gap-y-1">
                  {item.points.map((pt, pIdx) => (
                    <span key={pIdx} className="inline-flex items-center gap-1.5 text-xs text-[#1C1C1C] font-medium">
                      <CheckCircle2 size={13} className="text-[#D10101]" />
                      {pt}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Button */}
              <div className="lg:col-span-2 flex justify-end">
                <div className="w-12 h-12 rounded-full bg-white border border-[#E5E3E0] group-hover:bg-[#D10101] text-[#1C1C1C] group-hover:text-white flex items-center justify-center transition-all duration-300 shadow-sm">
                  <ArrowUpRight size={20} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
