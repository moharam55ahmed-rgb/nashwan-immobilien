"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useLanguage } from "@/context/LanguageContext";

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
  const { t, lang, tr } = useLanguage();
  return (
    <footer className="w-full bg-[#1C1C1C] text-white pt-16 sm:pt-20 lg:pt-28 pb-10 sm:pb-12 border-t border-neutral-800">
      <div className="w-full max-w-[1392px] mx-auto px-5 sm:px-6 md:px-8">
        {/* Top: Editorial Wordmark */}
        <div className="pb-12 sm:pb-16 flex flex-col items-center gap-4 sm:gap-5 text-center">
          <h2
            dir="ltr"
            className="text-4xl sm:text-7xl md:text-8xl lg:text-[110px] xl:text-[130px] font-bold tracking-tight leading-[0.92] select-none text-white"
            style={{ fontFamily: "var(--font-manrope)" }}
          >
            <span>Nashwan </span>
            <span className="text-[#D10101]">Immobilien</span>
          </h2>
          <p className="text-[11px] sm:text-sm font-semibold tracking-[0.06em] text-white/70 uppercase pt-1">
            {tr(
              "Immobilienvermittlung · Hockenheim · Rhein-Neckar-Kreis",
              "Real estate brokerage · Hockenheim · Rhein-Neckar-Kreis",
              "وساطة عقارية مرخصة · هوكنهايم · راين-نيكار-كرايس"
            )}
          </p>
        </div>

        {/* Middle: Columns (Mobile: Brand centered, Nav + Services 2 cols side-by-side, Contact centered) */}
        <div className="grid grid-cols-2 lg:grid-cols-12 gap-x-6 gap-y-10 lg:gap-8 py-12 sm:py-16 border-t border-b border-white/10">
          {/* Brand, Tagline & Socials — Full width & centered on mobile, left-aligned on desktop */}
          <div className="col-span-2 lg:col-span-4 flex flex-col items-center lg:items-start text-center lg:text-start gap-5">
            <Link href="/" className="inline-block hover:opacity-90 transition-opacity">
              <Image
                src="/images/footer-logo.svg"
                alt="Nashwan Immobilien"
                width={187}
                height={48}
                priority
              />
            </Link>
            <p className="text-sm sm:text-[15px] text-white/70 max-w-[320px] leading-[1.7] font-normal">
              {t("footer.tagline")}
            </p>

            <div className="flex items-center justify-center lg:justify-start gap-4 pt-1">
              {socialLinks.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  target={item.href.startsWith("http") ? "_blank" : undefined}
                  rel={item.href.startsWith("http") ? "noopener noreferrer" : undefined}
                  className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/15 flex items-center justify-center hover:scale-105 transition-all"
                  aria-label={item.name}
                >
                  <Image
                    src={item.icon}
                    alt={item.name}
                    width={20}
                    height={20}
                    className="w-5 h-5 object-contain"
                  />
                </a>
              ))}
            </div>
          </div>

          {/* Navigation — Side by side with Services on Mobile */}
          <div className="col-span-1 lg:col-span-2 flex flex-col gap-3.5 text-start">
            <h4 className="text-xs font-bold uppercase tracking-[0.08em] text-white">
              {t("footer.navigation")}
            </h4>
            <ul className="flex flex-col gap-2.5 text-sm text-neutral-400">
              <li><Link href="/" className="hover:text-white transition-colors">{t("nav.home")}</Link></li>
              <li><Link href="/properties" className="hover:text-white transition-colors">{t("nav.properties")}</Link></li>
              <li><Link href="/about" className="hover:text-white transition-colors">{t("nav.about")}</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">{t("nav.contact")}</Link></li>
              <li><Link href="/contact?topic=consultation#contact-form" className="hover:text-white transition-colors">{t("nav.book_consultation")}</Link></li>
            </ul>
          </div>

          {/* Services — Side by side with Navigation on Mobile */}
          <div className="col-span-1 lg:col-span-3 flex flex-col gap-3.5 text-start">
            <h4 className="text-xs font-bold uppercase tracking-[0.08em] text-white">
              {t("footer.services")}
            </h4>
            <ul className="flex flex-col gap-2.5 text-sm text-neutral-400">
              <li><Link href="/properties?type=buy" className="hover:text-white transition-colors">{t("nav.buy")}</Link></li>
              <li><Link href="/properties?type=rent" className="hover:text-white transition-colors">{t("nav.rent")}</Link></li>
              <li><Link href="/services/search-request" className="hover:text-white transition-colors">{t("nav.search_request")}</Link></li>
              <li><Link href="/services/valuation" className="hover:text-white transition-colors">{t("nav.valuation")}</Link></li>
              <li><Link href="/services/sell-or-rent" className="hover:text-white transition-colors">{t("nav.sell_or_rent")}</Link></li>
            </ul>
          </div>

          {/* Contact & Legal — Full width & centered on mobile, start-aligned on desktop */}
          <div className="col-span-2 lg:col-span-3 flex flex-col items-center lg:items-start text-center lg:text-start gap-6 pt-4 lg:pt-0 border-t border-white/10 lg:border-t-0">
            <div className="flex flex-col items-center lg:items-start gap-2.5">
              <h4 className="text-xs font-bold uppercase tracking-[0.08em] text-white">
                {t("footer.contact")}
              </h4>
              <p className="text-sm text-neutral-400 leading-relaxed">
                {lang === "ar" ? (
                  <>هينتر دين بيرغن 14A <br /> 68766 هوكنهايم، ألمانيا</>
                ) : (
                  <>Hinter Den Bergen 14A <br /> 68766 Hockenheim</>
                )}
              </p>
              <a
                href="tel:+4917663262176"
                dir="ltr"
                className="text-sm text-neutral-300 hover:text-white transition-colors font-medium w-fit inline-block"
              >
                +49 176 63262176
              </a>
              <a
                href="mailto:info@nashwan-immobilien.de"
                dir="ltr"
                className="text-sm text-neutral-300 hover:text-white transition-colors font-medium w-fit"
              >
                info@nashwan-immobilien.de
              </a>
            </div>

            <div className="flex flex-col items-center lg:items-start gap-2 pt-1">
              <h4 className="text-xs font-bold uppercase tracking-[0.08em] text-white">
                {t("footer.legal")}
              </h4>
              <div className="flex flex-wrap justify-center lg:justify-start gap-x-4 gap-y-1.5 text-xs text-neutral-400">
                <Link href="/impressum" className="hover:text-white transition-colors">
                  {t("footer.impressum")}
                </Link>
                <Link href="/privacy" className="hover:text-white transition-colors">
                  {t("footer.privacy")}
                </Link>
                <Link href="/account/overview" className="hover:text-white transition-colors">
                  {t("footer.client_portal")}
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar — Centered on mobile */}
        <div className="pt-8 flex flex-col lg:flex-row items-center justify-between gap-3.5 text-xs text-neutral-500 text-center">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3 text-center">
            <p>© 2026 Nashwan Immobilien — {t("footer.rights")}</p>
            <span className="hidden sm:inline text-neutral-700">·</span>
            <p>
              {tr("Entwickelt von ", "Designed by ", "تصميم وتطوير ")}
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
          <p className="text-center lg:text-end text-[11px] max-w-xl leading-relaxed">
            {tr(
              "Erlaubnis nach §34c Abs. 1 GewO · Aufsichtsbehörde: IHK Rhein-Neckar, L 1, 2, 68161 Mannheim",
              "Licensed under §34c Abs. 1 GewO · Supervisory authority: IHK Rhein-Neckar-Kreis, L 1, 2, 68161 Mannheim",
              "مرخّص وفق المادة §34c Abs. 1 GewO · الجهة الرقابية: IHK Rhein-Neckar-Kreis، مانهايم"
            )}
          </p>
        </div>
      </div>
    </footer>
  );
}
