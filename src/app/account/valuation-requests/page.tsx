"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { PortalLayout } from "@/components/portal/PortalLayout";
import { portalApi } from "@/lib/api";
import { ArrowRight, CheckCircle2, Calendar, Clock } from "lucide-react";

interface ValuationCardItem {
  id: string;
  property: string;
  type: string;
  submitted: string;
  status: string;
  rawStatus: string;
  estimatedValue: string;
}

export default function MyValuationRequestsPage() {
  const [requests, setRequests] = useState<ValuationCardItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    portalApi
      .getMyValuationRequests()
      .then((res) => {
        if (Array.isArray(res?.data)) {
          setRequests(
            res.data.map((r: any) => {
              const hasEstimate = r.estimated_min_value || r.estimated_max_value;
              const minVal = r.estimated_min_value
                ? `€ ${Number(r.estimated_min_value).toLocaleString("de-DE")}`
                : "";
              const maxVal = r.estimated_max_value
                ? `€ ${Number(r.estimated_max_value).toLocaleString("de-DE")}`
                : "";
              const estRange =
                minVal && maxVal
                  ? `${minVal} – ${maxVal}`
                  : maxVal || minVal || "Pending valuation by our team";
              const isReady =
                r.status === "result_ready" ||
                r.status === "result_available" ||
                r.status === "completed" ||
                Boolean(hasEstimate);
              const statusLabel = isReady
                ? "Result available"
                : r.status === "in_review"
                ? "In Review"
                : "Submitted (In Review)";
              const dateStr = r.created_at
                ? new Date(r.created_at).toLocaleDateString("de-DE")
                : "—";
              return {
                id: r.reference_no || String(r.id),
                property: r.address || r.city || "—",
                type: r.property_type || "Property",
                submitted: dateStr,
                status: statusLabel,
                rawStatus: isReady ? "result_available" : r.status || "received",
                estimatedValue: estRange,
              };
            })
          );
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <PortalLayout activeTab="valuation-requests">
      <div className="space-y-8 max-w-5xl">
        {/* Breadcrumbs */}
        <div className="text-xs font-medium text-[#8E8B85] flex items-center gap-2">
          <Link href="/account/property-requests" className="hover:text-[#1C1C1C]">
            Client Portal
          </Link>
          <span>&gt;</span>
          <span className="text-[#1C1C1C] font-semibold">My Valuation Requests</span>
        </div>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] tracking-tight">
              My Valuation Requests
            </h1>
            <p className="text-sm text-[#6E6B68] mt-1">
              Track the progress and results of your free property valuation requests.
            </p>
          </div>

          <Link
            href="/services/valuation"
            className="inline-flex items-center gap-2 px-6 h-11 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-xs font-bold transition-all shadow-sm active:scale-95 self-start sm:self-auto"
          >
            <span>Request New Valuation</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {/* Requests List */}
        {loading ? (
          <div className="p-8 rounded-2xl bg-white border border-[#E5E3E0] text-center text-sm text-[#8E8B85]">
            Loading your valuation requests...
          </div>
        ) : requests.length === 0 ? (
          <div className="p-10 rounded-2xl bg-white border border-[#E5E3E0] text-center space-y-3">
            <p className="text-sm font-semibold text-[#1C1C1C]">No valuation requests yet</p>
            <p className="text-xs text-[#6E6B68]">
              Submit a free property valuation request and track its status here.
            </p>
            <Link
              href="/services/valuation"
              className="inline-flex items-center gap-2 px-6 h-10 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-xs font-bold mt-2"
            >
              <span>Request Free Valuation</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((req) => {
              const isReady = req.rawStatus === "result_available";
              return (
                <div
                  key={req.id}
                  className="p-6 rounded-2xl bg-white border border-[#E5E3E0] flex flex-col md:flex-row md:items-center justify-between gap-6 hover:shadow-sm transition-shadow"
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-sm text-[#1C1C1C]">{req.id}</span>
                      <span
                        className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                          isReady
                            ? "bg-[#DCFCE7] text-[#16A34A]"
                            : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}
                      >
                        {isReady ? <CheckCircle2 size={13} /> : <Clock size={13} />}
                        <span>{req.status}</span>
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-[#1C1C1C]">{req.property}</h3>
                    <div className="flex items-center gap-3 text-xs text-[#8E8B85]">
                      <span>{req.type}</span>
                      <span>·</span>
                      <span className="flex items-center gap-1">
                        <Calendar size={13} />
                        <span>Submitted {req.submitted}</span>
                      </span>
                    </div>

                    <div className="pt-2">
                      <span className="text-xs text-[#8E8B85] block">Estimated market value:</span>
                      <span className="text-base font-bold text-[#D10101]">
                        {req.estimatedValue}
                      </span>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0 pt-4 md:pt-0 border-t md:border-t-0 border-neutral-100">
                    <Link
                      href={`/account/valuation-requests/${req.id}`}
                      className="px-6 h-11 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm active:scale-95"
                    >
                      <span>View Valuation Details</span>
                      <ArrowRight size={14} />
                    </Link>

                    <Link
                      href={`/account/valuation-requests/${req.id}/result`}
                      className="px-5 h-9 rounded-full border border-[#E5E3E0] hover:bg-[#F8F7F5] text-xs font-semibold text-[#1C1C1C] transition-colors flex items-center gap-1.5"
                    >
                      <span>View Valuation Result</span>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </PortalLayout>
  );
}
