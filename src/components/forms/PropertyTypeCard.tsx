"use client";

import React from "react";
import { LucideIcon } from "lucide-react";

export interface PropertyTypeOption {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
}

interface PropertyTypeCardProps {
  option: PropertyTypeOption;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

/**
 * Reusable Figma Component: [COMPONENT_SET] "Request / Option Tile" #210:5712
 * Exact dimensions: 20px padding, 20px border radius, top row with circular icon and top-right radio,
 * English title (Manrope SemiBold 17px), and secondary German label (Inter 13px).
 */
export function PropertyTypeCard({
  option,
  isSelected,
  onSelect,
}: PropertyTypeCardProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={isSelected}
      onClick={() => onSelect(option.id)}
      className={`group relative w-full p-5 rounded-[20px] text-left flex flex-col justify-between gap-3.5 transition-all duration-200 cursor-pointer min-h-[148px] ${
        isSelected
          ? "bg-[#FFF1F1] border-2 border-[#D10101] shadow-sm"
          : "bg-white border border-[#E5E3E0] hover:border-[#1C1C1C] hover:shadow-xs"
      }`}
    >
      {/* Top Row: Circular Icon Container on Left, Radio Indicator on Right */}
      <div className="flex items-center justify-between w-full">
        {/* 44px circular icon badge */}
        <div
          className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors ${
            isSelected
              ? "bg-white text-[#D10101] shadow-xs"
              : "bg-[#F8F7F5] text-[#1C1C1C] group-hover:bg-[#EAE8E4]"
          }`}
        >
          {option.icon}
        </div>

        {/* 20px top-right radio selection indicator */}
        <div
          className={`w-5 h-5 rounded-full flex items-center justify-center transition-all ${
            isSelected
              ? "border-2 border-[#D10101] bg-[#D10101]"
              : "border-2 border-[#D1D0CE] bg-white group-hover:border-[#8E8B85]"
          }`}
        >
          {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
        </div>
      </div>

      {/* Bottom Content: English Name & Secondary German Label */}
      <div className="space-y-0.5">
        <h4
          className="text-[17px] font-semibold tracking-tight text-[#1C1C1C] leading-[1.3]"
          style={{ fontFamily: "var(--font-manrope)" }}
        >
          {option.label}
        </h4>
        <p className="text-[13px] text-[#8E8B85] font-normal leading-[1.4]">
          {option.description}
        </p>
      </div>
    </button>
  );
}
