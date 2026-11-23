import React from "react";
import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { MapPin, Phone, Mail } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#141414] text-white pt-20 pb-12 border-t border-neutral-800">
      <div className="max-w-[1392px] mx-auto px-6 md:px-8">
        {/* Top: Huge Display Brand Text as designed in Figma */}
        <div className="pb-16 border-b border-neutral-800 flex items-center justify-between">
          <div className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight select-none" style={{ fontFamily: "var(--font-manrope)" }}>
            <span className="text-white">Nashwan </span>
            <span className="text-[#D10101]">Immobilien</span>
          </div>
        </div>

        {/* Middle Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 py-16 border-b border-neutral-800">
          {/* Brand Info */}
          <div className="lg:col-span-1 flex flex-col gap-6">
            <Logo variant="dark" width={160} height={38} />
            <p className="text-neutral-400 text-xs leading-relaxed">
              Your trusted real estate partner in Hockenheim and across the Rhein-Neckar-Kreis metropolitan region.
            </p>
            <div className="flex flex-col gap-2 pt-2 text-xs text-neutral-300">
              <div className="flex items-center gap-2">
                <Phone size={14} className="text-[#D10101]" />
                <span>+49 176 63262176</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail size={14} className="text-[#D10101]" />
                <span>info@nashwan-immobilien.de</span>
              </div>
            </div>
          </div>

          {/* Properties Column */}
          <div className="flex flex-col gap-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Properties
            </h4>
            <ul className="flex flex-col gap-2.5 text-xs text-neutral-400">
              <li><Link href="#properties" className="hover:text-white transition-colors">Buy Property</Link></li>
              <li><Link href="#properties" className="hover:text-white transition-colors">Rent Property</Link></li>
              <li><Link href="#properties" className="hover:text-white transition-colors">Apartments & Flats</Link></li>
              <li><Link href="#properties" className="hover:text-white transition-colors">Houses & Villas</Link></li>
              <li><Link href="#properties" className="hover:text-white transition-colors">Commercial Space</Link></li>
            </ul>
          </div>

          {/* Services Column */}
          <div className="flex flex-col gap-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Services
            </h4>
            <ul className="flex flex-col gap-2.5 text-xs text-neutral-400">
              <li><Link href="#valuation" className="hover:text-white transition-colors">Free Valuation</Link></li>
              <li><Link href="#services" className="hover:text-white transition-colors">Selling Guidance</Link></li>
              <li><Link href="#services" className="hover:text-white transition-colors">Rental Brokerage</Link></li>
              <li><Link href="#contact" className="hover:text-white transition-colors">Custom Search Request</Link></li>
              <li><Link href="#contact" className="hover:text-white transition-colors">Book Consultation</Link></li>
            </ul>
          </div>

          {/* Company Column */}
          <div className="flex flex-col gap-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Company
            </h4>
            <ul className="flex flex-col gap-2.5 text-xs text-neutral-400">
              <li><Link href="#about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link href="#about" className="hover:text-white transition-colors">Meet the Team</Link></li>
              <li><Link href="#contact" className="hover:text-white transition-colors">Office Hockenheim</Link></li>
              <li><Link href="#portal" className="hover:text-white transition-colors">Client Portal</Link></li>
            </ul>
          </div>

          {/* Legal Column */}
          <div className="flex flex-col gap-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Legal
            </h4>
            <ul className="flex flex-col gap-2.5 text-xs text-neutral-400">
              <li><Link href="/impressum" className="hover:text-white transition-colors">Impressum</Link></li>
              <li><Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy (DSGVO)</Link></li>
              <li><Link href="/terms" className="hover:text-white transition-colors">Terms of Service (AGB)</Link></li>
              <li><Link href="#cookie" className="hover:text-white transition-colors">Cookie Settings</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <p>© 2026 Nashwan & Partner Immobilien. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span>Owner: Nashwan Darman</span>
            <span>Hinter Den Bergen 14A, 68766 Hockenheim, Germany</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
