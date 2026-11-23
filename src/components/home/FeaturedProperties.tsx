"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Heart, Bed, Maximize2, MapPin, ChevronLeft, ChevronRight } from "lucide-react";

interface Property {
  id: string;
  title: string;
  type: string;
  status: "Kauf" | "Miete";
  badge: string;
  price: string;
  location: string;
  area: string;
  rooms: string;
  imageUrl: string;
}

const properties: Property[] = [
  {
    id: "prop-1",
    title: "Moderne Architektenvilla mit Garten & Pool",
    type: "Einfamilienhaus",
    status: "Kauf",
    badge: "Exklusiv",
    price: "€ 1.250.000",
    location: "Hockenheim, Rhein-Neckar-Kreis",
    area: "245 m²",
    rooms: "6 Zimmer",
    imageUrl:
      "https://images.unsplash.com/photo-1613977257363-707ba9348227?q=80&w=2070&auto=format&fit=crop",
  },
  {
    id: "prop-2",
    title: "Luxuriöses Penthouse mit Panoramablick",
    type: "Penthouse / Wohnung",
    status: "Kauf",
    badge: "Neubau",
    price: "€ 890.000",
    location: "Heidelberg, Bahnstadt",
    area: "168 m²",
    rooms: "4 Zimmer",
    imageUrl:
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=2070&auto=format&fit=crop",
  },
  {
    id: "prop-3",
    title: "Elegantes Stadthaus im Grünen",
    type: "Reihenhaus",
    status: "Miete",
    badge: "Top-Lage",
    price: "€ 2.400 / Monat",
    location: "Schwetzingen, Schlossnähe",
    area: "142 m²",
    rooms: "5 Zimmer",
    imageUrl:
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=2075&auto=format&fit=crop",
  },
  {
    id: "prop-4",
    title: "Lichtdurchflutetes Designer-Loft",
    type: "Loft-Wohnung",
    status: "Miete",
    badge: "Provisionsfrei",
    price: "€ 1.850 / Monat",
    location: "Mannheim, Oststadt",
    area: "115 m²",
    rooms: "3 Zimmer",
    imageUrl:
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=2053&auto=format&fit=crop",
  },
];

export function FeaturedProperties() {
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});
  const [filter, setFilter] = useState<"all" | "Kauf" | "Miete">("all");

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    setFavorites((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredProperties =
    filter === "all"
      ? properties
      : properties.filter((p) => p.status === filter);

  return (
    <section id="properties" className="py-24 px-4 md:px-8 max-w-[1392px] mx-auto">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
        <div className="flex flex-col gap-3">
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
            Eine exklusive Auswahl handverlesener Objekte zum Kauf und zur Miete
            in den begehrtesten Lagen des Rhein-Neckar-Kreises.
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2 p-1.5 bg-white border border-[#E5E3E0] rounded-full shadow-sm">
          <button
            onClick={() => setFilter("all")}
            className={`px-5 py-2 text-xs font-semibold rounded-full transition-all cursor-pointer ${
              filter === "all"
                ? "bg-[#1C1C1C] text-white"
                : "text-[#626262] hover:text-[#1C1C1C]"
            }`}
          >
            Alle
          </button>
          <button
            onClick={() => setFilter("Kauf")}
            className={`px-5 py-2 text-xs font-semibold rounded-full transition-all cursor-pointer ${
              filter === "Kauf"
                ? "bg-[#D10101] text-white"
                : "text-[#626262] hover:text-[#1C1C1C]"
            }`}
          >
            Kaufen
          </button>
          <button
            onClick={() => setFilter("Miete")}
            className={`px-5 py-2 text-xs font-semibold rounded-full transition-all cursor-pointer ${
              filter === "Miete"
                ? "bg-[#D10101] text-white"
                : "text-[#626262] hover:text-[#1C1C1C]"
            }`}
          >
            Mieten
          </button>
        </div>
      </div>

      {/* Properties Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredProperties.map((property) => (
          <div
            key={property.id}
            className="group bg-white rounded-[28px] overflow-hidden border border-[#E5E3E0] hover:border-[#D10101]/40 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
          >
            {/* Top Image Container */}
            <div className="relative w-full h-[320px] overflow-hidden bg-neutral-100">
              <Image
                src={property.imageUrl}
                alt={property.title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
              />

              {/* Status Badges */}
              <div className="absolute top-4 left-4 flex items-center gap-2">
                <span className="px-3.5 py-1.5 rounded-full bg-white/95 backdrop-blur-md text-[#1C1C1C] text-xs font-bold shadow-sm">
                  {property.badge}
                </span>
                <span className="px-3 py-1.5 rounded-full bg-[#1C1C1C]/80 backdrop-blur-md text-white text-xs font-semibold">
                  {property.status}
                </span>
              </div>

              {/* Favorite Button */}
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
                <div className="w-16 h-16 bg-white rounded-tl-[24px] flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-[#F8F7F5] group-hover:bg-[#D10101] text-[#1C1C1C] group-hover:text-white flex items-center justify-center transition-all duration-300 shadow-sm">
                    <ArrowUpRight size={20} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Content Area */}
            <div className="p-6 sm:p-7 flex flex-col gap-4">
              {/* Location */}
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#626262]">
                <MapPin size={14} className="text-[#D10101]" />
                <span>{property.location}</span>
              </div>

              {/* Title & Price */}
              <div>
                <h3 className="text-xl font-bold text-[#1C1C1C] group-hover:text-[#D10101] transition-colors line-clamp-1">
                  {property.title}
                </h3>
                <div className="text-2xl font-extrabold text-[#D10101] mt-1.5">
                  {property.price}
                </div>
              </div>

              {/* Key Specs */}
              <div className="pt-4 border-t border-[#E5E3E0] grid grid-cols-2 gap-4 text-xs font-medium text-[#626262]">
                <div className="flex items-center gap-2">
                  <Maximize2 size={16} className="text-neutral-400" />
                  <span>{property.area} Wohnfläche</span>
                </div>
                <div className="flex items-center gap-2">
                  <Bed size={16} className="text-neutral-400" />
                  <span>{property.rooms}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
