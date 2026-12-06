"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { PortalLayout } from "@/components/portal/PortalLayout";
import { portalApi } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import { Search, ArrowRight, X, Home, MapPin, Calendar, User, Mail, Phone, Info, XCircle } from "lucide-react";

interface PropertyRequest {
  id: string;
  referenceNo?: string;
  property: string;
  request: "Sell" | "Rent Out";
  propertyType: string;
  submitted: string;
  createdAtTs: number;
  latestUpdate: string;
  status: string;
  isNew?: boolean;
  livingArea?: number | null;
  plotArea?: number | null;
  rooms?: number | null;
  yearBuilt?: number | null;
  condition?: string | null;
  additionalInfo?: string | null;
  fullName?: string | null;
  email?: string | null;
  phone?: string | null;
  preferredContactMethod?: string | null;
}

export default function MyPropertyRequestsPage() {
  const { tr, isAr } = useLanguage();
  const [requests, setRequests] = useState<PropertyRequest[]>([]);
  const [metrics, setMetrics] = useState({ total: 0, sell_requests: 0, rent_out_requests: 0 });
  const [filterType, setFilterType] = useState<"All" | "Sell" | "Rent Out">("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("Newest First");
  const [selectedRequest, setSelectedRequest] = useState<PropertyRequest | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);

  const translateRequestType = (type: string) => {
    if (type === "All") return tr("Alle", "All", "الكل");
    if (type === "Sell") return tr("Verkauf", "Sell", "بيع");
    if (type === "Rent Out") return tr("Vermietung", "Rent Out", "تأجير");
    return type;
  };

  const translateUpdate = (text: string) => {
    const map: Record<string, [string, string, string]> = {
      "Request received": ["Anfrage eingegangen", "Request received", "تم استلام الطلب"],
      received: ["Anfrage eingegangen", "Request received", "تم استلام الطلب"],
      "Property visit arranged": ["Besichtigung vereinbart", "Property visit arranged", "تم ترتيب معاينة العقار"],
      "Document shared": ["Dokument geteilt", "Document shared", "تمت مشاركة المستند"],
      "In review": ["In Prüfung", "In review", "قيد المراجعة"],
      in_review: ["In Prüfung", "In review", "قيد المراجعة"],
      Completed: ["Abgeschlossen", "Completed", "مكتمل"],
      completed: ["Abgeschlossen", "Completed", "مكتمل"],
      Pending: ["Ausstehend", "Pending", "قيد الانتظار"],
      pending: ["Ausstehend", "Pending", "قيد الانتظار"],
      "Cancelled by client": ["Vom Kunden storniert", "Cancelled by client", "تم الإلغاء من قبل العميل"],
      Cancelled: ["Storniert", "Cancelled", "ملغى"],
      cancelled: ["Storniert", "Cancelled", "ملغى"],
    };
    const entry = map[text];
    return entry ? tr(entry[0], entry[1], entry[2]) : text;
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
              createdAtTs: r.created_at ? new Date(r.created_at).getTime() : 0,
              latestUpdate: r.latest_update_text || r.status || "Request received",
              status: r.status || "received",
              isNew: Boolean(r.is_new),
              livingArea: r.living_area ?? null,
              plotArea: r.plot_area ?? null,
              rooms: r.rooms ?? null,
              yearBuilt: r.year_built ?? null,
              condition: r.condition ?? null,
              additionalInfo: r.additional_info ?? null,
              fullName: r.full_name ?? null,
              email: r.email ?? null,
              phone: r.phone ?? null,
              preferredContactMethod: r.preferred_contact_method ?? null,
            }))
          );
          if (res.metrics) setMetrics(res.metrics);
        }
      })
      .catch(() => {});
  }, []);

  const handleCancelRequest = async (req: PropertyRequest) => {
    setCancellingId(req.id);
    setCancelError(null);
    try {
      await portalApi.cancelPropertyRequest(req.referenceNo || req.id);
      setRequests((prev) =>
        prev.map((item) =>
          item.id === req.id
            ? {
                ...item,
                status: "cancelled",
                latestUpdate: "Cancelled by client",
                isNew: false,
              }
            : item
        )
      );
      setSelectedRequest((prev) =>
        prev && prev.id === req.id
          ? {
              ...prev,
              status: "cancelled",
              latestUpdate: "Cancelled by client",
              isNew: false,
            }
          : prev
      );
      setConfirmCancelId(null);
    } catch (err: any) {
      setCancelError(
        err?.message ||
          tr(
            "Anfrage konnte nicht storniert werden. Bitte versuchen Sie es erneut.",
            "Could not cancel request. Please try again.",
            "تعذّر إلغاء الطلب. يرجى المحاولة مرة أخرى."
          )
      );
    } finally {
      setCancellingId(null);
    }
  };

  const filteredRequests = requests
    .filter((req) => {
      if (filterType !== "All" && req.request !== filterType) return false;
      if (
        searchQuery &&
        !req.property.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !req.propertyType.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !(req.referenceNo || "").toLowerCase().includes(searchQuery.toLowerCase())
      ) {
        return false;
      }
      return true;
    })
    .sort((a, b) =>
      sortBy === "Oldest First" ? a.createdAtTs - b.createdAtTs : b.createdAtTs - a.createdAtTs
    );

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
              {tr("Meine Immobilienanfragen", "My Property Requests", "طلبات العقارات الخاصة بي")}
            </h1>
            <p className="text-sm text-[#6E6B68]">
              {tr(
                "Verfolgen Sie die Anfragen, die Sie für den Verkauf oder die Vermietung Ihrer Immobilie an unser Büro gesendet haben.",
                "Follow the requests you have submitted to our office to sell or rent out your property.",
                "تابع الطلبات التي قدمتها لمكتبنا لبيع أو تأجير عقارك."
              )}
            </p>
            <div className="pt-2">
              <Link
                href="/services/sell-or-rent"
                className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-sm font-bold shadow-sm transition-all"
              >
                <span>{tr("Neue Immobilienanfrage stellen", "Submit New Property Request", "تقديم طلب عقار جديد")}</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>

          {/* 3 Stats Counters */}
          <div className="bg-white rounded-2xl border border-[#E5E3E0] p-4 flex items-center divide-x divide-[#E5E3E0] shadow-xs">
            <div className="px-5 text-left space-y-0.5">
              <span className="text-xs text-[#8E8B85]">
                {tr("Anfragen gesamt", "Total Requests", "إجمالي الطلبات")}
              </span>
              <span className="text-2xl font-bold text-[#1C1C1C] block">
                {String(metrics.total).padStart(2, "0")}
              </span>
            </div>
            <div className="px-5 text-left space-y-0.5">
              <span className="text-xs text-[#8E8B85]">
                {tr("Verkaufsanfragen", "Sell Requests", "طلبات البيع")}
              </span>
              <span className="text-2xl font-bold text-[#1C1C1C] block">
                {String(metrics.sell_requests).padStart(2, "0")}
              </span>
            </div>
            <div className="px-5 text-left space-y-0.5">
              <span className="text-xs text-[#8E8B85]">
                {tr("Vermietungsanfragen", "Rent Out Requests", "طلبات التأجير")}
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
              {tr("Suche", "Search", "بحث")}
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
                placeholder={tr(
                  "Nach Adresse oder Standort suchen",
                  "Search by address or location",
                  "ابحث بالعنوان أو الموقع"
                )}
                className="w-full h-10 pl-9 pr-4 rounded-xl border border-[#E5E3E0] text-xs text-[#1C1C1C] placeholder:text-[#8E8B85] focus:outline-none focus:border-[#D10101]"
              />
            </div>
          </div>

          {/* Request Filter Tabs */}
          <div className="space-y-1 self-start md:self-auto">
            <span className="text-xs font-semibold text-[#1C1C1C]">
              {tr("Anfrage", "Request", "الطلب")}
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
              {tr("Sortieren nach", "Sort by", "ترتيب حسب")}
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="h-10 px-4 rounded-xl border border-[#E5E3E0] bg-white text-xs text-[#1C1C1C] focus:outline-none focus:border-[#D10101]"
            >
              <option value="Newest First">{tr("Neueste zuerst", "Newest First", "الأحدث أولاً")}</option>
              <option value="Oldest First">{tr("Älteste zuerst", "Oldest First", "الأقدم أولاً")}</option>
            </select>
          </div>
        </div>

        {/* Requests Table */}
        <div className="bg-white rounded-2xl border border-[#E5E3E0] shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF9F7] border-b border-[#E5E3E0] text-[#8E8B85] font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-4 px-6">{tr("IMMOBILIE", "PROPERTY", "العقار")}</th>
                  <th className="py-4 px-6">{tr("ANFRAGE", "REQUEST", "الطلب")}</th>
                  <th className="py-4 px-6">{tr("IMMOBILIENTYP", "PROPERTY TYPE", "نوع العقار")}</th>
                  <th className="py-4 px-6">{tr("EINGEREICHT", "SUBMITTED", "تاريخ التقديم")}</th>
                  <th className="py-4 px-6">{tr("LETZTE AKTUALISIERUNG", "LATEST UPDATE", "آخر تحديث")}</th>
                  <th className="py-4 px-6 text-right">{tr("AKTION", "ACTION", "الإجراء")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E3E0] text-[#1C1C1C]">
                {filteredRequests.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 px-6 text-center text-xs text-[#8E8B85]">
                      {tr("Keine Immobilienanfragen gefunden.", "No property requests found.", "لا توجد طلبات عقارات مطابقة.")}
                    </td>
                  </tr>
                ) : (
                  filteredRequests.map((req) => {
                    const isCancelled = req.status === "cancelled";
                    return (
                      <tr key={req.id} className="hover:bg-[#FAF9F7] transition-colors">
                        <td className="py-4 px-6 font-semibold">{req.property}</td>
                        <td className="py-4 px-6">{translateRequestType(req.request)}</td>
                        <td className="py-4 px-6 text-[#6E6B68]">{req.propertyType}</td>
                        <td className="py-4 px-6 text-[#6E6B68]">{req.submitted}</td>
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-2">
                            <span
                              className={
                                isCancelled
                                  ? "px-2.5 py-0.5 rounded-full bg-neutral-100 text-neutral-600 text-[11px] font-semibold"
                                  : ""
                              }
                            >
                              {translateUpdate(req.latestUpdate)}
                            </span>
                            {req.isNew && !isCancelled && (
                              <span className="px-2 py-0.5 rounded-full bg-[#EAE8E4] text-[#1C1C1C] text-[10px] font-bold">
                                {tr("• Neu", "• New", "• جديد")}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-6 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setCancelError(null);
                              setConfirmCancelId(null);
                              setSelectedRequest(req);
                            }}
                            className="text-[#D10101] hover:text-[#B50000] font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <span>{tr("Details ansehen", "View Details", "عرض التفاصيل")}</span>
                            <ArrowRight size={13} className={isAr ? "rotate-180" : ""} />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Property Request Details Modal */}
      {selectedRequest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4"
          onClick={() => {
            setSelectedRequest(null);
            setConfirmCancelId(null);
            setCancelError(null);
          }}
        >
          <div
            className="bg-white rounded-3xl border border-[#E5E3E0] shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 p-6 border-b border-[#E5E3E0]">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  {selectedRequest.referenceNo && (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F8F7F5] border border-[#E5E3E0] text-xs font-bold text-[#1C1C1C]">
                      {selectedRequest.referenceNo}
                    </span>
                  )}
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      selectedRequest.status === "cancelled"
                        ? "bg-neutral-100 text-neutral-600"
                        : selectedRequest.status === "completed"
                        ? "bg-[#DCFCE7] text-[#16A34A]"
                        : "bg-amber-50 text-amber-700 border border-amber-200"
                    }`}
                  >
                    {translateUpdate(selectedRequest.latestUpdate)}
                  </span>
                </div>
                <h2 className="text-xl font-bold text-[#1C1C1C]">
                  {tr("Details zur Immobilienanfrage", "Property Request Details", "تفاصيل طلب العقار")}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedRequest(null);
                  setConfirmCancelId(null);
                  setCancelError(null);
                }}
                className="w-9 h-9 rounded-full border border-[#E5E3E0] hover:bg-[#F8F7F5] flex items-center justify-center text-[#6E6B68] cursor-pointer shrink-0"
                aria-label={tr("Schließen", "Close", "إغلاق")}
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6 text-sm">
              {/* Primary Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#FAF9F7] rounded-2xl p-4 border border-[#E5E3E0]">
                <div className="space-y-1">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8E8B85] flex items-center gap-1.5">
                    <MapPin size={12} />
                    {tr("Immobilienadresse", "Property Address", "العنوان / العقار")}
                  </span>
                  <p className="font-semibold text-[#1C1C1C]">{selectedRequest.property}</p>
                </div>

                <div className="space-y-1">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8E8B85] flex items-center gap-1.5">
                    <Home size={12} />
                    {tr("Anfrage- & Immobilientyp", "Request & Property Type", "نوع الطلب والعقار")}
                  </span>
                  <p className="font-semibold text-[#1C1C1C]">
                    {translateRequestType(selectedRequest.request)} · {selectedRequest.propertyType}
                  </p>
                </div>

                <div className="space-y-1">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8E8B85] flex items-center gap-1.5">
                    <Calendar size={12} />
                    {tr("Eingereicht am", "Submitted On", "تاريخ التقديم")}
                  </span>
                  <p className="font-semibold text-[#1C1C1C]">{selectedRequest.submitted}</p>
                </div>

                {selectedRequest.condition && (
                  <div className="space-y-1">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8E8B85]">
                      {tr("Zustand", "Condition", "الحالة العامة")}
                    </span>
                    <p className="font-semibold text-[#1C1C1C]">{selectedRequest.condition}</p>
                  </div>
                )}
              </div>

              {/* Property Specs (when available) */}
              {(selectedRequest.livingArea ||
                selectedRequest.plotArea ||
                selectedRequest.rooms ||
                selectedRequest.yearBuilt) && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#8E8B85]">
                    {tr("Immobiliendaten", "Property Specifications", "مواصفات العقار")}
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {selectedRequest.livingArea != null && (
                      <div className="p-3 rounded-xl border border-[#E5E3E0] bg-white">
                        <span className="text-[11px] text-[#8E8B85] block">
                          {tr("Wohnfläche", "Living Area", "مساحة المعيشة")}
                        </span>
                        <span className="font-bold text-[#1C1C1C]">
                          {selectedRequest.livingArea} m²
                        </span>
                      </div>
                    )}
                    {selectedRequest.plotArea != null && (
                      <div className="p-3 rounded-xl border border-[#E5E3E0] bg-white">
                        <span className="text-[11px] text-[#8E8B85] block">
                          {tr("Grundstücksfläche", "Plot Area", "مساحة الأرض")}
                        </span>
                        <span className="font-bold text-[#1C1C1C]">
                          {selectedRequest.plotArea} m²
                        </span>
                      </div>
                    )}
                    {selectedRequest.rooms != null && (
                      <div className="p-3 rounded-xl border border-[#E5E3E0] bg-white">
                        <span className="text-[11px] text-[#8E8B85] block">
                          {tr("Zimmer", "Rooms", "الغرف")}
                        </span>
                        <span className="font-bold text-[#1C1C1C]">{selectedRequest.rooms}</span>
                      </div>
                    )}
                    {selectedRequest.yearBuilt != null && (
                      <div className="p-3 rounded-xl border border-[#E5E3E0] bg-white">
                        <span className="text-[11px] text-[#8E8B85] block">
                          {tr("Baujahr", "Year Built", "سنة البناء")}
                        </span>
                        <span className="font-bold text-[#1C1C1C]">{selectedRequest.yearBuilt}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Additional Notes */}
              {selectedRequest.additionalInfo && (
                <div className="space-y-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#8E8B85] flex items-center gap-1.5">
                    <Info size={13} />
                    {tr("Zusätzliche Informationen", "Additional Information", "معلومات إضافية")}
                  </span>
                  <p className="p-3.5 rounded-xl bg-[#FAF9F7] border border-[#E5E3E0] text-[#1C1C1C] whitespace-pre-line">
                    {selectedRequest.additionalInfo}
                  </p>
                </div>
              )}

              {/* Contact Info */}
              {(selectedRequest.fullName || selectedRequest.email || selectedRequest.phone) && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#8E8B85]">
                    {tr("Kontaktinformationen", "Contact Information", "بيانات التواصل")}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    {selectedRequest.fullName && (
                      <div className="p-3 rounded-xl border border-[#E5E3E0] flex items-center gap-2">
                        <User size={14} className="text-[#8E8B85] shrink-0" />
                        <span className="font-medium text-[#1C1C1C] truncate">
                          {selectedRequest.fullName}
                        </span>
                      </div>
                    )}
                    {selectedRequest.email && (
                      <div className="p-3 rounded-xl border border-[#E5E3E0] flex items-center gap-2">
                        <Mail size={14} className="text-[#8E8B85] shrink-0" />
                        <span className="font-medium text-[#1C1C1C] truncate" dir="ltr">
                          {selectedRequest.email}
                        </span>
                      </div>
                    )}
                    {selectedRequest.phone && (
                      <div className="p-3 rounded-xl border border-[#E5E3E0] flex items-center gap-2">
                        <Phone size={14} className="text-[#8E8B85] shrink-0" />
                        <span className="font-medium text-[#1C1C1C] truncate" dir="ltr">
                          {selectedRequest.phone}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {cancelError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                  {cancelError}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-6 border-t border-[#E5E3E0] bg-[#FAF9F7] rounded-b-3xl">
              {selectedRequest.status !== "cancelled" && selectedRequest.status !== "completed" ? (
                confirmCancelId === selectedRequest.id ? (
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-[#D10101]">
                      {tr(
                        "Stornierung dieser Anfrage bestätigen?",
                        "Confirm cancelling this request?",
                        "تأكيد إلغاء هذا الطلب؟"
                      )}
                    </span>
                    <button
                      type="button"
                      disabled={cancellingId === selectedRequest.id}
                      onClick={() => handleCancelRequest(selectedRequest)}
                      className="px-4 h-9 rounded-full bg-[#D10101] hover:bg-[#B50000] disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
                    >
                      {cancellingId === selectedRequest.id
                        ? tr("Wird storniert...", "Cancelling...", "جارٍ الإلغاء...")
                        : tr("Ja, stornieren", "Yes, Cancel", "نعم، إلغاء الطلب")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmCancelId(null)}
                      className="px-4 h-9 rounded-full border border-[#E5E3E0] bg-white hover:bg-[#F8F7F5] text-xs font-semibold text-[#1C1C1C] cursor-pointer"
                    >
                      {tr("Behalten", "Keep", "تراجع")}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmCancelId(selectedRequest.id)}
                    className="inline-flex items-center gap-1.5 px-4 h-10 rounded-full border border-red-200 bg-white hover:bg-red-50 text-red-700 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <XCircle size={14} />
                    <span>{tr("Anfrage stornieren", "Cancel Request", "إلغاء الطلب")}</span>
                  </button>
                )
              ) : (
                <div />
              )}

              <button
                type="button"
                onClick={() => {
                  setSelectedRequest(null);
                  setConfirmCancelId(null);
                  setCancelError(null);
                }}
                className="px-6 h-10 rounded-full bg-[#1C1C1C] hover:bg-neutral-800 text-white text-xs font-bold cursor-pointer"
              >
                {tr("Schließen", "Close", "إغلاق")}
              </button>
            </div>
          </div>
        </div>
      )}
    </PortalLayout>
  );
}
