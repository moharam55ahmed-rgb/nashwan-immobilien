import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function ConsultationCTA() {
  return (
    <section className="pt-20 pb-20 px-4 md:px-8 max-w-[1392px] mx-auto w-full">
      {/* 09 — Consultation CTA Composition */}
      <div className="relative rounded-[32px] overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[580px] lg:h-[640px] shadow-2xl">
        {/* Left Side: Solid Brand Red Container (#D10101, padding: 64px) */}
        <div className="lg:col-span-6 bg-[#D10101] text-white p-8 sm:p-12 md:p-16 flex flex-col justify-between z-10">
          <div className="flex flex-col gap-5">
            <span className="text-xs font-bold uppercase tracking-wider text-white/80">
              Free Consultation
            </span>
            <h2
              className="text-4xl sm:text-5xl md:text-6xl lg:text-[64px] font-bold tracking-tight text-white leading-[1.04]"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              Your Next Move <br />
              Starts Here.
            </h2>
            <p className="text-base sm:text-lg text-white/90 max-w-md leading-relaxed font-normal pt-1">
              Book a free initial consultation and talk to us about your property plans in the Rhein-Neckar-Kreis region.
            </p>
          </div>

          <div className="pt-8 flex flex-wrap items-center gap-6">
            <Link
              href="#contact"
              className="bg-white hover:bg-neutral-100 text-[#1C1C1C] px-8 py-4 rounded-full font-bold text-sm transition-all shadow-md active:scale-95 flex items-center gap-2"
            >
              <span>Book a Free Consultation</span>
              <ArrowRight size={16} />
            </Link>
            <a
              href="tel:+4917663262176"
              className="text-sm font-medium text-white underline underline-offset-4 hover:text-white/80 transition-colors"
            >
              or call +49 176 63262176
            </a>
          </div>
        </div>

        {/* Right Side: Authentic Figma Media Image */}
        <div className="lg:col-span-6 relative min-h-[340px] lg:min-h-full bg-[#EFECE6]">
          <Image
            src="/images/cta-consultation.png"
            alt="Nashwan & Partner Consultation"
            fill
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}
