"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { PortalLayout } from "@/components/portal/PortalLayout";
import { useLanguage } from "@/context/LanguageContext";
import {
  Calendar,
  Clock,
  CheckCircle2,
  Search,
  ChevronDown,
  ArrowRight,
  MapPin,
} from "lucide-react";

interface AppointmentItem {
  id: string;
  ref: string;
  title: string;
  date: string;
  time: string;
  location: string;
  image: string;
  status: "upcoming" | "pending_confirmation" | "completed" | "cancelled";
  type: string;
}

const ALL_APPOINTMENTS: AppointmentItem[] = [
  // Upcoming (2 items)
  {
    id: "BK-0001",
    ref: "REF-0000",
    title: "Property Title",
    date: "DD.MM.YYYY",
    time: "00:00",
    location: "Location placeholder, Rhein-Neckar-Kreis",
    image: "/images/hero-main.png",
    status: "upcoming",
    type: "Property Viewing",
  },
  {
    id: "BK-0002",
    ref: "REF-0000",
    title: "Property Title",
    date: "DD.MM.YYYY",
    time: "00:00",
    location: "Location placeholder, Rhein-Neckar-Kreis",
    image: "/images/hero-main.png",
    status: "pending_confirmation",
    type: "Property Viewing",
  },
  // Past (3 items)
  {
    id: "BK-0003",
    ref: "REF-0000",
    title: "Property Title",
    date: "DD.MM.YYYY",
    time: "00:00",
    location: "Location placeholder, Rhein-Neckar-Kreis",
    image: "/images/hero-main.png",
    status: "completed",
    type: "Property Viewing",
  },
  {
    id: "BK-0004",
    ref: "REF-0000",
    title: "Property Title",
    date: "DD.MM.YYYY",
    time: "00:00",
    location: "Location placeholder, Rhein-Neckar-Kreis",
    image: "/images/hero-main.png",
    status: "completed",
    type: "Property Viewing",
  },
  {
    id: "BK-0005",
    ref: "REF-0000",
    title: "Property Title",
    date: "DD.MM.YYYY",
    time: "00:00",
    location: "Location placeholder, Rhein-Neckar-Kreis",
    image: "/images/hero-main.png",
    status: "cancelled",
    type: "Property Viewing",
  },
];

