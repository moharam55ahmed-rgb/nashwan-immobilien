"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { PortalLayout } from "@/components/portal/PortalLayout";
import { portalApi } from "@/lib/api";
import { ArrowRight, CheckCircle2 } from "lucide-react";

interface SearchRequestItem {
  id: string;
  title: string;
  subtitle: string;
  submitted: string;
  status: string;
}

export default function MySearchRequestsPage() {
  const [searches, setSearches] = useState<SearchRequestItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    portalApi
      .getMySearchRequests()
      .then((res) => {
        if (Array.isArray(res?.data)) {
          setSearches(
            res.data.map((s: any) => {
              const types = Array.isArray(s.property_types)
                ? s.property_types.join(", ")
                : s.property_types || "Property";
              const cities = Array.isArray(s.preferred_cities)
                ? s.preferred_cities.join(" & ")
                : s.preferred_cities || "Rhein-Neckar";
              const budget = s.max_budget
                ? `€ ${Number(s.max_budget).toLocaleString("de-DE")}`
                : "—";
              return {
                id: s.reference_no || String(s.id),
                title: `${s.min_rooms || 3}+ Room ${types} in ${cities}`,
                subtitle: `Target: ${s.request_type || "Buy"} · Budget: up to ${budget} · Living area: min. ${s.min_living_area || 80} m²`,
                submitted: s.created_at
                  ? new Date(s.created_at).toLocaleDateString("de-DE")
                  : "—",
                status: s.status === "active" ? "Active search" : s.status || "Active search",
              };
            })
          );
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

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

        {loading ? (
          <div className="p-8 rounded-2xl bg-white border border-[#E5E3E0] text-center text-sm text-[#8E8B85]">
            Loading your search requests...
          </div>
        ) : searches.length === 0 ? (
          <div className="p-10 rounded-2xl bg-white border border-[#E5E3E0] text-center space-y-3">
            <p className="text-sm font-semibold text-[#1C1C1C]">No active search requests yet</p>
            <p className="text-xs text-[#6E6B68]">
              Tell us what kind of property you are looking for and our team will match you.
            </p>
            <Link
              href="/services/search-request"
              className="inline-flex items-center gap-2 px-6 h-10 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-xs font-bold mt-2"
            >
              <span>Create Search Request</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {searches.map((item) => (
              <div
                key={item.id}
                className="p-6 rounded-2xl bg-white border border-[#E5E3E0] space-y-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-sm text-[#1C1C1C]">{item.id}</span>
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#DCFCE7] text-[#16A34A] flex items-center gap-1.5">
                      <CheckCircle2 size={13} />
                      <span>{item.status}</span>
                    </span>
                  </div>
                  <span className="text-xs text-[#8E8B85]">Submitted {item.submitted}</span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-[#1C1C1C]">{item.title}</h3>
                  <p className="text-xs text-[#6E6B68]">{item.subtitle}</p>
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
            ))}
          </div>
        )}
      </div>
    </PortalLayout>
  );
}
