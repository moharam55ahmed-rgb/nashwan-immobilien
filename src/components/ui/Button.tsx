import React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "dark" | "soft";
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
  icon?: React.ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  children,
  icon,
  className = "",
  ...props
}: ButtonProps) {
  const baseStyles =
    "inline-flex items-center justify-center font-medium rounded-full transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:pointer-events-none";

  const sizeStyles = {
    sm: "px-4 py-2 text-xs gap-1.5",
    md: "px-6 py-3 text-sm gap-2",
    lg: "px-8 py-4 text-base gap-2.5",
  };

  const variantStyles = {
    primary:
      "bg-[#D10101] text-white hover:bg-[#B50000] shadow-md shadow-red-600/15 active:scale-[0.98]",
    secondary:
      "bg-white text-[#1C1C1C] border border-[#E5E3E0] hover:bg-neutral-50 shadow-sm active:scale-[0.98]",
    outline:
      "bg-transparent text-[#1C1C1C] border border-[#1C1C1C] hover:bg-[#1C1C1C] hover:text-white active:scale-[0.98]",
    dark:
      "bg-[#1C1C1C] text-white hover:bg-black shadow-md shadow-black/10 active:scale-[0.98]",
    soft:
      "bg-[#FFF1F1] text-[#D10101] hover:bg-red-100 font-semibold active:scale-[0.98]",
  };

  return (
    <button
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {children}
      {icon && <span className="transition-transform group-hover:translate-x-0.5">{icon}</span>}
    </button>
  );
}
