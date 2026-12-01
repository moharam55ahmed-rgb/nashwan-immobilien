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
} from "lucide-react";

interface ExposeDetail {
  id: string;
  ref: string;
  status: "locked" | "signature_pending" | "available";
  title: string;
  propertyType: string;
  location: string;
  file_name: string;
  file_format: string;
  file_size: string;
  has_uploaded_file: boolean;
  unlocked_on: string;
}

function ExposeReadyContent() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const searchParams = useSearchParams();
  const exposeId = searchParams.get("id");
  const [expose, setExpose] = useState<ExposeDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewMime, setPreviewMime] = useState<string>("application/pdf");
  const [previewLoading, setPreviewLoading] = useState(false);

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
        const res = await fetch(`${portalApi.downloadExposeUrl(expose.id)}?inline=1`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!res.ok) return;
        const mime = res.headers.get("Content-Type") || "application/pdf";
        const blob = await res.blob();
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setPreviewMime(mime);
        setPreviewUrl(objectUrl);
      } catch {
        // Preview is best-effort; download button remains available
      } finally {
        if (active) setPreviewLoading(false);
      }
    }

    loadPreview();

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [expose?.id, expose?.status]);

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
            (isAr ? "تعذّر تحميل تفاصيل الملف التعريفي." : "Could not load exposé details.")
        );
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [exposeId]);

  const handleDownload = async () => {
    if (!expose || expose.status !== "available") return;
    setDownloading(true);
    setError(null);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("nashwan_token") : null;
      const res = await fetch(portalApi.downloadExposeUrl(expose.id), {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(
          errJson.message ||
            (isAr
              ? "التحميل غير مصرّح به لهذا الملف التعريفي."
              : "Download is not authorized for this exposé.")
        );
      }
      const blob = await res.blob();
      const disp = res.headers.get("Content-Disposition") || "";
      const match = disp.match(/filename="?([^"]+)"?/i);
      const filename = match ? match[1] : expose.file_name || `Expose-${expose.ref}.pdf`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setDownloaded(true);
    } catch (err: any) {
      setError(
        err?.message || (isAr ? "فشل تحميل الملف التعريفي." : "Failed to download exposé.")
      );
    } finally {
      setDownloading(false);
    }
  };

  return (
    <PortalLayout activeTab="exposes">
      <div className="space-y-8 max-w-5xl">
        {/* Breadcrumbs */}
        <div className="text-xs font-medium text-[#8E8B85] flex items-center gap-2">
          <Link href="/account/property-requests" className="hover:text-[#1C1C1C]">
            {isAr ? "بوابة العملاء" : "Client Portal"}
          </Link>
          <span>&gt;</span>
          <Link href="/account/exposes" className="hover:text-[#1C1C1C]">
            {isAr ? "ملفات العقارات الخاصة بي" : "My Property Exposés"}
          </Link>
          <span>&gt;</span>
          <span className="text-[#1C1C1C] font-semibold">
            {isAr ? "الملف التعريفي" : "Exposé File"}
          </span>
        </div>

        {/* Header & Back Action */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] tracking-tight">
              {expose?.status === "available"
                ? isAr
                  ? "الملف التعريفي جاهز"
                  : "Exposé File Ready"
                : isAr
                ? "الوصول إلى الملف التعريفي للعقار"
                : "Property Exposé Access"}
            </h1>
            <p className="text-sm text-[#6E6B68] mt-1">
              {expose?.status === "available"
                ? isAr
                  ? "تمت الموافقة على الملف التعريفي للعقار المحدد وهو جاهز للتحميل."
                  : "Your exposé for the selected property has been approved and is ready to download."
                : isAr
                ? "يتطلب تحميل الملفات التعريفية موافقة صريحة من نشوان وشركاؤه للعقارات."
                : "Exposé downloads require explicit approval from Nashwan & Partner Immobilien."}
            </p>
          </div>

          <Link
            href="/account/exposes"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#1C1C1C] hover:bg-[#F8F7F5] text-xs font-semibold text-[#1C1C1C] transition-colors self-start sm:self-auto shrink-0"
          >
            <span>{isAr ? "العودة إلى ملفات العقارات" : "Back to My Property Exposés"}</span>
            <ArrowLeft size={14} className="rotate-180" />
          </Link>
        </div>

        {loading ? (
          <div className="p-10 rounded-2xl bg-white border border-[#E5E3E0] text-center text-sm text-[#8E8B85]">
            {isAr ? "جارٍ تحميل معلومات الملف التعريفي..." : "Loading exposé file information..."}
          </div>
        ) : !expose ? (
          <div className="p-10 rounded-2xl bg-white border border-[#E5E3E0] text-center space-y-3">
            <p className="text-sm font-semibold text-[#1C1C1C]">
              {isAr ? "لم يتم العثور على الملف التعريفي" : "Exposé not found"}
            </p>
            <p className="text-xs text-[#6E6B68]">
              {isAr
                ? "يرجى اختيار ملف تعريفي من قائمة ملفات العقارات الخاصة بك."
                : "Please select an exposé from your My Property Exposés list."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {/* Main Card */}
            <div className="lg:col-span-2 rounded-2xl bg-white border border-[#E5E3E0] p-6 sm:p-8 space-y-6 shadow-sm">
              {/* Selected Property Header */}
              <div className="flex items-start justify-between pb-6 border-b border-[#E5E3E0]/70">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-[#FFF1F1] text-[#D10101] flex items-center justify-center">
                    <Home size={22} />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#D10101] block">
                      {isAr ? "العقار المحدد" : "SELECTED PROPERTY"}
                    </span>
                    <h3 className="text-lg font-bold text-[#1C1C1C]">{expose.title}</h3>
                    <span className="text-xs text-[#8E8B85]">
                      {expose.ref} · {expose.propertyType} · {expose.location}
                    </span>
                  </div>
                </div>

                {expose.status === "available" ? (
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#16A34A]/30 bg-[#DCFCE7]/50 text-[#16A34A] text-xs font-semibold">
                    <Unlock size={13} />
                    <span>{isAr ? "متاح" : "Available"}</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full border border-amber-300 bg-amber-50 text-amber-800 text-xs font-semibold">
                    <Lock size={13} />
                    <span>{isAr ? "بانتظار الموافقة" : "Awaiting Approval"}</span>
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
                    {isAr ? "الملف التعريفي مغلق" : "Exposé Locked"}
                  </h4>
                  <p className="text-xs text-[#6E6B68] max-w-md mx-auto leading-relaxed">
                    {isAr
                      ? "ليس لديك صلاحية تحميل هذا الملف التعريفي بعد. بمجرد مراجعة مكتبنا لطلبك والموافقة عليه، سيُفتح الملف هنا تلقائياً."
                      : "You do not have download permission for this exposé yet. Once our office reviews and approves your request, the file will unlock here automatically."}
                  </p>
                </div>
              ) : (
                <>
                  {/* File Highlight Container */}
                  <div className="p-4 rounded-xl bg-[#F8F7F5] border border-[#E5E3E0]/60 flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-lg bg-[#FFF1F1] text-[#D10101] flex items-center justify-center shrink-0">
                      <FileText size={20} />
                    </div>
                    <div className="min-w-0">
                      <span className="font-bold text-sm text-[#1C1C1C] block truncate">
                        {isAr
                          ? `الملف التعريفي الكامل للعقار — ${expose.title}`
                          : `Full Property Exposé — ${expose.title}`}
                      </span>
                      <span className="text-xs text-[#8E8B85] block truncate">
                        {expose.file_name} · {expose.file_format} · {expose.file_size}
                      </span>
                    </div>
                  </div>

                  {/* Real File Information */}
                  <div className="space-y-4 pt-2">
                    <h4 className="text-sm font-bold text-[#1C1C1C]">
                      {isAr ? "معلومات الملف" : "File Information"}
                    </h4>

                    <div className="divide-y divide-[#E5E3E0]/60 text-xs">
                      <div className="py-3 flex justify-between gap-4">
                        <span className="text-[#8E8B85]">{isAr ? "اسم الملف" : "File name"}</span>
                        <span className="font-medium text-[#1C1C1C] truncate">{expose.file_name}</span>
                      </div>
                      <div className="py-3 flex justify-between">
                        <span className="text-[#8E8B85]">{isAr ? "صيغة الملف" : "File format"}</span>
                        <span className="font-medium text-[#1C1C1C]">{expose.file_format}</span>
                      </div>
                      <div className="py-3 flex justify-between">
                        <span className="text-[#8E8B85]">{isAr ? "حجم الملف" : "File size"}</span>
                        <span className="font-medium text-[#1C1C1C]">{expose.file_size}</span>
                      </div>
                      <div className="py-3 flex justify-between">
                        <span className="text-[#8E8B85]">
                          {isAr ? "تاريخ الإتاحة" : "Made available on"}
                        </span>
                        <span className="font-medium text-[#1C1C1C]">{expose.unlocked_on}</span>
                      </div>
                      <div className="py-3 flex justify-between">
                        <span className="text-[#8E8B85]">{isAr ? "صلاحية الوصول" : "Access"}</span>
                        <span className="font-medium text-[#1C1C1C]">
                          {isAr
                            ? "معتمد لهذا العقار فقط"
                            : "Approved for this property only"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Download & Open Actions */}
                  <div className="pt-4 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      disabled={downloading}
                      onClick={handleDownload}
                      className="w-full sm:w-auto px-8 h-12 rounded-full bg-[#D10101] hover:bg-[#B50000] disabled:opacity-60 text-white text-sm font-bold transition-all shadow-md active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                    >
                      <span>
                        {downloading
                          ? isAr
                            ? "جارٍ التحميل..."
                            : "Downloading..."
                          : isAr
                          ? "تحميل الملف التعريفي"
                          : "Download Exposé"}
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
                        <span>{isAr ? "فتح في تبويب جديد" : "Open in New Tab"}</span>
                      </a>
                    )}

                    {downloaded && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#16A34A]">
                        <CheckCircle2 size={15} />
                        <span>{isAr ? "بدأ التحميل" : "Download started"}</span>
                      </span>
                    )}
                  </div>

                  {/* Embedded Document Viewer */}
                  <div className="pt-4 space-y-3 border-t border-[#E5E3E0]/70">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-[#1C1C1C] flex items-center gap-2">
                        <Eye size={16} className="text-[#D10101]" />
                        <span>{isAr ? "معاينة المستند" : "Document Preview"}</span>
                      </h4>
                      <span className="text-[11px] text-[#8E8B85]">{expose.file_name}</span>
                    </div>

                    {previewLoading ? (
                      <div className="h-[460px] rounded-xl bg-[#F8F7F5] border border-[#E5E3E0] flex items-center justify-center text-xs text-[#8E8B85]">
                        {isAr ? "جارٍ تحميل معاينة المستند..." : "Loading document preview..."}
                      </div>
                    ) : previewUrl ? (
                      previewMime.startsWith("image/") ? (
                        <div className="rounded-xl overflow-hidden border border-[#E5E3E0] bg-[#F8F7F5] p-2">
                          <img
                            src={previewUrl}
                            alt={expose.file_name}
                            className="w-full max-h-[600px] object-contain mx-auto rounded-lg"
                          />
                        </div>
                      ) : (
                        <iframe
                          src={previewUrl}
                          title={
                            isAr
                              ? `معاينة الملف التعريفي — ${expose.title}`
                              : `Exposé Preview — ${expose.title}`
                          }
                          className="w-full h-[560px] rounded-xl border border-[#E5E3E0] bg-[#F8F7F5]"
                        />
                      )
                    ) : (
                      <div className="p-6 rounded-xl bg-[#F8F7F5] border border-[#E5E3E0] text-center text-xs text-[#6E6B68]">
                        {isAr
                          ? "المعاينة المباشرة غير متاحة لهذه الصيغة. استخدم زر تحميل الملف التعريفي أعلاه لفتح الملف."
                          : "Inline preview is unavailable for this file format. Use the Download Exposé button above to open the file."}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Right Info Notice Box */}
            <div className="rounded-2xl bg-white border border-[#E5E3E0] p-6 space-y-3 shadow-sm">
              <div className="flex items-start gap-3">
                <Info size={18} className="text-[#3B82F6] shrink-0 mt-0.5" />
                <p className="text-xs text-neutral-600 leading-relaxed">
                  {isAr
                    ? "هذا الملف التعريفي متاح لهذا العقار فقط بعد موافقة نشوان وشركاؤه للعقارات. تحتفظ العقارات الأخرى بحالة الموافقة والوصول الخاصة بها."
                    : "This exposé is available for this property only once approved by Nashwan & Partner Immobilien. Your other properties keep their own approval and access status."}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </PortalLayout>
  );
}

function ExposeReadyFallback() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  return (
    <PortalLayout activeTab="exposes">
      <div className="p-10 text-center text-sm text-[#8E8B85]">
        {isAr ? "جارٍ تحميل الملف التعريفي..." : "Loading exposé..."}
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
