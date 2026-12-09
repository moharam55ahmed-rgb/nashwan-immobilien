import React from "react";
import type { Metadata } from "next";
import { cmsApi } from "@/lib/api";
import { AboutPageClient } from "@/components/pages/AboutPageClient";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Über uns | Nashwan Immobilien",
  description:
    "Nashwan Immobilien — Ihr lizenzierter Immobilienmakler in Hockenheim und dem Rhein-Neckar-Kreis.",
};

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

  return <AboutPageClient cmsSections={cmsSections} />;
}
