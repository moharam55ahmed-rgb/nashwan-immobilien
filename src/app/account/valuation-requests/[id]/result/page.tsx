"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { PortalLayout } from "@/components/portal/PortalLayout";
import { portalApi } from "@/lib/api";
import { Logo } from "@/components/ui/Logo";
import {
  ArrowLeft,
  Download,
  CheckCircle2,
  Phone,
  Mail,
  MapPin,
} from "lucide-react";

export default function ValuationResultSheetPage() {
  const params = useParams();
  const id = params?.id || "REF-0003";

  const handleDownloadPdf = () => {
    const element = document.createElement("a");
    const file = new Blob(
      [
        "PROPERTY VALUATION REPORT\nNashwan & Partner Immobilien\nReference: " +
          id +
          "\nReport date: 28.10.2026\n\nProperty: Single-family house (Einfamilienhaus)\nAddress: Lindenstraße 8, 68766 Hockenheim\nLiving area: 145 m2 · Plot area: 480 m2 · Year built: 1998\n\nESTIMATED MARKET VALUE: EUR 520,000 - EUR 560,000\nCompleted on: 28.10.2026\n\nSummary:\nBased on the location, size and condition of your property and recent comparable sales in Hockenheim, we estimate its market value within the range shown above.\n\nRelevant Property Details:\nRooms: 5\nBathrooms: 2\nFloors: 2\nOverall condition: Well maintained\nUsage: Rented (Vermietung)\nReason: Market value inquiry (Marktwert)\nBasement: Yes\nGarage: Yes\n\nNotes from Nashwan & Partner:\nThe renovated kitchen and bathroom have a positive effect on the value. We would be happy to discuss the result with you in person.",
      ],
      { type: "text/plain" }
    );
    element.href = URL.createObjectURL(file);
    element.download = `valuation-report-${id}.pdf`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <PortalLayout activeTab="valuation-requests">
      <div className="space-y-8 max-w-4xl mx-auto">
        {/* Breadcrumbs */}
        <div className="text-xs font-medium text-[#8E8B85] flex items-center gap-2">
          <Link href="/account/property-requests" className="hover:text-[#1C1C1C]">
            Client Portal
          </Link>
          <span>&gt;</span>
          <Link href="/account/valuation-requests" className="hover:text-[#1C1C1C]">
            My Valuation Requests
          </Link>
          <span>&gt;</span>
          <Link href={`/account/valuation-requests/${id}`} className="hover:text-[#1C1C1C]">
            Valuation Details
          </Link>
          <span>&gt;</span>
          <span className="text-[#1C1C1C] font-semibold">Valuation Result</span>
        </div>

        {/* Top Header & Actions (Image 4) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] tracking-tight">
              Valuation Result
            </h1>
            <p className="text-xs text-[#6E6B68] mt-1">
              {id} · The same report is available as a PDF.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href={`/account/valuation-requests/${id}`}
              className="px-5 h-11 rounded-full border border-[#1C1C1C] hover:bg-[#F8F7F5] text-xs font-semibold text-[#1C1C1C] transition-colors flex items-center gap-2"
            >
              <span>Back to Valuation Details</span>
            </Link>

            <button
              type="button"
              onClick={handleDownloadPdf}
              className="px-6 h-11 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-xs font-bold transition-all shadow-sm active:scale-95 flex items-center gap-2 cursor-pointer"
            >
              <span>Download PDF Report</span>
              <Download size={14} />
            </button>
          </div>
        </div>

        {/* Authentic Document Sheet (Image 4) */}
        <div className="bg-white rounded-3xl border border-[#E5E3E0] shadow-xl p-8 sm:p-12 lg:p-16 space-y-10">
          {/* Sheet Header: Logo Left, Report Info Right */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 pb-8 border-b border-[#E5E3E0]/70">
            <Logo variant="light" width={180} height={44} />

            <div className="text-left sm:text-right space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#D10101] block">
                PROPERTY VALUATION REPORT
              </span>
              <span className="text-xs text-[#8E8B85] block">Report date 28.10.2026</span>
              <span className="text-xs font-medium text-[#1C1C1C] block">
                Valuation reference {id}
              </span>
            </div>
          </div>

          {/* Property Summary Section with Image */}
          <div className="flex flex-col sm:flex-row items-start gap-6">
            <div className="relative w-full sm:w-56 h-36 rounded-2xl overflow-hidden bg-neutral-100 shrink-0">
              <Image
                src="/images/hero-main.png"
                alt="Property Summary"
                fill
                className="object-cover"
              />
            </div>

            <div className="space-y-2 flex-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#8E8B85] block">
                PROPERTY SUMMARY
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-[#1C1C1C]">
                Single-family house (Einfamilienhaus)
              </h2>
              <p className="text-xs text-[#6E6B68]">
                Lindenstraße 8, 68766 Hockenheim
              </p>
              <div className="flex items-center gap-2 text-xs text-[#8E8B85] pt-1">
                <span>Living area 145 m²</span>
                <span>·</span>
                <span>Plot area 480 m²</span>
                <span>·</span>
                <span>Year built 1998</span>
              </div>
            </div>
          </div>

          {/* Gray Container: VALUATION RESULT */}
          <div className="p-6 sm:p-8 rounded-2xl bg-[#F8F7F5] border border-[#E5E3E0]/70 space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#D10101] block">
              VALUATION RESULT
            </span>
            <span className="text-xs text-[#8E8B85] block">Estimated market value</span>
            <div className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#1C1C1C] tracking-tight py-1">
              € 520,000 – € 560,000
            </div>
            <span className="text-xs text-[#8E8B85] block">
              Completed on 28.10.2026
            </span>
          </div>

          {/* Summary Text */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-[#1C1C1C]">Summary</h3>
            <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
              Based on the location, size and condition of your property and recent comparable sales in Hockenheim, we estimate its market value within the range shown above.
            </p>
          </div>

          {/* Relevant Property Details (2-Column Grid in Image 4) */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-[#1C1C1C]">Relevant property details</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 divide-y sm:divide-y-0 divide-[#E5E3E0]/60 text-xs">
              <div className="divide-y divide-[#E5E3E0]/60">
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">Rooms</span>
                  <span className="font-medium text-[#1C1C1C]">5</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">Floors</span>
                  <span className="font-medium text-[#1C1C1C]">2</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">Usage</span>
                  <span className="font-medium text-[#1C1C1C]">Rented (Vermietung)</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">Basement</span>
                  <span className="font-medium text-[#1C1C1C]">Yes</span>
                </div>
              </div>

              <div className="divide-y divide-[#E5E3E0]/60">
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">Bathrooms</span>
                  <span className="font-medium text-[#1C1C1C]">2</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">Overall condition</span>
                  <span className="font-medium text-[#1C1C1C]">Well maintained</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">Reason for the valuation</span>
                  <span className="font-medium text-[#1C1C1C]">Market value inquiry (Marktwert)</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">Garage</span>
                  <span className="font-medium text-[#1C1C1C]">Yes</span>
                </div>
              </div>
            </div>
          </div>

          {/* Notes from Nashwan & Partner */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-[#1C1C1C]">Notes from Nashwan &amp; Partner</h3>
            <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
              The renovated kitchen and bathroom have a positive effect on the value. We would be happy to discuss the result with you in person.
            </p>
          </div>

          {/* Document Sheet Footer */}
          <div className="pt-8 border-t border-[#E5E3E0]/70 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#8E8B85]">
            <span>Nashwan &amp; Partner Immobilien · Hinter Den Bergen 14A, 68766 Hockenheim</span>
            <span>+49 176 63262176 · info@nashwan-immobilien.de</span>
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}
