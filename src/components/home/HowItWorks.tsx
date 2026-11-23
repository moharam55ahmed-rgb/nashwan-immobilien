import React from "react";

const steps = [
  {
    num: "01",
    title: "Initial Consultation",
    desc: "We define your exact criteria, financial scope, and timeline in a personal advisory session.",
    isActive: false,
  },
  {
    num: "02",
    title: "Property Selection",
    desc: "Access verified listings and schedule flexible on-site or virtual viewings tailored to your schedule.",
    isActive: false,
  },
  {
    num: "03",
    title: "Valuation & Offer",
    desc: "In-depth documentation review, fair market price validation, and structured purchase or lease offer preparation.",
    isActive: false,
  },
  {
    num: "04",
    title: "Handover & Closing",
    desc: "Complete notary support, certified lease signing, and formal key handover protocol.",
    isActive: true,
  },
];

export function HowItWorks() {
  return (
    <section className="py-24 px-4 md:px-8 max-w-[1392px] mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
        <div className="flex flex-col gap-2.5">
          <span className="text-xs font-bold uppercase tracking-wider text-[#D10101]">
            How It Works
          </span>
          <h2
            className="text-3xl sm:text-4xl md:text-5xl font-bold text-[#1C1C1C] tracking-tight"
            style={{ fontFamily: "var(--font-manrope)" }}
          >
            From First Search to Viewing.
          </h2>
        </div>
        <p className="text-sm text-[#626262] max-w-md">
          A structured, transparent journey from initial consultation to key handover.
        </p>
      </div>

      {/* 4 Steps Horizontal Columns matching Figma */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {steps.map((item, idx) => (
          <div
            key={idx}
            className={`rounded-3xl p-8 border transition-all duration-300 flex flex-col justify-between min-h-[300px] ${
              item.isActive
                ? "bg-[#D10101] text-white border-[#D10101] shadow-xl shadow-red-700/20"
                : "bg-white text-[#1C1C1C] border-[#E5E3E0] hover:border-[#D10101]/40"
            }`}
          >
            <div>
              <div
                className={`text-4xl font-extrabold tracking-tight mb-6 ${
                  item.isActive ? "text-white" : "text-[#D10101]"
                }`}
                style={{ fontFamily: "var(--font-manrope)" }}
              >
                {item.num}
              </div>
              <h3
                className={`text-xl font-bold mb-3 ${
                  item.isActive ? "text-white" : "text-[#1C1C1C]"
                }`}
                style={{ fontFamily: "var(--font-manrope)" }}
              >
                {item.title}
              </h3>
              <p
                className={`text-sm leading-relaxed ${
                  item.isActive ? "text-white/90" : "text-[#626262]"
                }`}
              >
                {item.desc}
              </p>
            </div>

            <div className="pt-6">
              <div
                className={`w-full h-1 rounded-full ${
                  item.isActive ? "bg-white/40" : "bg-neutral-100"
                }`}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
