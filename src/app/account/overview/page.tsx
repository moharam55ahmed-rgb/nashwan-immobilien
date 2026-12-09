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
  Heart,
  Mail,
  PenTool,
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
  savedProperties: number;
  unreadMessages: number;
  pendingSignatures: number;
}

export default function PortalOverviewPage() {
  const { tr, isRtl } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [counts, setCounts] = useState<OverviewCounts>({
    propertyRequests: 0,
    valuationRequests: 0,
    searchRequests: 0,
    exposes: 0,
    appointments: 0,
    documents: 0,
    savedProperties: 0,
    unreadMessages: 0,
    pendingSignatures: 0,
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
      portalApi.getSavedProperties(),
      portalApi.getMessages(),
      portalApi.getSignatureDocuments(),
    ])
      .then((results) => {
        if (!active) return;
        const [
          propRes,
          valRes,
          searchRes,
          expRes,
          appRes,
          docRes,
          savedRes,
          msgRes,
          sigRes,
        ] = results;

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
        const savedList =
          savedRes.status === "fulfilled" && Array.isArray(savedRes.value?.data)
            ? savedRes.value.data
            : [];
        const msgList =
          msgRes.status === "fulfilled" && Array.isArray(msgRes.value?.data)
            ? msgRes.value.data
            : [];
        const unreadMsgs =
          msgRes.status === "fulfilled" && typeof msgRes.value?.unread_count === "number"
            ? msgRes.value.unread_count
            : msgList.filter((m: any) => !m.read_at && !m.is_read).length;
        const sigList =
          sigRes.status === "fulfilled" && Array.isArray(sigRes.value?.data)
            ? sigRes.value.data
            : [];
        const pendingSigs = sigList.filter(
          (d: any) => String(d?.status || "").toLowerCase() === "pending_signature"
        ).length;

        setCounts({
          propertyRequests: propList.length,
          valuationRequests: valList.length,
          searchRequests: searchList.length,
          exposes: expList.length,
          appointments: appList.length,
          documents: docList.length,
          savedProperties: savedList.length,
          unreadMessages: unreadMsgs,
          pendingSignatures: pendingSigs,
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
      title: tr("Meine Immobilienanfragen", "My Property Requests", "طلبات بيع وتأجير العقارات"),
      count: counts.propertyRequests,
      href: "/account/property-requests",
      icon: Home,
      subtitle: tr("Verkaufs- und Vermietungsanfragen", "Sell or rent out submissions", "طلبات البيع أو التأجير المقدمة"),
    },
    {
      title: tr("Meine Bewertungsanfragen", "My Valuation Requests", "طلبات التقييم العقاري"),
      count: counts.valuationRequests,
      href: "/account/valuation-requests",
      icon: SlidersHorizontal,
      subtitle: tr("Marktwertermittlungen & PDF-Berichte", "Market valuations & PDF reports", "تقييمات السوق وتقارير PDF"),
    },
    {
      title: tr("Meine Suchaufträge", "My Search Requests", "طلبات البحث عن عقار"),
      count: counts.searchRequests,
      href: "/account/search-requests",
      icon: Search,
      subtitle: tr("Aktive Kauf- und Mietkriterien", "Active buyer/tenant criteria", "معايير البحث المحفوظة لدينا"),
    },
    {
      title: tr("Meine Exposés", "My Property Exposés", "ملفات العقارات (Exposés)"),
      count: counts.exposes,
      href: "/account/exposes",
      icon: FileText,
      subtitle: tr("Immobilienbroschüren & Zugriffsstatus", "Property brochures & access status", "الملفات والكتيبات التفصيلية"),
    },
    {
      title: tr("Meine Termine", "My Appointments", "مواعيد المعاينة"),
      count: counts.appointments,
      href: "/account/appointments",
      icon: Calendar,
      subtitle: tr("Geplante & vergangene Besichtigungen", "Scheduled & past viewings", "المعاينات القادمة والسابقة"),
    },
    {
      title: tr("Meine Dokumente", "My Documents", "المستندات"),
      count: counts.documents,
      href: "/account/documents",
      icon: Folder,
      subtitle: tr("Berichte & geteilte Dateien", "Reports & shared files", "التقارير والعقود المرفقة"),
    },
    {
      title: tr("Merkliste", "Saved Properties", "العقارات المحفوظة"),
      count: counts.savedProperties,
      href: "/account/saved-properties",
      icon: Heart,
      subtitle: tr("Gespeicherte Kauf- & Mietobjekte", "Saved properties for sale & rent", "العقارات المحفوظة في المفضلة"),
    },
    {
      title: tr("Ungelesene Nachrichten", "Unread Messages", "رسائل المكتب غير المقروءة"),
      count: counts.unreadMessages,
      href: "/account/messages",
      icon: Mail,
      subtitle: tr("Direkte Post von Nashwan Immobilien", "Direct messages from Nashwan Immobilien", "رسائل مباشرة من Nashwan Immobilien"),
    },
    {
      title: tr("Dokumente zur Unterschrift", "Pending Signatures", "مستندات بانتظار التوقيع"),
      count: counts.pendingSignatures,
      href: "/account/documents",
      icon: PenTool,
      subtitle: tr("PDFs prüfen, unterschreiben & senden", "Review, sign & return PDFs", "مراجعة وتوقيع وإعادة ملفات PDF"),
    },
  ];

  const translateRequestType = (type: string) => {
    if (type === "Rent Out") return tr("Vermietung", "Rent Out", "تأجير");
    return tr("Verkauf", type || "Sell", "بيع");
  };

  return (
    <PortalLayout activeTab="overview">
      <div className="space-y-8">
        {/* Header & Quick CTAs */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] tracking-tight">
              {tr("Übersicht", "Overview", "نظرة عامة على بوابة العميل")}
            </h1>
            <p className="text-sm text-[#6E6B68] mt-1">
              {tr(
                "Verfolgen Sie Ihre Immobilienanfragen, Bewertungen, Exposés und Besichtigungstermine an einem Ort.",
                "Track your property requests, valuations, exposés, and viewing appointments in one place.",
                "تابع طلباتك وتقييماتك ومواعيد المعاينة وملفات العقارات من مكان واحد."
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/services/valuation"
              className="h-10 px-4 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <Plus size={14} />
              <span>{tr("Kostenlose Bewertung", "Free Valuation", "طلب تقييم مجاني")}</span>
            </Link>
            <Link
              href="/services/sell-or-rent"
              className="h-10 px-4 rounded-full border border-[#1C1C1C] text-[#1C1C1C] hover:bg-[#1C1C1C] hover:text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <span>{tr("Immobilie verkaufen / vermieten", "Sell / Rent Property", "بيع أو تأجير عقار")}</span>
            </Link>
            <Link
              href="/properties"
              className="h-10 px-4 rounded-full border border-[#E5E3E0] bg-white text-[#1C1C1C] hover:border-[#1C1C1C] text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <span>{tr("Immobilien durchsuchen", "Browse Properties", "تصفح العقارات")}</span>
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
                {tr("Aktuelle Immobilienanfragen", "Recent Property Requests", "أحدث طلبات العقارات")}
              </h3>
              <Link
                href="/account/property-requests"
                className="text-xs font-bold text-[#D10101] hover:underline flex items-center gap-1"
              >
                <span>{tr("Alle ansehen", "View All", "عرض الكل")}</span>
                <ArrowRight size={13} className={isRtl ? "rotate-180" : ""} />
              </Link>
            </div>

            {loading ? (
              <p className="text-xs text-[#8E8B85] py-4">
                {tr("Wird geladen...", "Loading...", "جاري التحميل...")}
              </p>
            ) : recentRequests.length === 0 ? (
              <div className="py-6 text-center space-y-2">
                <p className="text-xs text-[#6E6B68]">
                  {tr(
                    "Sie haben noch keine Immobilienanfragen eingereicht.",
                    "You have not submitted any property requests yet.",
                    "لم تقم بإرسال أي طلبات عقارية حتى الآن."
                  )}
                </p>
                <Link
                  href="/services/sell-or-rent"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#D10101] hover:underline"
                >
                  <span>{tr("Anfrage einreichen", "Submit a request", "إرسال طلب جديد")}</span>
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
                        {translateRequestType(req.request_type)} · {req.property_type || tr("Immobilie", "Property", "عقار")}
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
                {tr("Bevorstehende Termine", "Upcoming Appointments", "مواعيد المعاينة القادمة")}
              </h3>
              <Link
                href="/account/appointments"
                className="text-xs font-bold text-[#D10101] hover:underline flex items-center gap-1"
              >
                <span>{tr("Alle ansehen", "View All", "عرض الكل")}</span>
                <ArrowRight size={13} className={isRtl ? "rotate-180" : ""} />
              </Link>
            </div>

            {loading ? (
              <p className="text-xs text-[#8E8B85] py-4">
                {tr("Wird geladen...", "Loading...", "جاري التحميل...")}
              </p>
            ) : upcomingAppointments.length === 0 ? (
              <div className="py-6 text-center space-y-2">
                <p className="text-xs text-[#6E6B68]">
                  {tr(
                    "Keine bevorstehenden Besichtigungstermine geplant.",
                    "No upcoming viewing appointments scheduled.",
                    "لا توجد مواعيد معاينة مجدولة حالياً."
                  )}
                </p>
                <Link
                  href="/properties"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#D10101] hover:underline"
                >
                  <span>
                    {tr(
                      "Immobilien entdecken, um eine Besichtigung zu buchen",
                      "Explore properties to book a viewing",
                      "تصفح العقارات لحجز معاينة"
                    )}
                  </span>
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
                        {app.property?.title ||
                          app.location ||
                          app.appointment_type ||
                          tr("Immobilienbesichtigung", "Property Viewing", "معاينة عقار")}
                      </p>
                      <p className="text-[11px] text-[#8E8B85] mt-0.5">
                        {app.appointment_date || "—"} {app.appointment_time ? `· ${app.appointment_time}` : ""}
                      </p>
                    </div>
                    <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#FFF1F1] text-[#D10101] shrink-0">
                      {app.booking_reference || tr("Besichtigung", "Viewing", "موعد")}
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
