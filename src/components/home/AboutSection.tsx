import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";

export function AboutSection() {
  return (
    <section id="about" className="py-24 px-4 md:px-8 max-w-[1392px] mx-auto">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-16 flex flex-col gap-2.5">
        <span className="text-xs font-bold uppercase tracking-wider text-[#D10101]">
          About Nashwan & Partner
        </span>
        <h2
          className="text-3xl sm:text-4xl md:text-5xl font-bold text-[#1C1C1C] tracking-tight"
          style={{ fontFamily: "var(--font-manrope)" }}
        >
          More Than Property. <br />
          A Partner You Can Trust.
        </h2>
      </div>

      {/* 3-Column Editorial Layout matching Figma screenshot */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Card: Stats & Background */}
        <div className="lg:col-span-4 bg-white rounded-[28px] p-8 border border-[#E5E3E0] shadow-sm flex flex-col justify-between h-full min-h-[440px]">
          <div>
            <div className="text-5xl font-extrabold text-[#D10101] tracking-tight mb-2" style={{ fontFamily: "var(--font-manrope)" }}>
              €81m+
            </div>
            <div className="text-sm font-bold text-[#1C1C1C] uppercase tracking-wider mb-4">
              Total Transaction Volume
            </div>
            <p className="text-sm text-[#626262] leading-relaxed">
              Over the past years, we have successfully guided hundreds of clients to their ideal homes and strategic real estate investments across Germany.
            </p>
          </div>

          <div className="pt-6 border-t border-[#E5E3E0] flex flex-col gap-2">
            <span className="text-xs font-bold text-[#1C1C1C]">Focus Regions</span>
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1 rounded-full bg-[#F8F7F5] text-xs font-medium text-[#1C1C1C]">
                Hockenheim
              </span>
              <span className="px-3 py-1 rounded-full bg-[#F8F7F5] text-xs font-medium text-[#1C1C1C]">
                Heidelberg
              </span>
              <span className="px-3 py-1 rounded-full bg-[#F8F7F5] text-xs font-medium text-[#1C1C1C]">
                Mannheim
              </span>
            </div>
          </div>
        </div>

        {/* Center: Image with Overlapping Red Card */}
        <div className="lg:col-span-4 relative flex justify-center">
          <div className="relative w-full h-[480px] sm:h-[520px] rounded-[28px] overflow-hidden shadow-lg border border-[#E5E3E0]">
            <Image
              src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?q=80&w=1000&auto=format&fit=crop"
              alt="Nashwan & Partner Luxury Interior"
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
          </div>

          {/* Overlapping Red Promise Card */}
          <div className="absolute -bottom-6 right-2 sm:-right-4 w-[240px] bg-[#D10101] text-white p-6 rounded-2xl shadow-xl flex flex-col gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-white/80">
              Our Promise
            </span>
            <p className="text-xs font-medium leading-relaxed">
              Transparency, verified listings, and personal guidance from day one.
            </p>
          </div>
        </div>

        {/* Right Card: Results & Team */}
        <div className="lg:col-span-4 bg-white rounded-[28px] p-8 border border-[#E5E3E0] shadow-sm flex flex-col justify-between h-full min-h-[440px]">
          <div>
            <h3 className="text-2xl font-bold text-[#1C1C1C] mb-4" style={{ fontFamily: "var(--font-manrope)" }}>
              Results Speak for Themselves.
            </h3>
            <p className="text-sm text-[#626262] leading-relaxed mb-4">
              We believe buying or selling a home is more than a transaction — it's a major life milestone. Our team combines deep regional insight with seamless digital processes to ensure complete confidence at every step.
            </p>
            <p className="text-sm text-[#626262] leading-relaxed">
              Under the leadership of <strong>Nashwan Darman</strong>, we uphold the highest German brokerage standards, certified contracts, and dedicated one-on-one consultation.
            </p>
          </div>

          <div className="pt-6">
            <Link href="#contact">
              <button className="bg-[#1C1C1C] hover:bg-black text-white px-7 py-3 rounded-full text-xs font-bold transition-all shadow-md active:scale-95 flex items-center gap-2">
                Meet the Team
                <ArrowRight size={14} />
              </button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
