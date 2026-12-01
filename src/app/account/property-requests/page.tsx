"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { PortalLayout } from "@/components/portal/PortalLayout";
import { portalApi } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import { Search, ArrowRight } from "lucide-react";

interface PropertyRequest {
  id: string;
  referenceNo?: string;
  property: string;
  request: "Sell" | "Rent Out";
  propertyType: string;
  submitted: string;
  latestUpdate: string;
  isNew?: boolean;
}

const SAMPLE_REQUESTS: PropertyRequest[] = [
  {
    id: "1",
    property: "Wiesenweg 12, 68799 Reilingen",
    request: "Sell",
    propertyType: "Land / plot",
    submitted: "10.11.2026",
    latestUpdate: "Request received",
  },
  {
    id: "2",
    property: "Lindenstraße 8, 68766 Hockenheim",
    request: "Sell",
    propertyType: "Single-family house",
    submitted: "03.11.2026",
    latestUpdate: "Property visit arranged",
    isNew: true,
  },
  {
    id: "3",
    property: "Karlsruher Straße 21, 68766 Hockenheim",
    request: "Rent Out",
    propertyType: "Condominium",
    submitted: "21.10.2026",
    latestUpdate: "Document shared",
  },
];

export default function MyPropertyRequestsPage() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const [requests, setRequests] = useState<PropertyRequest[]>([]);
  const [metrics, setMetrics] = useState({ total: 0, sell_requests: 0, rent_out_requests: 0 });
  const [filterType, setFilterType] = useState<"All" | "Sell" | "Rent Out">("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("Newest First");

  const translateRequestType = (type: string) => {
    if (!isAr) return type;
    if (type === "All") return "الكل";
    if (type === "Sell") return "بيع";
    if (type === "Rent Out") return "تأجير";
    return type;
  };

  const translateUpdate = (text: string) => {
    if (!isAr) return text;
    const map: Record<string, string> = {
      "Request received": "تم استلام الطلب",
      "Property visit arranged": "تم ترتيب معاينة العقار",
      "Document shared": "تمت مشاركة المستند",
      "In review": "قيد المراجعة",
      "Completed": "مكتمل",
      "Pending": "قيد الانتظار",
    };
    return map[text] || text;
  };

  useEffect(() => {
    portalApi
      .getMyPropertyRequests()
      .then((res) => {
        if (Array.isArray(res?.data)) {
          setRequests(
            res.data.map((r: any) => ({
              id: String(r.id),
              referenceNo: r.reference_no,
              property: r.address || "—",
              request: r.request_type === "Rent Out" ? "Rent Out" : "Sell",
              propertyType: r.property_type || "Property",
              submitted: r.created_at
                ? new Date(r.created_at).toLocaleDateString("de-DE")
                : "—",
              latestUpdate: r.latest_update_text || r.status || "Request received",
              isNew: Boolean(r.is_new),
            }))
          );
          if (res.metrics) setMetrics(res.metrics);
        }
      })
      .catch(() => {});
  }, []);

  const filteredRequests = requests.filter((req) => {
    if (filterType !== "All" && req.request !== filterType) return false;
    if (
      searchQuery &&
      !req.property.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !req.propertyType.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  return (
    <PortalLayout activeTab="property-requests">
      <div className="space-y-8">
        {/* Header Row: Title & Action & Stats */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <h1
              className="text-3xl font-bold tracking-tight text-[#1C1C1C]"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              {isAr ? "طلبات العقارات الخاصة بي" : "My Property Requests"}
            </h1>
            <p className="text-sm text-[#6E6B68]">
              {isAr
                ? "تابع الطلبات التي قدمتها لمكتبنا لبيع أو تأجير عقارك."
                : "Follow the requests you have submitted to our office to sell or rent out your property."}
            </p>
            <div className="pt-2">
              <Link
                href="/services/sell-or-rent"
                className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-sm font-bold shadow-sm transition-all"
              >
                <span>{isAr ? "تقديم طلب عقار جديد" : "Submit New Property Request"}</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>

          {/* 3 Stats Counters */}
          <div className="bg-white rounded-2xl border border-[#E5E3E0] p-4 flex items-center divide-x divide-[#E5E3E0] shadow-xs">
            <div className="px-5 text-left space-y-0.5">
              <span className="text-xs text-[#8E8B85]">
                {isAr ? "إجمالي الطلبات" : "Total Requests"}
              </span>
              <span className="text-2xl font-bold text-[#1C1C1C] block">
                {String(metrics.total).padStart(2, "0")}
              </span>
            </div>
            <div className="px-5 text-left space-y-0.5">
              <span className="text-xs text-[#8E8B85]">
                {isAr ? "طلبات البيع" : "Sell Requests"}
              </span>
              <span className="text-2xl font-bold text-[#1C1C1C] block">
                {String(metrics.sell_requests).padStart(2, "0")}
              </span>
            </div>
            <div className="px-5 text-left space-y-0.5">
              <span className="text-xs text-[#8E8B85]">
                {isAr ? "طلبات التأجير" : "Rent Out Requests"}
              </span>
              <span className="text-2xl font-bold text-[#1C1C1C] block">
                {String(metrics.rent_out_requests).padStart(2, "0")}
              </span>
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="bg-white rounded-2xl border border-[#E5E3E0] p-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-xs">
          {/* Search */}
          <div className="w-full md:w-80 space-y-1">
            <span className="text-xs font-semibold text-[#1C1C1C]">
              {isAr ? "بحث" : "Search"}
            </span>
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8E8B85]"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isAr ? "ابحث بالعنوان أو الموقع" : "Search by address or location"}
                className="w-full h-10 pl-9 pr-4 rounded-xl border border-[#E5E3E0] text-xs text-[#1C1C1C] placeholder:text-[#8E8B85] focus:outline-none focus:border-[#D10101]"
              />
            </div>
          </div>

          {/* Request Filter Tabs */}
          <div className="space-y-1 self-start md:self-auto">
            <span className="text-xs font-semibold text-[#1C1C1C]">
              {isAr ? "الطلب" : "Request"}
            </span>
            <div className="flex items-center gap-2">
              {(["All", "Sell", "Rent Out"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setFilterType(t)}
                  className={`h-10 px-4 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    filterType === t
                      ? "bg-[#1C1C1C] text-white"
                      : "bg-[#F8F7F5] hover:bg-[#EAE8E4] text-[#6E6B68]"
                  }`}
                >
                  {translateRequestType(t)}
                </button>
              ))}
            </div>
          </div>

          {/* Sort by */}
          <div className="space-y-1 self-start md:self-auto">
            <span className="text-xs font-semibold text-[#1C1C1C]">
              {isAr ? "ترتيب حسب" : "Sort by"}
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="h-10 px-4 rounded-xl border border-[#E5E3E0] bg-white text-xs text-[#1C1C1C] focus:outline-none focus:border-[#D10101]"
            >
              <option value="Newest First">{isAr ? "الأحدث أولاً" : "Newest First"}</option>
              <option value="Oldest First">{isAr ? "الأقدم أولاً" : "Oldest First"}</option>
            </select>
          </div>
        </div>

        {/* Requests Table */}
        <div className="bg-white rounded-2xl border border-[#E5E3E0] shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF9F7] border-b border-[#E5E3E0] text-[#8E8B85] font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-4 px-6">{isAr ? "العقار" : "PROPERTY"}</th>
                  <th className="py-4 px-6">{isAr ? "الطلب" : "REQUEST"}</th>
                  <th className="py-4 px-6">{isAr ? "نوع العقار" : "PROPERTY TYPE"}</th>
                  <th className="py-4 px-6">{isAr ? "تاريخ التقديم" : "SUBMITTED"}</th>
                  <th className="py-4 px-6">{isAr ? "آخر تحديث" : "LATEST UPDATE"}</th>
                  <th className="py-4 px-6 text-right">{isAr ? "الإجراء" : "ACTION"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E3E0] text-[#1C1C1C]">
                {filteredRequests.map((req) => (
                  <tr key={req.id} className="hover:bg-[#FAF9F7] transition-colors">
                    <td className="py-4 px-6 font-semibold">{req.property}</td>
                    <td className="py-4 px-6">{translateRequestType(req.request)}</td>
                    <td className="py-4 px-6 text-[#6E6B68]">{req.propertyType}</td>
                    <td className="py-4 px-6 text-[#6E6B68]">{req.submitted}</td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <span>{translateUpdate(req.latestUpdate)}</span>
                        {req.isNew && (
                          <span className="px-2 py-0.5 rounded-full bg-[#EAE8E4] text-[#1C1C1C] text-[10px] font-bold">
                            {isAr ? "• جديد" : "• New"}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          alert(isAr ? `تفاصيل ${req.property}` : `Details for ${req.property}`)
                        }
                        className="text-[#D10101] hover:text-[#B50000] font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>{isAr ? "عرض التفاصيل" : "View Details"}</span>
                        <ArrowRight size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}
