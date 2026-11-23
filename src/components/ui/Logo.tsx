import React from "react";
import Image from "next/image";

interface LogoProps {
  variant?: "light" | "dark";
  className?: string;
  width?: number;
  height?: number;
}

export function Logo({
  variant = "light",
  className = "",
  width = 187,
  height = 48,
}: LogoProps) {
  const isLight = variant === "light";
  const src = isLight ? "/images/logo-red.svg" : "/images/logo-white.svg";

  return (
    <div className={`inline-flex items-center select-none ${className}`}>
      <Image
        src={src}
        alt="Nashwan & Partner Immobilien"
        width={width}
        height={height}
        priority
        className="h-9 md:h-11 w-auto object-contain"
      />
    </div>
  );
}
