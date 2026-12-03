"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { PortalLayout } from "@/components/portal/PortalLayout";
import { portalApi } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import {
  Home,
  SlidersHorizontal,
  Search,
  FileText,
  Calendar,
  Folder,
  ArrowRight,
  Plus,
} from "lucide-react";

interface OverviewCounts {
  propertyRequests: number;
  valuationRequests: number;
  searchRequests: number;
  exposes: number;
  appointments: number;
  documents: number;
}

export default function PortalOverviewPage() {
  const { lang, isRtl } = useLanguage();
  const isAr = lang === "ar";
  const [loading, setLoading] = useState(true);
  const [counts, setCounts] = useState<OverviewCounts>({
    propertyRequests: 0,
    valuationRequests: 0,
    searchRequests: 0,
    exposes: 0,
    appointments: 0,
    documents: 0,
  });
  const [recentRequests, setRecentRequests] = useState<any[]>([]);
  const [upcomingAppointments, setUpcomingAppointments] = useState<any[]>([]);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      portalApi.getMyPropertyRequests(),
      portalApi.getMyValuationRequests(),
      portalApi.getMySearchRequests(),
      portalApi.getMyExposes(),
      portalApi.getMyAppointments(),
      portalApi.getMyDocuments(),
    ])
      .then((results) => {
        if (!active) return;
        const [propRes, valRes, searchRes, expRes, appRes, docRes] = results;

        const propList =
          propRes.status === "fulfilled" && Array.isArray(propRes.value?.data)
            ? propRes.value.data
            : [];
        const valList =
          valRes.status === "fulfilled" && Array.isArray(valRes.value?.data)
            ? valRes.value.data
            : [];
        const searchList =
          searchRes.status === "fulfilled" && Array.isArray(searchRes.value?.data)
            ? searchRes.value.data
            : [];
        const expList =
          expRes.status === "fulfilled" && Array.isArray(expRes.value?.data)
            ? expRes.value.data
            : [];
        const appList =
          appRes.status === "fulfilled" && Array.isArray(appRes.value?.data)
            ? appRes.value.data
            : [];
        const docList =
          docRes.status === "fulfilled" && Array.isArray(docRes.value?.data)
            ? docRes.value.data
            : [];

        setCounts({
          propertyRequests: propList.length,
          valuationRequests: valList.length,
          searchRequests: searchList.length,
          exposes: expList.length,
          appointments: appList.length,
          documents: docList.length,
        });

        setRecentRequests(propList.slice(0, 3));
        const upcoming = appList.filter(
          (a: any) => !["completed", "cancelled"].includes(String(a?.status || "").toLowerCase())
        );
        setUpcomingAppointments((upcoming.length > 0 ? upcoming : appList).slice(0, 3));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const kpiCards = [
    {
      title: isAr ? "طلبات بيع وتأجير العقارات" : "My Property Requests",
      count: counts.propertyRequests,
      href: "/account/property-requests",
      icon: Home,
      subtitle: isAr ? "طلبات البيع أو التأجير المقدمة" : "Sell or rent out submissions",
    },
    {
      title: isAr ? "طلبات التقييم العقاري" : "My Valuation Requests",
      count: counts.valuationRequests,
      href: "/account/valuation-requests",
      icon: SlidersHorizontal,
      subtitle: isAr ? "تقييمات السوق وتقارير PDF" : "Market valuations & PDF reports",
    },
    {
      title: isAr ? "طلبات البحث عن عقار" : "My Search Requests",
      count: counts.searchRequests,
      href: "/account/search-requests",
      icon: Search,
      subtitle: isAr ? "معايير البحث المحفوظة لدينا" : "Active buyer/tenant criteria",
    },
    {
      title: isAr ? "ملفات العقارات (Exposés)" : "My Property Exposés",
      count: counts.exposes,
      href: "/account/exposes",
      icon: FileText,
      subtitle: isAr ? "الملفات والكتيبات التفصيلية" : "Property brochures & access status",
    },
    {
      title: isAr ? "مواعيد المعاينة" : "My Appointments",
      count: counts.appointments,
      href: "/account/appointments",
      icon: Calendar,
      subtitle: isAr ? "المعاينات القادمة والسابقة" : "Scheduled & past viewings",
    },
    {
      title: isAr ? "المستندات" : "My Documents",
      count: counts.documents,
      href: "/account/documents",
      icon: Folder,
      subtitle: isAr ? "التقارير والعقود المرفقة" : "Reports & shared files",
    },
  ];

  const translateRequestType = (type: string) => {
    if (!isAr) return type || "Sell";
    return type === "Rent Out" ? "تأجير" : "بيع";
  };

  return (
    <PortalLayout activeTab="overview">
      <div className="space-y-8">
        {/* Header & Quick CTAs */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] tracking-tight">
              {isAr ? "نظرة عامة على بوابة العميل" : "Overview"}
            </h1>
            <p className="text-sm text-[#6E6B68] mt-1">
              {isAr
                ? "تابع طلباتك وتقييماتك ومواعيد المعاينة وملفات العقارات من مكان واحد."
                : "Track your property requests, valuations, exposés, and viewing appointments in one place."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/services/valuation"
              className="h-10 px-4 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <Plus size={14} />
              <span>{isAr ? "طلب تقييم مجاني" : "Free Valuation"}</span>
            </Link>
            <Link
              href="/services/sell-or-rent"
              className="h-10 px-4 rounded-full border border-[#1C1C1C] text-[#1C1C1C] hover:bg-[#1C1C1C] hover:text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <span>{isAr ? "بيع أو تأجير عقار" : "Sell / Rent Property"}</span>
            </Link>
            <Link
              href="/properties"
              className="h-10 px-4 rounded-full border border-[#E5E3E0] bg-white text-[#1C1C1C] hover:border-[#1C1C1C] text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <span>{isAr ? "تصفح العقارات" : "Browse Properties"}</span>
            </Link>
          </div>
        </div>

        {/* 6 Clickable KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {kpiCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.href}
                href={card.href}
                className="group p-6 rounded-2xl bg-white border border-[#E5E3E0] hover:border-[#D10101]/50 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="w-11 h-11 rounded-xl bg-[#FFF1F1] text-[#D10101] flex items-center justify-center shrink-0">
                    <Icon size={20} />
                  </div>
                  <span className="text-3xl font-bold text-[#1C1C1C] tabular-nums">
                    {loading ? "—" : String(card.count).padStart(2, "0")}
                  </span>
                </div>
                <div className="flex items-end justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-[#1C1C1C] group-hover:text-[#D10101] transition-colors">
                      {card.title}
                    </h2>
                    <p className="text-xs text-[#8E8B85] mt-0.5">{card.subtitle}</p>
                  </div>
                  <ArrowRight
                    size={16}
                    className={`text-[#8E8B85] group-hover:text-[#D10101] shrink-0 transition-transform ${
                      isRtl ? "rotate-180 group-hover:-translate-x-0.5" : "group-hover:translate-x-0.5"
                    }`}
                  />
                </div>
              </Link>
            );
          })}
        </div>

        {/* Two Bottom Summary Panels */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Property Requests */}
          <div className="bg-white rounded-2xl border border-[#E5E3E0] p-6 space-y-4 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E3E0]/70">
              <h3 className="text-base font-bold text-[#1C1C1C]">
                {isAr ? "أحدث طلبات العقارات" : "Recent Property Requests"}
              </h3>
              <Link
                href="/account/property-requests"
                className="text-xs font-bold text-[#D10101] hover:underline flex items-center gap-1"
              >
                <span>{isAr ? "عرض الكل" : "View All"}</span>
                <ArrowRight size={13} className={isRtl ? "rotate-180" : ""} />
              </Link>
            </div>

            {loading ? (
              <p className="text-xs text-[#8E8B85] py-4">
                {isAr ? "جاري التحميل..." : "Loading..."}
              </p>
            ) : recentRequests.length === 0 ? (
              <div className="py-6 text-center space-y-2">
                <p className="text-xs text-[#6E6B68]">
                  {isAr
                    ? "لم تقم بإرسال أي طلبات عقارية حتى الآن."
                    : "You have not submitted any property requests yet."}
                </p>
                <Link
                  href="/services/sell-or-rent"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#D10101] hover:underline"
                >
                  <span>{isAr ? "إرسال طلب جديد" : "Submit a request"}</span>
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-[#E5E3E0]/60">
                {recentRequests.map((req: any) => (
                  <Link
                    key={req.id}
                    href="/account/property-requests"
                    className="py-3 flex items-center justify-between gap-3 hover:bg-[#F8F7F5] -mx-2 px-2 rounded-xl transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#1C1C1C] truncate">
                        {req.address || req.property_type || "—"}
                      </p>
                      <p className="text-[11px] text-[#8E8B85] mt-0.5">
                        {translateRequestType(req.request_type)} · {req.property_type || "Property"}
                      </p>
                    </div>
                    <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#F8F7F5] text-[#6E6B68] border border-[#E5E3E0] shrink-0">
                      {req.created_at
                        ? new Date(req.created_at).toLocaleDateString("de-DE")
                        : "—"}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Upcoming Appointments */}
          <div className="bg-white rounded-2xl border border-[#E5E3E0] p-6 space-y-4 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E3E0]/70">
              <h3 className="text-base font-bold text-[#1C1C1C]">
                {isAr ? "مواعيد المعاينة القادمة" : "Upcoming Appointments"}
              </h3>
              <Link
                href="/account/appointments"
                className="text-xs font-bold text-[#D10101] hover:underline flex items-center gap-1"
              >
                <span>{isAr ? "عرض الكل" : "View All"}</span>
                <ArrowRight size={13} className={isRtl ? "rotate-180" : ""} />
              </Link>
            </div>

            {loading ? (
              <p className="text-xs text-[#8E8B85] py-4">
                {isAr ? "جاري التحميل..." : "Loading..."}
              </p>
            ) : upcomingAppointments.length === 0 ? (
              <div className="py-6 text-center space-y-2">
                <p className="text-xs text-[#6E6B68]">
                  {isAr
                    ? "لا توجد مواعيد معاينة مجدولة حالياً."
                    : "No upcoming viewing appointments scheduled."}
                </p>
                <Link
                  href="/properties"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#D10101] hover:underline"
                >
                  <span>{isAr ? "تصفح العقارات لحجز معاينة" : "Explore properties to book a viewing"}</span>
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-[#E5E3E0]/60">
                {upcomingAppointments.map((app: any) => (
                  <Link
                    key={app.id}
                    href={`/account/appointments/${app.id}`}
                    className="py-3 flex items-center justify-between gap-3 hover:bg-[#F8F7F5] -mx-2 px-2 rounded-xl transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#1C1C1C] truncate">
                        {app.property?.title || app.location || app.appointment_type || "Property Viewing"}
                      </p>
                      <p className="text-[11px] text-[#8E8B85] mt-0.5">
                        {app.appointment_date || "—"} {app.appointment_time ? `· ${app.appointment_time}` : ""}
                      </p>
                    </div>
                    <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#FFF1F1] text-[#D10101] shrink-0">
                      {app.booking_reference || (isAr ? "موعد" : "Viewing")}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}
