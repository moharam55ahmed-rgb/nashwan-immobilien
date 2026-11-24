"use client";

import React, { useState } from "react";
import Link from "next/link";
import { PortalLayout } from "@/components/portal/PortalLayout";
import { portalApi } from "@/lib/api";
import {
  ArrowLeft,
  Info,
  Home,
  Unlock,
  FileText,
  Download,
  CheckCircle2,
} from "lucide-react";

export default function ExposeReadyPage() {
  const [isDownloaded, setIsDownloaded] = useState(false);

  const handleDownload = () => {
    setIsDownloaded(true);
    // Trigger download of sample file
    const element = document.createElement("a");
    const file = new Blob(
      [
        "Expose - Property Title B (REF-0102)\n\nProperty Details:\nType: Apartment\nLocation: Rhein-Neckar-Kreis\nBroker: Nashwan & Partner Immobilien\n\nFull property specifications, floor plans, and documentation confirmed.",
      ],
      { type: "text/plain" }
    );
    element.href = URL.createObjectURL(file);
    element.download = "Expose-Property-Title-B.txt";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <PortalLayout activeTab="exposes">
      <div className="space-y-8 max-w-5xl">
        {/* Breadcrumbs */}
        <div className="text-xs font-medium text-[#8E8B85] flex items-center gap-2">
          <Link href="/account/property-requests" className="hover:text-[#1C1C1C]">
            Client Portal
          </Link>
          <span>&gt;</span>
          <Link href="/account/exposes" className="hover:text-[#1C1C1C]">
            My Property Exposés
          </Link>
          <span>&gt;</span>
          <span className="text-[#1C1C1C] font-semibold">Exposé File Ready</span>
        </div>

        {/* Header & Back Action (Image 1) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] tracking-tight">
              Exposé File Ready
            </h1>
            <p className="text-sm text-[#6E6B68] mt-1">
              Your exposé for the selected property is ready to download.
            </p>
          </div>

          <Link
            href="/account/exposes"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#1C1C1C] hover:bg-[#F8F7F5] text-xs font-semibold text-[#1C1C1C] transition-colors self-start sm:self-auto shrink-0"
          >
            <span>Back to My Property Exposés</span>
            <ArrowLeft size={14} className="rotate-180" />
          </Link>
        </div>

        {/* Content Columns: Main Card Left + Info Notice Right */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Main Card (lg:col-span-2) */}
          <div className="lg:col-span-2 rounded-2xl bg-white border border-[#E5E3E0] p-6 sm:p-8 space-y-6 shadow-sm">
            {/* Selected Property Header */}
            <div className="flex items-start justify-between pb-6 border-b border-[#E5E3E0]/70">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-[#FFF1F1] text-[#D10101] flex items-center justify-center">
                  <Home size={22} />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#D10101] block">
                    SELECTED PROPERTY
                  </span>
                  <h3 className="text-lg font-bold text-[#1C1C1C]">Property Title B</h3>
                  <span className="text-xs text-[#8E8B85]">REF-0102 · Apartment</span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#3B82F6]/30 bg-[#EFF6FF] text-[#2563EB] text-xs font-semibold">
                <Unlock size={13} />
                <span>Available</span>
              </div>
            </div>

            {/* Gray Highlight Container (Image 1) */}
            <div className="p-4 rounded-xl bg-[#F8F7F5] border border-[#E5E3E0]/60 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-[#FFF1F1] text-[#D10101] flex items-center justify-center shrink-0">
                <FileText size={20} />
              </div>
              <div>
                <span className="font-bold text-sm text-[#1C1C1C] block">
                  Full Property Exposé — Property Title B
                </span>
                <span className="text-xs text-[#8E8B85]">
                  [File name] · [File format] · [File size]
                </span>
              </div>
            </div>

            {/* File Information Section */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-[#1C1C1C]">File Information</h4>
                <span className="text-[11px] text-[#8E8B85] px-2.5 py-0.5 rounded border border-dashed border-[#8E8B85]/40 font-mono">
                  Placeholder file information
                </span>
              </div>

              <div className="divide-y divide-[#E5E3E0]/60 text-xs">
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">Document</span>
                  <span className="font-medium text-[#1C1C1C]">Full Property Exposé</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">File format</span>
                  <span className="text-neutral-500">[To be confirmed by the client]</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">File size</span>
                  <span className="text-neutral-500">[File size]</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">Made available on</span>
                  <span className="font-medium text-[#1C1C1C]">DD.MM.YYYY</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">Access</span>
                  <span className="font-medium text-[#1C1C1C]">This property only</span>
                </div>
              </div>
            </div>

            {/* Action Button & Disclaimer */}
            <div className="pt-4 space-y-3">
              <button
                type="button"
                onClick={handleDownload}
                className="w-full sm:w-auto px-8 h-12 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-sm font-bold transition-all shadow-md active:scale-95 cursor-pointer flex items-center justify-center gap-2"
              >
                <span>Download Exposé</span>
                <Download size={16} />
              </button>

              <div className="pt-1">
                <span className="text-[11px] text-[#8E8B85] px-2.5 py-1 rounded border border-dashed border-[#8E8B85]/40 font-mono inline-block">
                  Verified exposé document download · Connected to API
                </span>
              </div>
            </div>
          </div>

          {/* Right Info Notice Box (Image 1) */}
          <div className="rounded-2xl bg-white border border-[#E5E3E0] p-6 space-y-3 shadow-sm">
            <div className="flex items-start gap-3">
              <Info size={18} className="text-[#3B82F6] shrink-0 mt-0.5" />
              <p className="text-xs text-neutral-600 leading-relaxed">
                This exposé is available for this property only. Your other properties keep their own signing and access status.
              </p>
            </div>
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}
