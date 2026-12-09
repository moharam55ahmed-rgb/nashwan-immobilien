"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { PortalLayout } from "@/components/portal/PortalLayout";
import { portalApi } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import {
  ArrowLeft,
  Info,
  Home,
  Unlock,
  Lock,
  FileText,
  Download,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Eye,
  ShieldCheck,
} from "lucide-react";

interface ExposeAttachedFile {
  index: number;
  name: string;
  format?: string;
  size?: string;
  url?: string;
  exists?: boolean;
}

interface ExposeDetail {
  id: string;
  ref: string;
  status: "locked" | "signature_pending" | "available";
  title: string;
  title_de?: string | null;
  title_ar?: string | null;
  propertyType: string;
  location: string;
  location_de?: string | null;
  location_ar?: string | null;
  file_name: string;
  file_format: string;
  file_size: string;
  has_uploaded_file: boolean;
  unlocked_on: string;
  signature_name?: string | null;
  commission_confirmed_at?: string | null;
  files?: ExposeAttachedFile[];
}

function ExposeReadyContent() {
  const { lang, tr, isRtl } = useLanguage();
  const searchParams = useSearchParams();
  const exposeId = searchParams.get("id");
  const [expose, setExpose] = useState<ExposeDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloadingIndex, setDownloadingIndex] = useState<number | "single" | null>(null);
  const [downloadedIndex, setDownloadedIndex] = useState<number | "single" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeFileIndex, setActiveFileIndex] = useState<number | undefined>(undefined);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewMime, setPreviewMime] = useState<string>("application/pdf");
  const [previewLoading, setPreviewLoading] = useState(false);

  const attachedFiles: ExposeAttachedFile[] =
    expose && Array.isArray(expose.files) && expose.files.length > 0 ? expose.files : [];

  useEffect(() => {
    if (attachedFiles.length > 0 && activeFileIndex === undefined) {
      setActiveFileIndex(attachedFiles[0].index);
    }
  }, [attachedFiles.length]);

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;

    async function loadPreview() {
      if (!expose || expose.status !== "available") {
        setPreviewUrl(null);
        return;
      }
      setPreviewLoading(true);
      try {
        const token = typeof window !== "undefined" ? localStorage.getItem("nashwan_token") : null;
        const baseDownloadUrl = portalApi.downloadExposeUrl(
          expose.id,
          attachedFiles.length > 0 ? activeFileIndex ?? attachedFiles[0].index : undefined
        );
        const separator = baseDownloadUrl.includes("?") ? "&" : "?";
        const res = await fetch(`${baseDownloadUrl}${separator}inline=1`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!res.ok) {
          setPreviewUrl(null);
          return;
        }
        const mime = res.headers.get("Content-Type") || "application/pdf";
        const blob = await res.blob();
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setPreviewMime(mime);
        setPreviewUrl(objectUrl);
      } catch {
        setPreviewUrl(null);
      } finally {
        if (active) setPreviewLoading(false);
      }
    }

    loadPreview();

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [expose?.id, expose?.status, activeFileIndex, attachedFiles.length]);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      try {
        if (exposeId) {
          const res = await portalApi.getMyExposeById(exposeId);
          if (res?.data) {
            setExpose(res.data);
            return;
          }
        }
        // Fallback: load first available exposé for this user
        const list = await portalApi.getMyExposes();
        const first = list?.data?.find((e: any) => e.status === "available") || list?.data?.[0];
        if (first?.id) {
          const res = await portalApi.getMyExposeById(first.id);
          if (res?.data) setExpose(res.data);
        }
      } catch (err: any) {
        setError(
          err?.message ||
            tr(
              "Exposé-Details konnten nicht geladen werden.",
              "Could not load exposé details.",
              "تعذّر تحميل تفاصيل الملف التعريفي."
            )
        );
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [exposeId]);

  const handleDownload = async (fileIndex?: number, defaultFilename?: string) => {
    if (!expose || expose.status !== "available") return;
    const key = typeof fileIndex === "number" ? fileIndex : "single";
    setDownloadingIndex(key);
    setError(null);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("nashwan_token") : null;
      const res = await fetch(portalApi.downloadExposeUrl(expose.id, fileIndex), {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(
          errJson.message ||
            tr(
              "Der Download ist für dieses Exposé nicht autorisiert.",
              "Download is not authorized for this exposé.",
              "التحميل غير مصرّح به لهذا الملف التعريفي."
            )
        );
      }
      const blob = await res.blob();
      const disp = res.headers.get("Content-Disposition") || "";
      const match = disp.match(/filename="?([^"]+)"?/i);
      const filename =
        match?.[1] || defaultFilename || expose.file_name || `Expose-${expose.ref}.pdf`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setDownloadedIndex(key);
    } catch (err: any) {
      setError(
        err?.message ||
          tr("Exposé konnte nicht heruntergeladen werden.", "Failed to download exposé.", "فشل تحميل الملف التعريفي.")
      );
    } finally {
      setDownloadingIndex(null);
    }
  };

  const localizedTitle = expose
    ? lang === "ar"
      ? expose.title_ar || expose.title
      : lang === "de"
      ? expose.title_de || expose.title
      : expose.title
    : "";

  const localizedLocation = expose
    ? lang === "ar"
      ? expose.location_ar || expose.location
      : lang === "de"
      ? expose.location_de || expose.location
      : expose.location
    : "";

  const activeFile =
    attachedFiles.find((f) => f.index === activeFileIndex) || attachedFiles[0] || null;
  const activeFileName = activeFile?.name || expose?.file_name || "";

  return (
    <PortalLayout activeTab="exposes">
      <div className="space-y-8 max-w-5xl">
        {/* Breadcrumbs */}
        <div className="text-xs font-medium text-[#8E8B85] flex items-center gap-2">
          <Link href="/account/overview" className="hover:text-[#1C1C1C]">
            {tr("Kundenportal", "Client Portal", "بوابة العملاء")}
          </Link>
          <span>&gt;</span>
          <Link href="/account/exposes" className="hover:text-[#1C1C1C]">
            {tr("Meine Exposés", "My Property Exposés", "ملفات العقارات الخاصة بي")}
          </Link>
          <span>&gt;</span>
          <span className="text-[#1C1C1C] font-semibold">
            {tr("Exposé-Datei", "Exposé File", "الملف التعريفي")}
          </span>
        </div>

        {/* Header & Back Action */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] tracking-tight">
              {expose?.status === "available"
                ? tr("Exposé-Unterlagen bereit", "Exposé Files Ready", "ملفات العقار جاهزة")
                : tr("Zugriff auf Immobilien-Exposé", "Property Exposé Access", "الوصول إلى الملف التعريفي للعقار")}
            </h1>
            <p className="text-sm text-[#6E6B68] mt-1">
              {expose?.status === "available"
                ? tr(
                    "Ihr Exposé für die ausgewählte Immobilie wurde freigegeben und steht zum Download bereit.",
                    "Your exposé for the selected property has been approved and is ready to download.",
                    "تمت الموافقة على الملف التعريفي للعقار المحدد وهو جاهز للتحميل."
                  )
                : tr(
                    "Der Download von Exposés erfordert eine ausdrückliche Freigabe durch Nashwan Immobilien.",
                    "Exposé downloads require explicit approval from Nashwan Immobilien.",
                    "يتطلب تحميل الملفات التعريفية موافقة صريحة من Nashwan Immobilien."
                  )}
            </p>
          </div>

          <Link
            href="/account/exposes"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#1C1C1C] hover:bg-[#F8F7F5] text-xs font-semibold text-[#1C1C1C] transition-colors self-start sm:self-auto shrink-0"
          >
            <ArrowLeft size={14} className={isRtl ? "rotate-180" : ""} />
            <span>{tr("Zurück zu meinen Exposés", "Back to My Property Exposés", "العودة إلى ملفات العقارات")}</span>
          </Link>
        </div>

        {loading ? (
          <div className="p-10 rounded-2xl bg-white border border-[#E5E3E0] text-center text-sm text-[#8E8B85]">
            {tr(
              "Exposé-Dateiinformationen werden geladen...",
              "Loading exposé file information...",
              "جارٍ تحميل معلومات الملف التعريفي..."
            )}
          </div>
        ) : !expose ? (
          <div className="p-10 rounded-2xl bg-white border border-[#E5E3E0] text-center space-y-3">
            <p className="text-sm font-semibold text-[#1C1C1C]">
              {tr("Exposé nicht gefunden", "Exposé not found", "لم يتم العثور على الملف التعريفي")}
            </p>
            <p className="text-xs text-[#6E6B68]">
              {tr(
                "Bitte wählen Sie ein Exposé aus Ihrer Liste „Meine Exposés“ aus.",
                "Please select an exposé from your My Property Exposés list.",
                "يرجى اختيار ملف تعريفي من قائمة ملفات العقارات الخاصة بك."
              )}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {/* Main Card */}
            <div className="lg:col-span-2 rounded-2xl bg-white border border-[#E5E3E0] p-6 sm:p-8 space-y-6 shadow-sm">
              {/* Selected Property Header */}
              <div className="flex items-start justify-between pb-6 border-b border-[#E5E3E0]/70 gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-[#FFF1F1] text-[#D10101] flex items-center justify-center shrink-0">
                    <Home size={22} />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#D10101] block">
                      {tr("AUSGEWÄHLTE IMMOBILIE", "SELECTED PROPERTY", "العقار المحدد")}
                    </span>
                    <h3 className="text-lg font-bold text-[#1C1C1C] truncate">{localizedTitle}</h3>
                    <span className="text-xs text-[#8E8B85] block truncate">
                      {expose.ref} · {expose.propertyType} · {localizedLocation}
                    </span>
                  </div>
                </div>

                {expose.status === "available" ? (
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#16A34A]/30 bg-[#DCFCE7]/50 text-[#16A34A] text-xs font-semibold shrink-0">
                    <Unlock size={13} />
                    <span>{tr("Verfügbar", "Available", "متاح")}</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full border border-amber-300 bg-amber-50 text-amber-800 text-xs font-semibold shrink-0">
                    <Lock size={13} />
                    <span>{tr("Freigabe ausstehend", "Awaiting Approval", "بانتظار الموافقة")}</span>
                  </div>
                )}
              </div>

              {error && (
                <div className="p-3.5 rounded-xl bg-[#FFF1F1] border border-[#D10101]/30 text-xs text-[#D10101] flex items-center gap-2">
                  <AlertCircle size={16} />
                  <span>{error}</span>
                </div>
              )}

              {expose.status !== "available" ? (
                <div className="p-6 rounded-2xl bg-[#F8F7F5] border border-[#E5E3E0] text-center space-y-3">
                  <Lock size={28} className="mx-auto text-[#D10101]" />
                  <h4 className="text-base font-bold text-[#1C1C1C]">
                    {tr("Exposé gesperrt", "Exposé Locked", "الملف التعريفي مغلق")}
                  </h4>
                  <p className="text-xs text-[#6E6B68] max-w-md mx-auto leading-relaxed">
                    {tr(
                      "Sie haben noch keine Download-Berechtigung für dieses Exposé. Sobald unser Büro Ihre Anfrage geprüft und freigegeben hat, wird die Datei hier automatisch entsperrt.",
                      "You do not have download permission for this exposé yet. Once our office reviews and approves your request, the file will unlock here automatically.",
                      "ليس لديك صلاحية تحميل هذا الملف التعريفي بعد. بمجرد مراجعة مكتبنا لطلبك والموافقة عليه، سيُفتح الملف هنا تلقائياً."
                    )}
                  </p>
                </div>
              ) : (
                <>
                  {/* Attached Files List (Point 25: Multi-file support) */}
                  {attachedFiles.length > 0 ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-bold text-[#1C1C1C]">
                          {tr(
                            `Verfügbare Exposé-Dateien (${attachedFiles.length})`,
                            `Available Exposé Files (${attachedFiles.length})`,
                            `ملفات العرض المتاحة (${attachedFiles.length})`
                          )}
                        </h4>
                        <span className="text-[11px] text-[#8E8B85]">
                          {tr("Freigeschaltet am", "Unlocked on", "تاريخ الإتاحة")}:{" "}
                          <span dir="ltr">{expose.unlocked_on}</span>
                        </span>
                      </div>

                      <div className="space-y-2.5">
                        {attachedFiles.map((file) => {
                          const isPreviewActive = activeFile?.index === file.index;
                          const isDownloading = downloadingIndex === file.index;
                          const isDone = downloadedIndex === file.index;

                          return (
                            <div
                              key={file.index}
                              className={`p-4 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                                isPreviewActive
                                  ? "bg-[#FFF9F9] border-[#D10101]/40"
                                  : "bg-[#F8F7F5] border-[#E5E3E0]/80"
                              }`}
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="w-10 h-10 rounded-lg bg-[#FFF1F1] text-[#D10101] flex items-center justify-center shrink-0">
                                  <FileText size={19} />
                                </div>
                                <div className="min-w-0">
                                  <span className="font-bold text-xs sm:text-sm text-[#1C1C1C] block truncate">
                                    {file.name}
                                  </span>
                                  <span className="text-[11px] text-[#8E8B85] block">
                                    {file.format || "PDF"}
                                    {file.size ? ` · ${file.size}` : ""}
                                  </span>
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => setActiveFileIndex(file.index)}
                                  className={`px-3.5 h-9 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                                    isPreviewActive
                                      ? "bg-[#1C1C1C] text-white"
                                      : "bg-white border border-[#E5E3E0] text-[#1C1C1C] hover:border-[#1C1C1C]"
                                  }`}
                                >
                                  <Eye size={13} />
                                  <span>{tr("Vorschau", "Preview", "معاينة")}</span>
                                </button>

                                <button
                                  type="button"
                                  disabled={isDownloading || file.exists === false}
                                  onClick={() => handleDownload(file.index, file.name)}
                                  className="px-4 h-9 rounded-full bg-[#D10101] hover:bg-[#B50000] disabled:opacity-60 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                                >
                                  <Download size={13} />
                                  <span>
                                    {isDownloading
                                      ? tr("Lädt...", "Downloading...", "جارٍ التحميل...")
                                      : isDone
                                      ? tr("Heruntergeladen", "Downloaded", "تم التحميل")
                                      : tr("Herunterladen", "Download", "تحميل")}
                                  </span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <>
                      {/* Single File Highlight Container (Fallback) */}
                      <div className="p-4 rounded-xl bg-[#F8F7F5] border border-[#E5E3E0]/60 flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-lg bg-[#FFF1F1] text-[#D10101] flex items-center justify-center shrink-0">
                          <FileText size={20} />
                        </div>
                        <div className="min-w-0">
                          <span className="font-bold text-sm text-[#1C1C1C] block truncate">
                            {tr(
                              `Vollständiges Immobilien-Exposé — ${localizedTitle}`,
                              `Full Property Exposé — ${localizedTitle}`,
                              `الملف التعريفي الكامل للعقار — ${localizedTitle}`
                            )}
                          </span>
                          <span className="text-xs text-[#8E8B85] block truncate">
                            {expose.file_name} · {expose.file_format} · {expose.file_size}
                          </span>
                        </div>
                      </div>

                      {/* Real File Information */}
                      <div className="space-y-4 pt-2">
                        <h4 className="text-sm font-bold text-[#1C1C1C]">
                          {tr("Dateiinformationen", "File Information", "معلومات الملف")}
                        </h4>

                        <div className="divide-y divide-[#E5E3E0]/60 text-xs">
                          <div className="py-3 flex justify-between gap-4">
                            <span className="text-[#8E8B85]">{tr("Dateiname", "File name", "اسم الملف")}</span>
                            <span className="font-medium text-[#1C1C1C] truncate">{expose.file_name}</span>
                          </div>
                          <div className="py-3 flex justify-between">
                            <span className="text-[#8E8B85]">{tr("Dateiformat", "File format", "صيغة الملف")}</span>
                            <span className="font-medium text-[#1C1C1C]">{expose.file_format}</span>
                          </div>
                          <div className="py-3 flex justify-between">
                            <span className="text-[#8E8B85]">{tr("Dateigröße", "File size", "حجم الملف")}</span>
                            <span className="font-medium text-[#1C1C1C]">{expose.file_size}</span>
                          </div>
                          <div className="py-3 flex justify-between">
                            <span className="text-[#8E8B85]">
                              {tr("Freigeschaltet am", "Made available on", "تاريخ الإتاحة")}
                            </span>
                            <span className="font-medium text-[#1C1C1C]" dir="ltr">
                              {expose.unlocked_on}
                            </span>
                          </div>
                          <div className="py-3 flex justify-between">
                            <span className="text-[#8E8B85]">{tr("Zugriff", "Access", "صلاحية الوصول")}</span>
                            <span className="font-medium text-[#1C1C1C]">
                              {tr(
                                "Nur für diese Immobilie freigegeben",
                                "Approved for this property only",
                                "معتمد لهذا العقار فقط"
                              )}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Download & Open Actions */}
                      <div className="pt-4 flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          disabled={downloadingIndex === "single"}
                          onClick={() => handleDownload(undefined, expose.file_name)}
                          className="w-full sm:w-auto px-8 h-12 rounded-full bg-[#D10101] hover:bg-[#B50000] disabled:opacity-60 text-white text-sm font-bold transition-all shadow-md active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                        >
                          <span>
                            {downloadingIndex === "single"
                              ? tr("Wird heruntergeladen...", "Downloading...", "جارٍ التحميل...")
                              : tr("Exposé herunterladen", "Download Exposé", "تحميل الملف التعريفي")}
                          </span>
                          <Download size={16} />
                        </button>

                        {previewUrl && (
                          <a
                            href={previewUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full sm:w-auto px-6 h-12 rounded-full border border-[#1C1C1C] hover:bg-[#F8F7F5] text-[#1C1C1C] text-sm font-semibold transition-all flex items-center justify-center gap-2"
                          >
                            <ExternalLink size={15} />
                            <span>{tr("In neuem Tab öffnen", "Open in New Tab", "فتح في تبويب جديد")}</span>
                          </a>
                        )}

                        {downloadedIndex === "single" && (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#16A34A]">
                            <CheckCircle2 size={15} />
                            <span>{tr("Download gestartet", "Download started", "بدأ التحميل")}</span>
                          </span>
                        )}
                      </div>
                    </>
                  )}

                  {/* Embedded Document Viewer */}
                  <div className="pt-4 space-y-3 border-t border-[#E5E3E0]/70">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-sm font-bold text-[#1C1C1C] flex items-center gap-2">
                        <Eye size={16} className="text-[#D10101]" />
                        <span>{tr("Dokumentvorschau", "Document Preview", "معاينة المستند")}</span>
                      </h4>
                      <div className="flex items-center gap-3">
                        <span className="text-[11px] text-[#8E8B85] truncate max-w-[200px]">
                          {activeFileName}
                        </span>
                        {previewUrl && (
                          <a
                            href={previewUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[11px] font-bold text-[#D10101] hover:underline flex items-center gap-1"
                          >
                            <ExternalLink size={12} />
                            <span>{tr("Neuer Tab", "New Tab", "تبويب جديد")}</span>
                          </a>
                        )}
                      </div>
                    </div>

                    {previewLoading ? (
                      <div className="h-[460px] rounded-xl bg-[#F8F7F5] border border-[#E5E3E0] flex items-center justify-center text-xs text-[#8E8B85]">
                        {tr("Dokumentvorschau wird geladen...", "Loading document preview...", "جارٍ تحميل معاينة المستند...")}
                      </div>
                    ) : previewUrl ? (
                      previewMime.startsWith("image/") ? (
                        <div className="rounded-xl overflow-hidden border border-[#E5E3E0] bg-[#F8F7F5] p-2">
                          <img
                            src={previewUrl}
                            alt={activeFileName}
                            className="w-full max-h-[600px] object-contain mx-auto rounded-lg"
                          />
                        </div>
                      ) : (
                        <iframe
                          src={previewUrl}
                          title={tr(
                            `Exposé-Vorschau — ${localizedTitle}`,
                            `Exposé Preview — ${localizedTitle}`,
                            `معاينة الملف التعريفي — ${localizedTitle}`
                          )}
                          className="w-full h-[560px] rounded-xl border border-[#E5E3E0] bg-[#F8F7F5]"
                        />
                      )
                    ) : (
                      <div className="p-6 rounded-xl bg-[#F8F7F5] border border-[#E5E3E0] text-center text-xs text-[#6E6B68]">
                        {tr(
                          "Eine direkte Vorschau ist für dieses Dateiformat nicht verfügbar. Nutzen Sie die Download-Schaltfläche oben, um die Datei zu öffnen.",
                          "Inline preview is unavailable for this file format. Use the Download button above to open the file.",
                          "المعاينة المباشرة غير متاحة لهذه الصيغة. استخدم زر التحميل أعلاه لفتح الملف."
                        )}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Right Info & Signed Agreement Box */}
            <div className="space-y-4">
              {expose.signature_name && (
                <div className="rounded-2xl bg-white border border-[#16A34A]/30 p-6 space-y-2.5 shadow-sm">
                  <div className="flex items-center gap-2 text-[#16A34A] text-xs font-bold">
                    <ShieldCheck size={16} />
                    <span>
                      {tr(
                        "Vereinbarung bestätigt",
                        "Agreement Confirmed",
                        "تم تأكيد الاتفاقية"
                      )}
                    </span>
                  </div>
                  <div className="text-xs text-[#6E6B68] space-y-1">
                    <div>
                      {tr("Unterzeichnet von:", "Signed by:", "موقّع من قبل:")}{" "}
                      <strong className="text-[#1C1C1C]">{expose.signature_name}</strong>
                    </div>
                    {expose.commission_confirmed_at && (
                      <div>
                        {tr("Bestätigt am:", "Confirmed on:", "تاريخ التأكيد:")}{" "}
                        <span dir="ltr">
                          {new Date(expose.commission_confirmed_at).toLocaleDateString(
                            lang === "ar" ? "ar-EG" : lang === "en" ? "en-GB" : "de-DE"
                          )}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="rounded-2xl bg-white border border-[#E5E3E0] p-6 space-y-3 shadow-sm">
                <div className="flex items-start gap-3">
                  <Info size={18} className="text-[#3B82F6] shrink-0 mt-0.5" />
                  <p className="text-xs text-neutral-600 leading-relaxed">
                    {tr(
                      "Dieses Exposé ist erst nach Freigabe durch Nashwan Immobilien und ausschließlich für diese Immobilie verfügbar. Ihre anderen Immobilien behalten ihren eigenen Freigabe- und Zugriffsstatus.",
                      "This exposé is available for this property only once approved by Nashwan Immobilien. Your other properties keep their own approval and access status.",
                      "هذا الملف التعريفي متاح لهذا العقار فقط بعد موافقة Nashwan Immobilien. تحتفظ العقارات الأخرى بحالة الموافقة والوصول الخاصة بها."
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </PortalLayout>
  );
}

function ExposeReadyFallback() {
  const { tr } = useLanguage();
  return (
    <PortalLayout activeTab="exposes">
      <div className="p-10 text-center text-sm text-[#8E8B85]">
        {tr("Exposé wird geladen...", "Loading exposé...", "جارٍ تحميل الملف التعريفي...")}
      </div>
    </PortalLayout>
  );
}

export default function ExposeReadyPage() {
  return (
    <Suspense fallback={<ExposeReadyFallback />}>
      <ExposeReadyContent />
    </Suspense>
  );
}
