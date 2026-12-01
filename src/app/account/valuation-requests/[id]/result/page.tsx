"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { PortalLayout } from "@/components/portal/PortalLayout";
import { portalApi } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import { Logo } from "@/components/ui/Logo";
import {
  Download,
} from "lucide-react";

export default function ValuationResultSheetPage() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const params = useParams();
  const id = (params?.id as string) || "REF-0003";
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    portalApi
      .getValuationResult(id)
      .then((res) => {
        if (res) setData(res);
      })
      .catch(() => {});
  }, [id]);

  const reportDate = data?.report_date || "28.10.2026";
  const propType =
    data?.property_summary?.type ||
    (isAr ? "منزل لعائلة واحدة (Einfamilienhaus)" : "Single-family house (Einfamilienhaus)");
  const address = data?.property_summary?.address || "Lindenstraße 8, 68766 Hockenheim";
  const livingArea = data?.property_summary?.living_area || "145 m²";
  const plotArea = data?.property_summary?.plot_area || "480 m²";
  const yearBuilt = data?.property_summary?.year_built || "1998";
  const formattedRange = data?.valuation_result?.formatted_range || "€ 520,000 – € 560,000";
  const completedOn = data?.valuation_result?.completed_on || "28.10.2026";
  const summaryText =
    data?.summary ||
    (isAr
      ? "بناءً على موقع ومساحة وحالة عقارك والمبيعات المماثلة الحديثة في هوكنهايم، نقدّر قيمته السوقية ضمن النطاق الموضح أعلاه."
      : "Based on the location, size and condition of your property and recent comparable sales in Hockenheim, we estimate its market value within the range shown above.");
  const brokerNotes =
    data?.broker_notes ||
    (isAr
      ? "يؤثر المطبخ والحمام المجددان إيجاباً على القيمة. يسعدنا مناقشة النتيجة معك شخصياً."
      : "The renovated kitchen and bathroom have a positive effect on the value. We would be happy to discuss the result with you in person.");
  const details = data?.relevant_details || {
    rooms: "5",
    bathrooms: "2",
    floors: "2",
    condition: isAr ? "بحالة جيدة جداً" : "Well maintained",
    usage: isAr ? "مؤجّر (Vermietung)" : "Rented (Vermietung)",
    reason: isAr ? "استفسار عن القيمة السوقية (Marktwert)" : "Market value inquiry (Marktwert)",
    basement: isAr ? "نعم" : "Yes",
    garage: isAr ? "نعم" : "Yes",
  };

  const handleDownloadPdf = () => {
    window.open(portalApi.downloadValuationPdfUrl(id), "_blank");
  };

  return (
    <PortalLayout activeTab="valuation-requests">
      <div className="space-y-8 max-w-4xl mx-auto">
        {/* Breadcrumbs */}
        <div className="text-xs font-medium text-[#8E8B85] flex items-center gap-2">
          <Link href="/account/property-requests" className="hover:text-[#1C1C1C]">
            {isAr ? "بوابة العملاء" : "Client Portal"}
          </Link>
          <span>&gt;</span>
          <Link href="/account/valuation-requests" className="hover:text-[#1C1C1C]">
            {isAr ? "طلبات التقييم الخاصة بي" : "My Valuation Requests"}
          </Link>
          <span>&gt;</span>
          <Link href={`/account/valuation-requests/${id}`} className="hover:text-[#1C1C1C]">
            {isAr ? "تفاصيل التقييم" : "Valuation Details"}
          </Link>
          <span>&gt;</span>
          <span className="text-[#1C1C1C] font-semibold">
            {isAr ? "نتيجة التقييم" : "Valuation Result"}
          </span>
        </div>

        {/* Top Header & Actions (Image 4) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] tracking-tight">
              {isAr ? "نتيجة التقييم" : "Valuation Result"}
            </h1>
            <p className="text-xs text-[#6E6B68] mt-1">
              {isAr
                ? `${id} · نفس التقرير متاح بصيغة PDF.`
                : `${id} · The same report is available as a PDF.`}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href={`/account/valuation-requests/${id}`}
              className="px-5 h-11 rounded-full border border-[#1C1C1C] hover:bg-[#F8F7F5] text-xs font-semibold text-[#1C1C1C] transition-colors flex items-center gap-2"
            >
              <span>{isAr ? "العودة إلى تفاصيل التقييم" : "Back to Valuation Details"}</span>
            </Link>

            <button
              type="button"
              onClick={handleDownloadPdf}
              className="px-6 h-11 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-xs font-bold transition-all shadow-sm active:scale-95 flex items-center gap-2 cursor-pointer"
            >
              <span>{isAr ? "تحميل تقرير PDF" : "Download PDF Report"}</span>
              <Download size={14} />
            </button>
          </div>
        </div>

        {/* Authentic Document Sheet (Image 4) */}
        <div className="bg-white rounded-3xl border border-[#E5E3E0] shadow-xl p-8 sm:p-12 lg:p-16 space-y-10">
          {/* Sheet Header: Logo Left, Report Info Right */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 pb-8 border-b border-[#E5E3E0]/70">
            <Logo variant="light" width={180} height={44} />

            <div className="text-left sm:text-right space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#D10101] block">
                {isAr ? "تقرير التقييم العقاري" : "PROPERTY VALUATION REPORT"}
              </span>
              <span className="text-xs text-[#8E8B85] block">
                {isAr ? `تاريخ التقرير ${reportDate}` : `Report date ${reportDate}`}
              </span>
              <span className="text-xs font-medium text-[#1C1C1C] block">
                {isAr ? `مرجع التقييم ${id}` : `Valuation reference ${id}`}
              </span>
            </div>
          </div>

          {/* Property Summary Section with Image */}
          <div className="flex flex-col sm:flex-row items-start gap-6">
            <div className="relative w-full sm:w-56 h-36 rounded-2xl overflow-hidden bg-neutral-100 shrink-0">
              <Image
                src="/images/hero-main.png"
                alt={isAr ? "ملخص العقار" : "Property Summary"}
                fill
                className="object-cover"
              />
            </div>

            <div className="space-y-2 flex-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#8E8B85] block">
                {isAr ? "ملخص العقار" : "PROPERTY SUMMARY"}
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-[#1C1C1C]">
                {propType}
              </h2>
              <p className="text-xs text-[#6E6B68]">
                {address}
              </p>
              <div className="flex items-center gap-2 text-xs text-[#8E8B85] pt-1">
                <span>
                  {isAr ? `مساحة المعيشة ${livingArea}` : `Living area ${livingArea}`}
                </span>
                <span>·</span>
                <span>
                  {isAr ? `مساحة الأرض ${plotArea}` : `Plot area ${plotArea}`}
                </span>
                <span>·</span>
                <span>
                  {isAr ? `سنة البناء ${yearBuilt}` : `Year built ${yearBuilt}`}
                </span>
              </div>
            </div>
          </div>

          {/* Gray Container: VALUATION RESULT */}
          <div className="p-6 sm:p-8 rounded-2xl bg-[#F8F7F5] border border-[#E5E3E0]/70 space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#D10101] block">
              {isAr ? "نتيجة التقييم" : "VALUATION RESULT"}
            </span>
            <span className="text-xs text-[#8E8B85] block">
              {isAr ? "القيمة السوقية التقديرية" : "Estimated market value"}
            </span>
            <div className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#1C1C1C] tracking-tight py-1">
              {formattedRange}
            </div>
            <span className="text-xs text-[#8E8B85] block">
              {isAr ? `تاريخ الإنجاز ${completedOn}` : `Completed on ${completedOn}`}
            </span>
          </div>

          {/* Summary Text */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-[#1C1C1C]">
              {isAr ? "الملخص" : "Summary"}
            </h3>
            <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
              {summaryText}
            </p>
          </div>

          {/* Relevant Property Details (2-Column Grid in Image 4) */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-[#1C1C1C]">
              {isAr ? "تفاصيل العقار ذات الصلة" : "Relevant property details"}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 divide-y sm:divide-y-0 divide-[#E5E3E0]/60 text-xs">
              <div className="divide-y divide-[#E5E3E0]/60">
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">{isAr ? "الغرف" : "Rooms"}</span>
                  <span className="font-medium text-[#1C1C1C]">{details.rooms}</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">{isAr ? "الطوابق" : "Floors"}</span>
                  <span className="font-medium text-[#1C1C1C]">{details.floors}</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">{isAr ? "الاستخدام" : "Usage"}</span>
                  <span className="font-medium text-[#1C1C1C]">{details.usage}</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">{isAr ? "قبو" : "Basement"}</span>
                  <span className="font-medium text-[#1C1C1C]">{details.basement}</span>
                </div>
              </div>

              <div className="divide-y divide-[#E5E3E0]/60">
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">{isAr ? "الحمامات" : "Bathrooms"}</span>
                  <span className="font-medium text-[#1C1C1C]">{details.bathrooms}</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">{isAr ? "الحالة العامة" : "Overall condition"}</span>
                  <span className="font-medium text-[#1C1C1C]">{details.condition}</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">
                    {isAr ? "سبب التقييم" : "Reason for the valuation"}
                  </span>
                  <span className="font-medium text-[#1C1C1C]">{details.reason}</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">{isAr ? "مرآب (كراج)" : "Garage"}</span>
                  <span className="font-medium text-[#1C1C1C]">{details.garage}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Notes from Nashwan & Partner */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-[#1C1C1C]">
              {isAr ? "ملاحظات من نشوان وشركاؤه" : "Notes from Nashwan & Partner"}
            </h3>
            <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
              {brokerNotes}
            </p>
          </div>

          {/* Document Sheet Footer */}
          <div className="pt-8 border-t border-[#E5E3E0]/70 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#8E8B85]">
            <span>Nashwan &amp; Partner Immobilien · Hinter Den Bergen 14A, 68766 Hockenheim</span>
            <span>+49 176 63262176 · info@nashwan-immobilien.de</span>
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}