export default function MyAppointmentsPage() {
  const { tr } = useLanguage();
  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);
  const [metrics, setMetrics] = useState({ total: 0, upcoming: 0, completed: 0 });
  const [filter, setFilter] = useState<"all" | "upcoming" | "past">("upcoming");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("Newest First");

  React.useEffect(() => {
    import("@/lib/api").then(({ portalApi }) => {
      portalApi
        .getMyAppointments("all")
        .then((res) => {
          if (Array.isArray(res?.data)) {
            setAppointments(res.data);
            if (res.metrics) setMetrics(res.metrics);
          }
        })
        .catch(() => {});
    });
  }, []);

  const upcomingList = appointments.filter(
    (a) => a.status === "upcoming" || a.status === "pending_confirmation"
  );
  const pastList = appointments.filter(
    (a) => a.status === "completed" || a.status === "cancelled"
  );

  const getFilteredList = (list: AppointmentItem[]) => {
    return list.filter((item) => {
      if (search && !item.title.toLowerCase().includes(search.toLowerCase()) && !item.ref.toLowerCase().includes(search.toLowerCase())) {
        return false;
      }
      return true;
    });
  };

  return (
    <PortalLayout activeTab="appointments">
      <div className="space-y-8">
        {/* Breadcrumbs */}
        <div className="text-xs font-medium text-[#8E8B85] flex items-center gap-2">
          <Link href="/account/property-requests" className="hover:text-[#1C1C1C]">
            {tr("Kundenportal", "Client Portal", "بوابة العملاء")}
          </Link>
          <span>&gt;</span>
          <span className="text-[#1C1C1C] font-semibold">
            {tr("Meine Termine", "My Appointments", "مواعيدي")}
          </span>
        </div>

        {/* Header */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] tracking-tight">
            {tr("Meine Termine", "My Appointments", "مواعيدي")}
          </h1>
          <p className="text-sm text-[#6E6B68] mt-1">
            {tr(
              "Sehen Sie Ihre geplanten und vergangenen Immobilienbesichtigungen ein. Termine sind schreibgeschützt.",
              "View your scheduled and past property viewings. Appointments are view only.",
              "استعرض معاينات العقارات المجدولة والسابقة. المواعيد للعرض فقط."
            )}
          </p>
        </div>

        {/* 3 Metric Cards (Figma Image 3, 5, 8) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-6 rounded-2xl bg-white border border-[#E5E3E0] flex flex-col gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FFF1F1] text-[#D10101] flex items-center justify-center">
              <Calendar size={20} />
            </div>
            <div>
              <span className="text-xs font-semibold text-[#8E8B85] block">
                {tr("Termine gesamt", "Total Appointments", "إجمالي المواعيد")}
              </span>
              <span className="text-3xl font-bold text-[#1C1C1C] tracking-tight">
                {String(metrics.total).padStart(2, "0")}
              </span>
              <span className="text-xs text-[#8E8B85] mt-0.5 block">
                {tr("Alle Termine", "All appointments", "جميع المواعيد")}
              </span>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-[#E5E3E0] flex flex-col gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FFF1F1] text-[#D10101] flex items-center justify-center">
              <Clock size={20} />
            </div>
            <div>
              <span className="text-xs font-semibold text-[#8E8B85] block">
                {tr("Bevorstehende Termine", "Upcoming Appointments", "المواعيد القادمة")}
              </span>
              <span className="text-3xl font-bold text-[#1C1C1C] tracking-tight">
                {String(metrics.upcoming).padStart(2, "0")}
              </span>
              <span className="text-xs text-[#8E8B85] mt-0.5 block">
                {tr("Geplante Besichtigungen", "Scheduled viewings", "المعاينات المجدولة")}
              </span>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-[#E5E3E0] flex flex-col gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FFF1F1] text-[#D10101] flex items-center justify-center">
              <CheckCircle2 size={20} />
            </div>
            <div>
              <span className="text-xs font-semibold text-[#8E8B85] block">
                {tr("Abgeschlossene Termine", "Completed Appointments", "المواعيد المكتملة")}
              </span>
              <span className="text-3xl font-bold text-[#1C1C1C] tracking-tight">
                {String(metrics.completed).padStart(2, "0")}
              </span>
              <span className="text-xs text-[#8E8B85] mt-0.5 block">
                {tr("Vergangene Besichtigungen", "Past viewings", "المعاينات السابقة")}
              </span>
            </div>
          </div>
        </div>

        {/* Filter Bar (Image 3, 5, 8) */}
        <div className="p-4 rounded-2xl bg-white border border-[#E5E3E0] flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Show Filter Pills */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <span className="text-xs font-semibold text-[#8E8B85] px-1">
              {tr("Anzeigen", "Show", "عرض")}
            </span>
            <div className="flex items-center gap-1.5 flex-wrap">
              {[
                { id: "all", label: tr("Alle Termine", "All Appointments", "جميع المواعيد") },
                { id: "upcoming", label: tr("Bevorstehend", "Upcoming", "القادمة") },
                { id: "past", label: tr("Vergangene Termine", "Past Appointments", "المواعيد السابقة") },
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
                placeholder={tr(
                  "Nach Objektname oder Referenz suchen",
                  "Search by property name or reference",
                  "ابحث باسم العقار أو الرقم المرجعي"
                )}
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

        {/* Content Sections */}
        <div className="space-y-8">
          {/* Upcoming Section */}
          {(filter === "all" || filter === "upcoming") && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-[#1C1C1C] flex items-center gap-2">
                <span>{tr("Bevorstehend", "Upcoming", "القادمة")}</span>
                <span className="text-xs text-[#8E8B85] font-normal">
                  {getFilteredList(upcomingList).length}
                </span>
              </h3>

              <div className="space-y-3">
                {getFilteredList(upcomingList).map((item) => (
                  <div
                    key={item.id}
                    className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E5E3E0] flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:shadow-sm transition-shadow"
                  >
                    <div className="flex items-start sm:items-center gap-4">
                      <div className="relative w-28 h-20 rounded-xl overflow-hidden bg-neutral-100 shrink-0">
                        <Image
                          src={item.image}
                          alt={item.title}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-base font-bold text-[#1C1C1C]">{item.title}</h4>
                        <div className="text-xs text-[#8E8B85]">
                          <span>
                            {tr(`Referenz ${item.ref}`, `Reference ${item.ref}`, `المرجع ${item.ref}`)}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-[#8E8B85] pt-0.5">
                          <span className="flex items-center gap-1">
                            <Calendar size={13} />
                            <span>{item.date}</span>
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock size={13} />
                            <span>{item.time}</span>
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-[#8E8B85]">
                          <MapPin size={13} />
                          <span>{item.location}</span>
                        </div>
                        <span className="text-xs text-neutral-600 font-medium block">
                          ⊙{" "}
                          {item.type === "Property Viewing"
                            ? tr("Immobilienbesichtigung", "Property Viewing", "معاينة عقار")
                            : item.type}
                        </span>
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-neutral-100">
                      {item.status === "upcoming" ? (
                        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-neutral-100 text-[#1C1C1C] flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]" />
                          <span>{tr("Bevorstehend", "Upcoming", "قادم")}</span>
                        </span>
                      ) : (
                        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-neutral-100 text-neutral-600 flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />
                          <span>{tr("Bestätigung ausstehend", "Pending Confirmation", "بانتظار التأكيد")}</span>
                        </span>
                      )}

                      <Link
                        href={`/account/appointments/${item.id}`}
                        className="text-xs font-bold text-[#D10101] hover:text-[#B50000] flex items-center gap-1.5 transition-colors group"
                      >
                        <span>{tr("Details ansehen", "View Details", "عرض التفاصيل")}</span>
                        <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Past Appointments Section */}
          {(filter === "all" || filter === "past") && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-[#1C1C1C] flex items-center gap-2">
                <span>{tr("Vergangene Termine", "Past Appointments", "المواعيد السابقة")}</span>
                <span className="text-xs text-[#8E8B85] font-normal">
                  {getFilteredList(pastList).length}
                </span>
              </h3>

              <div className="space-y-3">
                {getFilteredList(pastList).map((item) => (
                  <div
                    key={item.id}
                    className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E5E3E0] flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:shadow-sm transition-shadow opacity-90"
                  >
                    <div className="flex items-start sm:items-center gap-4">
                      <div className="relative w-28 h-20 rounded-xl overflow-hidden bg-neutral-100 shrink-0">
                        <Image
                          src={item.image}
                          alt={item.title}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-base font-bold text-[#1C1C1C]">{item.title}</h4>
                        <div className="text-xs text-[#8E8B85]">
                          <span>
                            {tr(`Referenz ${item.ref}`, `Reference ${item.ref}`, `المرجع ${item.ref}`)}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-[#8E8B85] pt-0.5">
                          <span className="flex items-center gap-1">
                            <Calendar size={13} />
                            <span>{item.date}</span>
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock size={13} />
                            <span>{item.time}</span>
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-[#8E8B85]">
                          <MapPin size={13} />
                          <span>{item.location}</span>
                        </div>
                        <span className="text-xs text-neutral-600 font-medium block">
                          ⊙{" "}
                          {item.type === "Property Viewing"
                            ? tr("Immobilienbesichtigung", "Property Viewing", "معاينة عقار")
                            : item.type}
                        </span>
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-neutral-100">
                      {item.status === "completed" ? (
                        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-neutral-100 text-neutral-600 flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-neutral-400" />
                          <span>{tr("Abgeschlossen", "Completed", "مكتمل")}</span>
                        </span>
                      ) : (
                        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#FEE2E2] text-[#B91C1C] flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#D10101]" />
                          <span>{tr("Storniert", "Cancelled", "ملغى")}</span>
                        </span>
                      )}

                      <Link
                        href={`/account/appointments/${item.id}`}
                        className="text-xs font-bold text-[#D10101] hover:text-[#B50000] flex items-center gap-1.5 transition-colors group"
                      >
                        <span>{tr("Details ansehen", "View Details", "عرض التفاصيل")}</span>
                        <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </PortalLayout>
  );
}
