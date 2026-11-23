import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function PropertyTypes() {
  return (
    <section className="py-20 px-4 md:px-8 max-w-[1392px] mx-auto">
      {/* Header */}
      <div className="flex flex-col gap-2.5 mb-12">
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
          Apartments, houses, land and commercial property for sale and rent.
        </p>
      </div>

      {/* Asymmetric Editorial Grid matching Figma */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Large Tall Card: Apartments */}
        <Link
          href="#properties"
          className="lg:col-span-6 group relative h-[520px] lg:h-[580px] rounded-[24px] overflow-hidden border border-[#E5E3E0] hover:border-[#D10101] shadow-sm hover:shadow-xl transition-all duration-300 block"
        >
          <Image
            src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?q=80&w=1200&auto=format&fit=crop"
            alt="Apartments"
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent group-hover:from-black/90 transition-colors" />

          <div className="absolute bottom-0 left-0 right-0 p-8 flex items-end justify-between text-white">
            <div className="flex flex-col">
              <span className="text-xs text-neutral-300 font-medium">
                Browse apartments
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1 text-white">
                Apartments
              </h3>
            </div>
            <div className="w-12 h-12 rounded-full bg-white text-[#1C1C1C] group-hover:bg-[#D10101] group-hover:text-white flex items-center justify-center transition-all duration-300 shadow-md">
              <ArrowUpRight size={20} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>
          </div>
        </Link>

        {/* Right Stacked Column (Houses on top, Land & Commercial on bottom) */}
        <div className="lg:col-span-6 flex flex-col gap-6">
          {/* Top Wide Card: Houses */}
          <Link
            href="#properties"
            className="group relative h-[270px] rounded-[24px] overflow-hidden border border-[#E5E3E0] hover:border-[#D10101] shadow-sm hover:shadow-xl transition-all duration-300 block"
          >
            <Image
              src="https://images.unsplash.com/photo-1600585154526-990dced4db0d?q=80&w=1200&auto=format&fit=crop"
              alt="Houses"
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent group-hover:from-black/90 transition-colors" />

            <div className="absolute bottom-0 left-0 right-0 p-7 flex items-end justify-between text-white">
              <div className="flex flex-col">
                <span className="text-xs text-neutral-300 font-medium">
                  Detached & townhouses
                </span>
                <h3 className="text-2xl font-bold tracking-tight mt-1 text-white">
                  Houses
                </h3>
              </div>
              <div className="w-11 h-11 rounded-full bg-white text-[#1C1C1C] group-hover:bg-[#D10101] group-hover:text-white flex items-center justify-center transition-all duration-300 shadow-md">
                <ArrowUpRight size={18} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </div>
          </Link>

          {/* Bottom Split Row: Land & Commercial */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 h-[280px]">
            {/* Land Card */}
            <Link
              href="#properties"
              className="group relative rounded-[24px] overflow-hidden border border-[#E5E3E0] hover:border-[#D10101] shadow-sm hover:shadow-xl transition-all duration-300 block"
            >
              <Image
                src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=800&auto=format&fit=crop"
                alt="Land"
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent group-hover:from-black/90 transition-colors" />

              <div className="absolute bottom-0 left-0 right-0 p-6 flex items-end justify-between text-white">
                <div className="flex flex-col">
                  <span className="text-xs text-neutral-300 font-medium">
                    Building plots
                  </span>
                  <h3 className="text-xl font-bold tracking-tight mt-1 text-white">
                    Land
                  </h3>
                </div>
                <div className="w-10 h-10 rounded-full bg-white text-[#1C1C1C] group-hover:bg-[#D10101] group-hover:text-white flex items-center justify-center transition-all duration-300 shadow-md">
                  <ArrowUpRight size={16} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </div>
            </Link>

            {/* Commercial Card */}
            <Link
              href="#properties"
              className="group relative rounded-[24px] overflow-hidden border border-[#E5E3E0] hover:border-[#D10101] shadow-sm hover:shadow-xl transition-all duration-300 block"
            >
              <Image
                src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=800&auto=format&fit=crop"
                alt="Commercial"
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent group-hover:from-black/90 transition-colors" />

              <div className="absolute bottom-0 left-0 right-0 p-6 flex items-end justify-between text-white">
                <div className="flex flex-col">
                  <span className="text-xs text-neutral-300 font-medium">
                    Offices & retail
                  </span>
                  <h3 className="text-xl font-bold tracking-tight mt-1 text-white">
                    Commercial
                  </h3>
                </div>
                <div className="w-10 h-10 rounded-full bg-white text-[#1C1C1C] group-hover:bg-[#D10101] group-hover:text-white flex items-center justify-center transition-all duration-300 shadow-md">
                  <ArrowUpRight size={16} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
