"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { PortalLayout } from "@/components/portal/PortalLayout";
import { portalApi, fetchApi } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import {
  ArrowLeft,
  Download,
  FileText,
  Home,
  Info,
  MapPin,
  X,
  ArrowRight,
} from "lucide-react";

export default function ValuationDetailPage() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const params = useParams();
  const id = (params?.id as string) || "REF-0003";
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [record, setRecord] = useState<any>(null);

  useEffect(() => {
    fetchApi<{ data: any }>(`/valuation-requests/${id}`)
      .then((res) => {
        if (res?.data) setRecord(res.data);
      })
      .catch(() => {});
  }, [id]);

  const propertyType =
    record?.property_type ||
    (isAr ? "منزل لعائلة واحدة (Einfamilienhaus)" : "Single-family house (Einfamilienhaus)");
  const livingArea = record?.living_area ? `${record.living_area} m²` : "145 m²";
  const plotArea = record?.plot_area ? `${record.plot_area} m²` : "480 m²";
  const reason =
    record?.valuation_reason ||
    (isAr ? "استفسار عن القيمة السوقية (Marktwert)" : "Market value inquiry (Marktwert)");
  const consideringSelling = record
    ? record.considering_selling
      ? isAr
        ? "نعم"
        : "Yes"
      : isAr
      ? "لا"
      : "No"
    : isAr
    ? "نعم"
    : "Yes";
  const timeframe = record?.selling_timeframe || (isAr ? "خلال 6 أشهر" : "In 6 months");
  const address = record?.address || "Lindenstraße 8, 68766 Hockenheim";
  const submittedDate = record?.created_at
    ? new Date(record.created_at).toLocaleDateString("de-DE")
    : "14.10.2026";
  const completedDate = record?.valuation_date
    ? new Date(record.valuation_date).toLocaleDateString("de-DE")
    : "28.10.2026";
  const minVal = record?.estimated_min_value
    ? Number(record.estimated_min_value).toLocaleString("de-DE")
    : "520,000";
  const maxVal = record?.estimated_max_value
    ? Number(record.estimated_max_value).toLocaleString("de-DE")
    : "560,000";
  const estRange =
    record && !record.estimated_min_value && !record.estimated_max_value
      ? isAr
        ? "بانتظار التقييم من فريقنا"
        : "Pending valuation by our team"
      : `€ ${minVal} – € ${maxVal}`;
  const summaryNotes =
    record?.summary_notes ||
    (isAr
      ? "بناءً على موقع ومساحة وحالة عقارك والمبيعات المماثلة الحديثة في هوكنهايم، نقدّر قيمته السوقية ضمن النطاق الموضح أعلاه."
      : "Based on the location, size and condition of your property and recent comparable sales in Hockenheim, we estimate its market value within the range shown above.");
  const adminNotes =
    record?.admin_notes ||
    (isAr
      ? "يؤثر المطبخ والحمام المجددان إيجاباً على القيمة. يسعدنا مناقشة النتيجة معك شخصياً."
      : "The renovated kitchen and bathroom have a positive effect on the value. We would be happy to discuss the result with you in person.");

  const handleDownloadPdf = () => {
    window.open(portalApi.downloadValuationPdfUrl(id), "_blank");
    setIsPdfModalOpen(false);
  };

  return (
    <PortalLayout activeTab="valuation-requests">
      <div className="space-y-8 max-w-5xl">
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
          <span className="text-[#1C1C1C] font-semibold">
            {isAr ? "تفاصيل التقييم" : "Valuation Details"}
          </span>
        </div>

        {/* Header & Back Action (Image 2) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] tracking-tight">
              {isAr ? "تفاصيل طلب التقييم" : "Valuation Request Details"}
            </h1>
            <div className="flex items-center gap-2.5 text-xs">
              <span className="font-bold text-[#1C1C1C]">{id}</span>
              <span>·</span>
              <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#16A34A] font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]" />
                <span>{isAr ? "النتيجة متاحة" : "Result available"}</span>
              </span>
              <span className="text-[#8E8B85]">
                {isAr ? `تم التقديم ${submittedDate}` : `Submitted ${submittedDate}`}
              </span>
            </div>
          </div>

          <Link
            href="/account/valuation-requests"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#1C1C1C] hover:bg-[#F8F7F5] text-xs font-semibold text-[#1C1C1C] transition-colors self-start sm:self-auto shrink-0"
          >
            <span>{isAr ? "العودة إلى طلبات التقييم" : "Back to My Valuation Requests"}</span>
            <ArrowLeft size={14} className="rotate-180" />
          </Link>
        </div>

        {/* Notice Info Box (Image 2) */}
        <div className="p-4 rounded-xl bg-white border border-[#E5E3E0] flex items-center gap-3">
          <Info size={18} className="text-[#3B82F6] shrink-0" />
          <p className="text-xs text-neutral-600">
            {isAr
              ? "هذه هي معلومات العقار التي قمت بتقديمها. يعني \"غير منطبق\" أن الحقل لا ينطبق على هذا العقار."
              : "This is the property information you submitted. \u201cNot applicable\u201d means the field does not apply to this property."}
          </p>
        </div>

        {/* Two-Column Grid: Left Property Info + Right Result Card */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Left Column (lg:col-span-2) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Property Overview Card */}
            <div className="rounded-2xl bg-white border border-[#E5E3E0] p-6 sm:p-7 space-y-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#FFF1F1] text-[#D10101] flex items-center justify-center">
                    <Home size={16} />
                  </div>
                  <h3 className="text-base font-bold text-[#1C1C1C]">
                    {isAr ? "نظرة عامة على العقار" : "Property Overview"}
                  </h3>
                </div>
                <span className="text-[11px] text-[#8E8B85] font-mono">
                  {isAr
                    ? `تم التقديم في ${submittedDate} · للعرض فقط`
                    : `Submitted on ${submittedDate} · read-only`}
                </span>
              </div>

              <div className="divide-y divide-[#E5E3E0]/60 text-xs">
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">{isAr ? "نوع العقار" : "Property type"}</span>
                  <span className="font-semibold text-[#1C1C1C]">{propertyType}</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">{isAr ? "مساحة المعيشة" : "Living area"}</span>
                  <span className="font-medium text-[#1C1C1C]">{livingArea}</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">{isAr ? "مساحة الأرض" : "Plot area"}</span>
                  <span className="font-medium text-[#1C1C1C]">{plotArea}</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">
                    {isAr ? "سبب التقييم" : "Reason for the valuation"}
                  </span>
                  <span className="font-medium text-[#1C1C1C]">{reason}</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">
                    {isAr ? "هل تفكر في البيع" : "Considering selling"}
                  </span>
                  <span className="font-medium text-[#1C1C1C]">{consideringSelling}</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">
                    {isAr ? "الإطار الزمني المتوقع للبيع" : "Expected selling timeframe"}
                  </span>
                  <span className="font-medium text-[#1C1C1C]">{timeframe}</span>
                </div>
              </div>
            </div>

            {/* Property Location Card */}
            <div className="rounded-2xl bg-white border border-[#E5E3E0] p-6 sm:p-7 space-y-4 shadow-sm">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#FFF1F1] text-[#D10101] flex items-center justify-center">
                  <MapPin size={16} />
                </div>
                <h3 className="text-base font-bold text-[#1C1C1C]">
                  {isAr ? "موقع العقار" : "Property Location"}
                </h3>
              </div>

              <div className="divide-y divide-[#E5E3E0]/60 text-xs">
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">{isAr ? "عنوان العقار" : "Property address"}</span>
                  <span className="font-semibold text-[#1C1C1C]">{address}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: VALUATION RESULT Card (Image 2) */}
          <div className="rounded-2xl bg-white border-2 border-[#D10101]/30 p-6 space-y-5 shadow-sm">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#D10101] block">
              {isAr ? "نتيجة التقييم" : "VALUATION RESULT"}
            </span>

            <div className="space-y-1">
              <span className="text-xs text-[#8E8B85] block">
                {isAr ? "القيمة السوقية التقديرية" : "Estimated market value"}
              </span>
              <span className="text-2xl sm:text-3xl font-extrabold text-[#1C1C1C] tracking-tight">
                {estRange}
              </span>
            </div>

            <div className="divide-y divide-neutral-100 text-xs pt-1">
              <div className="py-2 flex justify-between">
                <span className="text-[#8E8B85]">{isAr ? "تاريخ الإنجاز" : "Completed on"}</span>
                <span className="font-medium text-[#1C1C1C]">{completedDate}</span>
              </div>
              <div className="py-2 flex justify-between">
                <span className="text-[#8E8B85]">{isAr ? "مرجع التقييم" : "Valuation reference"}</span>
                <span className="font-medium text-[#1C1C1C]">{id}</span>
              </div>
            </div>

            <p className="text-xs text-neutral-600 leading-relaxed pt-2">
              {summaryNotes}
            </p>

            <div className="p-3.5 rounded-xl bg-[#F8F7F5] border border-[#E5E3E0]/60 space-y-1.5 text-xs">
              <span className="font-bold text-[#1C1C1C] block">
                {isAr ? "ملاحظات من فريقنا" : "Notes from our team"}
              </span>
              <p className="text-neutral-600 leading-relaxed">
                {adminNotes}
              </p>
            </div>

            {/* Actions */}
            <div className="space-y-2.5 pt-2">
              <Link
                href={`/account/valuation-requests/${id}/result`}
                className="w-full h-11 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-xs font-bold transition-all shadow-sm active:scale-95 flex items-center justify-center gap-1.5"
              >
                <span>{isAr ? "عرض نتيجة التقييم" : "View Valuation Result"}</span>
                <ArrowRight size={14} />
              </Link>

              <button
                type="button"
                onClick={() => setIsPdfModalOpen(true)}
                className="w-full h-11 rounded-full border border-[#1C1C1C] hover:bg-[#F8F7F5] text-[#1C1C1C] text-xs font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{isAr ? "تحميل تقرير PDF" : "Download PDF Report"}</span>
                <Download size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Modal: Your PDF report is ready (Image 2) */}
        {isPdfModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl relative animate-in zoom-in-95 duration-200">
              <button
                type="button"
                onClick={() => setIsPdfModalOpen(false)}
                className="absolute top-5 right-5 p-2 rounded-full text-neutral-400 hover:text-[#1C1C1C] hover:bg-neutral-100 transition-colors"
                aria-label={isAr ? "إغلاق" : "Close"}
              >
                <X size={18} />
              </button>

              <div className="flex flex-col items-center text-center space-y-3">
                <div className="w-14 h-14 rounded-2xl bg-[#FFF1F1] text-[#D10101] flex items-center justify-center shadow-inner">
                  <FileText size={28} />
                </div>
                <h3 className="text-xl font-bold text-[#1C1C1C]">
                  {isAr ? "تقرير PDF الخاص بك جاهز" : "Your PDF report is ready"}
                </h3>
                <p className="text-xs text-[#6E6B68] max-w-xs leading-relaxed">
                  {isAr
                    ? "يحتوي ملف PDF على نفس نتيجة التقييم المعروضة في بوابة العملاء الخاصة بك."
                    : "The PDF contains the same valuation result shown in your Client Portal."}
                </p>
              </div>

              {/* PDF Document Pill (Image 2) */}
              <div className="p-4 rounded-2xl bg-[#F8F7F5] border border-[#E5E3E0] flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white border border-[#E5E3E0] text-[#D10101] flex items-center justify-center shadow-sm shrink-0">
                  <FileText size={20} />
                </div>
                <div className="text-left flex-1 min-w-0">
                  <span className="font-bold text-xs text-[#1C1C1C] block truncate">
                    valuation-report-{id}.pdf
                  </span>
                  <span className="text-[11px] text-[#8E8B85]">PDF · 1.2 MB</span>
                </div>
              </div>

              {/* Modal Buttons */}
              <div className="space-y-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="w-full h-12 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-xs font-bold transition-all shadow-md active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>{isAr ? "تحميل ملف PDF" : "Download PDF"}</span>
                  <Download size={15} />
                </button>

                <button
                  type="button"
                  onClick={() => setIsPdfModalOpen(false)}
                  className="w-full h-11 rounded-full border border-[#E5E3E0] hover:bg-[#F8F7F5] text-[#1C1C1C] text-xs font-semibold transition-colors cursor-pointer"
                >
                  {isAr ? "إغلاق" : "Close"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </PortalLayout>
  );
}
