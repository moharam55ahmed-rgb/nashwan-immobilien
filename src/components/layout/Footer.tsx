import React from "react";
import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { MapPin, Phone, Mail, ArrowUpRight } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#1C1C1C] text-white pt-20 pb-12 border-t border-neutral-800">
      <div className="max-w-[1280px] mx-auto px-6 md:px-8">
        {/* Top Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 pb-16 border-b border-neutral-800">
          {/* Col 1 & 2: Brand Info */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            <Logo variant="dark" />
            <p className="text-[#9E9E9E] text-sm leading-relaxed max-w-sm">
              Nashwan & Partner Immobilien – Ihr vertrauensvoller Partner für den Kauf,
              Verkauf und die Vermietung von erstklassigen Immobilien in Hockenheim
              und der Metropolregion Rhein-Neckar.
            </p>

            <div className="flex flex-col gap-3 pt-2">
              <div className="flex items-center gap-3 text-sm text-[#D1D1D1]">
                <div className="w-8 h-8 rounded-full bg-neutral-800 flex items-center justify-center text-[#D10101]">
                  <MapPin size={16} />
                </div>
                <span>Hinter Den Bergen 14A, 68766 Hockenheim</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-[#D1D1D1]">
                <div className="w-8 h-8 rounded-full bg-neutral-800 flex items-center justify-center text-[#D10101]">
                  <Phone size={16} />
                </div>
                <span>+49 176 63262176</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-[#D1D1D1]">
                <div className="w-8 h-8 rounded-full bg-neutral-800 flex items-center justify-center text-[#D10101]">
                  <Mail size={16} />
                </div>
                <span>info@nashwan-immobilien.de</span>
              </div>
            </div>
          </div>

          {/* Col 3: Navigation */}
          <div className="flex flex-col gap-4">
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">
              Navigation
            </h4>
            <ul className="flex flex-col gap-2.5 text-sm text-[#9E9E9E]">
              <li>
                <Link href="#properties" className="hover:text-white transition-colors flex items-center gap-1 group">
                  <span className="w-0 group-hover:w-2 h-0.5 bg-[#D10101] transition-all duration-200"></span>
                  Immobilien
                </Link>
              </li>
              <li>
                <Link href="#services" className="hover:text-white transition-colors flex items-center gap-1 group">
                  <span className="w-0 group-hover:w-2 h-0.5 bg-[#D10101] transition-all duration-200"></span>
                  Leistungen
                </Link>
              </li>
              <li>
                <Link href="#valuation" className="hover:text-white transition-colors flex items-center gap-1 group">
                  <span className="w-0 group-hover:w-2 h-0.5 bg-[#D10101] transition-all duration-200"></span>
                  Wertermittlung
                </Link>
              </li>
              <li>
                <Link href="#about" className="hover:text-white transition-colors flex items-center gap-1 group">
                  <span className="w-0 group-hover:w-2 h-0.5 bg-[#D10101] transition-all duration-200"></span>
                  Über uns
                </Link>
              </li>
              <li>
                <Link href="#portal" className="hover:text-white transition-colors flex items-center gap-1 group">
                  <span className="w-0 group-hover:w-2 h-0.5 bg-[#D10101] transition-all duration-200"></span>
                  Kundenportal
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Services */}
          <div className="flex flex-col gap-4">
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">
              Leistungen
            </h4>
            <ul className="flex flex-col gap-2.5 text-sm text-[#9E9E9E]">
              <li>
                <Link href="#sell" className="hover:text-white transition-colors">
                  Immobilie verkaufen
                </Link>
              </li>
              <li>
                <Link href="#rent" className="hover:text-white transition-colors">
                  Immobilie vermieten
                </Link>
              </li>
              <li>
                <Link href="#valuation" className="hover:text-white transition-colors">
                  Kostenlose Bewertung
                </Link>
              </li>
              <li>
                <Link href="#search" className="hover:text-white transition-colors">
                  Suchauftrag erteilen
                </Link>
              </li>
              <li>
                <Link href="#contracts" className="hover:text-white transition-colors">
                  Digitale Vertragsabwicklung
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 5: Legal (German Compliance) */}
          <div className="flex flex-col gap-4">
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">
              Rechtliches
            </h4>
            <ul className="flex flex-col gap-2.5 text-sm text-[#9E9E9E]">
              <li>
                <Link href="/impressum" className="hover:text-white transition-colors">
                  Impressum
                </Link>
              </li>
              <li>
                <Link href="/datenschutz" className="hover:text-white transition-colors">
                  Datenschutzerklärung
                </Link>
              </li>
              <li>
                <Link href="/agb" className="hover:text-white transition-colors">
                  AGB & Maklerprovision
                </Link>
              </li>
              <li>
                <Link href="/widerruf" className="hover:text-white transition-colors">
                  Widerrufsbelehrung
                </Link>
              </li>
              <li>
                <Link href="#cookie" className="hover:text-white transition-colors">
                  Cookie-Einstellungen
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[#7A7A7A]">
          <p>© 2026 Nashwan & Partner Immobilien. Alle Rechte vorbehalten.</p>
          <div className="flex items-center gap-6">
            <span>Inhaber: Nashwan Darman</span>
            <span>Rhein-Neckar-Kreis, Deutschland</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
