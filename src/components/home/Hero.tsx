"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, ChevronDown, ArrowRight } from "lucide-react";

interface HeroProps {
  content?: {
    headline?: string;
    subheadline?: string;
    primary_cta_text?: string;
    primary_cta_link?: string;
    secondary_cta_text?: string;
    secondary_cta_link?: string;
    background_image?: string;
  };
}

export function Hero({ content }: HeroProps = {}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"buy" | "rent">("buy");
  const [location, setLocation] = useState("City or postcode");
  const [propertyType, setPropertyType] = useState("All types");
  const [priceRange, setPriceRange] = useState("Any price");

  const [isLocationOpen, setIsLocationOpen] = useState(false);
  const [isTypeOpen, setIsTypeOpen] = useState(false);
  const [isPriceOpen, setIsPriceOpen] = useState(false);

  const handleSearch = (e: React.MouseEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    params.set("type", activeTab);
    if (location !== "City or postcode" && location !== "All Locations") {
      params.set("location", location);
    }
    if (propertyType !== "All types") {
      params.set("propertyType", propertyType);
    }
    if (priceRange !== "Any price") {
      params.set("priceRange", priceRange);
    }
    router.push(`/properties?${params.toString()}`);
  };

  const scrollToConsultation = (e: React.MouseEvent) => {
    e.preventDefault();
    const elem = document.getElementById("consultation");
    if (elem) {
      elem.scrollIntoView({ behavior: "smooth", block: "start" });
      if (typeof window !== "undefined" && window.location.hash !== "#consultation") {
        window.history.pushState(null, "", "#consultation");
      }
    } else {
      window.location.href = "/#consultation";
    }
  };

  return (
    <section className="relative pt-3 sm:pt-4 pb-8 px-4 sm:px-6 lg:px-8 flex justify-center w-full">
      {/* 02 — Hero Media (Figma Dimensions: 1392px x 912px, border-radius: 32px) */}
      <div className="relative w-full max-w-[1392px] min-h-[740px] sm:min-h-[820px] lg:h-[912px] rounded-[32px] overflow-hidden flex flex-col justify-between shadow-2xl">
        {/* Background Image: Authentic Figma Hero Image */}
        <div className="absolute inset-0 z-0">
          <Image
            src={content?.background_image || "/images/hero-main.png"}
            alt="Nashwan & Partner Luxury Real Estate"
            fill
            priority
            className="object-cover object-center"
          />
          {/* Dual Linear Gradient Scrims matching exact Figma values */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: `
                linear-gradient(90deg, rgba(28, 28, 28, 0.42) 0%, rgba(28, 28, 28, 0.12) 55%, transparent 100%),
                linear-gradient(180deg, rgba(28, 28, 28, 0.22) 0%, rgba(28, 28, 28, 0.12) 20%, rgba(28, 28, 28, 0.35) 60%, rgba(28, 28, 28, 0.75) 100%)
              `,
            }}
          />
        </div>

        {/* Top spacer for floating navbar clearance */}
        <div className="relative z-10 h-20 sm:h-24" />

        {/* Hero Bottom Area containing Copy on left and Search on right */}
        <div className="relative z-20 flex flex-col lg:flex-row lg:items-end justify-between mt-auto">
          {/* Left: Hero Copy (Figma #49:202) */}
          <div className="flex flex-col gap-6 text-white max-w-[650px] lg:max-w-[500px] xl:max-w-[650px] p-6 sm:p-10 lg:p-16 pb-8 sm:pb-12 lg:pb-16">
            <h1
              className="text-4xl sm:text-6xl md:text-7xl lg:text-[76px] xl:text-[84px] font-bold tracking-tight leading-[1.02]"
              style={{ fontFamily: "var(--font-manrope)", letterSpacing: "-0.035em" }}
            >
              {content?.headline ? (
                content.headline
              ) : (
                <>
                  Find a Place That <br />
                  Feels Like Home.
                </>
              )}
            </h1>

            <p className="text-base sm:text-lg text-white/95 max-w-[460px] leading-[1.6] font-normal pt-1">
              {content?.subheadline || (
                <>
                  Discover exceptional properties for sale and rent <br className="hidden sm:inline" />
                  across the Rhein-Neckar-Kreis region.
                </>
              )}
            </p>

            {/* CTAs (#49:208) */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2 sm:pt-4">
              <Link
                href={content?.primary_cta_link || "/properties"}
                className="flex items-center gap-2.5 bg-[#D10101] hover:bg-[#B50000] text-white h-[52px] px-8 rounded-full font-semibold text-base shadow-xl shadow-red-950/30 transition-all active:scale-95"
                style={{ fontFamily: "var(--font-manrope)" }}
              >
                <span>{content?.primary_cta_text || "Explore Properties"}</span>
                <ArrowRight size={18} />
              </Link>
              <button
                type="button"
                onClick={scrollToConsultation}
                className="flex items-center justify-center bg-white hover:bg-neutral-100 text-[#1C1C1C] h-[52px] px-8 rounded-full font-semibold text-base transition-all shadow-md active:scale-95 cursor-pointer"
                style={{ fontFamily: "var(--font-manrope)" }}
              >
                {content?.secondary_cta_text || "Book a Consultation"}
              </button>
            </div>
          </div>

          {/* Right: Exact Figma Carve — Search Notch (#62:847, bg-[#F8F7F5], rounded-tl-[32px]) */}
          <div className="w-full lg:w-auto relative z-30 lg:absolute lg:bottom-0 lg:right-0">
            {/* The #F8F7F5 Carve Notch wrapper */}
            <div
              className="relative bg-[#F8F7F5] rounded-t-[28px] sm:rounded-t-[32px] lg:rounded-none lg:rounded-tl-[32px] p-3 sm:p-4 lg:pt-5 lg:pl-5 lg:pb-4 lg:pr-4"
              style={{ backgroundColor: "#F8F7F5" }}
            >
              {/* Concave Corner Top: right: 0, top: -24px */}
              <svg
                className="hidden lg:block absolute -top-[24px] right-0 w-[24px] h-[24px] text-[#F8F7F5] fill-current pointer-events-none"
                viewBox="0 0 24 24"
                style={{ fill: "#F8F7F5", color: "#F8F7F5" }}
              >
                <path d="M24,0 C24,13.255 13.255,24 0,24 L24,24 Z" fill="#F8F7F5" />
              </svg>
              {/* Concave Corner Left: bottom: 0, left: -24px */}
              <svg
                className="hidden lg:block absolute bottom-0 -left-[24px] w-[24px] h-[24px] text-[#F8F7F5] fill-current pointer-events-none"
                viewBox="0 0 24 24"
                style={{ fill: "#F8F7F5", color: "#F8F7F5" }}
              >
                <path d="M0,24 C13.255,24 24,13.255 24,0 L24,24 Z" fill="#F8F7F5" />
              </svg>

              {/* Exact Figma Hero Search Card (#62:854, width: 672px, bg-[#1C1C1C], rounded-[24px]) */}
              <div className="bg-[#1C1C1C] rounded-[24px] p-6 sm:p-7 text-white shadow-2xl flex flex-col gap-6 w-full lg:w-[672px]">
                {/* Buy / Rent Switcher Tabs */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveTab("buy")}
                  className={`w-20 h-9 rounded-full text-xs font-semibold transition-all cursor-pointer flex items-center justify-center ${
                    activeTab === "buy"
                      ? "bg-white text-[#1C1C1C] shadow-sm"
                      : "text-white/65 hover:text-white"
                  }`}
                >
                  Buy
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("rent")}
                  className={`w-20 h-9 rounded-full text-xs font-semibold transition-all cursor-pointer flex items-center justify-center ${
                    activeTab === "rent"
                      ? "bg-white text-[#1C1C1C] shadow-sm"
                      : "text-white/65 hover:text-white"
                  }`}
                >
                  Rent
                </button>
              </div>

              {/* Horizontal 3-Column Fields + 64px Red Action Button */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                {/* Field 1: Location */}
                <div
                  className="flex-1 flex flex-col gap-1 cursor-pointer pr-3 relative"
                  onClick={() => {
                    setIsLocationOpen(!isLocationOpen);
                    setIsTypeOpen(false);
                    setIsPriceOpen(false);
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-white/80">Location</span>
                    <ChevronDown size={14} className="text-white/60" />
                  </div>
                  <span className="text-sm font-normal text-white truncate">{location}</span>

                  {isLocationOpen && (
                    <div className="absolute bottom-full left-0 mb-2 w-48 bg-[#252525] border border-white/10 rounded-xl p-2 shadow-xl z-50 flex flex-col text-xs text-neutral-200">
                      {["Hockenheim", "Heidelberg", "Mannheim", "Schwetzingen", "All Locations"].map((loc) => (
                        <button
                          key={loc}
                          onClick={(e) => {
                            e.stopPropagation();
                            setLocation(loc);
                            setIsLocationOpen(false);
                          }}
                          className="text-left px-3 py-2 rounded-lg hover:bg-white/10 transition-colors"
                        >
                          {loc}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="hidden sm:block w-px h-10 bg-white/10 shrink-0" />

                {/* Field 2: Property Type */}
                <div
                  className="flex-1 flex flex-col gap-1 cursor-pointer sm:px-3 relative"
                  onClick={() => {
                    setIsTypeOpen(!isTypeOpen);
                    setIsLocationOpen(false);
                    setIsPriceOpen(false);
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-white/80">Property Type</span>
                    <ChevronDown size={14} className="text-white/60" />
                  </div>
                  <span className="text-sm font-normal text-white truncate">{propertyType}</span>

                  {isTypeOpen && (
                    <div className="absolute bottom-full left-0 mb-2 w-48 bg-[#252525] border border-white/10 rounded-xl p-2 shadow-xl z-50 flex flex-col text-xs text-neutral-200">
                      {["All types", "House", "Apartment", "Land & Plots", "Commercial"].map((t) => (
                        <button
                          key={t}
                          onClick={(e) => {
                            e.stopPropagation();
                            setPropertyType(t);
                            setIsTypeOpen(false);
                          }}
                          className="text-left px-3 py-2 rounded-lg hover:bg-white/10 transition-colors"
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="hidden sm:block w-px h-10 bg-white/10 shrink-0" />

                {/* Field 3: Price Range */}
                <div
                  className="flex-1 flex flex-col gap-1 cursor-pointer sm:pl-3 relative"
                  onClick={() => {
                    setIsPriceOpen(!isPriceOpen);
                    setIsLocationOpen(false);
                    setIsTypeOpen(false);
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-white/80">Price Range</span>
                    <ChevronDown size={14} className="text-white/60" />
                  </div>
                  <span className="text-sm font-normal text-white truncate">{priceRange}</span>

                  {isPriceOpen && (
                    <div className="absolute bottom-full right-0 mb-2 w-48 bg-[#252525] border border-white/10 rounded-xl p-2 shadow-xl z-50 flex flex-col text-xs text-neutral-200">
                      {["Any price", "Up to € 300,000", "€ 300k - € 600k", "€ 600k - € 1M", "Above € 1M"].map((p) => (
                        <button
                          key={p}
                          onClick={(e) => {
                            e.stopPropagation();
                            setPriceRange(p);
                            setIsPriceOpen(false);
                          }}
                          className="text-left px-3 py-2 rounded-lg hover:bg-white/10 transition-colors"
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Red Circular Search Button (Figma #62:832: 64px x 64px) */}
                <button
                  type="button"
                  onClick={handleSearch}
                  className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white flex items-center justify-center shrink-0 shadow-lg shadow-red-900/40 active:scale-95 transition-all cursor-pointer ml-auto sm:ml-2 mt-2 sm:mt-0"
                  aria-label="Search properties"
                >
                  <Search size={24} className="text-white" />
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
