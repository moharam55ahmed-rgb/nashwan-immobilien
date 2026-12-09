"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { PortalLayout } from "@/components/portal/PortalLayout";
import { portalApi } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import {
  Mail,
  CheckCircle2,
  Paperclip,
  Download,
  User,
  Calendar,
  Inbox,
} from "lucide-react";

interface CrmMessage {
  id: string | number;
  subject: string;
  body: string;
  sender_name?: string;
  sender_email?: string;
  sent_at?: string;
  created_at?: string;
  read_at?: string | null;
  is_read?: boolean;
  attachment_url?: string | null;
  attachment_name?: string | null;
  file_url?: string | null;
  file_name?: string | null;
  attachments?: Array<{ name?: string; url?: string; download_url?: string }>;
}

export default function PortalMessagesPage() {
  const { lang, tr } = useLanguage();
  const [messages, setMessages] = useState<CrmMessage[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [loading, setLoading] = useState(true);
  const [markingId, setMarkingId] = useState<string | number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadMessages = () => {
    setLoading(true);
    setError(null);
    portalApi
      .getMessages()
      .then((res) => {
        const list = Array.isArray(res?.data) ? res.data : [];
        setMessages(list);
        const computedUnread = list.filter((m: CrmMessage) => !m.read_at && !m.is_read).length;
        setUnreadCount(typeof res?.unread_count === "number" ? res.unread_count : computedUnread);
      })
      .catch((err: any) => {
        setError(
          err?.message ||
            tr(
              "Nachrichten konnten nicht geladen werden.",
              "Could not load messages.",
              "تعذّر تحميل الرسائل."
            )
        );
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadMessages();
  }, []);

  const handleMarkRead = async (msg: CrmMessage) => {
    if (msg.read_at || msg.is_read) return;
    setMarkingId(msg.id);
    try {
      await portalApi.markMessageRead(msg.id);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === msg.id ? { ...m, is_read: true, read_at: new Date().toISOString() } : m
        )
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch {
      // ignore error silently or show brief notice
    } finally {
      setMarkingId(null);
    }
  };

  const formatDate = (dateStr?: string) => {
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

  const getAttachments = (msg: CrmMessage) => {
    const items: Array<{ name: string; url: string }> = [];
    if (Array.isArray(msg.attachments)) {
      msg.attachments.forEach((att, idx) => {
        const url = att.download_url || att.url;
        if (url) {
          items.push({
            name: att.name || `${tr("Anhang", "Attachment", "مرفق")} ${idx + 1}`,
            url,
          });
        }
      });
    }
    const singleUrl = msg.attachment_url || msg.file_url;
    if (singleUrl && !items.some((i) => i.url === singleUrl)) {
      items.push({
        name:
          msg.attachment_name ||
          msg.file_name ||
          tr("Anhang herunterladen", "Download Attachment", "تحميل المرفق"),
        url: singleUrl,
      });
    }
    return items;
  };

  const visibleMessages = messages.filter((m) => {
    const isUnread = !m.read_at && !m.is_read;
    if (filter === "unread") return isUnread;
    return true;
  });

  return (
    <PortalLayout activeTab="messages">
      <div className="space-y-8 max-w-5xl">
        {/* Breadcrumbs */}
        <div className="text-xs font-medium text-[#8E8B85] flex items-center gap-2">
          <Link href="/account/overview" className="hover:text-[#1C1C1C]">
            {tr("Kundenportal", "Client Portal", "بوابة العملاء")}
          </Link>
          <span>&gt;</span>
          <span className="text-[#1C1C1C] font-semibold">
            {tr("Nachrichten", "Messages", "رسائل المكتب")}
          </span>
        </div>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] tracking-tight">
                {tr("Nachrichten vom Büro", "Office Messages", "رسائل المكتب")}
              </h1>
              {unreadCount > 0 && (
                <span className="px-3 py-1 rounded-full bg-[#D10101] text-white text-xs font-bold tabular-nums">
                  {tr(
                    `${unreadCount} ungelesen`,
                    `${unreadCount} unread`,
                    `${unreadCount} غير مقروءة`
                  )}
                </span>
              )}
            </div>
            <p className="text-sm text-[#6E6B68] mt-1">
              {tr(
                "Direkte Mitteilungen, E-Mails und Anhänge von Ihrem Team bei Nashwan Immobilien.",
                "Direct messages, emails, and attachments from your team at Nashwan Immobilien.",
                "الرسائل المباشرة ورسائل البريد الإلكتروني والمرفقات من فريق Nashwan Immobilien."
              )}
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                filter === "all"
                  ? "bg-[#1C1C1C] text-white"
                  : "bg-white border border-[#E5E3E0] text-[#6E6B68] hover:text-[#1C1C1C]"
              }`}
            >
              {tr("Alle", "All", "الكل")} ({messages.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter("unread")}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                filter === "unread"
                  ? "bg-[#1C1C1C] text-white"
                  : "bg-white border border-[#E5E3E0] text-[#6E6B68] hover:text-[#1C1C1C]"
              }`}
            >
              {tr("Ungelesen", "Unread", "غير مقروء")} ({unreadCount})
            </button>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-[#FFF1F1] border border-[#D10101]/30 text-xs text-[#D10101] font-medium">
            {error}
          </div>
        )}

        {loading ? (
          <div className="p-12 rounded-2xl bg-white border border-[#E5E3E0] text-center text-sm text-[#8E8B85]">
            {tr("Nachrichten werden geladen...", "Loading messages...", "جارٍ تحميل الرسائل...")}
          </div>
        ) : visibleMessages.length === 0 ? (
          <div className="p-12 rounded-2xl bg-white border border-[#E5E3E0] text-center space-y-3 shadow-xs">
            <div className="w-14 h-14 rounded-2xl bg-[#FFF1F1] text-[#D10101] flex items-center justify-center mx-auto">
              <Inbox size={26} />
            </div>
            <h2 className="text-lg font-bold text-[#1C1C1C]">
              {filter === "unread"
                ? tr("Keine ungelesenen Nachrichten", "No unread messages", "لا توجد رسائل غير مقروءة")
                : tr("Noch keine Nachrichten vorhanden", "No messages yet", "لا توجد رسائل بعد")}
            </h2>
            <p className="text-xs text-[#6E6B68] max-w-md mx-auto">
              {tr(
                "Sobald unser Team Ihnen eine Mitteilung oder ein Dokument sendet, erscheint es hier.",
                "Whenever our team sends you a message or attachment, it will appear here.",
                "عندما يرسل لك فريقنا أي رسالة أو مرفق، سيظهر هنا مباشرة."
              )}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {visibleMessages.map((msg) => {
              const isUnread = !msg.read_at && !msg.is_read;
              const attachments = getAttachments(msg);
              const sentDate = formatDate(msg.sent_at || msg.created_at);

              return (
                <div
                  key={msg.id}
                  className={`rounded-2xl bg-white border p-6 space-y-4 transition-all ${
                    isUnread
                      ? "border-[#D10101]/40 shadow-sm ring-1 ring-[#D10101]/10"
                      : "border-[#E5E3E0]"
                  }`}
                >
                  {/* Top Row: Subject, Unread Badge, Mark Read Action */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            isUnread
                              ? "bg-[#FFF1F1] text-[#D10101] border border-[#D10101]/20"
                              : "bg-[#F8F7F5] text-[#6E6B68] border border-[#E5E3E0]"
                          }`}
                        >
                          <Mail size={12} />
                          <span>
                            {isUnread
                              ? tr("Ungelesen", "Unread", "غير مقروء")
                              : tr("Gelesen", "Read", "مقروء")}
                          </span>
                        </span>

                        <span className="inline-flex items-center gap-1.5 text-xs text-[#6E6B68]">
                          <User size={13} className="text-[#8E8B85]" />
                          <span className="font-semibold text-[#1C1C1C]">
                            {msg.sender_name || "Nashwan Immobilien"}
                          </span>
                        </span>

                        <span className="inline-flex items-center gap-1.5 text-xs text-[#8E8B85]">
                          <Calendar size={13} />
                          <span dir="ltr">{sentDate}</span>
                        </span>
                      </div>

                      <h2 className="text-base sm:text-lg font-bold text-[#1C1C1C]">
                        {msg.subject || tr("Nachricht von Nashwan Immobilien", "Message from Nashwan Immobilien", "رسالة من Nashwan Immobilien")}
                      </h2>
                    </div>

                    {isUnread ? (
                      <button
                        type="button"
                        disabled={markingId === msg.id}
                        onClick={() => handleMarkRead(msg)}
                        className="px-4 h-9 rounded-full bg-[#1C1C1C] hover:bg-[#D10101] text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 shrink-0 self-start"
                      >
                        <CheckCircle2 size={14} />
                        <span>{tr("Als gelesen markieren", "Mark as read", "تحديد كمقروء")}</span>
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#16A34A] shrink-0">
                        <CheckCircle2 size={14} />
                        <span>{tr("Gelesen", "Read", "تمت القراءة")}</span>
                      </span>
                    )}
                  </div>

                  {/* Message Body */}
                  <div className="p-4 rounded-xl bg-[#F8F7F5] border border-[#E5E3E0]/70 text-xs sm:text-sm text-[#1C1C1C] leading-relaxed whitespace-pre-line">
                    {msg.body}
                  </div>

                  {/* Attachments */}
                  {attachments.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {attachments.map((att, idx) => (
                        <a
                          key={idx}
                          href={att.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          download
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#E5E3E0] bg-white hover:border-[#D10101] hover:text-[#D10101] text-xs font-semibold text-[#1C1C1C] transition-colors"
                        >
                          <Paperclip size={13} />
                          <span>{att.name}</span>
                          <Download size={13} />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </PortalLayout>
  );
}
