"use client";

import React from "react";

export interface RequestTypeOption {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
}

interface RequestTypeCardProps {
  option: RequestTypeOption;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

/**
 * Reusable Figma Component: [COMPONENT_SET] "Request / Option Tile" for Request Type (Buy/Rent, Sell/Rent Out)
 */
export function RequestTypeCard({
  option,
  isSelected,
  onSelect,
}: RequestTypeCardProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={isSelected}
      onClick={() => onSelect(option.id)}
      className={`group relative w-full p-6 sm:p-7 rounded-[24px] text-left flex flex-col justify-between gap-5 transition-all duration-200 cursor-pointer min-h-[160px] ${
        isSelected
          ? "bg-[#FFF1F1] border-2 border-[#D10101] shadow-sm"
          : "bg-white border border-[#E5E3E0] hover:border-[#1C1C1C] hover:shadow-xs"
      }`}
    >
      {/* Top Row: Circular Icon on Left, Radio Indicator on Right */}
      <div className="flex items-center justify-between w-full">
        <div
          className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
            isSelected
              ? "bg-white text-[#D10101] shadow-xs"
              : "bg-[#F8F7F5] text-[#1C1C1C] group-hover:bg-[#EAE8E4]"
          }`}
        >
          {option.icon}
        </div>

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

      {/* Bottom Content */}
      <div className="space-y-1">
        <h4
          className="text-xl sm:text-2xl font-bold tracking-tight text-[#1C1C1C]"
          style={{ fontFamily: "var(--font-manrope)" }}
        >
          {option.label}
        </h4>
        <p className="text-sm text-[#6E6B68] font-normal leading-relaxed">
          {option.description}
        </p>
      </div>
    </button>
  );
}
