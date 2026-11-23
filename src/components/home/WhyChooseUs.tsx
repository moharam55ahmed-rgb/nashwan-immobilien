import React from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Laptop, Scale, Network } from "lucide-react";

const features = [
  {
    icon: <ShieldCheck size={20} className="text-[#D10101]" />,
    title: "Verified Listings",
    desc: "Every property is thoroughly inspected with complete legal & cadastral records.",
  },
  {
    icon: <Laptop size={20} className="text-[#D10101]" />,
    title: "Digital Client Portal",
    desc: "Track inquiries, scheduled viewings, and contracts in real time from any device.",
  },
  {
    icon: <Scale size={20} className="text-[#D10101]" />,
    title: "Legal & Notary Support",
    desc: "Full assistance through German real estate law, drafting agreements, and notary closing.",
  },
  {
    icon: <Network size={20} className="text-[#D10101]" />,
    title: "Regional Network & Off-Market Access",
    desc: "Direct connections to private owners, developers, and exclusive off-market properties.",
  },
];

export function WhyChooseUs() {
  return (
    <section className="py-20 px-4 md:px-8 max-w-[1392px] mx-auto">
      <div className="bg-[#1C1C1C] rounded-[32px] p-8 sm:p-12 md:p-16 text-white border border-neutral-800 shadow-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Heading & Callout */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <span className="text-xs font-bold uppercase tracking-wider text-[#D10101]">
              Why Choose Us
            </span>
            <h2
              className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white leading-tight"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              Local Expertise. <br />
              Clear Digital Processes.
            </h2>
            <p className="text-base text-neutral-300 leading-relaxed font-normal">
              We bridge traditional personal brokerage with modern digital convenience. Experience complete transparency through our 24/7 client portal.
            </p>
            <Link
              href="#about"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#D10101] hover:text-white transition-colors group pt-2"
            >
              Learn More About Our Approach
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          {/* Right Column: 4 Feature Rows */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {features.map((item, idx) => (
              <div
                key={idx}
                className="flex items-start gap-5 p-5 rounded-2xl bg-neutral-900/60 border border-neutral-800 hover:border-neutral-700 transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-neutral-800 flex items-center justify-center shrink-0">
                  {item.icon}
                </div>
                <div className="flex flex-col gap-1">
                  <h4 className="text-base font-bold text-white" style={{ fontFamily: "var(--font-manrope)" }}>
                    {item.title}
                  </h4>
                  <p className="text-sm text-neutral-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
