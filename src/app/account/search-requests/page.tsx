"use client";

import React from "react";
import Link from "next/link";
import { PortalLayout } from "@/components/portal/PortalLayout";
import {
  Search,
  ArrowRight,
  Calendar,
  Home,
  CheckCircle2,
} from "lucide-react";

export default function MySearchRequestsPage() {
  return (
    <PortalLayout activeTab="search-requests">
      <div className="space-y-8 max-w-5xl">
        {/* Breadcrumbs */}
        <div className="text-xs font-medium text-[#8E8B85] flex items-center gap-2">
          <Link href="/account/property-requests" className="hover:text-[#1C1C1C]">
            Client Portal
          </Link>
          <span>&gt;</span>
          <span className="text-[#1C1C1C] font-semibold">My Search Requests</span>
        </div>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] tracking-tight">
              My Search Requests
            </h1>
            <p className="text-sm text-[#6E6B68] mt-1">
              Active criteria for properties you are looking to buy or rent.
            </p>
          </div>

          <Link
            href="/services/search-request"
            className="inline-flex items-center gap-2 px-6 h-11 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-xs font-bold transition-all shadow-sm active:scale-95 self-start sm:self-auto"
          >
            <span>Create New Search Request</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {/* Active Request Card */}
        <div className="p-6 rounded-2xl bg-white border border-[#E5E3E0] space-y-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="font-bold text-sm text-[#1C1C1C]">SR-0042</span>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#DCFCE7] text-[#16A34A] flex items-center gap-1.5">
                <CheckCircle2 size={13} />
                <span>Active search</span>
              </span>
            </div>
            <span className="text-xs text-[#8E8B85]">Submitted 05.11.2026</span>
          </div>

          <div className="space-y-1">
            <h3 className="text-lg font-bold text-[#1C1C1C]">
              4-5 Room House in Hockenheim &amp; Schwetzingen
            </h3>
            <p className="text-xs text-[#6E6B68]">
              Target: Purchase · Price range: up to € 850,000 · Living area: min. 140 m²
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#F8F7F5] border border-[#E5E3E0]/60 text-xs text-neutral-600 leading-relaxed">
            Our office is currently reviewing off-market properties matching your search parameters. You will be notified as soon as a new exposé is unlocked for you.
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Link
              href="/services/search-request"
              className="px-5 h-10 rounded-full border border-[#1C1C1C] hover:bg-[#F8F7F5] text-xs font-semibold text-[#1C1C1C] transition-colors flex items-center gap-2"
            >
              <span>Edit Criteria</span>
            </Link>
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}
