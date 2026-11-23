"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Search, MapPin, Home, Euro, ArrowRight } from "lucide-react";

export function Hero() {
  const [activeTab, setActiveTab] = useState<"buy" | "rent">("buy");
  const [location, setLocation] = useState("");
  const [propertyType, setPropertyType] = useState("all");
  const [priceRange, setPriceRange] = useState("all");

  return (
    <section className="relative pt-28 pb-8 px-4 md:px-6 flex justify-center">
      {/* Outer Inset Container with 28px border radius */}
      <div className="relative w-full max-w-[1392px] min-h-[740px] md:min-h-[800px] rounded-[32px] overflow-hidden shadow-2xl flex flex-col justify-between p-6 sm:p-10 md:p-16">
        {/* Luxury Villa Background Image */}
        <div className="absolute inset-0 z-0">
          <Image
            src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=2070&auto=format&fit=crop"
            alt="Nashwan & Partner Luxury Real Estate"
            fill
            priority
            className="object-cover object-center"
          />
          {/* Subtle dark gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/20" />
        </div>

        {/* Top Spacer */}
        <div className="relative z-10">
          <span className="px-3.5 py-1.5 rounded-full bg-white/20 backdrop-blur-md text-white text-xs font-medium tracking-wide border border-white/20">
            Rhein-Neckar-Kreis & Metropolitan Region
          </span>
        </div>

        {/* Bottom Area: Headline & Search Box */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mt-16 md:mt-24">
          {/* Left Column: Hero Text & Buttons */}
          <div className="lg:col-span-6 flex flex-col gap-6 text-white">
            <h1
              className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight leading-[1.12]"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              Find a Place That <br />
              Feels Like Home.
            </h1>

            <p className="text-base sm:text-lg text-neutral-200 max-w-xl leading-relaxed font-normal">
              Discover exceptional properties for sale and rent across the
              Rhein-Neckar-Kreis region.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link href="#properties">
                <Button
                  variant="primary"
                  size="lg"
                  className="bg-[#D10101] hover:bg-[#B50000] text-white px-8 py-3.5 rounded-full font-bold shadow-xl shadow-red-700/30 text-sm"
                >
                  Explore Properties
                </Button>
              </Link>
              <Link href="#contact">
                <Button
                  variant="secondary"
                  size="lg"
                  className="bg-white text-[#1C1C1C] hover:bg-neutral-100 px-8 py-3.5 rounded-full font-bold text-sm"
                >
                  Book a Consultation
                </Button>
              </Link>
            </div>
          </div>

          {/* Right Column: Dark Floating Hero Search Card */}
          <div className="lg:col-span-6 flex justify-end">
            <div className="w-full max-w-[560px] bg-[#1C1C1C]/95 backdrop-blur-xl border border-white/10 rounded-[24px] p-6 sm:p-7 shadow-2xl text-white">
              {/* Buy / Rent Switcher Tabs */}
              <div className="flex items-center gap-2 p-1 bg-neutral-900/90 rounded-2xl mb-5 border border-neutral-800">
                <button
                  type="button"
                  onClick={() => setActiveTab("buy")}
                  className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                    activeTab === "buy"
                      ? "bg-[#D10101] text-white shadow-md shadow-red-600/30"
                      : "text-neutral-400 hover:text-white"
                  }`}
                >
                  Buy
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
                  Rent
                </button>
              </div>

              {/* Form Fields matching Figma */}
              <div className="flex flex-col gap-4">
                {/* Location */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-neutral-300">
                    Location
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Location placeholder, Rhein-Neckar-Kreis"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-[#D10101] transition-colors"
                    />
                  </div>
                </div>

                {/* Property Type & Price Range Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-neutral-300">
                      Property Type
                    </label>
                    <select
                      value={propertyType}
                      onChange={(e) => setPropertyType(e.target.value)}
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-3 text-sm text-white focus:outline-none focus:border-[#D10101] transition-colors cursor-pointer"
                    >
                      <option value="all">All Types</option>
                      <option value="apartment">Apartment</option>
                      <option value="house">Detached House</option>
                      <option value="townhouse">Townhouse</option>
                      <option value="villa">Villa</option>
                      <option value="commercial">Commercial</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-neutral-300">
                      Price Range
                    </label>
                    <select
                      value={priceRange}
                      onChange={(e) => setPriceRange(e.target.value)}
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-3 text-sm text-white focus:outline-none focus:border-[#D10101] transition-colors cursor-pointer"
                    >
                      <option value="all">Any Price</option>
                      <option value="300k">Up to € 300,000</option>
                      <option value="600k">Up to € 600,000</option>
                      <option value="1m">Up to € 1,000,000</option>
                      <option value="above">Above € 1,000,000</option>
                    </select>
                  </div>
                </div>

                {/* Submit Search Button */}
                <div className="pt-2 flex items-center justify-between">
                  <span className="text-xs text-neutral-400">
                    Over 45+ verified listings
                  </span>
                  <button
                    type="button"
                    className="w-12 h-12 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white flex items-center justify-center transition-all shadow-lg shadow-red-700/40 cursor-pointer active:scale-95"
                    aria-label="Search properties"
                  >
                    <Search size={20} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
