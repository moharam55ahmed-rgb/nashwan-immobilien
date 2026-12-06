"use client";

import React from "react";
import Link from "next/link";
import { PortalLayout } from "@/components/portal/PortalLayout";
import { useLanguage } from "@/context/LanguageContext";
import {
  Folder,
  FileText,
  Download,
  Calendar,
  CheckCircle2,
} from "lucide-react";

const DOCUMENTS = [
  {
    id: "1",
    name: "valuation-report-REF-0003.pdf",
    category: "Valuation Report",
    size: "1.2 MB",
    date: "28.10.2026",
  },
  {
    id: "2",
    name: "brokerage-agreement-REF-0102.pdf",
    category: "Agreements & Contracts",
    size: "450 KB",
    date: "02.11.2026",
  },
  {
    id: "3",
    name: "property-expose-REF-0102.pdf",
    category: "Exposé",
    size: "3.4 MB",
    date: "04.11.2026",
  },
];

export default function MyDocumentsPage() {
  const { tr } = useLanguage();

  const translateCategory = (cat: string) => {
    const map: Record<string, [string, string, string]> = {
      "Valuation Report": ["Bewertungsbericht", "Valuation Report", "تقرير التقييم"],
      "Agreements & Contracts": ["Vereinbarungen & Verträge", "Agreements & Contracts", "الاتفاقيات والعقود"],
      Exposé: ["Exposé", "Exposé", "ملف تعريفي"],
    };
    const entry = map[cat];
    return entry ? tr(entry[0], entry[1], entry[2]) : cat;
  };

  return (
    <PortalLayout activeTab="documents">
      <div className="space-y-8 max-w-5xl">
        {/* Breadcrumbs */}
        <div className="text-xs font-medium text-[#8E8B85] flex items-center gap-2">
          <Link href="/account/property-requests" className="hover:text-[#1C1C1C]">
            {tr("Kundenportal", "Client Portal", "بوابة العملاء")}
          </Link>
          <span>&gt;</span>
          <span className="text-[#1C1C1C] font-semibold">
            {tr("Meine Dokumente", "My Documents", "مستنداتي")}
          </span>
        </div>

        {/* Header */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] tracking-tight">
            {tr("Meine Dokumente", "My Documents", "مستنداتي")}
          </h1>
          <p className="text-sm text-[#6E6B68] mt-1">
            {tr(
              "Greifen Sie auf Ihre Immobilienberichte, Verträge und Exposés zu, laden Sie sie herunter und verwalten Sie sie.",
              "Access, download, and manage your property reports, contracts, and exposés.",
              "اطّلع على تقارير العقارات والعقود والملفات التعريفية الخاصة بك وقم بتحميلها وإدارتها."
            )}
          </p>
        </div>

        {/* Documents Table / Card List */}
        <div className="rounded-2xl bg-white border border-[#E5E3E0] overflow-hidden shadow-sm">
          <div className="divide-y divide-[#E5E3E0]/70">
            {DOCUMENTS.map((doc) => (
              <div
                key={doc.id}
                className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F8F7F5]/50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 rounded-xl bg-[#FFF1F1] text-[#D10101] flex items-center justify-center shrink-0">
                    <FileText size={20} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#1C1C1C]">{doc.name}</h3>
                    <div className="flex items-center gap-2 text-xs text-[#8E8B85] pt-0.5">
                      <span>{translateCategory(doc.category)}</span>
                      <span>·</span>
                      <span>{doc.size}</span>
                      <span>·</span>
                      <span>
                        {tr(`Hochgeladen am ${doc.date}`, `Uploaded ${doc.date}`, `تم الرفع ${doc.date}`)}
                      </span>
                    </div>
                  </div>
                </div>

                <a
                  href={`data:text/plain;charset=utf-8,Document%20Content%20for%20${encodeURIComponent(doc.name)}`}
                  download={doc.name}
                  className="px-5 h-10 rounded-full border border-[#E5E3E0] hover:bg-white text-xs font-semibold text-[#1C1C1C] transition-colors flex items-center justify-center gap-2 self-start sm:self-auto shrink-0 shadow-sm"
                >
                  <span>{tr("Herunterladen", "Download", "تحميل")}</span>
                  <Download size={14} />
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}
