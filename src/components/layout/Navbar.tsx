"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { Button } from "@/components/ui/Button";
import {
  ChevronDown,
  Building2,
  FileCheck2,
  Search,
  Scale,
  Menu,
  X,
  User,
} from "lucide-react";

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isServicesOpen, setIsServicesOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header className="fixed top-5 left-0 right-0 z-50 flex justify-center px-4 transition-all duration-300">
      {/* Floating Pill Navbar matching Figma dimensions & styling */}
      <nav
        className={`w-full max-w-[1280px] h-[72px] px-6 sm:px-8 bg-white/95 backdrop-blur-md border border-[#E5E3E0] rounded-full flex items-center justify-between shadow-[0_8px_30px_rgb(0,0,0,0.06)] transition-all duration-300 ${
          isScrolled ? "shadow-lg bg-white" : ""
        }`}
      >
        {/* Left: Official SVG Logo */}
        <Link href="/" className="hover:opacity-95 transition-opacity flex items-center">
          <Logo variant="light" width={175} height={42} />
        </Link>

        {/* Center: English Navigation Links */}
        <div className="hidden md:flex items-center gap-8">
          <Link
            href="#properties"
            className="text-sm font-medium text-[#1C1C1C] hover:text-[#D10101] transition-colors"
          >
            Properties
          </Link>

          {/* Services Menu Trigger */}
          <div
            className="relative"
            onMouseEnter={() => setIsServicesOpen(true)}
            onMouseLeave={() => setIsServicesOpen(false)}
          >
            <button
              className="flex items-center gap-1.5 text-sm font-medium text-[#1C1C1C] hover:text-[#D10101] py-2 transition-colors cursor-pointer"
            >
              Services
              <ChevronDown
                size={15}
                className={`transition-transform duration-200 ${
                  isServicesOpen ? "rotate-180 text-[#D10101]" : ""
                }`}
              />
            </button>

            {/* Dropdown Menu */}
            {isServicesOpen && (
              <div className="absolute top-full left-0 pt-2 w-72 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="bg-white rounded-2xl p-3 border border-[#E5E3E0] shadow-xl flex flex-col gap-1">
                  <Link
                    href="#services"
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-[#FFF1F1] text-[#1C1C1C] hover:text-[#D10101] transition-colors group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-neutral-100 group-hover:bg-[#D10101]/10 flex items-center justify-center text-neutral-700 group-hover:text-[#D10101]">
                      <Building2 size={16} />
                    </div>
                    <div>
                      <div className="text-sm font-semibold">Buy & Rent</div>
                      <div className="text-xs text-[#626262]">Find your next home</div>
                    </div>
                  </Link>

                  <Link
                    href="#valuation"
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-[#FFF1F1] text-[#1C1C1C] hover:text-[#D10101] transition-colors group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-neutral-100 group-hover:bg-[#D10101]/10 flex items-center justify-center text-neutral-700 group-hover:text-[#D10101]">
                      <Scale size={16} />
                    </div>
                    <div>
                      <div className="text-sm font-semibold">Property Valuation</div>
                      <div className="text-xs text-[#626262]">Free market appraisal</div>
                    </div>
                  </Link>

                  <Link
                    href="#search"
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-[#FFF1F1] text-[#1C1C1C] hover:text-[#D10101] transition-colors group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-neutral-100 group-hover:bg-[#D10101]/10 flex items-center justify-center text-neutral-700 group-hover:text-[#D10101]">
                      <Search size={16} />
                    </div>
                    <div>
                      <div className="text-sm font-semibold">Search Request</div>
                      <div className="text-xs text-[#626262]">Priority off-market access</div>
                    </div>
                  </Link>

                  <Link
                    href="#services"
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-[#FFF1F1] text-[#1C1C1C] hover:text-[#D10101] transition-colors group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-neutral-100 group-hover:bg-[#D10101]/10 flex items-center justify-center text-neutral-700 group-hover:text-[#D10101]">
                      <FileCheck2 size={16} />
                    </div>
                    <div>
                      <div className="text-sm font-semibold">Digital Contracts</div>
                      <div className="text-xs text-[#626262]">Secure e-signatures</div>
                    </div>
                  </Link>
                </div>
              </div>
            )}
          </div>

          <Link
            href="#about"
            className="text-sm font-medium text-[#1C1C1C] hover:text-[#D10101] transition-colors"
          >
            About Us
          </Link>

          <Link
            href="#contact"
            className="text-sm font-medium text-[#1C1C1C] hover:text-[#D10101] transition-colors"
          >
            Contact
          </Link>
        </div>

        {/* Right: Actions */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            href="#portal"
            className="w-10 h-10 rounded-full border border-[#E5E3E0] hover:border-[#D10101] text-[#1C1C1C] hover:text-[#D10101] flex items-center justify-center transition-colors"
            title="Client Portal"
          >
            <User size={18} />
          </Link>
          <Link href="#contact">
            <Button variant="primary" size="sm" className="bg-[#D10101] text-white hover:bg-[#B50000] px-5 py-2.5 text-xs font-bold rounded-full">
              Book a Consultation
            </Button>
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden p-2 text-[#1C1C1C] hover:text-[#D10101]"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-24 left-4 right-4 bg-white border border-[#E5E3E0] rounded-3xl p-6 shadow-2xl flex flex-col gap-4 animate-in fade-in slide-in-from-top-4">
          <Link
            href="#properties"
            onClick={() => setIsMobileMenuOpen(false)}
            className="text-base font-semibold text-[#1C1C1C] py-2 border-b border-neutral-100"
          >
            Properties
          </Link>
          <Link
            href="#services"
            onClick={() => setIsMobileMenuOpen(false)}
            className="text-base font-semibold text-[#1C1C1C] py-2 border-b border-neutral-100"
          >
            Services
          </Link>
          <Link
            href="#about"
            onClick={() => setIsMobileMenuOpen(false)}
            className="text-base font-semibold text-[#1C1C1C] py-2 border-b border-neutral-100"
          >
            About Us
          </Link>
          <Link
            href="#contact"
            onClick={() => setIsMobileMenuOpen(false)}
            className="text-base font-semibold text-[#1C1C1C] py-2 border-b border-neutral-100"
          >
            Contact
          </Link>
          <div className="flex flex-col gap-2 pt-2">
            <Button variant="primary" size="md" className="w-full">
              Book a Consultation
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
