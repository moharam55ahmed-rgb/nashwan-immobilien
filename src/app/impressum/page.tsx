import React from "react";
import type { Metadata } from "next";
import { cmsApi } from "@/lib/api";
import { ImpressumPageClient } from "@/components/pages/ImpressumPageClient";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Impressum | Nashwan Immobilien",
  description:
    "Angaben gemäß § 5 TMG und gewerberechtliche Pflichtangaben nach § 34c GewO für Nashwan Immobilien.",
};

export default async function ImpressumPage() {
  let cmsPage = null;
  let cmsSections = null;

  try {
    cmsPage = await cmsApi.getPage("imprint");
    if (cmsPage?.sections && cmsPage.sections.length > 0) {
      cmsSections = cmsPage.sections.filter((s) => s.is_active !== false);
    }
  } catch {
    // Fall back to static content if backend is unreachable
  }

  return <ImpressumPageClient cmsPage={cmsPage} cmsSections={cmsSections} />;
}
