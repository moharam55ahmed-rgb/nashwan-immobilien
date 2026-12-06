"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { PortalLayout } from "@/components/portal/PortalLayout";
import { portalApi } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import {
  FileText,
  Lock,
  Clock,
  Unlock,
  Search,
  ChevronDown,
  Download,
} from "lucide-react";

interface ExposeItem {
  id: string;
  ref: string;
  title: string;
  propertyType: "House" | "Apartment" | string;
  location: string;
  image: string;
  requestedDate: string;
  status: "locked" | "signature_pending" | "available";
}

const EXPOSES_DATA: ExposeItem[] = [
  {
    id: "1",
    ref: "REF-0101",
    title: "Property Title A",
    propertyType: "House",
    location: "Location placeholder, Rhein-Neckar-Kreis",
    image: "/images/hero-main.png",
    requestedDate: "DD.MM.YYYY",
    status: "locked",
  },
  {
    id: "2",
    ref: "REF-0102",
    title: "Property Title B",
    propertyType: "Apartment",
    location: "Location placeholder, Rhein-Neckar-Kreis",
    image: "/images/hero-main.png",
    requestedDate: "DD.MM.YYYY",
    status: "available",
  },
  {
    id: "3",
    ref: "REF-0103",
    title: "Property Title C",
    propertyType: "Apartment",
    location: "Location placeholder, Rhein-Neckar-Kreis",
    image: "/images/hero-main.png",
    requestedDate: "DD.MM.YYYY",
    status: "signature_pending",
  },
  {
    id: "4",
    ref: "REF-0104",
    title: "Property Title D",
    propertyType: "Apartment",
    location: "Location placeholder, Rhein-Neckar-Kreis",
    image: "/images/hero-main.png",
    requestedDate: "DD.MM.YYYY",
    status: "locked",
  },
  {
    id: "5",
    ref: "REF-0105",
    title: "Property Title E",
    propertyType: "House",
    location: "Location placeholder, Rhein-Neckar-Kreis",
    image: "/images/hero-main.png",
    requestedDate: "DD.MM.YYYY",
    status: "signature_pending",
  },
  {
    id: "6",
    ref: "REF-0106",
    title: "Property Title F",
    propertyType: "House",
    location: "Location placeholder, Rhein-Neckar-Kreis",
    image: "/images/hero-main.png",
    requestedDate: "DD.MM.YYYY",
    status: "available",
  },
];

