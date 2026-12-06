"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { PortalLayout } from "@/components/portal/PortalLayout";
import { portalApi } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import { ArrowRight, CheckCircle2 } from "lucide-react";

interface SearchRequestItem {
  id: string;
  minRooms: number | string;
  types: string;
  cities: string;
  requestType: string;
  budget: string;
  minLivingArea: number | string;
  submitted: string;
  rawStatus: string;
}

export default function MySearchRequestsPage() {
  const { tr } = useLanguage();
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
                minRooms: s.min_rooms || 3,
                types,
                cities,
                requestType: s.request_type || "Buy",
                budget,
                minLivingArea: s.min_living_area || 80,
                submitted: s.created_at
                  ? new Date(s.created_at).toLocaleDateString("de-DE")
                  : "—",
                rawStatus: s.status || "active",
              };
            })
          );
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const getStatusLabel = (status: string) => {
    if (status === "active") return tr("Aktiver Suchauftrag", "Active search", "بحث نشط");
    if (status === "paused") return tr("Pausiert", "Paused", "متوقف مؤقتاً");
    if (status === "closed" || status === "completed") {
      return tr("Abgeschlossen", "Completed", "مكتمل");
    }
    if (status === "cancelled") return tr("Storniert", "Cancelled", "ملغى");
    return status || tr("Aktiver Suchauftrag", "Active search", "بحث نشط");
  };

  return (
    <PortalLayout activeTab="search-requests">
      <div className="space-y-8 max-w-5xl">
        {/* Breadcrumbs */}
        <div className="text-xs font-medium text-[#8E8B85] flex items-center gap-2">
          <Link href="/account/property-requests" className="hover:text-[#1C1C1C]">
            {tr("Kundenportal", "Client Portal", "بوابة العملاء")}
          </Link>
          <span>&gt;</span>
          <span className="text-[#1C1C1C] font-semibold">
            {tr("Meine Suchaufträge", "My Search Requests", "طلبات البحث الخاصة بي")}
          </span>
        </div>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] tracking-tight">
              {tr("Meine Suchaufträge", "My Search Requests", "طلبات البحث الخاصة بي")}
            </h1>
            <p className="text-sm text-[#6E6B68] mt-1">
              {tr(
                "Aktive Kriterien für Immobilien, die Sie kaufen oder mieten möchten.",
                "Active criteria for properties you are looking to buy or rent.",
                "المعايير النشطة للعقارات التي تبحث عن شرائها أو استئجارها."
              )}
            </p>
          </div>

          <Link
            href="/services/search-request"
            className="inline-flex items-center gap-2 px-6 h-11 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-xs font-bold transition-all shadow-sm active:scale-95 self-start sm:self-auto"
          >
            <span>{tr("Neuen Suchauftrag erstellen", "Create New Search Request", "إنشاء طلب بحث جديد")}</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {loading ? (
          <div className="p-8 rounded-2xl bg-white border border-[#E5E3E0] text-center text-sm text-[#8E8B85]">
            {tr(
              "Ihre Suchaufträge werden geladen...",
              "Loading your search requests...",
              "جارٍ تحميل طلبات البحث الخاصة بك..."
            )}
          </div>
        ) : searches.length === 0 ? (
          <div className="p-10 rounded-2xl bg-white border border-[#E5E3E0] text-center space-y-3">
            <p className="text-sm font-semibold text-[#1C1C1C]">
              {tr("Noch keine aktiven Suchaufträge", "No active search requests yet", "لا توجد طلبات بحث نشطة بعد")}
            </p>
            <p className="text-xs text-[#6E6B68]">
              {tr(
                "Teilen Sie uns mit, welche Immobilie Sie suchen – unser Team findet passende Angebote für Sie.",
                "Tell us what kind of property you are looking for and our team will match you.",
                "أخبرنا بنوع العقار الذي تبحث عنه وسيتولى فريقنا مطابقته لك."
              )}
            </p>
            <Link
              href="/services/search-request"
              className="inline-flex items-center gap-2 px-6 h-10 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-xs font-bold mt-2"
            >
              <span>{tr("Suchauftrag erstellen", "Create Search Request", "إنشاء طلب بحث")}</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {searches.map((item) => {
              const title = tr(
                `${item.minRooms}+ Zimmer · ${item.types} in ${item.cities}`,
                `${item.minRooms}+ Room ${item.types} in ${item.cities}`,
                `${item.minRooms}+ غرف · ${item.types} في ${item.cities}`
              );
              const reqTypeLabel =
                item.requestType.toLowerCase() === "rent"
                  ? tr("Miete", "Rent", "استئجار")
                  : item.requestType.toLowerCase() === "buy"
                  ? tr("Kauf", "Buy", "شراء")
                  : item.requestType;
              const subtitle = tr(
                `Ziel: ${reqTypeLabel} · Budget: bis ${item.budget} · Wohnfläche: mind. ${item.minLivingArea} m²`,
                `Target: ${reqTypeLabel} · Budget: up to ${item.budget} · Living area: min. ${item.minLivingArea} m²`,
                `الهدف: ${reqTypeLabel} · الميزانية: حتى ${item.budget} · مساحة المعيشة: لا تقل عن ${item.minLivingArea} م²`
              );
              return (
                <div
                  key={item.id}
                  className="p-6 rounded-2xl bg-white border border-[#E5E3E0] space-y-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-sm text-[#1C1C1C]">{item.id}</span>
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#DCFCE7] text-[#16A34A] flex items-center gap-1.5">
                        <CheckCircle2 size={13} />
                        <span>{getStatusLabel(item.rawStatus)}</span>
                      </span>
                    </div>
                    <span className="text-xs text-[#8E8B85]">
                      {tr(
                        `Eingereicht am ${item.submitted}`,
                        `Submitted ${item.submitted}`,
                        `تم التقديم ${item.submitted}`
                      )}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-lg font-bold text-[#1C1C1C]">{title}</h3>
                    <p className="text-xs text-[#6E6B68]">{subtitle}</p>
                  </div>

                  <div className="p-4 rounded-xl bg-[#F8F7F5] border border-[#E5E3E0]/60 text-xs text-neutral-600 leading-relaxed">
                    {tr(
                      "Unser Büro prüft derzeit passende Off-Market-Immobilien gemäß Ihren Suchkriterien. Sie werden benachrichtigt, sobald ein neues Exposé für Sie freigeschaltet wird.",
                      "Our office is currently reviewing off-market properties matching your search parameters. You will be notified as soon as a new exposé is unlocked for you.",
                      "يقوم مكتبنا حالياً بمراجعة العقارات الحصرية غير المعروضة علناً التي تطابق معايير البحث الخاصة بك. سيتم إشعارك فور فتح ملف تعريفي جديد لك."
                    )}
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <Link
                      href="/services/search-request"
                      className="px-5 h-10 rounded-full border border-[#1C1C1C] hover:bg-[#F8F7F5] text-xs font-semibold text-[#1C1C1C] transition-colors flex items-center gap-2"
                    >
                      <span>{tr("Kriterien bearbeiten", "Edit Criteria", "تعديل المعايير")}</span>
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
