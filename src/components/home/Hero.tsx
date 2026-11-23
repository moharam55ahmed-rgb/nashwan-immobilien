"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Search, MapPin, Home, Euro, ArrowRight, SlidersHorizontal } from "lucide-react";

export function Hero() {
  const [activeTab, setActiveTab] = useState<"buy" | "rent">("buy");
  const [location, setLocation] = useState("");
  const [propertyType, setPropertyType] = useState("all");
  const [priceRange, setPriceRange] = useState("all");

  return (
    <section className="relative pt-28 pb-12 px-4 md:px-6 flex justify-center">
      {/* Outer Inset Container with 24px border radius */}
      <div className="relative w-full max-w-[1392px] min-h-[760px] md:min-h-[820px] rounded-[32px] overflow-hidden shadow-2xl flex flex-col justify-between p-6 sm:p-10 md:p-16">
        {/* Background Image with modern architecture */}
        <div className="absolute inset-0 z-0">
          <Image
            src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=2070&auto=format&fit=crop"
            alt="Nashwan & Partner Luxury Real Estate"
            fill
            priority
            className="object-cover object-center scale-105 transition-transform duration-1000"
          />
          {/* Subtle Dark Gradient Scrim to ensure text readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/30 backdrop-brightness-[0.9]" />
        </div>

        {/* Top Spacer / Breadcrumb */}
        <div className="relative z-10 flex items-center gap-2">
          <span className="px-3.5 py-1.5 rounded-full bg-white/20 backdrop-blur-md text-white text-xs font-semibold tracking-wide border border-white/20">
            Rhein-Neckar-Kreis & Metropolregion
          </span>
        </div>

        {/* Main Content Area */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mt-16 md:mt-24">
          {/* Left Column: Hero Copy */}
          <div className="lg:col-span-6 flex flex-col gap-6 text-white">
            <h1
              className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight leading-[1.12]"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              Find a Place That <br />
              <span className="text-[#FFF1F1] underline decoration-[#D10101] decoration-4 underline-offset-8">
                Feels Like Home.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-neutral-200 max-w-xl leading-relaxed font-normal">
              Entdecken Sie exklusive Immobilien zum Kauf und zur Miete in
              Hockenheim, Heidelberg, Mannheim und Umgebung – mit persönlicher
              Begleitung vom ersten Klick bis zum Notar.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link href="#properties">
                <Button
                  variant="primary"
                  size="lg"
                  icon={<ArrowRight size={18} />}
                  className="shadow-xl shadow-red-700/30"
                >
                  Immobilien entdecken
                </Button>
              </Link>
              <Link href="#contact">
                <Button
                  variant="secondary"
                  size="lg"
                  className="bg-white/90 backdrop-blur-md border-white/40 hover:bg-white"
                >
                  Beratungstermin vereinbaren
                </Button>
              </Link>
            </div>
          </div>

          {/* Right Column: Hero Search Card */}
          <div className="lg:col-span-6 flex justify-end">
            <div className="w-full max-w-[560px] bg-[#1C1C1C]/95 backdrop-blur-xl border border-white/10 rounded-[24px] p-6 sm:p-7 shadow-2xl text-white">
              {/* Buy / Rent Switcher Tabs */}
              <div className="flex items-center gap-2 p-1.5 bg-neutral-900 rounded-2xl mb-6 border border-neutral-800">
                <button
                  type="button"
                  onClick={() => setActiveTab("buy")}
                  className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                    activeTab === "buy"
                      ? "bg-[#D10101] text-white shadow-md shadow-red-600/30"
                      : "text-neutral-400 hover:text-white"
                  }`}
                >
                  Kaufen (Buy)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("rent")}
                  className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                    activeTab === "rent"
                      ? "bg-[#D10101] text-white shadow-md shadow-red-600/30"
                      : "text-neutral-400 hover:text-white"
                  }`}
                >
                  Mieten (Rent)
                </button>
              </div>

              {/* Form Fields */}
              <div className="flex flex-col gap-4">
                {/* Location Input */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-neutral-300 flex items-center gap-1.5">
                    <MapPin size={14} className="text-[#D10101]" />
                    Standort oder PLZ
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="z.B. Hockenheim, Heidelberg, Schwetzingen..."
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="w-full bg-neutral-900/90 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-[#D10101] transition-colors"
                    />
                  </div>
                </div>

                {/* 2-Column Selects: Property Type & Price Range */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Property Type */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-neutral-300 flex items-center gap-1.5">
                      <Home size={14} className="text-[#D10101]" />
                      Objektart
                    </label>
                    <select
                      value={propertyType}
                      onChange={(e) => setPropertyType(e.target.value)}
                      className="w-full bg-neutral-900/90 border border-neutral-800 rounded-xl px-3 py-3 text-sm text-white focus:outline-none focus:border-[#D10101] transition-colors cursor-pointer"
                    >
                      <option value="all">Alle Objektarten</option>
                      <option value="apartment">Wohnung</option>
                      <option value="house">Einfamilienhaus / Villa</option>
                      <option value="commercial">Gewerbeimmobilie</option>
                      <option value="land">Grundstück</option>
                    </select>
                  </div>

                  {/* Price Range */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-neutral-300 flex items-center gap-1.5">
                      <Euro size={14} className="text-[#D10101]" />
                      Max. Budget
                    </label>
                    <select
                      value={priceRange}
                      onChange={(e) => setPriceRange(e.target.value)}
                      className="w-full bg-neutral-900/90 border border-neutral-800 rounded-xl px-3 py-3 text-sm text-white focus:outline-none focus:border-[#D10101] transition-colors cursor-pointer"
                    >
                      <option value="all">Beliebig</option>
                      <option value="300k">Bis 300.000 €</option>
                      <option value="600k">Bis 600.000 €</option>
                      <option value="1m">Bis 1.000.000 €</option>
                      <option value="above">Über 1.000.000 €</option>
                    </select>
                  </div>
                </div>

                {/* Submit Search Button */}
                <div className="pt-2">
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full font-bold text-sm tracking-wide flex items-center justify-center gap-2 shadow-lg shadow-red-700/40"
                  >
                    <Search size={18} />
                    Immobilien anzeigen
                  </Button>
                </div>
              </div>

              {/* Quick stats / note */}
              <div className="mt-4 pt-4 border-t border-neutral-800/80 flex items-center justify-between text-xs text-neutral-400">
                <span>Aktuell über 45+ Angebote</span>
                <span className="flex items-center gap-1 text-[#D10101]">
                  <span className="w-2 h-2 rounded-full bg-[#D10101] animate-pulse"></span>
                  Geprüfte Immobilien
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