export default function MyPropertyExposesPage() {
  const { tr } = useLanguage();
  const [exposes, setExposes] = useState<ExposeItem[]>([]);
  const [metrics, setMetrics] = useState({ total: 0, awaiting_signature: 0, available: 0 });
  const [filter, setFilter] = useState<"all" | "locked" | "signature_pending" | "available">("all");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("Newest First");

  const loadExposes = () => {
    portalApi
      .getMyExposes()
      .then((res) => {
        if (Array.isArray(res?.data)) {
          setExposes(res.data);
          if (res.metrics) setMetrics(res.metrics);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadExposes();
  }, []);

  const handleSignAgreement = async (id: string) => {
    try {
      await portalApi.signExposeAgreement(id);
      loadExposes();
    } catch {
      setExposes((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: "signature_pending" } : item))
      );
    }
  };

  const handleDownloadExpose = async (item: ExposeItem) => {
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("nashwan_token") : null;
      const res = await fetch(portalApi.downloadExposeUrl(item.id), {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) return;
      const blob = await res.blob();
      const disp = res.headers.get("Content-Disposition") || "";
      const match = disp.match(/filename="?([^"]+)"?/i);
      const filename = match ? match[1] : `Expose-${item.ref}.pdf`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // ignore
    }
  };

  const filtered = exposes.filter((item) => {
    if (filter !== "all" && item.status !== filter) return false;
    if (search && !item.title.toLowerCase().includes(search.toLowerCase()) && !item.ref.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }
    return true;
  });

  return (
    <PortalLayout activeTab="exposes">
      <div className="space-y-8">
        {/* Breadcrumbs */}
        <div className="text-xs font-medium text-[#8E8B85] flex items-center gap-2">
          <Link href="/account/property-requests" className="hover:text-[#1C1C1C]">
            {tr("Kundenportal", "Client Portal", "بوابة العملاء")}
          </Link>
          <span>&gt;</span>
          <span className="text-[#1C1C1C] font-semibold">
            {tr("Meine Exposés", "My Property Exposés", "ملفات العقارات الخاصة بي")}
          </span>
        </div>

        {/* Header */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] tracking-tight">
            {tr("Meine Exposés", "My Property Exposés", "ملفات العقارات الخاصة بي")}
          </h1>
          <p className="text-sm text-[#6E6B68] mt-1">
            {tr(
              "Greifen Sie auf Immobilieninformationen und Unterlagen zu den Objekten zu, für die Sie sich interessieren.",
              "Access property information and documents for the properties you\u2019re interested in.",
              "اطّلع على معلومات ومستندات العقارات التي تهتم بها."
            )}
          </p>
        </div>

        {/* 3 Metric Cards (Figma Image 6 & 9) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-6 rounded-2xl bg-white border border-[#E5E3E0] flex flex-col gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FFF1F1] text-[#D10101] flex items-center justify-center">
              <FileText size={20} />
            </div>
            <div>
              <span className="text-xs font-semibold text-[#8E8B85] block">
                {tr("Exposés gesamt", "Total Exposés", "إجمالي الملفات التعريفية")}
              </span>
              <span className="text-3xl font-bold text-[#1C1C1C] tracking-tight">
                {String(metrics.total).padStart(2, "0")}
              </span>
              <span className="text-xs text-[#8E8B85] mt-0.5 block">
                {tr("Angefragte Immobilien", "Properties requested", "العقارات المطلوبة")}
              </span>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-[#E5E3E0] flex flex-col gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FFF1F1] text-[#D10101] flex items-center justify-center">
              <Clock size={20} />
            </div>
            <div>
              <span className="text-xs font-semibold text-[#8E8B85] block">
                {tr("Unterschrift ausstehend", "Awaiting Signature", "بانتظار التوقيع")}
              </span>
              <span className="text-3xl font-bold text-[#1C1C1C] tracking-tight">
                {String(metrics.awaiting_signature).padStart(2, "0")}
              </span>
              <span className="text-xs text-[#8E8B85] mt-0.5 block">
                {tr("Unterschrift in Bearbeitung", "Signature pending", "التوقيع قيد الانتظار")}
              </span>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-[#E5E3E0] flex flex-col gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FFF1F1] text-[#D10101] flex items-center justify-center">
              <Unlock size={20} />
            </div>
            <div>
              <span className="text-xs font-semibold text-[#8E8B85] block">
                {tr("Verfügbare Exposés", "Available Exposés", "الملفات المتاحة")}
              </span>
              <span className="text-3xl font-bold text-[#1C1C1C] tracking-tight">
                {String(metrics.available).padStart(2, "0")}
              </span>
              <span className="text-xs text-[#8E8B85] mt-0.5 block">
                {tr("Freigeschaltete Exposés", "Unlocked exposés", "الملفات المفتوحة")}
              </span>
            </div>
          </div>
        </div>

        {/* Filter Bar (Image 6 & 9) */}
        <div className="p-4 rounded-2xl bg-white border border-[#E5E3E0] flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Access Status Filter */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <span className="text-xs font-semibold text-[#8E8B85] px-1">
              {tr("Zugriffsstatus", "Access status", "حالة الوصول")}
            </span>
            <div className="flex items-center gap-1.5 flex-wrap">
              {[
                { id: "all", label: tr("Alle Exposés", "All Exposés", "جميع الملفات") },
                { id: "locked", label: tr("Gesperrt", "Locked", "مغلق") },
                { id: "signature_pending", label: tr("Unterschrift ausstehend", "Signature Pending", "بانتظار التوقيع") },
                { id: "available", label: tr("Verfügbar", "Available", "متاح") },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id as any)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    filter === f.id
                      ? "bg-[#1C1C1C] text-white shadow-sm"
                      : "bg-[#F8F7F5] text-[#6E6B68] hover:text-[#1C1C1C] hover:bg-neutral-200"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Search & Sort */}
          <div className="flex items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8E8B85]" />
              <input
                type="text"
                placeholder={tr("Objektname oder Referenz", "Property name or reference", "اسم العقار أو الرقم المرجعي")}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-[#F8F7F5] border border-transparent focus:border-[#E5E3E0] rounded-full text-xs text-[#1C1C1C] focus:outline-none transition-colors"
              />
            </div>
            <div className="relative">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="appearance-none pl-4 pr-9 py-2 bg-[#F8F7F5] border border-transparent rounded-full text-xs font-semibold text-[#1C1C1C] cursor-pointer focus:outline-none"
              >
                <option value="Newest First">{tr("Neueste zuerst", "Newest First", "الأحدث أولاً")}</option>
                <option value="Oldest First">{tr("Älteste zuerst", "Oldest First", "الأقدم أولاً")}</option>
              </select>
              <ChevronDown size={14} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#8E8B85] pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Showing Count */}
        <div className="text-xs font-medium text-[#8E8B85]">
          {tr(
            `Zeige ${filtered.length} von ${EXPOSES_DATA.length} Exposés`,
            `Showing ${filtered.length} of ${EXPOSES_DATA.length} exposés`,
            `عرض ${filtered.length} من أصل ${EXPOSES_DATA.length} ملف تعريفي`
          )}
        </div>

        {/* 3-Column Exposé Cards Grid (Image 6 & 9) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl bg-white border border-[#E5E3E0] overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow"
            >
              {/* Image & Status Badge */}
              <div className="relative w-full h-52 bg-neutral-100 overflow-hidden">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  className="object-cover"
                />
                <div className="absolute top-3.5 left-3.5 z-10">
                  {item.status === "locked" && (
                    <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/90 backdrop-blur-sm text-[#1C1C1C] shadow-sm">
                      <Lock size={13} className="text-[#8E8B85]" />
                      <span>{tr("Gesperrt", "Locked", "مغلق")}</span>
                    </span>
                  )}
                  {item.status === "signature_pending" && (
                    <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/90 backdrop-blur-sm text-[#B45309] shadow-sm">
                      <Clock size={13} className="text-[#F59E0B]" />
                      <span>{tr("Unterschrift ausstehend", "Signature pending", "بانتظار التوقيع")}</span>
                    </span>
                  )}
                  {item.status === "available" && (
                    <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/90 backdrop-blur-sm text-[#16A34A] shadow-sm">
                      <Unlock size={13} className="text-[#16A34A]" />
                      <span>{tr("Verfügbar", "Available", "متاح")}</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Card Body */}
              <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                <div className="space-y-1.5">
                  <span className="text-xs text-[#8E8B85] block truncate">
                    {item.location}
                  </span>
                  <h3 className="text-lg font-bold text-[#1C1C1C]">{item.title}</h3>
                  <div className="flex items-center gap-2 text-xs text-[#8E8B85]">
                    <span>{item.ref}</span>
                    <span>·</span>
                    <span>{item.propertyType}</span>
                  </div>
                  <span className="text-xs text-[#8E8B85] block pt-1">
                    {tr(
                      `Angefragt am ${item.requestedDate}`,
                      `Requested ${item.requestedDate}`,
                      `تاريخ الطلب ${item.requestedDate}`
                    )}
                  </span>
                </div>

                {/* Status Box */}
                <div className="p-3.5 rounded-xl bg-[#F8F7F5] border border-[#E5E3E0]/60 text-xs flex items-start gap-2.5">
                  {item.status === "locked" && (
                    <>
                      <Lock size={15} className="text-[#8E8B85] shrink-0 mt-0.5" />
                      <p className="text-neutral-600 leading-relaxed">
                        {tr(
                          "Unterzeichnen Sie den Maklervertrag und die Widerrufsbelehrung für diese Immobilie, um das Exposé freizuschalten.",
                          "Sign the brokerage agreement and withdrawal acknowledgment for this property to unlock its exposé.",
                          "وقّع اتفاقية الوساطة وإقرار حق العدول لهذا العقار لفتح الملف التعريفي الخاص به."
                        )}
                      </p>
                    </>
                  )}
                  {item.status === "signature_pending" && (
                    <>
                      <Clock size={15} className="text-[#F59E0B] shrink-0 mt-0.5" />
                      <p className="text-neutral-600 leading-relaxed">
                        {tr(
                          "Ihre elektronische Unterschrift wartet auf Bestätigung. Das Exposé bleibt bis zur Freigabe gesperrt.",
                          "Your electronic signature is awaiting confirmation. The exposé stays locked until signing is confirmed.",
                          "توقيعك الإلكتروني بانتظار التأكيد. سيبقى الملف التعريفي مغلقاً حتى يتم تأكيد التوقيع."
                        )}
                      </p>
                    </>
                  )}
                  {item.status === "available" && (
                    <>
                      <Unlock size={15} className="text-[#16A34A] shrink-0 mt-0.5" />
                      <p className="text-neutral-600 leading-relaxed">
                        {tr(
                          "Das vollständige Exposé ist für diese Immobilie freigeschaltet.",
                          "The full exposé is unlocked for this property.",
                          "تم فتح الملف التعريفي الكامل لهذا العقار."
                        )}
                      </p>
                    </>
                  )}
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-2 pt-1">
                  {item.status === "locked" && (
                    <button
                      type="button"
                      onClick={() => handleSignAgreement(item.id)}
                      className="w-full h-11 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-xs font-bold transition-all shadow-sm active:scale-95 cursor-pointer flex items-center justify-center"
                    >
                      {tr("Vereinbarungen prüfen & unterschreiben", "Review & Sign Agreements", "مراجعة وتوقيع الاتفاقيات")}
                    </button>
                  )}
                  {item.status === "signature_pending" && (
                    <div className="w-full h-11 rounded-full border border-amber-300 bg-amber-50 text-amber-800 text-xs font-semibold flex items-center justify-center gap-1.5">
                      <Clock size={14} />
                      <span>{tr("Warten auf Bürofreigabe", "Awaiting Office Approval", "بانتظار موافقة المكتب")}</span>
                    </div>
                  )}
                  {item.status === "available" && (
                    <>
                      <Link
                        href={`/account/exposes/ready?id=${item.id}`}
                        className="w-full h-11 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-xs font-bold transition-all shadow-sm active:scale-95 flex items-center justify-center"
                      >
                        {tr("Vollständiges Exposé ansehen", "View Full Exposé", "عرض الملف التعريفي الكامل")}
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDownloadExpose(item)}
                        className="w-full h-11 rounded-full border border-[#E5E3E0] hover:bg-[#F8F7F5] text-[#1C1C1C] text-xs font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <span>{tr("Exposé herunterladen", "Download Exposé", "تحميل الملف التعريفي")}</span>
                        <Download size={14} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </PortalLayout>
  );
}
