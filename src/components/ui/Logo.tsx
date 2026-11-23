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
  width = 180,
  height = 44,
}: LogoProps) {
  const isLight = variant === "light";
  const src = isLight ? "/logo.svg" : "/logo-white.svg";

  return (
    <div className={`inline-flex items-center select-none ${className}`}>
      <Image
        src={src}
        alt="Nashwan Immobilien"
        width={width}
        height={height}
        priority
        className="h-9 w-auto object-contain"
      />
    </div>
  );
}
