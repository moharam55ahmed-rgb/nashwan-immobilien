"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Heart, ArrowLeft, ArrowRight } from "lucide-react";

interface Property {
  id: string;
  title: string;
  badge: "FOR SALE" | "FOR RENT";
  price: string;
  location: string;
  facts: string;
  imageUrl: string;
}

const properties: Property[] = [
  {
    id: "prop-1",
    title: "Detached House",
    badge: "FOR SALE",
    price: "€ 000.000",
    location: "Sample listing · Location placeholder, Rhein-Neckar-Kreis",
    facts: "000 m²   |   0 Rooms   |   House",
    imageUrl:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=2070&auto=format&fit=crop",
  },
  {
    id: "prop-2",
    title: "City Apartment",
    badge: "FOR RENT",
    price: "€ 0.000 / month",
    location: "Sample listing · Location placeholder, Rhein-Neckar-Kreis",
    facts: "000 m²   |   0 Rooms   |   Apartment",
    imageUrl:
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=2070&auto=format&fit=crop",
  },
  {
    id: "prop-3",
    title: "Townhouse",
    badge: "FOR SALE",
    price: "€ 000.000",
    location: "Sample listing · Location placeholder, Rhein-Neckar-Kreis",
    facts: "000 m²   |   0 Rooms   |   Townhouse",
    imageUrl:
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=2075&auto=format&fit=crop",
  },
];

export function FeaturedProperties() {
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    setFavorites((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section id="properties" className="py-20 px-4 md:px-8 max-w-[1392px] mx-auto">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div className="flex flex-col gap-2.5">
          <span className="text-xs font-bold uppercase tracking-wider text-[#D10101]">
            Featured Properties
          </span>
          <h2
            className="text-3xl sm:text-4xl md:text-5xl font-bold text-[#1C1C1C] tracking-tight"
            style={{ fontFamily: "var(--font-manrope)" }}
          >
            Discover Exceptional Spaces.
          </h2>
          <p className="text-base text-[#626262] max-w-xl">
            A curated selection of homes for sale and rent across the Rhein-Neckar-Kreis region.
          </p>
        </div>

        {/* View All Properties Action */}
        <Link
          href="#properties"
          className="text-sm font-semibold text-[#1C1C1C] hover:text-[#D10101] flex items-center gap-1.5 transition-colors group"
        >
          View All Properties
          <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
        </Link>
      </div>

      {/* Properties Grid: 3 across with 40px gutters matching Figma spec */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {properties.map((property) => (
          <div
            key={property.id}
            className="group flex flex-col justify-between cursor-pointer"
          >
            {/* Image Card with Carved Bottom-Right Notch holding circular arrow */}
            <div className="relative w-full h-[400px] rounded-[24px] overflow-hidden bg-neutral-100 shadow-sm">
              <Image
                src={property.imageUrl}
                alt={property.title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
              />

              {/* Top Badges */}
              <div className="absolute top-4 left-4">
                <span className="px-3.5 py-1.5 rounded-full bg-[#1C1C1C]/90 text-white text-[11px] font-bold tracking-wider uppercase shadow-sm">
                  {property.badge}
                </span>
              </div>

              {/* Favorite Heart Button */}
              <button
                onClick={(e) => toggleFavorite(property.id, e)}
                className={`absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                  favorites[property.id]
                    ? "bg-[#D10101] text-white"
                    : "bg-white/90 text-[#1C1C1C] hover:bg-white hover:text-[#D10101]"
                } shadow-md`}
                aria-label="Add to favorites"
              >
                <Heart
                  size={18}
                  fill={favorites[property.id] ? "currentColor" : "none"}
                />
              </button>

              {/* Figma Editorial Notch Action: Bottom-Right Carved Arrow */}
              <div className="absolute bottom-0 right-0">
                <div className="w-[76px] h-[76px] bg-[#F8F7F5] rounded-tl-[24px] flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-white group-hover:bg-[#D10101] text-[#1C1C1C] group-hover:text-white flex items-center justify-center transition-all duration-300 shadow-md">
                    <ArrowUpRight
                      size={20}
                      className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Info set directly on page surface as specified in Figma */}
            <div className="pt-5 flex flex-col gap-1.5">
              <div className="text-xs text-[#626262] font-medium">
                {property.facts}
              </div>
              <h3 className="text-xl font-bold text-[#1C1C1C] group-hover:text-[#D10101] transition-colors">
                {property.title}
              </h3>
              <div className="text-xs text-[#626262]">
                {property.location}
              </div>
              <div className="text-2xl font-bold text-[#1C1C1C] mt-2" style={{ fontFamily: "var(--font-manrope)" }}>
                {property.price}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Carousel Controls */}
      <div className="flex items-center justify-end gap-3 mt-10">
        <button
          className="w-11 h-11 rounded-full border border-[#E5E3E0] bg-white hover:bg-[#1C1C1C] hover:text-white text-[#1C1C1C] flex items-center justify-center transition-colors shadow-sm"
          aria-label="Previous property"
        >
          <ArrowLeft size={18} />
        </button>
        <button
          className="w-11 h-11 rounded-full border border-[#E5E3E0] bg-white hover:bg-[#1C1C1C] hover:text-white text-[#1C1C1C] flex items-center justify-center transition-colors shadow-sm"
          aria-label="Next property"
        >
          <ArrowRight size={18} />
        </button>
      </div>
    </section>
  );
}
