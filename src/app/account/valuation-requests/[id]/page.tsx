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
  const { tr } = useLanguage();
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
    tr(
      "Einfamilienhaus",
      "Single-family house (Einfamilienhaus)",
      "منزل لعائلة واحدة (Einfamilienhaus)"
    );
  const livingArea = record?.living_area ? `${record.living_area} m²` : "145 m²";
  const plotArea = record?.plot_area ? `${record.plot_area} m²` : "480 m²";
  const reason =
    record?.valuation_reason ||
    tr(
      "Marktwertermittlung",
      "Market value inquiry (Marktwert)",
      "استفسار عن القيمة السوقية (Marktwert)"
    );
  const consideringSelling = record
    ? record.considering_selling
      ? tr("Ja", "Yes", "نعم")
      : tr("Nein", "No", "لا")
    : tr("Ja", "Yes", "نعم");
  const timeframe =
    record?.selling_timeframe || tr("In 6 Monaten", "In 6 months", "خلال 6 أشهر");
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
      ? tr(
          "Bewertung durch unser Team ausstehend",
          "Pending valuation by our team",
          "بانتظار التقييم من فريقنا"
        )
      : `€ ${minVal} – € ${maxVal}`;
  const summaryNotes =
    record?.summary_notes ||
    tr(
      "Basierend auf Lage, Größe und Zustand Ihrer Immobilie sowie aktuellen Vergleichsverkäufen in Hockenheim schätzen wir den Marktwert innerhalb der oben genannten Spanne.",
      "Based on the location, size and condition of your property and recent comparable sales in Hockenheim, we estimate its market value within the range shown above.",
      "بناءً على موقع ومساحة وحالة عقارك والمبيعات المماثلة الحديثة في هوكنهايم، نقدّر قيمته السوقية ضمن النطاق الموضح أعلاه."
    );
  const adminNotes =
    record?.admin_notes ||
    tr(
      "Die renovierte Küche und das modernisierte Badezimmer wirken sich positiv auf den Wert aus. Gerne besprechen wir das Ergebnis persönlich mit Ihnen.",
      "The renovated kitchen and bathroom have a positive effect on the value. We would be happy to discuss the result with you in person.",
      "يؤثر المطبخ والحمام المجددان إيجاباً على القيمة. يسعدنا مناقشة النتيجة معك شخصياً."
    );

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
            {tr("Kundenportal", "Client Portal", "بوابة العملاء")}
          </Link>
          <span>&gt;</span>
          <Link href="/account/valuation-requests" className="hover:text-[#1C1C1C]">
            {tr("Meine Bewertungsanfragen", "My Valuation Requests", "طلبات التقييم الخاصة بي")}
          </Link>
          <span>&gt;</span>
          <span className="text-[#1C1C1C] font-semibold">
            {tr("Bewertungsdetails", "Valuation Details", "تفاصيل التقييم")}
          </span>
        </div>

        {/* Header & Back Action (Image 2) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] tracking-tight">
              {tr("Details zur Bewertungsanfrage", "Valuation Request Details", "تفاصيل طلب التقييم")}
            </h1>
            <div className="flex items-center gap-2.5 text-xs">
              <span className="font-bold text-[#1C1C1C]">{id}</span>
              <span>·</span>
              <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#16A34A] font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]" />
                <span>{tr("Ergebnis verfügbar", "Result available", "النتيجة متاحة")}</span>
              </span>
              <span className="text-[#8E8B85]">
                {tr(
                  `Eingereicht am ${submittedDate}`,
                  `Submitted ${submittedDate}`,
                  `تم التقديم ${submittedDate}`
                )}
              </span>
            </div>
          </div>

          <Link
            href="/account/valuation-requests"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#1C1C1C] hover:bg-[#F8F7F5] text-xs font-semibold text-[#1C1C1C] transition-colors self-start sm:self-auto shrink-0"
          >
            <span>
              {tr(
                "Zurück zu meinen Bewertungsanfragen",
                "Back to My Valuation Requests",
                "العودة إلى طلبات التقييم"
              )}
            </span>
            <ArrowLeft size={14} className="rotate-180" />
          </Link>
        </div>

        {/* Notice Info Box (Image 2) */}
        <div className="p-4 rounded-xl bg-white border border-[#E5E3E0] flex items-center gap-3">
          <Info size={18} className="text-[#3B82F6] shrink-0" />
          <p className="text-xs text-neutral-600">
            {tr(
              "Dies sind die von Ihnen übermittelten Immobiliendaten. „Nicht zutreffend“ bedeutet, dass das Feld für diese Immobilie nicht relevant ist.",
              "This is the property information you submitted. \u201cNot applicable\u201d means the field does not apply to this property.",
              "هذه هي معلومات العقار التي قمت بتقديمها. يعني \"غير منطبق\" أن الحقل لا ينطبق على هذا العقار."
            )}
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
                    {tr("Immobilienübersicht", "Property Overview", "نظرة عامة على العقار")}
                  </h3>
                </div>
                <span className="text-[11px] text-[#8E8B85] font-mono">
                  {tr(
                    `Eingereicht am ${submittedDate} · schreibgeschützt`,
                    `Submitted on ${submittedDate} · read-only`,
                    `تم التقديم في ${submittedDate} · للعرض فقط`
                  )}
                </span>
              </div>

              <div className="divide-y divide-[#E5E3E0]/60 text-xs">
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">{tr("Immobilientyp", "Property type", "نوع العقار")}</span>
                  <span className="font-semibold text-[#1C1C1C]">{propertyType}</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">{tr("Wohnfläche", "Living area", "مساحة المعيشة")}</span>
                  <span className="font-medium text-[#1C1C1C]">{livingArea}</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">{tr("Grundstücksfläche", "Plot area", "مساحة الأرض")}</span>
                  <span className="font-medium text-[#1C1C1C]">{plotArea}</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">
                    {tr("Grund der Bewertung", "Reason for the valuation", "سبب التقييم")}
                  </span>
                  <span className="font-medium text-[#1C1C1C]">{reason}</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">
                    {tr("Verkaufsabsicht", "Considering selling", "هل تفكر في البيع")}
                  </span>
                  <span className="font-medium text-[#1C1C1C]">{consideringSelling}</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">
                    {tr("Geplanter Verkaufszeitraum", "Expected selling timeframe", "الإطار الزمني المتوقع للبيع")}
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
                  {tr("Standort der Immobilie", "Property Location", "موقع العقار")}
                </h3>
              </div>

              <div className="divide-y divide-[#E5E3E0]/60 text-xs">
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">{tr("Immobilienadresse", "Property address", "عنوان العقار")}</span>
                  <span className="font-semibold text-[#1C1C1C]">{address}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: VALUATION RESULT Card (Image 2) */}
          <div className="rounded-2xl bg-white border-2 border-[#D10101]/30 p-6 space-y-5 shadow-sm">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#D10101] block">
              {tr("BEWERTUNGSERGEBNIS", "VALUATION RESULT", "نتيجة التقييم")}
            </span>

            <div className="space-y-1">
              <span className="text-xs text-[#8E8B85] block">
                {tr("Geschätzter Marktwert", "Estimated market value", "القيمة السوقية التقديرية")}
              </span>
              <span className="text-2xl sm:text-3xl font-extrabold text-[#1C1C1C] tracking-tight">
                {estRange}
              </span>
            </div>

            <div className="divide-y divide-neutral-100 text-xs pt-1">
              <div className="py-2 flex justify-between">
                <span className="text-[#8E8B85]">{tr("Abgeschlossen am", "Completed on", "تاريخ الإنجاز")}</span>
                <span className="font-medium text-[#1C1C1C]">{completedDate}</span>
              </div>
              <div className="py-2 flex justify-between">
                <span className="text-[#8E8B85]">{tr("Bewertungsreferenz", "Valuation reference", "مرجع التقييم")}</span>
                <span className="font-medium text-[#1C1C1C]">{id}</span>
              </div>
            </div>

            <p className="text-xs text-neutral-600 leading-relaxed pt-2">
              {summaryNotes}
            </p>

            <div className="p-3.5 rounded-xl bg-[#F8F7F5] border border-[#E5E3E0]/60 space-y-1.5 text-xs">
              <span className="font-bold text-[#1C1C1C] block">
                {tr("Hinweise von unserem Team", "Notes from our team", "ملاحظات من فريقنا")}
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
                <span>{tr("Bewertungsergebnis ansehen", "View Valuation Result", "عرض نتيجة التقييم")}</span>
                <ArrowRight size={14} />
              </Link>

              <button
                type="button"
                onClick={() => setIsPdfModalOpen(true)}
                className="w-full h-11 rounded-full border border-[#1C1C1C] hover:bg-[#F8F7F5] text-[#1C1C1C] text-xs font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{tr("PDF-Bericht herunterladen", "Download PDF Report", "تحميل تقرير PDF")}</span>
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
                aria-label={tr("Schließen", "Close", "إغلاق")}
              >
                <X size={18} />
              </button>

              <div className="flex flex-col items-center text-center space-y-3">
                <div className="w-14 h-14 rounded-2xl bg-[#FFF1F1] text-[#D10101] flex items-center justify-center shadow-inner">
                  <FileText size={28} />
                </div>
                <h3 className="text-xl font-bold text-[#1C1C1C]">
                  {tr("Ihr PDF-Bericht ist bereit", "Your PDF report is ready", "تقرير PDF الخاص بك جاهز")}
                </h3>
                <p className="text-xs text-[#6E6B68] max-w-xs leading-relaxed">
                  {tr(
                    "Das PDF enthält dasselbe Bewertungsergebnis, das in Ihrem Kundenportal angezeigt wird.",
                    "The PDF contains the same valuation result shown in your Client Portal.",
                    "يحتوي ملف PDF على نفس نتيجة التقييم المعروضة في بوابة العملاء الخاصة بك."
                  )}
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
                  <span>{tr("PDF herunterladen", "Download PDF", "تحميل ملف PDF")}</span>
                  <Download size={15} />
                </button>

                <button
                  type="button"
                  onClick={() => setIsPdfModalOpen(false)}
                  className="w-full h-11 rounded-full border border-[#E5E3E0] hover:bg-[#F8F7F5] text-[#1C1C1C] text-xs font-semibold transition-colors cursor-pointer"
                >
                  {tr("Schließen", "Close", "إغلاق")}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </PortalLayout>
  );
}
