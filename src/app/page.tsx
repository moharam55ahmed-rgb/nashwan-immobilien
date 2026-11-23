import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/home/Hero";
import { FeaturedProperties } from "@/components/home/FeaturedProperties";
import { PropertyTypes } from "@/components/home/PropertyTypes";
import { AboutSection } from "@/components/home/AboutSection";
import { ServicesSection } from "@/components/home/ServicesSection";
import { HowItWorks } from "@/components/home/HowItWorks";
import { ConsultationCTA } from "@/components/home/ConsultationCTA";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F5] selection:bg-[#D10101] selection:text-white">
      {/* Floating Pill Header */}
      <Navbar />

      {/* Main Page Content */}
      <main className="flex-1 flex flex-col">
        {/* 01: Hero with Search Box */}
        <Hero />

        {/* 02: Featured Properties Carousel / Grid */}
        <FeaturedProperties />

        {/* 03: Property Categories */}
        <PropertyTypes />

        {/* 04: About Nashwan & Partner */}
        <AboutSection />

        {/* 05: Real Estate Services */}
        <ServicesSection />

        {/* 06: How It Works Process Steps */}
        <HowItWorks />

        {/* 07: High-Impact Consultation Banner */}
        <ConsultationCTA />
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
