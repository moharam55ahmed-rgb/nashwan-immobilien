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
  const { tr } = useLanguage();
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
    tr(
      "Einfamilienhaus",
      "Single-family house (Einfamilienhaus)",
      "منزل لعائلة واحدة (Einfamilienhaus)"
    );
  const address = data?.property_summary?.address || "Lindenstraße 8, 68766 Hockenheim";
  const livingArea = data?.property_summary?.living_area || "145 m²";
  const plotArea = data?.property_summary?.plot_area || "480 m²";
  const yearBuilt = data?.property_summary?.year_built || "1998";
  const formattedRange = data?.valuation_result?.formatted_range || "€ 520,000 – € 560,000";
  const completedOn = data?.valuation_result?.completed_on || "28.10.2026";
  const summaryText =
    data?.summary ||
    tr(
      "Basierend auf Lage, Größe und Zustand Ihrer Immobilie sowie aktuellen Vergleichsverkäufen in Hockenheim schätzen wir den Marktwert innerhalb der oben genannten Spanne.",
      "Based on the location, size and condition of your property and recent comparable sales in Hockenheim, we estimate its market value within the range shown above.",
      "بناءً على موقع ومساحة وحالة عقارك والمبيعات المماثلة الحديثة في هوكنهايم، نقدّر قيمته السوقية ضمن النطاق الموضح أعلاه."
    );
  const brokerNotes =
    data?.broker_notes ||
    tr(
      "Die renovierte Küche und das modernisierte Badezimmer wirken sich positiv auf den Wert aus. Gerne besprechen wir das Ergebnis persönlich mit Ihnen.",
      "The renovated kitchen and bathroom have a positive effect on the value. We would be happy to discuss the result with you in person.",
      "يؤثر المطبخ والحمام المجددان إيجاباً على القيمة. يسعدنا مناقشة النتيجة معك شخصياً."
    );
  const details = data?.relevant_details || {
    rooms: "5",
    bathrooms: "2",
    floors: "2",
    condition: tr("Gepflegt", "Well maintained", "بحالة جيدة جداً"),
    usage: tr("Vermietet", "Rented (Vermietung)", "مؤجّر (Vermietung)"),
    reason: tr(
      "Marktwertermittlung",
      "Market value inquiry (Marktwert)",
      "استفسار عن القيمة السوقية (Marktwert)"
    ),
    basement: tr("Ja", "Yes", "نعم"),
    garage: tr("Ja", "Yes", "نعم"),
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
            {tr("Kundenportal", "Client Portal", "بوابة العملاء")}
          </Link>
          <span>&gt;</span>
          <Link href="/account/valuation-requests" className="hover:text-[#1C1C1C]">
            {tr("Meine Bewertungsanfragen", "My Valuation Requests", "طلبات التقييم الخاصة بي")}
          </Link>
          <span>&gt;</span>
          <Link href={`/account/valuation-requests/${id}`} className="hover:text-[#1C1C1C]">
            {tr("Bewertungsdetails", "Valuation Details", "تفاصيل التقييم")}
          </Link>
          <span>&gt;</span>
          <span className="text-[#1C1C1C] font-semibold">
            {tr("Bewertungsergebnis", "Valuation Result", "نتيجة التقييم")}
          </span>
        </div>

        {/* Top Header & Actions (Image 4) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] tracking-tight">
              {tr("Bewertungsergebnis", "Valuation Result", "نتيجة التقييم")}
            </h1>
            <p className="text-xs text-[#6E6B68] mt-1">
              {tr(
                `${id} · Derselbe Bericht ist auch als PDF verfügbar.`,
                `${id} · The same report is available as a PDF.`,
                `${id} · نفس التقرير متاح بصيغة PDF.`
              )}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href={`/account/valuation-requests/${id}`}
              className="px-5 h-11 rounded-full border border-[#1C1C1C] hover:bg-[#F8F7F5] text-xs font-semibold text-[#1C1C1C] transition-colors flex items-center gap-2"
            >
              <span>{tr("Zurück zu den Bewertungsdetails", "Back to Valuation Details", "العودة إلى تفاصيل التقييم")}</span>
            </Link>

            <button
              type="button"
              onClick={handleDownloadPdf}
              className="px-6 h-11 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-xs font-bold transition-all shadow-sm active:scale-95 flex items-center gap-2 cursor-pointer"
            >
              <span>{tr("PDF-Bericht herunterladen", "Download PDF Report", "تحميل تقرير PDF")}</span>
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
                {tr("IMMOBILIENBEWERTUNGSBERICHT", "PROPERTY VALUATION REPORT", "تقرير التقييم العقاري")}
              </span>
              <span className="text-xs text-[#8E8B85] block">
                {tr(`Berichtsdatum ${reportDate}`, `Report date ${reportDate}`, `تاريخ التقرير ${reportDate}`)}
              </span>
              <span className="text-xs font-medium text-[#1C1C1C] block">
                {tr(`Bewertungsreferenz ${id}`, `Valuation reference ${id}`, `مرجع التقييم ${id}`)}
              </span>
            </div>
          </div>

          {/* Property Summary Section with Image */}
          <div className="flex flex-col sm:flex-row items-start gap-6">
            <div className="relative w-full sm:w-56 h-36 rounded-2xl overflow-hidden bg-neutral-100 shrink-0">
              <Image
                src="/images/hero-main.png"
                alt={tr("Immobilienübersicht", "Property Summary", "ملخص العقار")}
                fill
                className="object-cover"
              />
            </div>

            <div className="space-y-2 flex-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#8E8B85] block">
                {tr("IMMOBILIENÜBERSICHT", "PROPERTY SUMMARY", "ملخص العقار")}
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-[#1C1C1C]">
                {propType}
              </h2>
              <p className="text-xs text-[#6E6B68]">
                {address}
              </p>
              <div className="flex items-center gap-2 text-xs text-[#8E8B85] pt-1">
                <span>
                  {tr(`Wohnfläche ${livingArea}`, `Living area ${livingArea}`, `مساحة المعيشة ${livingArea}`)}
                </span>
                <span>·</span>
                <span>
                  {tr(`Grundstücksfläche ${plotArea}`, `Plot area ${plotArea}`, `مساحة الأرض ${plotArea}`)}
                </span>
                <span>·</span>
                <span>
                  {tr(`Baujahr ${yearBuilt}`, `Year built ${yearBuilt}`, `سنة البناء ${yearBuilt}`)}
                </span>
              </div>
            </div>
          </div>

          {/* Gray Container: VALUATION RESULT */}
          <div className="p-6 sm:p-8 rounded-2xl bg-[#F8F7F5] border border-[#E5E3E0]/70 space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#D10101] block">
              {tr("BEWERTUNGSERGEBNIS", "VALUATION RESULT", "نتيجة التقييم")}
            </span>
            <span className="text-xs text-[#8E8B85] block">
              {tr("Geschätzter Marktwert", "Estimated market value", "القيمة السوقية التقديرية")}
            </span>
            <div className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#1C1C1C] tracking-tight py-1">
              {formattedRange}
            </div>
            <span className="text-xs text-[#8E8B85] block">
              {tr(`Abgeschlossen am ${completedOn}`, `Completed on ${completedOn}`, `تاريخ الإنجاز ${completedOn}`)}
            </span>
          </div>

          {/* Summary Text */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-[#1C1C1C]">
              {tr("Zusammenfassung", "Summary", "الملخص")}
            </h3>
            <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
              {summaryText}
            </p>
          </div>

          {/* Relevant Property Details (2-Column Grid in Image 4) */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-[#1C1C1C]">
              {tr("Relevante Immobiliendetails", "Relevant property details", "تفاصيل العقار ذات الصلة")}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 divide-y sm:divide-y-0 divide-[#E5E3E0]/60 text-xs">
              <div className="divide-y divide-[#E5E3E0]/60">
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">{tr("Zimmer", "Rooms", "الغرف")}</span>
                  <span className="font-medium text-[#1C1C1C]">{details.rooms}</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">{tr("Etagen", "Floors", "الطوابق")}</span>
                  <span className="font-medium text-[#1C1C1C]">{details.floors}</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">{tr("Nutzung", "Usage", "الاستخدام")}</span>
                  <span className="font-medium text-[#1C1C1C]">{details.usage}</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">{tr("Keller", "Basement", "قبو")}</span>
                  <span className="font-medium text-[#1C1C1C]">{details.basement}</span>
                </div>
              </div>

              <div className="divide-y divide-[#E5E3E0]/60">
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">{tr("Badezimmer", "Bathrooms", "الحمامات")}</span>
                  <span className="font-medium text-[#1C1C1C]">{details.bathrooms}</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">{tr("Gesamtzustand", "Overall condition", "الحالة العامة")}</span>
                  <span className="font-medium text-[#1C1C1C]">{details.condition}</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">
                    {tr("Grund der Bewertung", "Reason for the valuation", "سبب التقييم")}
                  </span>
                  <span className="font-medium text-[#1C1C1C]">{details.reason}</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-[#8E8B85]">{tr("Garage", "Garage", "مرآب (كراج)")}</span>
                  <span className="font-medium text-[#1C1C1C]">{details.garage}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Notes from Nashwan Immobilien */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-[#1C1C1C]">
              {tr("Hinweise von Nashwan Immobilien", "Notes from Nashwan Immobilien", "ملاحظات من Nashwan Immobilien")}
            </h3>
            <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
              {brokerNotes}
            </p>
          </div>

          {/* Document Sheet Footer */}
          <div className="pt-8 border-t border-[#E5E3E0]/70 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#8E8B85]">
            <span>Nashwan Immobilien · Hinter Den Bergen 14A, 68766 Hockenheim</span>
            <span dir="ltr">+49 176 63262176 · info@nashwan-immobilien.de</span>
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}
