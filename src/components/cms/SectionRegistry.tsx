"use client";

import React from "react";
import { Hero } from "@/components/home/Hero";
import { FeaturedProperties } from "@/components/home/FeaturedProperties";
import { PropertyTypes } from "@/components/home/PropertyTypes";
import { AboutSection } from "@/components/home/AboutSection";
import { ServicesSection } from "@/components/home/ServicesSection";
import { HowItWorks } from "@/components/home/HowItWorks";
import { WhyChooseUs } from "@/components/home/WhyChooseUs";
import { ConsultationCTA } from "@/components/home/ConsultationCTA";
import { ContactSection } from "@/components/home/ContactSection";
import { CmsSection } from "@/lib/api";

interface SectionProps {
  section: CmsSection;
}

export function SectionRegistry({ section }: SectionProps) {
  const { section_type, content = {}, title } = section;

  switch (section_type) {
    case "hero":
      return <Hero />;

    case "featured_properties":
      return <FeaturedProperties />;

    case "property_types":
      return <PropertyTypes />;

    case "about_us":
      return <AboutSection />;

    case "services":
      return <ServicesSection />;

    case "how_it_works":
      return <HowItWorks />;

    case "why_choose_us":
      return <WhyChooseUs />;

    case "consultation_cta":
      return <ConsultationCTA />;

    case "contact_location":
      return <ContactSection />;

    case "text_image":
      return (
        <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-[1392px] mx-auto w-full">
          <div className="bg-white rounded-3xl p-8 sm:p-12 border border-[#E5E3E0] shadow-sm">
            {title && (
              <h2
                className="text-3xl sm:text-4xl font-bold tracking-tight text-[#1C1C1C] mb-6"
                style={{ fontFamily: "var(--font-manrope)" }}
              >
                {title}
              </h2>
            )}
            <div className="prose prose-lg max-w-none text-[#6E6B68] leading-relaxed whitespace-pre-line">
              {content?.body || content?.text || "Content from CMS."}
            </div>
          </div>
        </section>
      );

    case "faq_accordion":
      return (
        <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-[1100px] mx-auto w-full">
          <h2
            className="text-3xl sm:text-4xl font-bold tracking-tight text-center text-[#1C1C1C] mb-12"
            style={{ fontFamily: "var(--font-manrope)" }}
          >
            {title || "Frequently Asked Questions"}
          </h2>
          <div className="flex flex-col gap-4">
            {Array.isArray(content?.items) ? (
              content.items.map((item: any, idx: number) => (
                <div key={idx} className="bg-white border border-[#E5E3E0] rounded-2xl p-6 shadow-sm">
                  <h3 className="text-lg font-bold text-[#1C1C1C] mb-2">{item.question}</h3>
                  <p className="text-[#6E6B68] leading-relaxed">{item.answer}</p>
                </div>
              ))
            ) : (
              <p className="text-center text-[#6E6B68]">No FAQ items configured.</p>
            )}
          </div>
        </section>
      );

    default:
      return (
        <div className="py-8 px-4 max-w-[1392px] mx-auto w-full">
          {title && <h3 className="text-2xl font-bold mb-4">{title}</h3>}
          {content?.body && <p className="text-[#6E6B68]">{content.body}</p>}
        </div>
      );
  }
}
