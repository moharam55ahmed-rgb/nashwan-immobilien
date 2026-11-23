import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const services = [
  {
    num: "01",
    title: "Buy a Property",
    desc: "From initial search to notary handover, we guide buyers through every step of acquiring premium residential and commercial real estate in Germany.",
    link: "#properties",
  },
  {
    num: "02",
    title: "Rent a Property",
    desc: "Discover curated rental apartments and family houses matching your lifestyle, with transparent terms and verified documentation.",
    link: "#properties",
  },
  {
    num: "03",
    title: "Property Search Request",
    desc: "Tell us your exact criteria. Receive priority off-market listings and verified opportunities before they are published publicly.",
    link: "#contact",
  },
  {
    num: "04",
    title: "Free Property Valuation",
    desc: "Receive an accurate, data-driven market value appraisal for your house or apartment based on real-time Rhein-Neckar-Kreis market data.",
    link: "#valuation",
  },
  {
    num: "05",
    title: "Sell or Rent Out Your Property",
    desc: "Maximize your return with our strategic marketing, professional staging, qualified buyer vetting, and complete contract handling.",
    link: "#contact",
  },
];

export function ServicesSection() {
  return (
    <section id="services" className="py-24 px-4 md:px-8 max-w-[1392px] mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
        <div className="flex flex-col gap-2.5">
          <span className="text-xs font-bold uppercase tracking-wider text-[#D10101]">
            Services
          </span>
          <h2
            className="text-3xl sm:text-4xl md:text-5xl font-bold text-[#1C1C1C] tracking-tight"
            style={{ fontFamily: "var(--font-manrope)" }}
          >
            Our Real Estate Services.
          </h2>
        </div>
        <p className="text-sm text-[#626262] max-w-md">
          Comprehensive brokerage and advisory services tailored to your property goals.
        </p>
      </div>

      {/* Services List / Rows */}
      <div className="flex flex-col border-t border-[#E5E3E0]">
        {services.map((item, idx) => (
          <Link
            key={idx}
            href={item.link}
            className="group py-8 sm:py-10 border-b border-[#E5E3E0] hover:bg-[#FFF1F1]/50 px-4 sm:px-8 rounded-2xl transition-all duration-300 block"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              {/* Left: Number & Title */}
              <div className="lg:col-span-5 flex items-center gap-6">
                <span className="text-xl sm:text-2xl font-bold text-[#D10101] tracking-tight">
                  {item.num}
                </span>
                <h3 className="text-xl sm:text-2xl font-bold text-[#1C1C1C] group-hover:text-[#D10101] transition-colors" style={{ fontFamily: "var(--font-manrope)" }}>
                  {item.title}
                </h3>
              </div>

              {/* Center: Description */}
              <div className="lg:col-span-5">
                <p className="text-sm text-[#626262] leading-relaxed">
                  {item.desc}
                </p>
              </div>

              {/* Right: Circular Arrow Action Button */}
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
