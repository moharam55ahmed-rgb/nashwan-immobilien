import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/home/Hero";
import { FeaturedProperties } from "@/components/home/FeaturedProperties";
import { PropertyTypes } from "@/components/home/PropertyTypes";
import { AboutSection } from "@/components/home/AboutSection";
import { ServicesSection } from "@/components/home/ServicesSection";
import { HowItWorks } from "@/components/home/HowItWorks";
import { WhyChooseUs } from "@/components/home/WhyChooseUs";
import { ConsultationCTA } from "@/components/home/ConsultationCTA";
import { ContactSection } from "@/components/home/ContactSection";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F5] selection:bg-[#D10101] selection:text-white">
      {/* 01: Floating Pill Navbar */}
      <Navbar />

      {/* Main Content Sections */}
      <main className="flex-1 flex flex-col">
        {/* 02: Hero with Search Box */}
        <Hero />

        {/* 03: Featured Properties */}
        <FeaturedProperties />

        {/* 04: Explore by Property Type */}
        <PropertyTypes />

        {/* 05: About Nashwan & Partner */}
        <AboutSection />

        {/* 06: Our Real Estate Services */}
        <ServicesSection />

        {/* 07: How It Works */}
        <HowItWorks />

        {/* 08: Why Choose Us (Dark Panel) */}
        <WhyChooseUs />

        {/* 09: Consultation CTA */}
        <ConsultationCTA />

        {/* 10: Visit Us in Hockenheim / Contact & Location */}
        <ContactSection />

        {/* Spacer 120 matching Figma #53:844 */}
        <div className="h-20 sm:h-28 lg:h-[120px]" aria-hidden="true" />
      </main>

      {/* 11: Full Footer with Display Branding */}
      <Footer />
    </div>
  );
}
