"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { PortalLayout } from "@/components/portal/PortalLayout";
import { portalApi } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import { ArrowRight, CheckCircle2, Calendar, Clock, XCircle } from "lucide-react";

interface ValuationCardItem {
  id: string;
  property: string;
  type: string;
  submitted: string;
  rawStatus: string;
  estimatedRangeValue: string | null;
}

export default function MyValuationRequestsPage() {
  const { tr, isAr } = useLanguage();
  const [requests, setRequests] = useState<ValuationCardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);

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
                minVal && maxVal ? `${minVal} – ${maxVal}` : maxVal || minVal || null;
              const isCancelled = r.status === "cancelled";
              const isReady =
                !isCancelled &&
                (r.status === "result_ready" ||
                  r.status === "result_available" ||
                  r.status === "completed" ||
                  Boolean(hasEstimate));
              const dateStr = r.created_at
                ? new Date(r.created_at).toLocaleDateString("de-DE")
                : "—";
              return {
                id: r.reference_no || String(r.id),
                property: r.address || r.city || "—",
                type: r.property_type || "Property",
                submitted: dateStr,
                rawStatus: isCancelled ? "cancelled" : isReady ? "result_available" : r.status || "received",
                estimatedRangeValue: estRange,
              };
            })
          );
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleCancelValuation = async (id: string) => {
    setCancellingId(id);
    setCancelError(null);
    try {
      await portalApi.cancelValuationRequest(id);
      setRequests((prev) =>
        prev.map((item) => (item.id === id ? { ...item, rawStatus: "cancelled" } : item))
      );
      setConfirmCancelId(null);
    } catch (err: any) {
      setCancelError(
        err?.message ||
          tr(
            "Bewertungsanfrage konnte nicht storniert werden. Bitte versuchen Sie es erneut.",
            "Could not cancel valuation request. Please try again.",
            "تعذّر إلغاء طلب التقييم. يرجى المحاولة مرة أخرى."
          )
      );
    } finally {
      setCancellingId(null);
    }
  };

  const getStatusLabel = (rawStatus: string) => {
    if (rawStatus === "cancelled") {
      return tr("Storniert", "Cancelled", "ملغى");
    }
    if (rawStatus === "result_available") {
      return tr("Ergebnis verfügbar", "Result available", "النتيجة متاحة");
    }
    if (rawStatus === "in_review") {
      return tr("In Prüfung", "In Review", "قيد المراجعة");
    }
    return tr("Eingereicht (in Prüfung)", "Submitted (In Review)", "تم التقديم (قيد المراجعة)");
  };

  return (
    <PortalLayout activeTab="valuation-requests">
      <div className="space-y-8 max-w-5xl">
        {/* Breadcrumbs */}
        <div className="text-xs font-medium text-[#8E8B85] flex items-center gap-2">
          <Link href="/account/property-requests" className="hover:text-[#1C1C1C]">
            {tr("Kundenportal", "Client Portal", "بوابة العملاء")}
          </Link>
          <span>&gt;</span>
          <span className="text-[#1C1C1C] font-semibold">
            {tr("Meine Bewertungsanfragen", "My Valuation Requests", "طلبات التقييم الخاصة بي")}
          </span>
        </div>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] tracking-tight">
              {tr("Meine Bewertungsanfragen", "My Valuation Requests", "طلبات التقييم الخاصة بي")}
            </h1>
            <p className="text-sm text-[#6E6B68] mt-1">
              {tr(
                "Verfolgen Sie den Fortschritt und die Ergebnisse Ihrer kostenlosen Immobilienbewertungen.",
                "Track the progress and results of your free property valuation requests.",
                "تابع تقدم ونتائج طلبات التقييم العقاري المجانية الخاصة بك."
              )}
            </p>
          </div>

          <Link
            href="/services/valuation"
            className="inline-flex items-center gap-2 px-6 h-11 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-xs font-bold transition-all shadow-sm active:scale-95 self-start sm:self-auto"
          >
            <span>{tr("Neue Bewertung anfordern", "Request New Valuation", "طلب تقييم جديد")}</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {/* Cancel Error Banner */}
        {cancelError && (
          <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
            {cancelError}
          </div>
        )}

        {/* Requests List */}
        {loading ? (
          <div className="p-8 rounded-2xl bg-white border border-[#E5E3E0] text-center text-sm text-[#8E8B85]">
            {tr(
              "Ihre Bewertungsanfragen werden geladen...",
              "Loading your valuation requests...",
              "جارٍ تحميل طلبات التقييم الخاصة بك..."
            )}
          </div>
        ) : requests.length === 0 ? (
          <div className="p-10 rounded-2xl bg-white border border-[#E5E3E0] text-center space-y-3">
            <p className="text-sm font-semibold text-[#1C1C1C]">
              {tr("Noch keine Bewertungsanfragen", "No valuation requests yet", "لا توجد طلبات تقييم بعد")}
            </p>
            <p className="text-xs text-[#6E6B68]">
              {tr(
                "Fordern Sie eine kostenlose Immobilienbewertung an und verfolgen Sie den Status hier.",
                "Submit a free property valuation request and track its status here.",
                "قدّم طلب تقييم عقاري مجاني وتابع حالته هنا."
              )}
            </p>
            <Link
              href="/services/valuation"
              className="inline-flex items-center gap-2 px-6 h-10 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-xs font-bold mt-2"
            >
              <span>{tr("Kostenlose Bewertung anfordern", "Request Free Valuation", "طلب تقييم مجاني")}</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((req) => {
              const isReady = req.rawStatus === "result_available";
              const isCancelled = req.rawStatus === "cancelled";
              const canCancel = !isReady && !isCancelled && req.rawStatus !== "completed";
              return (
                <div
                  key={req.id}
                  className={`p-6 rounded-2xl bg-white border border-[#E5E3E0] flex flex-col md:flex-row md:items-center justify-between gap-6 hover:shadow-sm transition-shadow ${
                    isCancelled ? "opacity-75" : ""
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-sm text-[#1C1C1C]">{req.id}</span>
                      <span
                        className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                          isCancelled
                            ? "bg-neutral-100 text-neutral-600 border border-neutral-200"
                            : isReady
                            ? "bg-[#DCFCE7] text-[#16A34A]"
                            : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}
                      >
                        {isCancelled ? (
                          <XCircle size={13} />
                        ) : isReady ? (
                          <CheckCircle2 size={13} />
                        ) : (
                          <Clock size={13} />
                        )}
                        <span>{getStatusLabel(req.rawStatus)}</span>
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-[#1C1C1C]">{req.property}</h3>
                    <div className="flex items-center gap-3 text-xs text-[#8E8B85]">
                      <span>{req.type}</span>
                      <span>·</span>
                      <span className="flex items-center gap-1">
                        <Calendar size={13} />
                        <span>
                          {tr(
                            `Eingereicht am ${req.submitted}`,
                            `Submitted ${req.submitted}`,
                            `تم التقديم ${req.submitted}`
                          )}
                        </span>
                      </span>
                    </div>

                    <div className="pt-2">
                      <span className="text-xs text-[#8E8B85] block">
                        {tr("Geschätzter Marktwert:", "Estimated market value:", "القيمة السوقية التقديرية:")}
                      </span>
                      <span className="text-base font-bold text-[#D10101]">
                        {isCancelled
                          ? tr("Anfrage storniert", "Request cancelled", "تم إلغاء الطلب")
                          : req.estimatedRangeValue ||
                            tr(
                              "Bewertung durch unser Team ausstehend",
                              "Pending valuation by our team",
                              "بانتظار التقييم من فريقنا"
                            )}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap sm:flex-col items-center sm:items-end justify-between gap-2.5 shrink-0 pt-4 md:pt-0 border-t md:border-t-0 border-neutral-100">
                    <Link
                      href={`/account/valuation-requests/${req.id}`}
                      className="px-6 h-11 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm active:scale-95"
                    >
                      <span>{tr("Bewertungsdetails ansehen", "View Valuation Details", "عرض تفاصيل التقييم")}</span>
                      <ArrowRight size={14} className={isAr ? "rotate-180" : ""} />
                    </Link>

                    {!isCancelled && (
                      <Link
                        href={`/account/valuation-requests/${req.id}/result`}
                        className="px-5 h-9 rounded-full border border-[#E5E3E0] hover:bg-[#F8F7F5] text-xs font-semibold text-[#1C1C1C] transition-colors flex items-center gap-1.5"
                      >
                        <span>{tr("Bewertungsergebnis ansehen", "View Valuation Result", "عرض نتيجة التقييم")}</span>
                      </Link>
                    )}

                    {canCancel &&
                      (confirmCancelId === req.id ? (
                        <div className="flex items-center gap-2 pt-1">
                          <button
                            type="button"
                            disabled={cancellingId === req.id}
                            onClick={() => handleCancelValuation(req.id)}
                            className="px-3.5 h-8 rounded-full bg-[#D10101] hover:bg-[#B50000] disabled:opacity-50 text-white text-[11px] font-bold cursor-pointer"
                          >
                            {cancellingId === req.id
                              ? tr("Wird storniert...", "Cancelling...", "جارٍ الإلغاء...")
                              : tr("Stornierung bestätigen", "Confirm Cancel", "تأكيد الإلغاء")}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(null)}
                            className="px-3.5 h-8 rounded-full border border-[#E5E3E0] bg-white hover:bg-[#F8F7F5] text-[11px] font-semibold text-[#1C1C1C] cursor-pointer"
                          >
                            {tr("Behalten", "Keep", "تراجع")}
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setCancelError(null);
                            setConfirmCancelId(req.id);
                          }}
                          className="inline-flex items-center gap-1.5 px-4 h-8 rounded-full border border-red-200 hover:bg-red-50 text-red-700 text-[11px] font-semibold transition-colors cursor-pointer"
                        >
                          <XCircle size={13} />
                          <span>{tr("Anfrage stornieren", "Cancel Request", "إلغاء الطلب")}</span>
                        </button>
                      ))}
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
