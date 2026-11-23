import React from "react";

interface LogoProps {
  variant?: "light" | "dark";
  className?: string;
}

export function Logo({ variant = "light", className = "" }: LogoProps) {
  const isLight = variant === "light";
  
  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* Brand Icon: Red Rounded Square with Roof & N */}
      <div className="relative w-10 h-10 bg-[#D10101] rounded-xl flex flex-col items-center justify-center shadow-sm shadow-red-500/20">
        {/* Stylized Roof */}
        <svg
          width="18"
          height="8"
          viewBox="0 0 18 8"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="mb-0.5"
        >
          <path
            d="M1 7L9 1.5L17 7"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        {/* Letter N */}
        <span className="text-white font-extrabold text-sm tracking-tight leading-none">
          N
        </span>
      </div>

      {/* Brand Text */}
      <div className="flex flex-col">
        <span
          className={`font-extrabold text-lg tracking-tight leading-tight uppercase ${
            isLight ? "text-[#1C1C1C]" : "text-white"
          }`}
          style={{ fontFamily: "var(--font-manrope)" }}
        >
          nashwan
        </span>
        <span
          className="text-xs font-semibold tracking-wider lowercase text-[#D10101] -mt-0.5"
        >
          immobilien
        </span>
      </div>
    </div>
  );
}
