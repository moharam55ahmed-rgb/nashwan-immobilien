import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const categories = [
  {
    title: "Wohnungen & Apartments",
    count: "24 Angebote",
    imageUrl:
      "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?q=80&w=1000&auto=format&fit=crop",
    href: "#properties",
  },
  {
    title: "Häuser & Villen",
    count: "18 Angebote",
    imageUrl:
      "https://images.unsplash.com/photo-1600585154526-990dced4db0d?q=80&w=1000&auto=format&fit=crop",
    href: "#properties",
  },
  {
    title: "Grundstücke",
    count: "7 Angebote",
    imageUrl:
      "https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=1000&auto=format&fit=crop",
    href: "#properties",
  },
  {
    title: "Gewerbeimmobilien",
    count: "12 Angebote",
    imageUrl:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=1000&auto=format&fit=crop",
    href: "#properties",
  },
];

export function PropertyTypes() {
  return (
    <section className="py-20 px-4 md:px-8 max-w-[1392px] mx-auto">
      {/* Header */}
      <div className="flex flex-col gap-3 mb-12">
        <span className="text-xs font-bold uppercase tracking-wider text-[#D10101]">
          Property Types
        </span>
        <h2
          className="text-3xl sm:text-4xl md:text-5xl font-bold text-[#1C1C1C] tracking-tight"
          style={{ fontFamily: "var(--font-manrope)" }}
        >
          Explore by Property Type.
        </h2>
        <p className="text-base text-[#626262] max-w-xl">
          Finden Sie gezielt die passende Objektkategorie für Ihr nächstes Investment oder Ihr neues Zuhause.
        </p>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {categories.map((cat, idx) => (
          <Link
            key={idx}
            href={cat.href}
            className="group relative h-[360px] rounded-[24px] overflow-hidden border border-[#E5E3E0] hover:border-[#D10101] shadow-sm hover:shadow-xl transition-all duration-300 block"
          >
            {/* Background Image */}
            <Image
              src={cat.imageUrl}
              alt={cat.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            />
            {/* Scrim Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent group-hover:from-black/90 transition-colors" />

            {/* Bottom Content & Arrow Button */}
            <div className="absolute bottom-0 left-0 right-0 p-6 flex items-end justify-between">
              <div className="flex flex-col text-white">
                <span className="text-xs text-neutral-300 font-medium">
                  {cat.count}
                </span>
                <h3 className="text-xl font-bold tracking-tight mt-1 text-white group-hover:text-[#FFF1F1] transition-colors">
                  {cat.title}
                </h3>
              </div>

              {/* Red Hover Arrow */}
              <div className="w-11 h-11 rounded-full bg-white text-[#1C1C1C] group-hover:bg-[#D10101] group-hover:text-white flex items-center justify-center transition-all duration-300 shadow-md">
                <ArrowUpRight size={18} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
