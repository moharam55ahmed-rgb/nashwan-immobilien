import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function ConsultationCTA() {
  return (
    <section className="py-20 px-4 md:px-8 max-w-[1392px] mx-auto">
      <div className="relative rounded-[32px] overflow-hidden border border-[#E5E3E0] shadow-xl grid grid-cols-1 lg:grid-cols-12 min-h-[460px]">
        {/* Left Side: Solid Brand Red Container */}
        <div className="lg:col-span-6 bg-[#D10101] text-white p-8 sm:p-12 md:p-16 flex flex-col justify-between">
          <div className="flex flex-col gap-4">
            <span className="text-xs font-bold uppercase tracking-wider text-white/80">
              Start Your Journey
            </span>
            <h2
              className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white leading-tight"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              Your Next Move <br />
              Starts Here.
            </h2>
            <p className="text-base text-white/90 max-w-md leading-relaxed pt-2">
              Whether buying, selling, or evaluating your property, our team is ready to assist you with dedicated personal brokerage.
            </p>
          </div>

          <div className="pt-8 flex flex-wrap items-center gap-6">
            <Link href="#contact">
              <button className="bg-white text-[#1C1C1C] hover:bg-neutral-100 px-8 py-3.5 rounded-full font-bold text-sm transition-all shadow-md active:scale-95">
                Book a Consultation
              </button>
            </Link>
            <Link
              href="#valuation"
              className="text-sm font-semibold text-white underline underline-offset-4 hover:text-white/80 transition-colors flex items-center gap-1"
            >
              Request Free Valuation
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>

        {/* Right Side: Image */}
        <div className="lg:col-span-6 relative min-h-[300px] lg:min-h-full bg-neutral-100">
          <Image
            src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop"
            alt="Nashwan & Partner Luxury Home"
            fill
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}
