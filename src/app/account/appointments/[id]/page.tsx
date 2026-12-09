"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { PortalLayout } from "@/components/portal/PortalLayout";
import { fetchApi } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Info,
  MapPin,
  Phone,
  Mail,
  ArrowRight,
} from "lucide-react";

export default function AppointmentDetailPage() {
  const { tr, isRtl } = useLanguage();
  const params = useParams();
  const id = (params?.id as string) || "BK-0001";
  const [record, setRecord] = useState<any>(null);

  useEffect(() => {
    fetchApi<{ data: any }>(`/appointments/${id}`)
      .then((res) => {
        if (res?.data) setRecord(res.data);
      })
      .catch(() => {});
  }, [id]);

  const prop = record?.property;
  const propTitle = prop?.title || tr("Objekttitel", "Property Title", "عنوان العقار");
  const propRef = prop?.id ? `REF-${String(prop.id).padStart(4, "0")}` : "REF-0001";
  const propSlug = prop?.slug ? `/properties/${prop.slug}` : "/properties";
  const location = record?.location || (prop ? `${prop.city}, ${prop.region || "Rhein-Neckar-Kreis"}` : "Hockenheim, Rhein-Neckar-Kreis");
  const dateStr = record?.appointment_date
    ? new Date(record.appointment_date).toLocaleDateString("de-DE")
    : "05.12.2026";
  const timeStr = record?.appointment_time || "14:00";
  const rawTypeStr = record?.appointment_type || "Property Viewing";
  const typeStr =
    rawTypeStr === "Property Viewing"
      ? tr("Immobilienbesichtigung", "Property Viewing", "معاينة عقار")
      : rawTypeStr;
  const rawStatus = record?.status || "upcoming";
  const statusStr = (() => {
    const map: Record<string, [string, string, string]> = {
      upcoming: ["Bevorstehend", "Upcoming", "قادم"],
      pending_confirmation: ["Bestätigung ausstehend", "Pending Confirmation", "بانتظار التأكيد"],
      completed: ["Abgeschlossen", "Completed", "مكتمل"],
      cancelled: ["Storniert", "Cancelled", "ملغى"],
      confirmed: ["Bestätigt", "Confirmed", "مؤكد"],
    };
    const entry = map[rawStatus];
    return entry ? tr(entry[0], entry[1], entry[2]) : rawStatus.replace(/_/g, " ");
  })();
  const notesStr =
    record?.notes ||
    tr(
      "Unser Makler erwartet Sie 5 Minuten vor dem vereinbarten Besichtigungstermin direkt am Eingang der Immobilie.",
      "Our agent will meet you directly at the property entrance 5 minutes prior to the scheduled viewing time.",
      "سيقابلك وكيلنا مباشرة عند مدخل العقار قبل موعد المعاينة المحدد بـ 5 دقائق."
    );

  return (
    <PortalLayout activeTab="appointments">
      <div className="space-y-8 max-w-5xl">
        {/* Breadcrumbs */}
        <div className="text-xs font-medium text-[#8E8B85] flex items-center gap-2">
          <Link href="/account/property-requests" className="hover:text-[#1C1C1C]">
            {tr("Kundenportal", "Client Portal", "بوابة العملاء")}
          </Link>
          <span>&gt;</span>
          <Link href="/account/appointments" className="hover:text-[#1C1C1C]">
            {tr("Meine Termine", "My Appointments", "مواعيدي")}
          </Link>
          <span>&gt;</span>
          <span className="text-[#1C1C1C] font-semibold">
            {tr("Termindetails", "Appointment Details", "تفاصيل الموعد")}
          </span>
        </div>

        {/* Header & Back Action (Image 7) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] tracking-tight">
              {tr("Termindetails", "Appointment Details", "تفاصيل الموعد")}
            </h1>
            <div className="flex items-center gap-2 text-xs flex-wrap">
              <span className="font-bold text-[#1C1C1C]">{id}</span>
              <span>·</span>
              <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-neutral-100 text-[#1C1C1C] font-semibold capitalize">
                <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]" />
                <span>{statusStr}</span>
              </span>
              <span>·</span>
              <span className="text-neutral-600 font-medium">{typeStr}</span>
            </div>
          </div>

          <Link
            href="/account/appointments"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#1C1C1C] hover:bg-[#F8F7F5] text-xs font-semibold text-[#1C1C1C] transition-colors self-start sm:self-auto shrink-0"
          >
            <ArrowLeft size={14} className={isRtl ? "rotate-180" : ""} />
            <span>{tr("Zurück zu meinen Terminen", "Back to My Appointments", "العودة إلى مواعيدي")}</span>
          </Link>
        </div>

        {/* Read-Only Notice Box (Image 7) */}
        <div className="p-4 rounded-xl bg-white border border-[#E5E3E0] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Info size={18} className="text-[#3B82F6] shrink-0" />
            <p className="text-xs text-neutral-600">
              {tr(
                "Termindetails sind schreibgeschützt. Datum, Uhrzeit und Ort können im Kundenportal nicht geändert werden.",
                "Appointment details are read-only. The date, time and location cannot be changed in the Client Portal.",
                "تفاصيل الموعد للعرض فقط. لا يمكن تعديل التاريخ أو الوقت أو الموقع من بوابة العملاء."
              )}
            </p>
          </div>
        </div>

        {/* Two-Column Grid: Left Info + Right Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Left Column (lg:col-span-2) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Property Card */}
            <div className="rounded-2xl bg-white border border-[#E5E3E0] overflow-hidden p-6 space-y-4">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#8E8B85] block">
                {tr("IMMOBILIE", "PROPERTY", "العقار")}
              </span>

              <div className="flex flex-col sm:flex-row gap-5 items-start">
                <div className="relative w-full sm:w-48 h-32 rounded-xl overflow-hidden bg-neutral-100 shrink-0">
                  <Image
                    src="/images/hero-main.png"
                    alt={propTitle}
                    fill
                    className="object-cover"
                  />
                </div>

                <div className="space-y-1.5 flex-1">
                  <h3 className="text-lg font-bold text-[#1C1C1C]">{propTitle}</h3>
                  <span className="text-xs text-[#8E8B85] block">
                    {tr(`Referenz ${propRef}`, `Reference ${propRef}`, `المرجع ${propRef}`)}
                  </span>
                  <div className="flex items-center gap-1.5 text-xs text-[#8E8B85] pt-1">
                    <MapPin size={13} />
                    <span>{location}</span>
                  </div>
                  <Link
                    href={propSlug}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#D10101] hover:text-[#B50000] pt-2"
                  >
                    <span>{tr("Immobiliendetails ansehen", "View Property Details", "عرض تفاصيل العقار")}</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            </div>

            {/* Appointment Information Card */}
            <div className="rounded-2xl bg-white border border-[#E5E3E0] p-6 space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-md bg-[#FFF1F1] text-[#D10101] flex items-center justify-center">
                  <Calendar size={14} />
                </div>
                <h3 className="text-sm font-bold text-[#1C1C1C]">
                  {tr("Termininformationen", "Appointment Information", "معلومات الموعد")}
                </h3>
              </div>

              <div className="divide-y divide-[#E5E3E0]/60 text-xs">
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">
                    {tr("Buchungsreferenz", "Booking reference", "مرجع الحجز")}
                  </span>
                  <span className="font-semibold text-[#1C1C1C]">{id}</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">{tr("Datum", "Date", "التاريخ")}</span>
                  <span className="font-medium text-[#1C1C1C]">{dateStr}</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">{tr("Uhrzeit", "Time", "الوقت")}</span>
                  <span className="font-medium text-[#1C1C1C]">{timeStr}</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">
                    {tr("Terminart", "Appointment type", "نوع الموعد")}
                  </span>
                  <span className="font-medium text-[#1C1C1C]">{typeStr}</span>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <span className="text-[#8E8B85] shrink-0">
                    {tr("Treffpunkt", "Meeting location", "موقع اللقاء")}
                  </span>
                  <span className="font-medium text-[#1C1C1C] text-right">
                    {location}
                  </span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">{tr("Status", "Status", "الحالة")}</span>
                  <span className="font-medium text-[#1C1C1C] capitalize">{statusStr}</span>
                </div>
              </div>
            </div>

            {/* Notes Card */}
            <div className="rounded-2xl bg-white border border-[#E5E3E0] p-6 space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-md bg-[#FFF1F1] text-[#D10101] flex items-center justify-center">
                  <Info size={14} />
                </div>
                <h3 className="text-sm font-bold text-[#1C1C1C]">
                  {tr("Hinweise von Nashwan Immobilien", "Notes from Nashwan Immobilien", "ملاحظات من Nashwan Immobilien")}
                </h3>
              </div>
              <p className="text-xs text-neutral-600 leading-relaxed">
                {notesStr}
              </p>
            </div>
          </div>

          {/* Right Column (lg:col-span-1) */}
          <div className="space-y-6">
            {/* Date & Time Card (Red outlined card in Image 7) */}
            <div className="rounded-2xl bg-white border-2 border-[#D10101]/40 p-6 space-y-5 shadow-sm">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#D10101] block">
                {tr("DATUM & UHRZEIT", "DATE & TIME", "التاريخ والوقت")}
              </span>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#FFF1F1] text-[#D10101] flex items-center justify-center shrink-0">
                    <Calendar size={18} />
                  </div>
                  <div>
                    <span className="text-xs text-[#8E8B85] block">
                      {tr("Datum", "Date", "التاريخ")}
                    </span>
                    <span className="text-sm font-bold text-[#1C1C1C]">{dateStr}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#FFF1F1] text-[#D10101] flex items-center justify-center shrink-0">
                    <Clock size={18} />
                  </div>
                  <div>
                    <span className="text-xs text-[#8E8B85] block">
                      {tr("Uhrzeit", "Time", "الوقت")}
                    </span>
                    <span className="text-sm font-bold text-[#1C1C1C]">{timeStr}</span>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-neutral-100">
                <span className="text-xs text-neutral-600 font-medium">⊙ {typeStr}</span>
              </div>
            </div>

            {/* Contact Nashwan Immobilien Card */}
            <div className="rounded-2xl bg-white border border-[#E5E3E0] p-6 space-y-4 shadow-sm">
              <h3 className="text-sm font-bold text-[#1C1C1C]">
                {tr("Kontakt zu Nashwan Immobilien", "Contact Nashwan Immobilien", "تواصل مع Nashwan Immobilien")}
              </h3>
              <p className="text-xs text-[#6E6B68]">
                {tr(
                  "Fragen zu diesem Termin? Kontaktieren Sie unser Team.",
                  "Questions about this appointment? Get in touch with our team.",
                  "هل لديك أسئلة حول هذا الموعد؟ تواصل مع فريقنا."
                )}
              </p>

              <div className="space-y-3 pt-2 text-xs">
                <a
                  href="tel:+4917663262176"
                  dir="ltr"
                  className="flex items-center gap-3 text-neutral-700 hover:text-[#D10101] transition-colors"
                >
                  <Phone size={15} className="text-[#8E8B85]" />
                  <span>+49 176 63262176</span>
                </a>
                <a
                  href="mailto:info@nashwan-immobilien.de"
                  dir="ltr"
                  className="flex items-center gap-3 text-neutral-700 hover:text-[#D10101] transition-colors break-all"
                >
                  <Mail size={15} className="text-[#8E8B85]" />
                  <span>info@nashwan-immobilien.de</span>
                </a>
                <div className="flex items-start gap-3 text-neutral-600 pt-1">
                  <MapPin size={15} className="text-[#8E8B85] shrink-0 mt-0.5" />
                  <span>Hinter Den Bergen 14A, 68766 Hockenheim</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}
