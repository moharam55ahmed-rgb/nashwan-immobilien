import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SectionRegistry } from "@/components/cms/SectionRegistry";
import { cmsApi } from "@/lib/api";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface DynamicPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: DynamicPageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = await cmsApi.getPage(slug);

  if (!page) {
    return {
      title: "Page Not Found | Nashwan & Partner Immobilien",
    };
  }

  return {
    title: page.seo?.meta_title || `${page.title} | Nashwan & Partner Immobilien`,
    description: page.seo?.meta_description || "Exceptional Properties across the Rhein-Neckar-Kreis region.",
    robots: page.seo?.no_index ? "noindex, nofollow" : "index, follow",
    alternates: {
      canonical: page.seo?.canonical_url,
    },
    openGraph: {
      title: page.seo?.meta_title || page.title,
      description: page.seo?.meta_description,
      images: page.seo?.og_image ? [{ url: page.seo.og_image }] : undefined,
    },
  };
}

export default async function DynamicCmsPage({ params }: DynamicPageProps) {
  const { slug } = await params;
  const page = await cmsApi.getPage(slug);

  if (!page) {
    notFound();
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F5] selection:bg-[#D10101] selection:text-white">
      <Navbar />

      <main className="flex-1 flex flex-col pt-32 pb-16">
        {page.template !== "homepage" && (
          <header className="max-w-[1392px] mx-auto px-6 md:px-8 pt-6 pb-10 w-full">
            <h1
              className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#1C1C1C]"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              {page.title}
            </h1>
          </header>
        )}

        {page.sections && page.sections.length > 0 ? (
          page.sections.map((section) => (
            <SectionRegistry key={section.id} section={section} />
          ))
        ) : (
          <div className="max-w-[1392px] mx-auto px-6 md:px-8 py-12 text-[#6E6B68]">
            <p>This page is currently being drafted.</p>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
