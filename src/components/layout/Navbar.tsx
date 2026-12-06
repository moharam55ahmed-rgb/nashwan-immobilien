"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Globe, ArrowRight, Menu, X } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { useLanguage } from "@/context/LanguageContext";

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isServicesOpen, setIsServicesOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { lang, setLang, t, isRtl } = useLanguage();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const syncAuth = () => {
      setIsLoggedIn(Boolean(typeof window !== "undefined" && localStorage.getItem("nashwan_token")));
    };
    syncAuth();
    window.addEventListener("storage", syncAuth);
    window.addEventListener("nashwan-auth-change", syncAuth);
    return () => {
      window.removeEventListener("storage", syncAuth);
      window.removeEventListener("nashwan-auth-change", syncAuth);
    };
  }, []);

  const handleConsultationClick = (e: React.MouseEvent) => {
    e.preventDefault();
    const elem = document.getElementById("consultation");
    if (elem) {
      elem.scrollIntoView({ behavior: "smooth", block: "start" });
      if (typeof window !== "undefined" && window.location.hash !== "#consultation") {
        window.history.pushState(null, "", "#consultation");
      }
    } else {
      window.location.href = "/#consultation";
    }
    setIsMobileMenuOpen(false);
  };
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isActive = (path: string) => {
    if (path === "/" && pathname === "/") return true;
    if (path !== "/" && pathname?.startsWith(path)) return true;
    return false;
  };

  return (
    <header className="fixed top-8 sm:top-10 left-0 right-0 z-50 flex justify-center px-4 sm:px-6 pointer-events-none transition-all duration-300">
      {/* 01 — Floating Pill Navbar (Width: 1344px, Height: 76px, Border-radius: 999px) */}
      <nav
        className={`pointer-events-auto w-full max-w-[1344px] h-[76px] pl-6 md:pl-7 pr-3 md:pr-3.5 bg-white border border-[#E5E3E0] rounded-full flex items-center justify-between shadow-[0px_12px_32px_0px_rgba(28,28,28,0.08)] transition-all duration-300 ${
          isScrolled ? "bg-white/95 backdrop-blur-md shadow-[0px_16px_40px_0px_rgba(28,28,28,0.12)]" : ""
        }`}
      >
        {/* Left: Official Brand Logo from Figma */}
        <Link href="/" className="flex items-center select-none hover:opacity-95 transition-opacity">
          <Logo variant="light" width={187} height={48} />
        </Link>

        {/* Center: Desktop Navigation Links */}
        <div className="hidden lg:flex items-center gap-1 xl:gap-2">
          {/* Home Link */}
          <Link
            href="/"
            className={`px-4 py-2 rounded-full text-[15px] font-semibold transition-colors ${
              isActive("/")
                ? "bg-[#FFF1F1] text-[#D10101]"
                : "text-[#6E6B68] hover:text-[#1C1C1C]"
            }`}
          >
            {t("nav.home")}
          </Link>

          {/* Properties Link */}
          <Link
            href="/properties"
            className={`px-4 py-2 rounded-full text-[15px] font-semibold transition-colors ${
              isActive("/properties")
                ? "bg-[#FFF1F1] text-[#D10101]"
                : "text-[#6E6B68] hover:text-[#1C1C1C]"
            }`}
          >
            {t("nav.properties")}
          </Link>

          {/* Services Menu Trigger */}
          <div
            className="relative"
            onMouseEnter={() => setIsServicesOpen(true)}
            onMouseLeave={() => setIsServicesOpen(false)}
          >
            <button
              className="px-3.5 py-2 flex items-center gap-1.5 text-[15px] font-medium text-[#6E6B68] hover:text-[#1C1C1C] transition-colors cursor-pointer"
            >
              {t("nav.services")}
              <ChevronDown
                size={14}
                className={`transition-transform duration-200 ${
                  isServicesOpen ? "rotate-180 text-[#D10101]" : ""
                }`}
              />
            </button>

            {/* Dropdown Menu */}
            {isServicesOpen && (
              <div className={`absolute top-full ${isRtl ? "right-0" : "left-0"} pt-3 w-64 z-50 animate-in fade-in slide-in-from-top-2 duration-150`}>
                <div className="bg-white rounded-2xl p-2.5 border border-[#E5E3E0] shadow-xl flex flex-col gap-1 text-[14px]">
                  <Link
                    href="/properties?type=buy"
                    className="px-3.5 py-2 rounded-xl hover:bg-[#FFF1F1] text-[#1C1C1C] hover:text-[#D10101] font-medium transition-colors"
                  >
                    {t("nav.buy")}
                  </Link>
                  <Link
                    href="/properties?type=rent"
                    className="px-3.5 py-2 rounded-xl hover:bg-[#FFF1F1] text-[#1C1C1C] hover:text-[#D10101] font-medium transition-colors"
                  >
                    {t("nav.rent")}
                  </Link>
                  <Link
                    href="/services/search-request"
                    className="px-3.5 py-2 rounded-xl hover:bg-[#FFF1F1] text-[#1C1C1C] hover:text-[#D10101] font-medium transition-colors"
                  >
                    {t("nav.search_request")}
                  </Link>
                  <Link
                    href="/services/valuation"
                    className="px-3.5 py-2 rounded-xl hover:bg-[#FFF1F1] text-[#1C1C1C] hover:text-[#D10101] font-medium transition-colors"
                  >
                    {t("nav.valuation")}
                  </Link>
                  <Link
                    href="/services/sell-or-rent"
                    className="px-3.5 py-2 rounded-xl hover:bg-[#FFF1F1] text-[#1C1C1C] hover:text-[#D10101] font-medium transition-colors"
                  >
                    {t("nav.sell_or_rent")}
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* About Us Link */}
          <Link
            href="/about"
            className={`px-4 py-2 rounded-full text-[15px] font-semibold transition-colors ${
              isActive("/about")
                ? "bg-[#FFF1F1] text-[#D10101]"
                : "text-[#6E6B68] hover:text-[#1C1C1C]"
            }`}
          >
            {t("nav.about")}
          </Link>

          {/* Contact Link */}
          <Link
            href="/contact"
            className={`px-4 py-2 rounded-full text-[15px] font-semibold transition-colors ${
              isActive("/contact")
                ? "bg-[#FFF1F1] text-[#D10101]"
                : "text-[#6E6B68] hover:text-[#1C1C1C]"
            }`}
          >
            {t("nav.contact")}
          </Link>
        </div>

        {/* Right: Actions (Language, Sign In, Book Consultation CTA) */}
        <div className="hidden lg:flex items-center gap-3">
          {/* 3-Language Switcher (DE / EN / AR) */}
          <div
            className="h-10 p-1 rounded-full border border-[#E5E3E0] bg-[#F8F7F5] flex items-center gap-0.5 text-xs font-bold"
            role="group"
            aria-label="Language switcher"
          >
            <Globe size={14} className="text-[#D10101] mx-1.5 shrink-0" />
            {(["de", "en", "ar"] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                className={`px-2.5 h-8 rounded-full transition-colors cursor-pointer ${
                  lang === code
                    ? "bg-[#D10101] text-white shadow-xs"
                    : "text-[#6E6B68] hover:text-[#1C1C1C]"
                }`}
              >
                {code === "ar" ? "عربي" : code.toUpperCase()}
              </button>
            ))}
          </div>

          {/* My Account / Sign In Button */}
          <Link
            href={isLoggedIn ? "/account/overview" : "/auth/signin"}
            className="h-11 px-5 rounded-full border border-[#1C1C1C] text-[#1C1C1C] hover:bg-[#1C1C1C] hover:text-white text-sm font-semibold flex items-center justify-center transition-colors"
          >
            {isLoggedIn ? t("nav.my_account") : t("nav.sign_in")}
          </Link>

          {/* Book CTA */}
          <Link
            href="/#consultation"
            onClick={handleConsultationClick}
            className="h-11 px-5 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition-all active:scale-95 cursor-pointer"
          >
            <span>{t("nav.book_consultation")}</span>
            <ArrowRight size={15} className={isRtl ? "rotate-180" : ""} />
          </Link>
        </div>

        {/* Mobile Actions: Language + Hamburger */}
        <div className="lg:hidden flex items-center gap-2">
          <div
            className="h-9 p-0.5 rounded-full border border-[#E5E3E0] bg-[#F8F7F5] flex items-center gap-0.5 text-[11px] font-bold"
            role="group"
            aria-label="Language switcher"
          >
            {(["de", "en", "ar"] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                className={`px-2 h-7 rounded-full transition-colors cursor-pointer ${
                  lang === code ? "bg-[#D10101] text-white" : "text-[#6E6B68]"
                }`}
              >
                {code === "ar" ? "عربي" : code.toUpperCase()}
              </button>
            ))}
          </div>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 text-[#1C1C1C] hover:text-[#D10101] transition-colors"
            aria-label="Toggle navigation menu"
          >
            {isMobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="lg:hidden pointer-events-auto absolute top-full left-4 right-4 mt-3 bg-white border border-[#E5E3E0] rounded-3xl p-6 shadow-2xl animate-in fade-in slide-in-from-top-3 duration-200 flex flex-col gap-4">
          <Link
            href="/"
            onClick={() => setIsMobileMenuOpen(false)}
            className={`px-4 py-2.5 rounded-full font-semibold text-sm ${
              isActive("/") ? "bg-[#FFF1F1] text-[#D10101]" : "text-[#1C1C1C]"
            }`}
          >
            {t("nav.home")}
          </Link>
          <Link
            href="/properties"
            onClick={() => setIsMobileMenuOpen(false)}
            className={`px-4 py-2 font-medium text-sm ${
              isActive("/properties") ? "text-[#D10101] font-semibold" : "text-[#1C1C1C]"
            }`}
          >
            {t("nav.properties")}
          </Link>

          {/* Services Group */}
          <div className={`flex flex-col gap-1 ${isRtl ? "pr-4 border-r-2" : "pl-4 border-l-2"} border-[#D10101]/20 my-1`}>
            <span className="text-xs font-bold uppercase tracking-wider text-[#D10101] pb-1">
              {t("nav.services")}
            </span>
            <Link
              href="/properties?type=buy"
              onClick={() => setIsMobileMenuOpen(false)}
              className="py-1 text-sm text-[#1C1C1C] hover:text-[#D10101]"
            >
              {t("nav.buy")}
            </Link>
            <Link
              href="/properties?type=rent"
              onClick={() => setIsMobileMenuOpen(false)}
              className="py-1 text-sm text-[#1C1C1C] hover:text-[#D10101]"
            >
              {t("nav.rent")}
            </Link>
            <Link
              href="/services/search-request"
              onClick={() => setIsMobileMenuOpen(false)}
              className="py-1 text-sm text-[#1C1C1C] hover:text-[#D10101]"
            >
              {t("nav.search_request")}
            </Link>
            <Link
              href="/services/valuation"
              onClick={() => setIsMobileMenuOpen(false)}
              className="py-1 text-sm text-[#1C1C1C] hover:text-[#D10101]"
            >
              {t("nav.valuation")}
            </Link>
            <Link
              href="/services/sell-or-rent"
              onClick={() => setIsMobileMenuOpen(false)}
              className="py-1 text-sm text-[#1C1C1C] hover:text-[#D10101]"
            >
              {t("nav.sell_or_rent")}
            </Link>
          </div>

          <Link
            href="/about"
            onClick={() => setIsMobileMenuOpen(false)}
            className={`px-4 py-2 font-medium text-sm ${
              isActive("/about") ? "text-[#D10101] font-semibold" : "text-[#1C1C1C]"
            }`}
          >
            {t("nav.about")}
          </Link>
          <Link
            href="/contact"
            onClick={() => setIsMobileMenuOpen(false)}
            className={`px-4 py-2 font-medium text-sm ${
              isActive("/contact") ? "text-[#D10101] font-semibold" : "text-[#1C1C1C]"
            }`}
          >
            {t("nav.contact")}
          </Link>

          <hr className="border-[#E5E3E0]" />

          <div className="flex flex-col gap-3 pt-1">
            <Link
              href={isLoggedIn ? "/account/overview" : "/auth/signin"}
              onClick={() => setIsMobileMenuOpen(false)}
              className="w-full py-3 rounded-full border border-[#1C1C1C] text-[#1C1C1C] text-center font-semibold text-sm"
            >
              {isLoggedIn ? t("nav.my_account") : t("nav.sign_in")}
            </Link>
            <Link
              href="/#consultation"
              onClick={handleConsultationClick}
              className="w-full py-3 rounded-full bg-[#D10101] text-white text-center font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{t("nav.book_consultation")}</span>
              <ArrowRight size={15} className={isRtl ? "rotate-180" : ""} />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
