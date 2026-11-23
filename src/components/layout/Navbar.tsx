"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { Button } from "@/components/ui/Button";
import {
  ChevronDown,
  Calendar,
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
    <header className="fixed top-4 left-0 right-0 z-50 flex justify-center px-4 transition-all duration-300">
      {/* Desktop Floating Pill Navbar */}
      <nav
        className={`w-full max-w-[1280px] h-[76px] px-7 py-2 bg-white/95 backdrop-blur-md border border-[#E5E3E0] rounded-full flex items-center justify-between shadow-[0_8px_30px_rgb(0,0,0,0.06)] transition-all duration-300 ${
          isScrolled ? "shadow-lg bg-white" : ""
        }`}
      >
        {/* Left: Brand Logo */}
        <Link href="/" className="hover:opacity-95 transition-opacity">
          <Logo />
        </Link>

        {/* Center: Navigation Links */}
        <div className="hidden md:flex items-center gap-8">
          <Link
            href="#properties"
            className="text-sm font-medium text-[#1C1C1C] hover:text-[#D10101] transition-colors"
          >
            Immobilien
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
              Leistungen
              <ChevronDown
                size={16}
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
                    <div className="w-9 h-9 rounded-lg bg-neutral-100 group-hover:bg-[#D10101]/10 flex items-center justify-center text-neutral-700 group-hover:text-[#D10101]">
                      <Building2 size={18} />
                    </div>
                    <div>
                      <div className="text-sm font-semibold">Verkauf & Vermietung</div>
                      <div className="text-xs text-[#626262]">Ihr Objekt zum Bestpreis</div>
                    </div>
                  </Link>

                  <Link
                    href="#valuation"
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-[#FFF1F1] text-[#1C1C1C] hover:text-[#D10101] transition-colors group"
                  >
                    <div className="w-9 h-9 rounded-lg bg-neutral-100 group-hover:bg-[#D10101]/10 flex items-center justify-center text-neutral-700 group-hover:text-[#D10101]">
                      <Scale size={18} />
                    </div>
                    <div>
                      <div className="text-sm font-semibold">Immobilienbewertung</div>
                      <div className="text-xs text-[#626262]">Marktwert kostenlos ermitteln</div>
                    </div>
                  </Link>

                  <Link
                    href="#search-request"
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-[#FFF1F1] text-[#1C1C1C] hover:text-[#D10101] transition-colors group"
                  >
                    <div className="w-9 h-9 rounded-lg bg-neutral-100 group-hover:bg-[#D10101]/10 flex items-center justify-center text-neutral-700 group-hover:text-[#D10101]">
                      <Search size={18} />
                    </div>
                    <div>
                      <div className="text-sm font-semibold">Suchauftrag anlegen</div>
                      <div className="text-xs text-[#626262]">Wunschimmobilie finden</div>
                    </div>
                  </Link>

                  <Link
                    href="#contracts"
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-[#FFF1F1] text-[#1C1C1C] hover:text-[#D10101] transition-colors group"
                  >
                    <div className="w-9 h-9 rounded-lg bg-neutral-100 group-hover:bg-[#D10101]/10 flex items-center justify-center text-neutral-700 group-hover:text-[#D10101]">
                      <FileCheck2 size={18} />
                    </div>
                    <div>
                      <div className="text-sm font-semibold">Digitale Verträge</div>
                      <div className="text-xs text-[#626262]">Online sicher signieren</div>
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
            Über uns
          </Link>

          <Link
            href="#contact"
            className="text-sm font-medium text-[#1C1C1C] hover:text-[#D10101] transition-colors"
          >
            Kontakt
          </Link>
        </div>

        {/* Right: Actions */}
        <div className="hidden md:flex items-center gap-3">
          <Link href="#portal">
            <Button variant="secondary" size="sm" icon={<User size={14} />}>
              Kundenportal
            </Button>
          </Link>
          <Link href="#contact">
            <Button variant="primary" size="sm" icon={<Calendar size={14} />}>
              Termin buchen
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
            Immobilien
          </Link>
          <Link
            href="#services"
            onClick={() => setIsMobileMenuOpen(false)}
            className="text-base font-semibold text-[#1C1C1C] py-2 border-b border-neutral-100"
          >
            Leistungen
          </Link>
          <Link
            href="#about"
            onClick={() => setIsMobileMenuOpen(false)}
            className="text-base font-semibold text-[#1C1C1C] py-2 border-b border-neutral-100"
          >
            Über uns
          </Link>
          <Link
            href="#contact"
            onClick={() => setIsMobileMenuOpen(false)}
            className="text-base font-semibold text-[#1C1C1C] py-2 border-b border-neutral-100"
          >
            Kontakt
          </Link>
          <div className="flex flex-col gap-2 pt-2">
            <Button variant="secondary" size="md" className="w-full">
              Kundenportal
            </Button>
            <Button variant="primary" size="md" className="w-full">
              Termin buchen
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
