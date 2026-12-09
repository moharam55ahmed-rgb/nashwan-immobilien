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
  X,
  PenTool,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";

interface ExposeItem {
  id: string;
  ref: string;
  title: string;
  title_de?: string | null;
  title_ar?: string | null;
  propertyType: "House" | "Apartment" | string;
  location: string;
  location_de?: string | null;
  location_ar?: string | null;
  image: string;
  requestedDate: string;
  created_at?: string;
  status: "locked" | "signature_pending" | "available";
  signature_name?: string | null;
  commission_confirmed_at?: string | null;
}

export default function MyPropertyExposesPage() {
  const { lang, tr } = useLanguage();
  const [exposes, setExposes] = useState<ExposeItem[]>([]);
  const [metrics, setMetrics] = useState({ total: 0, awaiting_signature: 0, available: 0 });
  const [filter, setFilter] = useState<"all" | "locked" | "signature_pending" | "available">("all");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<"Newest First" | "Oldest First">("Newest First");
  const [loading, setLoading] = useState(true);

  // Signing modal state (Point 6)
  const [signingExpose, setSigningExpose] = useState<ExposeItem | null>(null);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [commissionConfirmed, setCommissionConfirmed] = useState(false);
  const [signatureName, setSignatureName] = useState("");
  const [defaultUserName, setDefaultUserName] = useState("");
  const [signing, setSigning] = useState(false);
  const [signError, setSignError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem("nashwan_user");
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed?.name) setDefaultUserName(parsed.name);
        }
      } catch {
        // ignore parse error
      }
    }
  }, []);

  const loadExposes = () => {
    setLoading(true);
    portalApi
      .getMyExposes()
      .then((res) => {
        if (Array.isArray(res?.data)) {
          setExposes(res.data);
          if (res.metrics) setMetrics(res.metrics);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadExposes();
  }, []);

  const getLocalizedTitle = (item: ExposeItem) => {
    if (lang === "ar") return item.title_ar || item.title;
    if (lang === "de") return item.title_de || item.title;
    return item.title;
  };

  const getLocalizedLocation = (item: ExposeItem) => {
    if (lang === "ar") return item.location_ar || item.location;
    if (lang === "de") return item.location_de || item.location;
    return item.location;
  };

  const openSigningModal = (item: ExposeItem) => {
    setSigningExpose(item);
    setTermsAccepted(false);
    setCommissionConfirmed(false);
    setSignatureName(defaultUserName);
    setSignError(null);
  };

  const handleSignAgreementSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signingExpose) return;

    if (!termsAccepted || !commissionConfirmed) {
      setSignError(
        tr(
          "Bitte bestätigen Sie sowohl die AGB & Widerrufsbelehrung als auch die Provisionsvereinbarung.",
          "Please accept both the Terms & Withdrawal Policy and the Commission Agreement.",
          "يرجى الموافقة على الشروط والأحكام وإقرار حق العدول واتفاقية العمولة معاً."
        )
      );
      return;
    }

    if (!signatureName.trim()) {
      setSignError(
        tr(
          "Bitte geben Sie Ihren vollständigen Namen als digitale Unterschrift ein.",
          "Please enter your full name as your digital signature.",
          "يرجى إدخال اسمك الكامل كتوقيع إلكتروني."
        )
      );
      return;
    }

    setSigning(true);
    setSignError(null);
    try {
      await portalApi.signExposeAgreement(signingExpose.id, {
        terms_accepted: true,
        commission_confirmed: true,
        signature_name: signatureName.trim(),
      });
      setSigningExpose(null);
      loadExposes();
    } catch (err: any) {
      setSignError(
        err?.message ||
          tr(
            "Vereinbarung konnte nicht übermittelt werden. Bitte versuchen Sie es erneut.",
            "Could not submit signed agreement. Please try again.",
            "تعذّر إرسال الاتفاقية الموقّعة. يرجى المحاولة مرة أخرى."
          )
      );
    } finally {
      setSigning(false);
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

  const filtered = exposes
    .filter((item) => {
      if (filter !== "all" && item.status !== filter) return false;
      const title = getLocalizedTitle(item).toLowerCase();
      const q = search.toLowerCase();
      if (search && !title.includes(q) && !item.ref.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    })
    .sort((a, b) => {
      const aTime = a.created_at ? new Date(a.created_at).getTime() : Number(a.id) || 0;
      const bTime = b.created_at ? new Date(b.created_at).getTime() : Number(b.id) || 0;
      return sort === "Oldest First" ? aTime - bTime : bTime - aTime;
    });

  return (
    <PortalLayout activeTab="exposes">
      <div className="space-y-8">
        {/* Breadcrumbs */}
        <div className="text-xs font-medium text-[#8E8B85] flex items-center gap-2">
          <Link href="/account/overview" className="hover:text-[#1C1C1C]">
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
              "Greifen Sie auf Immobilieninformationen und Unterlagen von Nashwan Immobilien zu den Objekten zu, für die Sie sich interessieren.",
              "Access property information and documents from Nashwan Immobilien for the properties you’re interested in.",
              "اطّلع على معلومات ومستندات العقارات من Nashwan Immobilien للعقارات التي تهتم بها."
            )}
          </p>
        </div>

        {/* 3 Metric Cards */}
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

        {/* Filter Bar */}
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
              <Search size={16} className="absolute start-3.5 top-1/2 -translate-y-1/2 text-[#8E8B85]" />
              <input
                type="text"
                placeholder={tr("Objektname oder Referenz", "Property name or reference", "اسم العقار أو الرقم المرجعي")}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full ps-9 pe-4 py-2 bg-[#F8F7F5] border border-transparent focus:border-[#E5E3E0] rounded-full text-xs text-[#1C1C1C] focus:outline-none transition-colors"
              />
            </div>
            <div className="relative">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as "Newest First" | "Oldest First")}
                className="appearance-none ps-4 pe-9 py-2 bg-[#F8F7F5] border border-transparent rounded-full text-xs font-semibold text-[#1C1C1C] cursor-pointer focus:outline-none"
              >
                <option value="Newest First">{tr("Neueste zuerst", "Newest First", "الأحدث أولاً")}</option>
                <option value="Oldest First">{tr("Älteste zuerst", "Oldest First", "الأقدم أولاً")}</option>
              </select>
              <ChevronDown size={14} className="absolute end-3.5 top-1/2 -translate-y-1/2 text-[#8E8B85] pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Showing Count */}
        <div className="text-xs font-medium text-[#8E8B85]">
          {tr(
            `Zeige ${filtered.length} von ${exposes.length} Exposés`,
            `Showing ${filtered.length} of ${exposes.length} exposés`,
            `عرض ${filtered.length} من أصل ${exposes.length} ملف تعريفي`
          )}
        </div>

        {loading ? (
          <div className="p-12 rounded-2xl bg-white border border-[#E5E3E0] text-center text-sm text-[#8E8B85]">
            {tr("Exposés werden geladen...", "Loading exposés...", "جارٍ تحميل الملفات التعريفية...")}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 rounded-2xl bg-white border border-[#E5E3E0] text-center space-y-3">
            <p className="text-sm font-semibold text-[#1C1C1C]">
              {tr("Keine Exposés gefunden", "No exposés found", "لا توجد ملفات تعريفية مطابقة")}
            </p>
            <p className="text-xs text-[#6E6B68]">
              {tr(
                "Fordern Sie ein Exposé direkt auf einer Immobilienseite an.",
                "Request an exposé directly from any property listing page.",
                "يمكنك طلب الملف التعريفي مباشرة من صفحة أي عقار."
              )}
            </p>
            <Link
              href="/properties"
              className="inline-flex items-center px-5 h-10 rounded-full bg-[#D10101] text-white text-xs font-bold"
            >
              {tr("Immobilien ansehen", "Browse Properties", "تصفح العقارات")}
            </Link>
          </div>
        ) : (
          /* 3-Column Exposé Cards Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((item) => {
              const title = getLocalizedTitle(item);
              const location = getLocalizedLocation(item);

              return (
                <div
                  key={item.id}
                  className="rounded-2xl bg-white border border-[#E5E3E0] overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow"
                >
                  {/* Image & Status Badge */}
                  <div className="relative w-full h-52 bg-neutral-100 overflow-hidden">
                    <Image
                      src={item.image || "/images/hero-main.png"}
                      alt={title}
                      fill
                      className="object-cover"
                    />
                    <div className="absolute top-3.5 start-3.5 z-10">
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
                        {location}
                      </span>
                      <h3 className="text-lg font-bold text-[#1C1C1C]">{title}</h3>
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
                              "Unterzeichnen Sie die AGB & Widerrufsbelehrung sowie die Provisionsvereinbarung von Nashwan Immobilien, um das Exposé freizuschalten.",
                              "Sign the Terms, Withdrawal Policy, and Commission Agreement with Nashwan Immobilien to unlock this exposé.",
                              "وقّع الشروط وإقرار حق العدول واتفاقية العمولة مع Nashwan Immobilien لفتح هذا الملف التعريفي."
                            )}
                          </p>
                        </>
                      )}
                      {item.status === "signature_pending" && (
                        <>
                          <Clock size={15} className="text-[#F59E0B] shrink-0 mt-0.5" />
                          <p className="text-neutral-600 leading-relaxed">
                            {tr(
                              "Ihre Vereinbarung wurde eingereicht und wartet auf die Freigabe durch unser Büro.",
                              "Your signed agreement has been submitted and is awaiting approval by our office.",
                              "تم إرسال الاتفاقية الموقّعة وهي بانتظار موافقة المكتب."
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
                          onClick={() => openSigningModal(item)}
                          className="w-full h-11 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-xs font-bold transition-all shadow-sm active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                        >
                          <PenTool size={14} />
                          <span>
                            {tr(
                              "Vereinbarungen prüfen & unterschreiben",
                              "Review & Sign Agreements",
                              "مراجعة وتوقيع الاتفاقيات"
                            )}
                          </span>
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
              );
            })}
          </div>
        )}

        {/* Agreement & Commission Signing Modal (Point 6) */}
        {signingExpose && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="w-full max-w-lg bg-white rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
              <button
                type="button"
                onClick={() => setSigningExpose(null)}
                className="absolute top-5 end-5 p-2 rounded-full text-neutral-400 hover:text-[#1C1C1C] hover:bg-neutral-100 transition-colors cursor-pointer"
                aria-label={tr("Schließen", "Close", "إغلاق")}
              >
                <X size={18} />
              </button>

              <div className="space-y-1.5 pe-8">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#D10101] block">
                  {tr(
                    "MAKLERVERTRAG & WIDERRUFSBELEHRUNG",
                    "BROKERAGE & COMMISSION AGREEMENT",
                    "اتفاقية الوساطة والعمولة وإقرار حق العدول"
                  )}
                </span>
                <h2 className="text-xl font-bold text-[#1C1C1C]">
                  {getLocalizedTitle(signingExpose)}
                </h2>
                <p className="text-xs text-[#6E6B68]">
                  {signingExpose.ref} · {getLocalizedLocation(signingExpose)}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#F8F7F5] border border-[#E5E3E0] text-xs text-[#6E6B68] space-y-2 leading-relaxed">
                <div className="flex items-center gap-2 text-[#1C1C1C] font-bold">
                  <ShieldCheck size={16} className="text-[#D10101]" />
                  <span>Nashwan Immobilien</span>
                </div>
                <p>
                  {tr(
                    "Für die Freigabe des vollständigen Immobilien-Exposés bestätigen Sie bitte die Allgemeinen Geschäftsbedingungen (inkl. Widerrufsbelehrung) sowie die objektbezogene Provisionsvereinbarung mit Ihrer digitalen Unterschrift.",
                    "To unlock the full property exposé, please confirm the Terms & Withdrawal Policy as well as the property-specific Commission Agreement with your digital signature.",
                    "لفتح الملف التعريفي الكامل للعقار، يرجى تأكيد الشروط والأحكام (بما في ذلك إقرار حق العدول) واتفاقية العمولة الخاصة بهذا العقار مع توقيعك الإلكتروني."
                  )}
                </p>
              </div>

              {signError && (
                <div className="p-3.5 rounded-xl bg-[#FFF1F1] border border-[#D10101]/30 text-xs text-[#D10101] font-medium flex items-center gap-2">
                  <AlertCircle size={15} className="shrink-0" />
                  <span>{signError}</span>
                </div>
              )}

              <form onSubmit={handleSignAgreementSubmit} className="space-y-4">
                <label className="flex items-start gap-3 p-3.5 rounded-xl border border-[#E5E3E0] hover:border-[#1C1C1C]/40 cursor-pointer select-none transition-colors">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="mt-0.5 accent-[#D10101] w-4 h-4 rounded cursor-pointer shrink-0"
                  />
                  <div className="space-y-0.5 text-xs">
                    <span className="font-bold text-[#1C1C1C] block">
                      {tr("AGB & Widerrufsbelehrung *", "Terms & Withdrawal Policy *", "الشروط والأحكام وإقرار حق العدول *")}
                    </span>
                    <span className="text-[#6E6B68] leading-relaxed block">
                      {tr(
                        "Ich akzeptiere die AGB und bestätige die Kenntnisnahme der gesetzlichen Widerrufsbelehrung von Nashwan Immobilien.",
                        "I accept the Terms & Conditions and acknowledge the statutory withdrawal policy of Nashwan Immobilien.",
                        "أوافق على الشروط والأحكام وأقرّ بالاطلاع على سياسة حق العدول القانونية الخاصة بشركة Nashwan Immobilien."
                      )}
                    </span>
                  </div>
                </label>

                <label className="flex items-start gap-3 p-3.5 rounded-xl border border-[#E5E3E0] hover:border-[#1C1C1C]/40 cursor-pointer select-none transition-colors">
                  <input
                    type="checkbox"
                    checked={commissionConfirmed}
                    onChange={(e) => setCommissionConfirmed(e.target.checked)}
                    className="mt-0.5 accent-[#D10101] w-4 h-4 rounded cursor-pointer shrink-0"
                  />
                  <div className="space-y-0.5 text-xs">
                    <span className="font-bold text-[#1C1C1C] block">
                      {tr("Provisionsvereinbarung *", "Commission Agreement *", "اتفاقية العمولة *")}
                    </span>
                    <span className="text-[#6E6B68] leading-relaxed block">
                      {tr(
                        "Ich bestätige ausdrücklich die Makler-Provisionsvereinbarung bei erfolgreichem Abschluss eines Kauf- oder Mietvertrags.",
                        "I explicitly confirm the brokerage commission agreement upon successful conclusion of a purchase or lease contract.",
                        "أؤكد صراحةً الموافقة على اتفاقية عمولة الوساطة العقارية عند إتمام عقد البيع أو الإيجار بنجاح."
                      )}
                    </span>
                  </div>
                </label>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#1C1C1C] block">
                    {tr(
                      "Digitale Unterschrift (Vollständiger Name) *",
                      "Digital Signature (Full Name) *",
                      "التوقيع الإلكتروني (الاسم الكامل) *"
                    )}
                  </label>
                  <input
                    type="text"
                    value={signatureName}
                    onChange={(e) => setSignatureName(e.target.value)}
                    placeholder={tr(
                      "Vor- und Nachname eingeben",
                      "Enter your full legal name",
                      "أدخل اسمك الكامل"
                    )}
                    className="w-full h-11 px-4 rounded-xl bg-[#F8F7F5] border border-[#E5E3E0] focus:border-[#1C1C1C] text-xs text-[#1C1C1C] focus:outline-none"
                    required
                  />
                  {signatureName.trim() && (
                    <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#DCFCE7]/40 border border-[#16A34A]/20 text-[11px] text-[#16A34A]">
                      <CheckCircle2 size={14} className="shrink-0" />
                      <span>
                        {tr("Signatur-Vorschau:", "Signature preview:", "معاينة التوقيع:")}{" "}
                        <strong className="italic font-serif text-sm text-[#1C1C1C]">
                          {signatureName.trim()}
                        </strong>
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setSigningExpose(null)}
                    className="px-5 h-11 rounded-full border border-[#E5E3E0] hover:bg-[#F8F7F5] text-xs font-semibold text-[#1C1C1C] cursor-pointer"
                  >
                    {tr("Abbrechen", "Cancel", "إلغاء")}
                  </button>
                  <button
                    type="submit"
                    disabled={signing}
                    className="px-6 h-11 rounded-full bg-[#D10101] hover:bg-[#B50000] disabled:opacity-60 text-white text-xs font-bold flex items-center gap-2 shadow-sm cursor-pointer"
                  >
                    <PenTool size={14} />
                    <span>
                      {signing
                        ? tr("Wird gesendet...", "Submitting...", "جارٍ الإرسال...")
                        : tr("Verbindlich unterschreiben", "Sign & Submit Agreement", "توقيع وإرسال الاتفاقية")}
                    </span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </PortalLayout>
  );
}
