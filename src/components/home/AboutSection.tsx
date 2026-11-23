import React from "react";
import Image from "next/image";
import { ShieldCheck, Award, MapPin, Users2 } from "lucide-react";

export function AboutSection() {
  return (
    <section id="about" className="py-24 px-4 md:px-8 bg-white border-y border-[#E5E3E0]">
      <div className="max-w-[1392px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Image with Trust Badge */}
          <div className="lg:col-span-5 relative">
            <div className="relative w-full h-[520px] rounded-[32px] overflow-hidden border border-[#E5E3E0] shadow-xl">
              <Image
                src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=1973&auto=format&fit=crop"
                alt="Nashwan Darman - Nashwan & Partner Immobilien"
                fill
                className="object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              
              {/* Overlay card */}
              <div className="absolute bottom-6 left-6 right-6 p-5 bg-white/95 backdrop-blur-md rounded-2xl border border-white/40 shadow-lg text-[#1C1C1C]">
                <div className="font-bold text-base">Nashwan Darman</div>
                <div className="text-xs text-[#626262]">Inhaber & Immobilienmakler</div>
                <div className="mt-2 text-xs font-semibold text-[#D10101] flex items-center gap-1">
                  <MapPin size={12} /> Hockenheim & Rhein-Neckar-Kreis
                </div>
              </div>
            </div>

            {/* Accent Floating Badge */}
            <div className="absolute -top-5 -right-5 bg-[#D10101] text-white p-5 rounded-2xl shadow-xl flex flex-col items-center justify-center text-center max-w-[140px]">
              <span className="text-2xl font-extrabold leading-none">100%</span>
              <span className="text-[11px] font-semibold tracking-tight mt-1">
                Persönlich & Verlässlich
              </span>
            </div>
          </div>

          {/* Right Column: Story & Trust Values */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            <span className="text-xs font-bold uppercase tracking-wider text-[#D10101]">
              About Nashwan & Partner
            </span>
            <h2
              className="text-3xl sm:text-4xl md:text-5xl font-bold text-[#1C1C1C] tracking-tight leading-tight"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              Kompetenz, Transparenz und Leidenschaft für Immobilien.
            </h2>
            <p className="text-base text-[#626262] leading-relaxed">
              Als inhabergeführtes Maklerunternehmen mit Sitz in Hockenheim verstehen wir
              die Besonderheiten des regionalen Immobilienmarktes in der Metropolregion
              Rhein-Neckar bis ins Detail. Bei uns stehen Sie als Mensch mit Ihren
              individuellen Wünschen im Mittelpunkt.
            </p>
            <p className="text-base text-[#626262] leading-relaxed">
              Wir kombinieren traditionelle Maklerwerte – wie Diskretion, Zuverlässigkeit und
              persönliche Betreuung – mit modernsten digitalen Prozessen und unserem
              exklusiven Kundenportal für transparente und stressfreie Abwicklung.
            </p>

            {/* Key Value Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
              <div className="p-5 rounded-2xl bg-[#F8F7F5] border border-[#E5E3E0] flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#FFF1F1] text-[#D10101] flex items-center justify-center shrink-0">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-[#1C1C1C]">Rechtssichere Prozesse</h4>
                  <p className="text-xs text-[#626262] mt-1">Nach deutschem Makler- und Immobilienrecht zertifiziert.</p>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[#F8F7F5] border border-[#E5E3E0] flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#FFF1F1] text-[#D10101] flex items-center justify-center shrink-0">
                  <Award size={20} />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-[#1C1C1C]">Lokale Marktkenntnis</h4>
                  <p className="text-xs text-[#626262] mt-1">Tief verwurzelt im Rhein-Neckar-Kreis und Umgebung.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
