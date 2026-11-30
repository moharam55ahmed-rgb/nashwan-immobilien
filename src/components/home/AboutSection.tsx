import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

interface AboutSectionProps {
  content?: {
    badge?: string;
    headline?: string;
    subheadline?: string;
    body?: string;
    image?: string;
  };
}

export function AboutSection({ content }: AboutSectionProps = {}) {
  return (
    <section id="about" className="pt-28 pb-20 px-4 md:px-8 max-w-[1392px] mx-auto w-full">
      {/* 05 — About Nashwan & Partner Header */}
      <div className="text-center max-w-3xl mx-auto mb-20 flex flex-col gap-3">
        <span className="text-xs font-bold uppercase tracking-wider text-[#D10101]">
          {content?.badge || "About Nashwan & Partner"}
        </span>
        <h2
          className="text-3xl sm:text-4xl md:text-5xl lg:text-[64px] font-bold text-[#1C1C1C] tracking-tight leading-[1.06]"
          style={{ fontFamily: "var(--font-manrope)" }}
        >
          {content?.headline || (
            <>
              More Than Property. <br />
              A Partner You Can Trust.
            </>
          )}
        </h2>
      </div>

      {/* Composition: 3-column editorial layout matching Figma desktop structure */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Column: Licence Card on top, Personal Guidance on bottom */}
        <div className="lg:col-span-4 flex flex-col justify-between gap-10 h-full py-4">
          {/* Floating Licence Card (§34c) */}
          <div className="bg-white rounded-[20px] p-7 md:p-8 border border-[#E5E3E0] shadow-[0px_12px_32px_0px_rgba(28,28,28,0.06)] flex flex-col gap-2 max-w-sm">
            <span
              className="text-4xl sm:text-5xl font-bold text-[#D10101] tracking-tight"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              §34c
            </span>
            <p className="text-sm text-[#6E6B68] leading-relaxed font-normal pt-1">
              Licensed real estate broker <br />
              GewO · IHK Rhein-Neckar-Kreis
            </p>
          </div>

          {/* Personal Guidance Block */}
          <div className="flex flex-col gap-3 max-w-sm">
            <h3
              className="text-xl sm:text-2xl font-bold text-[#1C1C1C]"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              Personal Guidance
            </h3>
            <p className="text-base text-[#6E6B68] leading-relaxed">
              {content?.body || "From the first search to the viewing, we advise you personally — clearly and without pressure."}
            </p>
          </div>
        </div>

        {/* Center Column: Portrait Media + Overlapping Red Accent Card */}
        <div className="lg:col-span-4 relative flex justify-center">
          {/* Office Image (Figma: width 410px, height 600px, borderRadius 24px) */}
          <div className="relative w-full max-w-[410px] h-[520px] sm:h-[600px] rounded-[24px] overflow-hidden shadow-lg bg-[#EFECE6] border border-[#E5E3E0]">
            <Image
              src={content?.image || "/images/about-office.png"}
              alt="Nashwan & Partner Office Hockenheim"
              fill
              className="object-cover"
            />

            {/* Pill note: Illustrative image */}
            <div className="absolute bottom-5 left-5 z-10">
              <span className="px-3.5 py-1.5 rounded-full bg-white/95 backdrop-blur-sm text-[12px] font-medium text-[#6E6B68] shadow-sm">
                Illustrative image
              </span>
            </div>
          </div>

          {/* Overlapping Red Accent Card */}
          <div className="absolute -bottom-8 -right-4 sm:-right-8 z-20 w-[240px] sm:w-[260px] bg-[#D10101] text-white p-6 rounded-[20px] shadow-2xl flex flex-col justify-between gap-5">
            <p className="text-base font-semibold leading-snug">
              Your local real estate partner in the Rhein-Neckar-Kreis region.
            </p>
            <div className="flex justify-end">
              <div className="w-10 h-10 rounded-full bg-white text-[#D10101] flex items-center justify-center shadow-md">
                <ArrowRight size={18} />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Based in Hockenheim on top, Story & CTA button on bottom */}
        <div className="lg:col-span-4 flex flex-col justify-between gap-10 h-full py-4 pl-0 lg:pl-6">
          {/* Based in Hockenheim */}
          <div className="flex flex-col gap-3 max-w-sm">
            <h3
              className="text-xl sm:text-2xl font-bold text-[#1C1C1C]"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              Based in Hockenheim
            </h3>
            <p className="text-base text-[#6E6B68] leading-relaxed">
              Apartments, houses, land and commercial property for sale and rent across the Rhein-Neckar-Kreis region.
            </p>
          </div>

          {/* Story & Action Button */}
          <div className="flex flex-col gap-6 max-w-sm">
            <p className="text-base sm:text-lg font-medium text-[#1C1C1C] leading-relaxed">
              Personal brokerage combined with clear digital processes — so every step of your move stays transparent.
            </p>
            <div>
              <Link
                href="#contact"
                className="inline-flex items-center gap-2.5 bg-[#1C1C1C] hover:bg-black text-white px-7 py-3.5 rounded-full font-bold text-sm shadow-md transition-all active:scale-95"
              >
                <span>Discover Our Story</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
