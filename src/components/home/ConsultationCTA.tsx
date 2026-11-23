import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Calendar, Phone, ArrowRight, ShieldCheck } from "lucide-react";

export function ConsultationCTA() {
  return (
    <section className="py-20 px-4 md:px-8 max-w-[1392px] mx-auto">
      <div className="relative rounded-[36px] bg-[#1C1C1C] text-white p-8 sm:p-12 md:p-16 overflow-hidden border border-neutral-800 shadow-2xl">
        {/* Decorative Ambient Background Blobs */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#D10101]/20 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-red-600/10 rounded-full blur-[80px] pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Text */}
          <div className="lg:col-span-8 flex flex-col gap-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 text-neutral-200 text-xs font-semibold w-fit border border-white/10">
              <ShieldCheck size={14} className="text-[#D10101]" />
              Kostenlose & unverbindliche Erstberatung
            </div>

            <h2
              className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white leading-tight"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              Bereit für den nächsten Schritt zu Ihrer Traumimmobilie?
            </h2>

            <p className="text-base text-neutral-300 max-w-2xl leading-relaxed">
              Ob Sie Ihr Haus verkaufen, eine Eigentumswohnung suchen oder den Marktwert ermitteln möchten –
              wir freuen uns auf ein persönliches Gespräch mit Ihnen in unserem Büro in Hockenheim oder direkt vor Ort.
            </p>

            <div className="flex flex-wrap items-center gap-6 pt-2">
              <div className="flex items-center gap-2 text-sm text-neutral-300">
                <span className="w-2 h-2 rounded-full bg-[#D10101]"></span>
                Telefon: <strong>+49 176 63262176</strong>
              </div>
              <div className="flex items-center gap-2 text-sm text-neutral-300">
                <span className="w-2 h-2 rounded-full bg-[#D10101]"></span>
                E-Mail: <strong>info@nashwan-immobilien.de</strong>
              </div>
            </div>
          </div>

          {/* Right Actions */}
          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-4 justify-center">
            <Link href="#contact" className="w-full">
              <Button
                variant="primary"
                size="lg"
                icon={<Calendar size={18} />}
                className="w-full shadow-xl shadow-red-700/40 text-sm font-bold"
              >
                Termin vereinbaren
              </Button>
            </Link>
            <Link href="#valuation" className="w-full">
              <Button
                variant="secondary"
                size="lg"
                icon={<ArrowRight size={18} />}
                className="w-full bg-white/10 border-white/20 text-white hover:bg-white hover:text-[#1C1C1C] text-sm font-bold"
              >
                Immobilie bewerten
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
