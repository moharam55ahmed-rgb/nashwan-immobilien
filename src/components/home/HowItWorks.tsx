import React from "react";
import { MessageSquareText, Search, FileSignature, KeyRound } from "lucide-react";

const steps = [
  {
    step: "01",
    title: "Erstberatung & Analyse",
    desc: "In einem persönlichen Gespräch besprechen wir Ihre individuellen Ziele, Anforderungen und Budgetrahmen.",
    icon: <MessageSquareText size={22} />,
  },
  {
    step: "02",
    title: "Objektauswahl & Besichtigung",
    desc: "Exklusiver Zugriff auf geprüfte Immobilien und flexible Koordination von Vor-Ort-Besichtigungsterminen.",
    icon: <Search size={22} />,
  },
  {
    step: "03",
    title: "Prüfung & Vertragsgestaltung",
    desc: "Transparente Einsicht in alle relevanten Objektunterlagen, Grundbuchauszüge und Vorbereitung des Notarvertrags.",
    icon: <FileSignature size={22} />,
  },
  {
    step: "04",
    title: "Notartermin & Schlüsselübergabe",
    desc: "Begleitung zum Notar und professionelle Übergabe Ihres neuen Heims mit rechtssicherem Übergabeprotokoll.",
    icon: <KeyRound size={22} />,
  },
];

export function HowItWorks() {
  return (
    <section className="py-24 px-4 md:px-8 max-w-[1392px] mx-auto">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-20 flex flex-col gap-3">
        <span className="text-xs font-bold uppercase tracking-wider text-[#D10101]">
          How It Works
        </span>
        <h2
          className="text-3xl sm:text-4xl md:text-5xl font-bold text-[#1C1C1C] tracking-tight"
          style={{ fontFamily: "var(--font-manrope)" }}
        >
          Ihr Weg zur Wunschimmobilie.
        </h2>
        <p className="text-base text-[#626262]">
          In vier einfachen und transparenten Schritten begleiten wir Sie sicher durch den gesamten Prozess.
        </p>
      </div>

      {/* 4-Step Process Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
        {steps.map((item, idx) => (
          <div
            key={idx}
            className="group relative bg-white rounded-3xl p-8 border border-[#E5E3E0] hover:border-[#D10101] shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
          >
            {/* Step Top */}
            <div>
              <div className="flex items-center justify-between mb-8">
                <span className="text-3xl font-black text-[#D10101] tracking-tight">
                  {item.step}
                </span>
                <div className="w-12 h-12 rounded-2xl bg-[#FFF1F1] text-[#D10101] group-hover:bg-[#D10101] group-hover:text-white flex items-center justify-center transition-colors">
                  {item.icon}
                </div>
              </div>

              <h3 className="text-lg font-bold text-[#1C1C1C] mb-3 group-hover:text-[#D10101] transition-colors">
                {item.title}
              </h3>
              <p className="text-sm text-[#626262] leading-relaxed">
                {item.desc}
              </p>
            </div>

            {/* Bottom active line */}
            <div className="mt-8 pt-4 border-t border-[#E5E3E0]">
              <div className="w-0 group-hover:w-full h-1 bg-[#D10101] rounded-full transition-all duration-300" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
