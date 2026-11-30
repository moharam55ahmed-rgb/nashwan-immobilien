import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin, Phone, Mail, FileText, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SectionRegistry } from "@/components/cms/SectionRegistry";
import { cmsApi } from "@/lib/api";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AboutPage() {
  let cmsSections = null;

  try {
    const page = await cmsApi.getPage("about");
    if (page?.sections && page.sections.length > 0) {
      cmsSections = page.sections.filter((s) => s.is_active !== false);
    }
  } catch {
    // Fall back to static components if backend is not reachable
  }

  return (
    <div className="min-h-screen bg-[#F8F7F5] text-[#1C1C1C] flex flex-col justify-between selection:bg-[#D10101] selection:text-white">
      <Navbar />

      <main className="pt-32 sm:pt-36 pb-24 max-w-[1392px] w-full mx-auto px-6 md:px-8 flex-1">
        {cmsSections && cmsSections.length > 0 ? (
          cmsSections.map((section) => (
            <SectionRegistry key={section.id} section={section} />
          ))
        ) : (
          <>
            {/* Breadcrumb & Header */}
            <div className="mb-12">
              <div className="flex items-center gap-2 text-sm text-[#8E8B85] mb-4">
                <Link href="/" className="hover:text-[#1C1C1C] transition-colors">
                  Home
                </Link>
                <span>/</span>
                <span className="text-[#1C1C1C] font-medium">About Us</span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-10 border-b border-[#E5E3E0]">
                <div className="lg:col-span-8">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#D10101] block mb-3">
                    About Nashwan & Partner
                  </span>
                  <h1
                    className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-[#1C1C1C] leading-[1.05]"
                    style={{ fontFamily: "var(--font-manrope)" }}
                  >
                    Real Estate. <br />
                    With Clarity <br />
                    and Confidence.
                  </h1>
                </div>

                <div className="lg:col-span-4 pb-2">
                  <p className="text-base sm:text-lg text-[#6E6B68] leading-relaxed">
                    Nashwan & Partner Immobilien is a real estate brokerage in Hockenheim, brokering
                    apartments, houses, land and commercial properties for sale and rent across the
                    Rhein-Neckar-Kreis region.
                  </p>
                </div>
              </div>
            </div>

            {/* 01 — Header Hero Image with Carved Bottom-Left Notch */}
            <div className="relative w-full h-[360px] sm:h-[480px] lg:h-[560px] rounded-[32px] overflow-hidden bg-[#EAE8E4] shadow-md mb-24">
              <Image
                src="/images/about-office.png"
                alt="Nashwan & Partner office in Hockenheim"
                fill
                priority
                className="object-cover object-center"
              />

              {/* Bottom-Left Carved Location Notch */}
              <div className="absolute bottom-0 left-0 bg-[#F8F7F5] rounded-tr-[32px] pt-4 pr-8 pb-4 pl-6 sm:pl-8 flex items-center gap-4 shadow-sm z-10">
                <div className="w-12 h-12 rounded-full bg-[#1C1C1C] text-white flex items-center justify-center shrink-0">
                  <MapPin size={22} className="text-[#D10101]" />
                </div>
                <div>
                  <h4
                    className="text-lg sm:text-xl font-bold text-[#1C1C1C]"
                    style={{ fontFamily: "var(--font-manrope)" }}
                  >
                    Based in Hockenheim
                  </h4>
                  <p className="text-xs sm:text-sm text-[#8E8B85]">
                    Rhein-Neckar-Kreis region, Germany
                  </p>
                </div>
              </div>

              {/* Bottom-Right Illustrative Badge */}
              <div className="absolute bottom-6 right-6 z-10">
                <span className="px-3 py-1.5 rounded-full text-xs font-medium bg-black/60 backdrop-blur-md text-white/90">
                  Illustrative image
                </span>
              </div>
            </div>

            {/* 02 — Company Introduction */}
            <section className="mb-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-5 space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#D10101]">
                  Who We Are
                </span>
                <h2
                  className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1C1C1C] leading-tight"
                  style={{ fontFamily: "var(--font-manrope)" }}
                >
                  A Local Brokerage for the Rhein-Neckar-Kreis Region.
                </h2>
              </div>

              <div className="lg:col-span-7 lg:pt-4 space-y-6">
                <p className="text-xl sm:text-2xl font-medium text-[#1C1C1C] leading-relaxed">
                  Nashwan & Partner Immobilien supports clients who want to buy or rent property in
                  Hockenheim and the wider Rhein-Neckar-Kreis region — from the first search to the
                  viewing, with clear digital processes along the way.
                </p>
                <p className="text-base text-[#6E6B68] leading-relaxed">
                  We focus on personal guidance and complete transparency. Whether you are searching for
                  your first family home, a rental apartment close to work, or looking to sell an existing
                  property, our licensed brokerage ensures a compliant, organized, and stress-free
                  experience.
                </p>
              </div>
            </section>

            {/* 03 — Services Overview (4 Service Cards) */}
            <section className="mb-28">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#D10101] block mb-2">
                    What We Offer
                  </span>
                  <h2
                    className="text-3xl sm:text-4xl font-bold text-[#1C1C1C]"
                    style={{ fontFamily: "var(--font-manrope)" }}
                  >
                    Our Services
                  </h2>
                </div>
                <p className="text-sm text-[#6E6B68] max-w-md">
                  Four ways to work with us — each leads to its own tailored process or consultation.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  {
                    num: "01",
                    title: "Buy Properties",
                    desc: "Browse available properties for purchase across the region.",
                    action: "Browse properties",
                    href: "/properties?type=buy",
                  },
                  {
                    num: "02",
                    title: "Rent Properties",
                    desc: "Browse available rental apartments, houses, and commercial spaces.",
                    action: "View rentals",
                    href: "/properties?type=rent",
                  },
                  {
                    num: "03",
                    title: "Property Search Request",
                    desc: "Submit your detailed criteria for a property to buy or rent.",
                    action: "Submit request",
                    href: "/services/search-request",
                  },
                  {
                    num: "04",
                    title: "Free Property Valuation",
                    desc: "Request an accurate market valuation, prepared manually by our office.",
                    action: "Request valuation",
                    href: "/services/valuation",
                  },
                ].map((svc) => (
                  <Link
                    key={svc.num}
                    href={svc.href}
                    className="group bg-white rounded-3xl p-8 border border-[#E5E3E0] hover:border-[#D10101] shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
                  >
                    <div className="space-y-4">
                      <span className="text-2xl font-bold text-[#D10101] block">
                        {svc.num}
                      </span>
                      <h3
                        className="text-xl font-bold text-[#1C1C1C] group-hover:text-[#D10101] transition-colors"
                        style={{ fontFamily: "var(--font-manrope)" }}
                      >
                        {svc.title}
                      </h3>
                      <p className="text-sm text-[#6E6B68] leading-relaxed">
                        {svc.desc}
                      </p>
                    </div>

                    <div className="pt-8 flex items-center gap-2 text-sm font-bold text-[#1C1C1C] group-hover:text-[#D10101] transition-colors">
                      <span>{svc.action}</span>
                      <ArrowRight
                        size={16}
                        className="group-hover:translate-x-1 transition-transform"
                      />
                    </div>
                  </Link>
                ))}
              </div>
            </section>

            {/* 04 — Professional Information Panel (§34c) */}
            <section className="mb-24 bg-[#F0EFED] rounded-[32px] p-8 sm:p-12 lg:p-16 border border-[#E5E3E0]">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                {/* Left Column: Big §34c */}
                <div className="lg:col-span-5 space-y-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#D10101]">
                    Professional Information
                  </span>
                  <div
                    className="text-7xl sm:text-9xl font-bold text-[#D10101] leading-none select-none"
                    style={{ fontFamily: "var(--font-manrope)" }}
                  >
                    §34c
                  </div>
                  <h3
                    className="text-2xl sm:text-3xl font-bold text-[#1C1C1C]"
                    style={{ fontFamily: "var(--font-manrope)" }}
                  >
                    Licensed real estate broker in Hockenheim, Germany.
                  </h3>
                  <p className="text-sm text-[#6E6B68] leading-relaxed">
                    Operating in strict compliance with German regulatory standards under § 34c Abs. 1
                    Gewerbeordnung (GewO).
                  </p>
                </div>

                {/* Right Column: Key Details Rows */}
                <div className="lg:col-span-7 bg-white rounded-2xl p-6 sm:p-8 border border-[#E5E3E0] shadow-sm divide-y divide-[#E5E3E0]">
                  <div className="py-4 first:pt-0 flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#8E8B85]">
                      Company
                    </span>
                    <span className="text-sm font-semibold text-[#1C1C1C]">
                      Nashwan & Partner Immobilien
                    </span>
                  </div>

                  <div className="py-4 flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#8E8B85]">
                      Owner
                    </span>
                    <span className="text-sm font-semibold text-[#1C1C1C]">
                      Nashwan Darman
                    </span>
                  </div>

                  <div className="py-4 flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#8E8B85]">
                      Office
                    </span>
                    <span className="text-sm font-semibold text-[#1C1C1C] text-left sm:text-right">
                      Hinter Den Bergen 14A, 68766 Hockenheim, Germany
                    </span>
                  </div>

                  <div className="py-4 flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#8E8B85]">
                      Phone
                    </span>
                    <a
                      href="tel:+4917663262176"
                      className="text-sm font-semibold text-[#D10101] hover:underline"
                    >
                      +49 176 63262176
                    </a>
                  </div>

                  <div className="py-4 flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#8E8B85]">
                      Email
                    </span>
                    <a
                      href="mailto:info@nashwan-immobilien.de"
                      className="text-sm font-semibold text-[#D10101] hover:underline"
                    >
                      info@nashwan-immobilien.de
                    </a>
                  </div>

                  <div className="py-4 flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#8E8B85]">
                      Licence (§ 34c GewO)
                    </span>
                    <span className="text-sm font-semibold text-[#1C1C1C] text-left sm:text-right">
                      Supervisory Authority: IHK Rhein-Neckar, L 1, 2, 68161 Mannheim
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* 05 — Full-Width Image */}
            <div className="relative w-full h-[320px] sm:h-[440px] rounded-[32px] overflow-hidden bg-[#EAE8E4] shadow-md mb-24">
              <Image
                src="/images/hero-main.png"
                alt="Rhein-Neckar-Kreis Properties"
                fill
                className="object-cover object-center"
              />
            </div>

            {/* 06 — Call to Action Banner */}
            <section className="mb-16 bg-[#1C1C1C] rounded-[32px] p-8 sm:p-14 lg:p-20 text-white shadow-2xl relative overflow-hidden">
              <div className="relative z-10 max-w-2xl space-y-6">
                <span className="text-xs font-bold uppercase tracking-wider text-[#EB4545]">
                  Get in Touch
                </span>
                <h2
                  className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight"
                  style={{ fontFamily: "var(--font-manrope)" }}
                >
                  Ready to Discuss Your Property Plans?
                </h2>
                <p className="text-base sm:text-lg text-white/80 leading-relaxed font-normal">
                  Contact us today to schedule a consultation or learn more about available
                  properties across the Rhein-Neckar-Kreis region.
                </p>
                <div className="pt-4 flex flex-wrap items-center gap-4">
                  <Link
                    href="/contact"
                    className="h-[52px] px-8 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-base font-semibold transition-all shadow-md active:scale-95 flex items-center justify-center gap-3"
                  >
                    <span>Contact Us</span>
                    <ArrowRight size={18} />
                  </Link>
                  <Link
                    href="/properties"
                    className="h-[52px] px-8 rounded-full bg-white/10 hover:bg-white/20 text-white text-base font-semibold transition-all active:scale-95 flex items-center justify-center"
                  >
                    View Properties
                  </Link>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
