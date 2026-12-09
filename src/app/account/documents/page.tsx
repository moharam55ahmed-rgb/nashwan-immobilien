"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { PortalLayout } from "@/components/portal/PortalLayout";
import { portalApi } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import {
  FileText,
  Download,
  CheckCircle2,
  Clock,
  PenTool,
  Upload,
  ExternalLink,
  AlertCircle,
  Folder,
} from "lucide-react";

interface SignatureDocumentItem {
  id: string | number;
  title: string;
  notes?: string | null;
  status: "pending_signature" | "signed" | string;
  original_pdf_url?: string | null;
  signed_pdf_url?: string | null;
  signature_name?: string | null;
  sent_at?: string | null;
  signed_at?: string | null;
}

interface PropertyDocumentItem {
  id: string | number;
  name: string;
  category?: string;
  size?: string;
  date?: string;
  url?: string;
}

export default function MyDocumentsPage() {
  const { lang, tr } = useLanguage();

  const [signatureDocs, setSignatureDocs] = useState<SignatureDocumentItem[]>([]);
  const [sigLoading, setSigLoading] = useState(true);
  const [sigError, setSigError] = useState<string | null>(null);
  const [sigSuccess, setSigSuccess] = useState<string | null>(null);

  const [propertyDocs, setPropertyDocs] = useState<PropertyDocumentItem[]>([]);
  const [propLoading, setPropLoading] = useState(true);

  // Per-document inline form states
  const [defaultSignerName, setDefaultSignerName] = useState("");
  const [signatureNames, setSignatureNames] = useState<Record<string, string>>({});
  const [legalConfirmed, setLegalConfirmed] = useState<Record<string, boolean>>({});
  const [uploadedFiles, setUploadedFiles] = useState<Record<string, File | null>>({});
  const [submittingId, setSubmittingId] = useState<string | number | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem("nashwan_user");
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed?.name) setDefaultSignerName(parsed.name);
        }
      } catch {
        // ignore parse error
      }
    }
  }, []);

  const loadSignatureDocs = () => {
    setSigLoading(true);
    setSigError(null);
    portalApi
      .getSignatureDocuments()
      .then((res) => {
        const list = Array.isArray(res?.data) ? res.data : [];
        setSignatureDocs(list);
      })
      .catch((err: any) => {
        setSigError(
          err?.message ||
            tr(
              "Unterschriftsdokumente konnten nicht geladen werden.",
              "Could not load documents to sign.",
              "تعذّر تحميل المستندات المطلوب توقيعها."
            )
        );
      })
      .finally(() => setSigLoading(false));
  };

  useEffect(() => {
    loadSignatureDocs();

    setPropLoading(true);
    portalApi
      .getMyDocuments()
      .then((res) => {
        const list = Array.isArray(res?.data) ? res.data : [];
        setPropertyDocs(
          list.map((d: any) => ({
            id: d.id,
            name: d.name || d.title || d.file_name || "document.pdf",
            category: d.category || "Document",
            size: d.size || d.file_size || "PDF",
            date: d.created_at
              ? new Date(d.created_at).toLocaleDateString("de-DE")
              : d.date || "—",
            url: d.download_url || d.url || "",
          }))
        );
      })
      .catch(() => {
        setPropertyDocs([]);
      })
      .finally(() => setPropLoading(false));
  }, []);

  const formatDate = (dateStr?: string | null) => {
    if (!dateStr) return "—";
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    const locale = lang === "ar" ? "ar-EG" : lang === "en" ? "en-GB" : "de-DE";
    return d.toLocaleDateString(locale, {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const handleOpenOrDownloadPdf = async (
    doc: SignatureDocumentItem,
    signed: boolean,
    openInline: boolean
  ) => {
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("nashwan_token") : null;
      const endpointUrl = portalApi.downloadSignatureDocumentUrl(doc.id, signed);
      const res = await fetch(openInline ? `${endpointUrl}${signed ? "&" : "?"}inline=1` : endpointUrl, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        if (openInline) {
          window.open(url, "_blank", "noopener,noreferrer");
        } else {
          const disp = res.headers.get("Content-Disposition") || "";
          const match = disp.match(/filename="?([^"]+)"?/i);
          const filename =
            match?.[1] ||
            `${doc.title.replace(/[^a-zA-Z0-9_-]/g, "_")}${signed ? "-signed" : ""}.pdf`;
          const a = document.createElement("a");
          a.href = url;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        }
        return;
      }
    } catch {
      // Fallback to direct URL if provided
    }

    const fallbackUrl = signed ? doc.signed_pdf_url : doc.original_pdf_url;
    if (fallbackUrl) {
      window.open(fallbackUrl, "_blank", "noopener,noreferrer");
    }
  };

  const handleSignSubmit = async (e: React.FormEvent, doc: SignatureDocumentItem) => {
    e.preventDefault();
    const key = String(doc.id);
    const signer = (signatureNames[key] ?? defaultSignerName).trim();
    const confirmed = Boolean(legalConfirmed[key]);

    if (!signer) {
      setFormErrors((prev) => ({
        ...prev,
        [key]: tr(
          "Bitte geben Sie Ihren vollständigen Namen als digitale Unterschrift ein.",
          "Please enter your full name as your digital signature.",
          "يرجى إدخال اسمك الكامل كتوقيع إلكتروني."
        ),
      }));
      return;
    }

    if (!confirmed) {
      setFormErrors((prev) => ({
        ...prev,
        [key]: tr(
          "Bitte bestätigen Sie die rechtliche Verbindlichkeit Ihrer Unterschrift.",
          "Please confirm the legally binding signature checkbox.",
          "يرجى تأكيد الموافقة القانونية على التوقيع الإلكتروني."
        ),
      }));
      return;
    }

    setFormErrors((prev) => ({ ...prev, [key]: "" }));
    setSigSuccess(null);
    setSubmittingId(doc.id);

    try {
      await portalApi.signSignatureDocument(doc.id, {
        signature_name: signer,
        signed_pdf: uploadedFiles[key] || null,
      });
      setSigSuccess(
        tr(
          `Dokument „${doc.title}“ wurde erfolgreich unterschrieben und an Nashwan Immobilien zurückgesendet.`,
          `Document "${doc.title}" has been signed and returned to Nashwan Immobilien.`,
          `تم توقيع المستند "${doc.title}" وإعادته إلى Nashwan Immobilien بنجاح.`
        )
      );
      loadSignatureDocs();
    } catch (err: any) {
      setFormErrors((prev) => ({
        ...prev,
        [key]:
          err?.message ||
          tr(
            "Dokument konnte nicht unterschrieben werden. Bitte versuchen Sie es erneut.",
            "Could not sign document. Please try again.",
            "تعذّر توقيع المستند. يرجى المحاولة مرة أخرى."
          ),
      }));
    } finally {
      setSubmittingId(null);
    }
  };

  const translateCategory = (cat?: string) => {
    const map: Record<string, [string, string, string]> = {
      "Valuation Report": ["Bewertungsbericht", "Valuation Report", "تقرير التقييم"],
      "Agreements & Contracts": ["Vereinbarungen & Verträge", "Agreements & Contracts", "الاتفاقيات والعقود"],
      Exposé: ["Exposé", "Exposé", "ملف تعريفي"],
      Document: ["Dokument", "Document", "مستند"],
    };
    const entry = cat ? map[cat] : undefined;
    return entry ? tr(entry[0], entry[1], entry[2]) : cat || tr("Dokument", "Document", "مستند");
  };

  return (
    <PortalLayout activeTab="documents">
      <div className="space-y-10 max-w-5xl">
        {/* Breadcrumbs */}
        <div className="text-xs font-medium text-[#8E8B85] flex items-center gap-2">
          <Link href="/account/overview" className="hover:text-[#1C1C1C]">
            {tr("Kundenportal", "Client Portal", "بوابة العملاء")}
          </Link>
          <span>&gt;</span>
          <span className="text-[#1C1C1C] font-semibold">
            {tr("Meine Dokumente", "My Documents", "مستنداتي")}
          </span>
        </div>

        {/* Page Header */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] tracking-tight">
            {tr("Meine Dokumente", "My Documents", "مستنداتي")}
          </h1>
          <p className="text-sm text-[#6E6B68] mt-1">
            {tr(
              "Unterschreiben und senden Sie Dokumente direkt an Nashwan Immobilien zurück und greifen Sie auf geteilte Unterlagen zu.",
              "Sign and return documents directly to Nashwan Immobilien and access your shared property files.",
              "وقّع المستندات وأعد إرسالها مباشرة إلى Nashwan Immobilien واطّلع على ملفاتك المشتركة."
            )}
          </p>
        </div>

        {/* SECTION 1: Documents to Sign & Return (Point 24) */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#FFF1F1] text-[#D10101] flex items-center justify-center">
                <PenTool size={18} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#1C1C1C]">
                  {tr(
                    "Dokumente zur Unterschrift",
                    "Documents to Sign & Return",
                    "مستندات للتوقيع والإعادة"
                  )}
                </h2>
                <p className="text-xs text-[#6E6B68]">
                  {tr(
                    "Prüfen Sie das PDF-Dokument, unterschreiben Sie digital oder laden Sie optional ein unterschriebenes PDF hoch.",
                    "Review the PDF document, sign digitally, or optionally upload a scanned signed PDF.",
                    "راجع ملف PDF، ثم وقّعه إلكترونياً أو قم برفع نسخة موقّعة ممسوحة ضوئياً."
                  )}
                </p>
              </div>
            </div>
          </div>

          {sigSuccess && (
            <div className="p-4 rounded-xl bg-[#DCFCE7] border border-[#16A34A]/30 text-[#16A34A] text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 size={16} className="shrink-0" />
              <span>{sigSuccess}</span>
            </div>
          )}

          {sigError && (
            <div className="p-4 rounded-xl bg-[#FFF1F1] border border-[#D10101]/30 text-[#D10101] text-xs font-semibold flex items-center gap-2">
              <AlertCircle size={16} className="shrink-0" />
              <span>{sigError}</span>
            </div>
          )}

          {sigLoading ? (
            <div className="p-8 rounded-2xl bg-white border border-[#E5E3E0] text-center text-sm text-[#8E8B85]">
              {tr(
                "Dokumente zur Unterschrift werden geladen...",
                "Loading documents to sign...",
                "جارٍ تحميل المستندات المطلوب توقيعها..."
              )}
            </div>
          ) : signatureDocs.length === 0 ? (
            <div className="p-8 rounded-2xl bg-white border border-[#E5E3E0] text-center space-y-2">
              <p className="text-sm font-semibold text-[#1C1C1C]">
                {tr(
                  "Aktuell keine Dokumente zur Unterschrift vorhanden",
                  "No documents awaiting your signature",
                  "لا توجد مستندات بانتظار توقيعك حالياً"
                )}
              </p>
              <p className="text-xs text-[#6E6B68]">
                {tr(
                  "Sobald Nashwan Immobilien Ihnen ein Dokument zur Unterschrift sendet, erscheint es hier.",
                  "Whenever Nashwan Immobilien sends you a document to sign, it will appear here.",
                  "عندما ترسل لك شركة Nashwan Immobilien مستنداً للتوقيع، سيظهر هنا مباشرة."
                )}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {signatureDocs.map((doc) => {
                const key = String(doc.id);
                const isSigned = doc.status === "signed";
                const signerValue = signatureNames[key] ?? defaultSignerName;
                const isChecked = Boolean(legalConfirmed[key]);
                const selectedFile = uploadedFiles[key] || null;
                const rowError = formErrors[key];

                return (
                  <div
                    key={doc.id}
                    className={`rounded-2xl bg-white border p-6 space-y-5 shadow-xs ${
                      isSigned ? "border-[#E5E3E0]" : "border-[#D10101]/30 ring-1 ring-[#D10101]/10"
                    }`}
                  >
                    {/* Header Row */}
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="flex items-start gap-3.5">
                        <div className="w-11 h-11 rounded-xl bg-[#FFF1F1] text-[#D10101] flex items-center justify-center shrink-0">
                          <FileText size={20} />
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2.5 flex-wrap">
                            <h3 className="text-base font-bold text-[#1C1C1C]">{doc.title}</h3>
                            {isSigned ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#16A34A] text-[11px] font-bold">
                                <CheckCircle2 size={12} />
                                <span>{tr("Unterschrieben", "Signed", "تم التوقيع")}</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold">
                                <Clock size={12} />
                                <span>
                                  {tr(
                                    "Unterschrift ausstehend",
                                    "Pending Signature",
                                    "بانتظار التوقيع"
                                  )}
                                </span>
                              </span>
                            )}
                          </div>
                          {doc.notes && (
                            <p className="text-xs text-[#6E6B68] leading-relaxed">{doc.notes}</p>
                          )}
                          <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#8E8B85] pt-0.5">
                            {doc.sent_at && (
                              <span>
                                {tr("Gesendet am", "Sent on", "تاريخ الإرسال")}:{" "}
                                <span dir="ltr">{formatDate(doc.sent_at)}</span>
                              </span>
                            )}
                            {isSigned && doc.signed_at && (
                              <span>
                                · {tr("Unterschrieben am", "Signed on", "تاريخ التوقيع")}:{" "}
                                <span dir="ltr">{formatDate(doc.signed_at)}</span>
                              </span>
                            )}
                            {isSigned && doc.signature_name && (
                              <span>
                                · {tr("Signatur", "Signature", "التوقيع")}:{" "}
                                <strong className="text-[#1C1C1C]">{doc.signature_name}</strong>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Preview / Download Actions */}
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleOpenOrDownloadPdf(doc, false, true)}
                          className="px-4 h-9 rounded-full border border-[#E5E3E0] hover:border-[#1C1C1C] text-xs font-semibold text-[#1C1C1C] flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <ExternalLink size={13} />
                          <span>{tr("Vorschau", "Preview PDF", "معاينة PDF")}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenOrDownloadPdf(doc, false, false)}
                          className="px-4 h-9 rounded-full border border-[#E5E3E0] hover:border-[#1C1C1C] text-xs font-semibold text-[#1C1C1C] flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Download size={13} />
                          <span>{tr("Original PDF", "Download PDF", "تحميل PDF")}</span>
                        </button>
                        {isSigned && (
                          <button
                            type="button"
                            onClick={() => handleOpenOrDownloadPdf(doc, true, false)}
                            className="px-4 h-9 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <Download size={13} />
                            <span>
                              {tr(
                                "Unterschriebenes PDF",
                                "Signed PDF",
                                "تحميل النسخة الموقّعة"
                              )}
                            </span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Inline Signing Form when Pending Signature */}
                    {!isSigned && (
                      <form
                        onSubmit={(e) => handleSignSubmit(e, doc)}
                        className="p-5 rounded-xl bg-[#F8F7F5] border border-[#E5E3E0] space-y-4"
                      >
                        {rowError && (
                          <div className="p-3 rounded-lg bg-[#FFF1F1] border border-[#D10101]/30 text-xs text-[#D10101] font-medium flex items-center gap-2">
                            <AlertCircle size={14} className="shrink-0" />
                            <span>{rowError}</span>
                          </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-[#1C1C1C] block">
                              {tr(
                                "Vollständiger Name (Digitale Unterschrift) *",
                                "Full Name (Digital Signature) *",
                                "الاسم الكامل (التوقيع الإلكتروني) *"
                              )}
                            </label>
                            <input
                              type="text"
                              value={signerValue}
                              onChange={(e) =>
                                setSignatureNames((prev) => ({ ...prev, [key]: e.target.value }))
                              }
                              placeholder={tr(
                                "Vor- und Nachname eingeben",
                                "Enter your full legal name",
                                "أدخل اسمك الكامل"
                              )}
                              className="w-full h-10 px-3.5 rounded-xl bg-white border border-[#E5E3E0] focus:border-[#1C1C1C] text-xs text-[#1C1C1C] focus:outline-none"
                              required
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-[#1C1C1C] block">
                              {tr(
                                "Optional: Unterschriebenes / gescanntes PDF hochladen",
                                "Optional: Upload signed / scanned PDF",
                                "اختياري: رفع ملف PDF موقّع"
                              )}
                            </label>
                            <label className="w-full h-10 px-3.5 rounded-xl bg-white border border-dashed border-[#C7C4BF] hover:border-[#1C1C1C] text-xs text-[#6E6B68] flex items-center gap-2 cursor-pointer transition-colors">
                              <Upload size={14} className="text-[#D10101] shrink-0" />
                              <span className="truncate">
                                {selectedFile
                                  ? selectedFile.name
                                  : tr(
                                      "PDF-Datei auswählen (optional)",
                                      "Choose PDF file (optional)",
                                      "اختر ملف PDF (اختياري)"
                                    )}
                              </span>
                              <input
                                type="file"
                                accept="application/pdf"
                                className="hidden"
                                onChange={(e) => {
                                  const file = e.target.files?.[0] || null;
                                  setUploadedFiles((prev) => ({ ...prev, [key]: file }));
                                }}
                              />
                            </label>
                          </div>
                        </div>

                        <label className="flex items-start gap-2.5 text-xs text-[#1C1C1C] cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) =>
                              setLegalConfirmed((prev) => ({ ...prev, [key]: e.target.checked }))
                            }
                            className="mt-0.5 accent-[#D10101] w-4 h-4 rounded cursor-pointer shrink-0"
                          />
                          <span className="leading-relaxed">
                            {tr(
                              "Ich bestätige, dass mein eingegebener Name als rechtsverbindliche elektronische Unterschrift für dieses Dokument gilt.",
                              "I confirm that my typed name serves as a legally binding electronic signature for this document.",
                              "أقرّ بأن اسمي المكتوب يمثّل توقيعاً إلكترونياً ملزماً قانونياً لهذا المستند."
                            )}
                          </span>
                        </label>

                        <div className="flex items-center justify-end">
                          <button
                            type="submit"
                            disabled={submittingId === doc.id}
                            className="px-6 h-10 rounded-full bg-[#D10101] hover:bg-[#B50000] disabled:opacity-60 text-white text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer shadow-sm"
                          >
                            <PenTool size={14} />
                            <span>
                              {submittingId === doc.id
                                ? tr(
                                    "Wird übermittelt...",
                                    "Submitting...",
                                    "جارٍ الإرسال..."
                                  )
                                : tr(
                                    "Unterschreiben & zurücksenden",
                                    "Sign & Return",
                                    "توقيع وإعادة للمكتب"
                                  )}
                            </span>
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* SECTION 2: Shared Property Documents */}
        <section className="space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#F8F7F5] border border-[#E5E3E0] text-[#1C1C1C] flex items-center justify-center">
              <Folder size={18} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#1C1C1C]">
                {tr(
                  "Immobilien-Dokumente & Berichte",
                  "Property Documents & Reports",
                  "مستندات وتقارير العقارات"
                )}
              </h2>
              <p className="text-xs text-[#6E6B68]">
                {tr(
                  "Bereitgestellte Bewertungsberichte, Verträge und Objektunterlagen.",
                  "Shared valuation reports, contracts, and property files.",
                  "تقارير التقييم والعقود وملفات العقارات المشاركة معك."
                )}
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-[#E5E3E0] overflow-hidden shadow-sm">
            {propLoading ? (
              <div className="p-8 text-center text-sm text-[#8E8B85]">
                {tr("Dokumente werden geladen...", "Loading documents...", "جارٍ تحميل المستندات...")}
              </div>
            ) : propertyDocs.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#6E6B68]">
                {tr(
                  "Keine weiteren Immobiliendokumente vorhanden.",
                  "No additional property documents available yet.",
                  "لا توجد مستندات عقارية إضافية حالياً."
                )}
              </div>
            ) : (
              <div className="divide-y divide-[#E5E3E0]/70">
                {propertyDocs.map((doc) => (
                  <div
                    key={doc.id}
                    className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F8F7F5]/50 transition-colors"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-11 h-11 rounded-xl bg-[#FFF1F1] text-[#D10101] flex items-center justify-center shrink-0">
                        <FileText size={20} />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-[#1C1C1C] truncate">{doc.name}</h3>
                        <div className="flex items-center gap-2 text-xs text-[#8E8B85] pt-0.5 flex-wrap">
                          <span>{translateCategory(doc.category)}</span>
                          <span>·</span>
                          <span>{doc.size}</span>
                          <span>·</span>
                          <span>
                            {tr("Hochgeladen am", "Uploaded", "تم الرفع")}{" "}
                            <span dir="ltr">{doc.date}</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    {doc.url ? (
                      <a
                        href={doc.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        download={doc.name}
                        className="px-5 h-10 rounded-full border border-[#E5E3E0] hover:bg-white text-xs font-semibold text-[#1C1C1C] transition-colors flex items-center justify-center gap-2 self-start sm:self-auto shrink-0 shadow-sm"
                      >
                        <span>{tr("Herunterladen", "Download", "تحميل")}</span>
                        <Download size={14} />
                      </a>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </PortalLayout>
  );
}
