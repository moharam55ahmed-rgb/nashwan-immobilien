import React from "react";
import type { Metadata } from "next";
import { cmsApi } from "@/lib/api";
import { PrivacyPageClient } from "@/components/pages/PrivacyPageClient";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Datenschutz | Nashwan Immobilien",
  description:
    "Informationen zur Erhebung und Verarbeitung personenbezogener Daten gemäß DSGVO bei Nashwan Immobilien.",
};

export default async function PrivacyPage() {
  let cmsPage = null;
  let cmsSections = null;

  try {
    cmsPage = await cmsApi.getPage("privacy");
    if (cmsPage?.sections && cmsPage.sections.length > 0) {
      cmsSections = cmsPage.sections.filter((s) => s.is_active !== false);
    }
  } catch {
    // Fall back to static content if backend is unreachable
  }

  return <PrivacyPageClient cmsPage={cmsPage} cmsSections={cmsSections} />;
}
