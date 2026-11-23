import React from "react";
import Link from "next/link";
import Image from "next/image";

const socialLinks = [
  {
    name: "WhatsApp",
    icon: "/images/social-whatsapp.svg",
    href: "https://wa.me/4917663262176",
  },
  {
    name: "Instagram",
    icon: "/images/social-instagram.svg",
    href: "#instagram",
  },
  {
    name: "Facebook",
    icon: "/images/social-facebook.svg",
    href: "#facebook",
  },
  {
    name: "TikTok",
    icon: "/images/social-tiktok.svg",
    href: "#tiktok",
  },
  {
    name: "X (Twitter)",
    icon: "/images/social-x.svg",
    href: "#x",
  },
];

export function Footer() {
  return (
    <footer className="bg-[#1C1C1C] text-white pt-24 lg:pt-28 pb-12 border-t border-neutral-800">
      <div className="max-w-[1392px] mx-auto px-6 md:px-8">
        {/* Top: Editorial Wordmark (Figma #513:32927: 130px Manrope Bold) */}
        <div className="pb-16 flex flex-col items-center gap-5 text-center">
          <h2
            className="text-5xl sm:text-7xl md:text-8xl lg:text-[110px] xl:text-[130px] font-bold tracking-tight leading-[0.88] select-none text-white"
            style={{ fontFamily: "var(--font-manrope)" }}
          >
            <span>Nashwan </span>
            <span className="text-[#D10101]">Immobilien</span>
          </h2>
          <p className="text-xs sm:text-sm font-semibold tracking-[0.08em] text-white/70 uppercase pt-2">
            Real estate brokerage · Hockenheim · Rhein-Neckar-Kreis
          </p>
        </div>

        {/* Middle: 5 Columns (Figma #513:32931) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 py-16 border-t border-b border-white/10">
          {/* Column 1: Brand (Figma #513:32932: width 300px description + social links) */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <Link href="/" className="inline-block hover:opacity-90 transition-opacity">
              <Image
                src="/images/footer-logo.svg"
                alt="Nashwan Immobilien"
                width={187}
                height={48}
                priority
              />
            </Link>
            <p className="text-[15px] text-white/70 max-w-[300px] leading-[1.6] font-normal">
              Real estate brokerage for properties to buy and rent across the Rhein-Neckar-Kreis region.
            </p>

            {/* Authentic Figma Social SVG Links (#518:32923: 5 icons with 16px gap) */}
            <div className="flex items-center gap-4 pt-2">
              {socialLinks.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  target={item.href.startsWith("http") ? "_blank" : undefined}
                  rel={item.href.startsWith("http") ? "noopener noreferrer" : undefined}
                  className="w-8 h-8 flex items-center justify-center hover:opacity-80 hover:scale-105 transition-all"
                  aria-label={item.name}
                >
                  <Image
                    src={item.icon}
                    alt={item.name}
                    width={24}
                    height={24}
                    className="w-6 h-6 object-contain"
                  />
                </a>
              ))}
            </div>
          </div>

          {/* Column 2: Navigation (lg:col-span-2) */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <h4 className="text-xs font-bold uppercase tracking-[0.08em] text-white">
              Navigation
            </h4>
            <ul className="flex flex-col gap-3 text-sm text-neutral-400">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/properties" className="hover:text-white transition-colors">
                  Properties
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Book a Consultation
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Services (lg:col-span-3) */}
          <div className="lg:col-span-3 flex flex-col gap-4">
            <h4 className="text-xs font-bold uppercase tracking-[0.08em] text-white">
              Services
            </h4>
            <ul className="flex flex-col gap-3 text-sm text-neutral-400">
              <li>
                <Link href="/properties?type=buy" className="hover:text-white transition-colors">
                  Buy Properties
                </Link>
              </li>
              <li>
                <Link href="/properties?type=rent" className="hover:text-white transition-colors">
                  Rent Properties
                </Link>
              </li>
              <li>
                <Link href="/services/search-request" className="hover:text-white transition-colors">
                  Property Search Request
                </Link>
              </li>
              <li>
                <Link href="/services/valuation" className="hover:text-white transition-colors">
                  Free Property Valuation
                </Link>
              </li>
              <li>
                <Link href="/services/sell-or-rent" className="hover:text-white transition-colors">
                  Sell or Rent Out Your Property
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Legal (lg:col-span-3) */}
          <div className="lg:col-span-3 flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              <h4 className="text-xs font-bold uppercase tracking-[0.08em] text-white">
                Contact
              </h4>
              <p className="text-sm text-neutral-400 leading-relaxed">
                Hinter Den Bergen 14A <br />
                68766 Hockenheim
              </p>
              <a
                href="tel:+4917663262176"
                className="text-sm text-neutral-300 hover:text-white transition-colors font-medium"
              >
                +49 176 63262176
              </a>
              <a
                href="mailto:info@nashwan-immobilien.de"
                className="text-sm text-neutral-300 hover:text-white transition-colors font-medium"
              >
                info@nashwan-immobilien.de
              </a>
            </div>

            <div className="flex flex-col gap-2 pt-2">
              <h4 className="text-xs font-bold uppercase tracking-[0.08em] text-white">
                Legal
              </h4>
              <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-neutral-400">
                <Link href="/impressum" className="hover:text-white transition-colors">
                  Impressum
                </Link>
                <Link href="/privacy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
                <Link href="#cookies" className="hover:text-white transition-colors">
                  Cookie Settings
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar (Figma #513:32963) */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3">
            <p>© 2026 Nashwan Immobilien</p>
            <span className="hidden sm:inline text-neutral-700">·</span>
            <p>
              Designed by{" "}
              <a
                href="https://qeematech.net"
                target="_blank"
                rel="noopener noreferrer"
                className="text-neutral-400 hover:text-white transition-colors underline underline-offset-4 decoration-neutral-600 hover:decoration-white font-medium"
              >
                Qeema Tech 2026
              </a>
            </p>
          </div>
          <p className="text-center md:text-right text-[11px] max-w-xl">
            Licensed under §34c Abs. 1 GewO · Supervisory authority: IHK Rhein-Neckar-Kreis, L 1, 2, 68161 Mannheim
          </p>
        </div>
      </div>
    </footer>
  );
}
