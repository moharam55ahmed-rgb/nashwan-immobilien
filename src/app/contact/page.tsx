"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  ArrowRight,
  CheckCircle2,
  Info,
  ChevronDown,
  AlertCircle,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SectionRegistry } from "@/components/cms/SectionRegistry";
import { LocalContactSection } from "@/components/contact/LocalContactSection";
import { cmsApi, formApi, CmsPageData } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import { sanitizePhoneInput, isValidPhone, isValidEmail } from "@/lib/validation";
import { resolveOpeningHours } from "@/lib/openingHours";

export default function ContactPage() {
  const { lang, t, tr } = useLanguage();
  const nameInputRef = useRef<HTMLInputElement>(null);
  const [inquiryTopic, setInquiryTopic] = useState<"general" | "consultation">("general");
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    message: "",
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [selectedArea, setSelectedArea] = useState("Hockenheim");
  const [cmsPage, setCmsPage] = useState<CmsPageData | null>(null);
  const [settings, setSettings] = useState<Record<string, any> | null>(null);

  useEffect(() => {
    cmsApi.getPage("contact").then((p) => {
      if (p) setCmsPage(p);
    });
    cmsApi.getSettings().then((s) => {
      if (s) setSettings(s);
    });
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("topic") === "consultation" || window.location.hash === "#contact-form") {
        if (params.get("topic") === "consultation") {
          setInquiryTopic("consultation");
        }
        setTimeout(() => {
          document.getElementById("contact-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 150);
      }
    }
  }, []);

  const handleBookConsultationClick = () => {
    setInquiryTopic("consultation");
    setIsSubmitted(false);
    setFormError(null);
    const el = document.getElementById("contact-form");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      setTimeout(() => nameInputRef.current?.focus(), 350);
    }
  };

  const activeSections = (cmsPage?.sections || []).filter((s) => s.is_active !== false);
  const heroSec = activeSections.find((s) => s.section_type === "contact_hero" || s.section_type === "hero");
  const locSec = activeSections.find((s) => s.section_type === "contact_location");
  const extraSections = activeSections.filter(
    (s) => s.id !== heroSec?.id && s.id !== locSec?.id
  );

  const heroBadge =
    lang === "ar"
      ? heroSec?.content_ar?.badge || t("contact.badge")
      : lang === "de"
      ? heroSec?.content_de?.badge || t("contact.badge")
      : heroSec?.content?.badge || "Get in Touch";
  const heroHeadline =
    lang === "ar"
      ? heroSec?.content_ar?.headline || cmsPage?.title_ar || t("contact.title")
      : lang === "de"
      ? heroSec?.content_de?.headline || cmsPage?.title_de || t("contact.title")
      : heroSec?.content?.headline || heroSec?.title || cmsPage?.title || "Let’s Start a \nConversation.";
  const heroSubheadline =
    lang === "ar"
      ? heroSec?.content_ar?.subheadline || cmsPage?.seo?.meta_description_ar || t("contact.subtitle")
      : lang === "de"
      ? heroSec?.content_de?.subheadline || cmsPage?.seo?.meta_description_de || t("contact.subtitle")
      : heroSec?.content?.subheadline ||
        cmsPage?.seo?.meta_description ||
        "Contact Nashwan Immobilien for property inquiries, available listings, and consultation requests.";
  const officeAddress =
    lang === "ar"
      ? "هينتر دين بيرغن 14A، 68766 هوكنهايم، ألمانيا"
      : lang === "de"
      ? locSec?.content_de?.address || "Hinter Den Bergen 14A, 68766 Hockenheim, Deutschland"
      : locSec?.content?.address || "Hinter Den Bergen 14A, 68766 Hockenheim, Germany";
  const officePhone = locSec?.content?.phone || "+49 176 63262176";
  const officeEmail = locSec?.content?.email || "info@nashwan-immobilien.de";
  const openingHours = resolveOpeningHours(settings, lang);
  const officeHours =
    lang === "ar"
      ? openingHours.weekdays
      : lang === "de"
      ? locSec?.content_de?.hours || openingHours.weekdays
      : locSec?.content?.hours || openingHours.weekdays;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!formData.fullName.trim()) {
      setFormError(
        tr("Bitte geben Sie Ihren vollständigen Namen ein.", "Please enter your full name.", "يرجى إدخال الاسم الكامل.")
      );
      return;
    }
    if (!isValidEmail(formData.email)) {
      setFormError(
        tr("Bitte geben Sie eine gültige E-Mail-Adresse ein.", "Please enter a valid email address.", "يرجى إدخال عنوان بريد إلكتروني صحيح.")
      );
      return;
    }
    if (formData.phone.trim() && !isValidPhone(formData.phone)) {
      setFormError(
        tr(
          "Bitte geben Sie eine gültige Telefonnummer ein (nur Ziffern, 7–18 Stellen).",
          "Please enter a valid phone number (digits only, 7–18 digits).",
          "يرجى إدخال رقم هاتف صحيح بالأرقام فقط (7 إلى 18 رقماً)."
        )
      );
      return;
    }
    if (!formData.message.trim()) {
      setFormError(
        tr("Bitte geben Sie Ihre Nachricht ein.", "Please enter your message.", "يرجى كتابة رسالتك.")
      );
      return;
    }
    try {
      const rawMessage = formData.message.trim();
      const messagePayload =
        inquiryTopic === "consultation"
          ? `[${tr("Beratungsanfrage", "Consultation Request", "طلب استشارة")}] ${rawMessage}`
          : rawMessage;
      await formApi.submitInquiry({
        name: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        message: messagePayload,
        type: "general",
      });
      setIsSubmitted(true);
    } catch (err: any) {
      setFormError(
        err?.message ||
          tr(
            "Nachricht konnte nicht gesendet werden. Bitte prüfen Sie Ihre Angaben und versuchen Sie es erneut.",
            "Could not send message. Please check your details and try again.",
            "تعذّر إرسال الرسالة. يرجى التحقق من البيانات والمحاولة مرة أخرى."
          )
      );
    }
  };

  const areas = [
    { name: "Hockenheim", address: "Hinter Den Bergen 14A, 68766 Hockenheim", desc: "Headquarters & Primary Brokerage" },
    { name: "Schwetzingen", address: "Local Service Territory", desc: "Residential & Historic Properties" },
    { name: "Walldorf / Wiesloch", address: "Local Service Territory", desc: "Commercial & Family Homes" },
    { name: "Ketsch", address: "Local Service Territory", desc: "Plots & Single-Family Homes" },
    { name: "Mannheim & Heidelberg", address: "Greater Metropolitan Region", desc: "Apartments & Urban Investments" },
  ];

  const currentAreaInfo = areas.find((a) => a.name === selectedArea) || areas[0];

  return (
    <div className="min-h-screen bg-[#F8F7F5] text-[#1C1C1C] flex flex-col justify-between selection:bg-[#D10101] selection:text-white overflow-x-clip">
      <Navbar />

      <main className="pt-32 sm:pt-36 pb-24 max-w-[1392px] w-full mx-auto px-6 md:px-8 flex-1">
        {/* Breadcrumb & Header */}
        <div className="mb-12">
          <div className="flex items-center gap-2 text-sm text-[#8E8B85] mb-4">
            <Link href="/" className="hover:text-[#1C1C1C] transition-colors">
              {t("nav.home")}
            </Link>
            <span>/</span>
            <span className="text-[#1C1C1C] font-medium">{t("nav.contact")}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-10 border-b border-[#E5E3E0]">
            <div className="lg:col-span-8">
              <span className="text-xs font-bold uppercase tracking-wider text-[#D10101] block mb-3">
                {heroBadge}
              </span>
              <h1
                className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-[#1C1C1C] leading-[1.05] whitespace-pre-line"
                style={{ fontFamily: "var(--font-manrope)" }}
              >
                {heroHeadline}
              </h1>
            </div>

            <div className="lg:col-span-4 pb-2">
              <p className="text-base sm:text-lg text-[#6E6B68] leading-relaxed">
                {heroSubheadline}
              </p>
            </div>
          </div>
        </div>

        {/* 01 — Contact Details & Message Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start mb-24">
          {/* Left Column: Direct Contact Info (lg:col-span-5) */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-6">
              <h3
                className="text-2xl font-bold text-[#1C1C1C]"
                style={{ fontFamily: "var(--font-manrope)" }}
              >
                {lang === "ar"
                  ? locSec?.content_ar?.headline || "التواصل المباشر وزيارة المكتب"
                  : lang === "de"
                  ? locSec?.content_de?.headline || "Direkter Kontakt"
                  : locSec?.content?.headline || locSec?.title || "Direct Contact"}
              </h3>
              <p className="text-sm text-[#6E6B68] leading-relaxed">
                {lang === "ar"
                  ? locSec?.content_ar?.body || "نحن متاحون عبر الهاتف أو البريد الإلكتروني أو للاستشارات الشخصية المجدولة في مكتبنا في هوكنهايم."
                  : lang === "de"
                  ? locSec?.content_de?.body || "Wir sind telefonisch, per E-Mail oder nach Terminvereinbarung persönlich in unserem Büro in Hockenheim für Sie da."
                  : locSec?.content?.body || "We are available by phone, email, or for scheduled in-person consultations at our Hockenheim office."}
              </p>
            </div>

            {/* Contact Cards */}
            <div className="space-y-4">
              {/* Office */}
              <div className="bg-white rounded-2xl p-6 border border-[#E5E3E0] flex items-start gap-4 shadow-sm">
                <div className="w-11 h-11 rounded-full bg-[#FFF1F1] text-[#D10101] flex items-center justify-center shrink-0">
                  <MapPin size={20} />
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#8E8B85] block mb-1">
                    {t("contact.our_office")}
                  </span>
                  <p className="text-sm font-semibold text-[#1C1C1C] leading-snug whitespace-pre-line">
                    {officeAddress}
                  </p>
                </div>
              </div>

              {/* Phone */}
              <div className="bg-white rounded-2xl p-6 border border-[#E5E3E0] flex items-start gap-4 shadow-sm">
                <div className="w-11 h-11 rounded-full bg-[#FFF1F1] text-[#D10101] flex items-center justify-center shrink-0">
                  <Phone size={20} />
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#8E8B85] block mb-1">
                    {t("home.phone_label")}
                  </span>
                  <a
                    href={`tel:${officePhone.replace(/\s+/g, "")}`}
                    dir="ltr"
                    className="text-base font-bold text-[#1C1C1C] hover:text-[#D10101] transition-colors inline-block"
                  >
                    {officePhone}
                  </a>
                  <p className="text-xs text-[#8E8B85] mt-0.5">{officeHours}</p>
                </div>
              </div>

              {/* Email */}
              <div className="bg-white rounded-2xl p-6 border border-[#E5E3E0] flex items-start gap-4 shadow-sm">
                <div className="w-11 h-11 rounded-full bg-[#FFF1F1] text-[#D10101] flex items-center justify-center shrink-0">
                  <Mail size={20} />
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#8E8B85] block mb-1">
                    {t("home.email_label")}
                  </span>
                  <a
                    href={`mailto:${officeEmail}`}
                    dir="ltr"
                    className="text-base font-bold text-[#1C1C1C] hover:text-[#D10101] transition-colors inline-block"
                  >
                    {officeEmail}
                  </a>
                  <p className="text-xs text-[#8E8B85] mt-0.5">
                    {tr("Wir antworten innerhalb von 24 Stunden", "We respond within 24 hours", "نرد خلال 24 ساعة")}
                  </p>
                </div>
              </div>

              {/* Opening Hours */}
              <div className="bg-white rounded-2xl p-6 border border-[#E5E3E0] flex items-start gap-4 shadow-sm">
                <div className="w-11 h-11 rounded-full bg-[#FFF1F1] text-[#D10101] flex items-center justify-center shrink-0">
                  <Clock size={20} />
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#8E8B85] block mb-1">
                    {t("contact.office_hours")}
                  </span>
                  <div className="text-sm font-semibold text-[#1C1C1C] space-y-1">
                    <p>{openingHours.weekdays}</p>
                    <p className="text-xs text-[#6E6B68] font-medium">{openingHours.saturday}</p>
                    <p className="text-xs text-[#6E6B68] font-medium">{openingHours.sunday}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Contact Form (lg:col-span-7) */}
          <div id="contact-form" className="lg:col-span-7 scroll-mt-28">
            <div className="bg-white rounded-[32px] p-8 sm:p-12 border border-[#E5E3E0] shadow-sm">
              <div className="mb-8">
                <h3
                  className="text-2xl sm:text-3xl font-bold text-[#1C1C1C]"
                  style={{ fontFamily: "var(--font-manrope)" }}
                >
                  {t("contact.send_message")}
                </h3>
                <p className="text-sm text-[#6E6B68] mt-1.5">
                  {tr(
                    "Geben Sie unten Ihre Daten ein – wir melden uns umgehend bei Ihnen.",
                    "Fill in your details below and we will get back to you promptly.",
                    "أدخل بياناتك أدناه وسنتواصل معك في أسرع وقت ممكن."
                  )}
                </p>
              </div>

              {isSubmitted ? (
                <div className="bg-[#FFF1F1] border border-[#D10101]/20 rounded-2xl p-8 text-center space-y-4 animate-in fade-in zoom-in-95 duration-200">
                  <CheckCircle2 size={48} className="text-[#D10101] mx-auto" />
                  <h4 className="text-xl font-bold text-[#1C1C1C]">{t("contact.sent_title")}</h4>
                  <p className="text-sm text-[#6E6B68] max-w-md mx-auto">
                    {t("contact.sent_desc")}
                  </p>
                  <button
                    onClick={() => {
                      setIsSubmitted(false);
                      setFormData({ fullName: "", email: "", phone: "", message: "" });
                    }}
                    className="mt-4 px-6 py-2.5 rounded-full bg-[#1C1C1C] text-white text-xs font-bold hover:bg-[#D10101] transition-colors"
                  >
                    {tr("Weitere Nachricht senden", "Send Another Message", "إرسال رسالة أخرى")}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-6">
                  {/* Inquiry Topic Switcher */}
                  <div className="space-y-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#6E6B68] block">
                      {tr("Anliegen", "Inquiry Topic", "موضوع التواصل")}
                    </span>
                    <div className="inline-flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setInquiryTopic("general")}
                        className={`px-4 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                          inquiryTopic === "general"
                            ? "bg-[#1C1C1C] text-white"
                            : "bg-[#F8F7F5] text-[#6E6B68] border border-[#E5E3E0] hover:text-[#1C1C1C]"
                        }`}
                      >
                        {tr("Allgemeine Anfrage", "General Inquiry", "استفسار عام")}
                      </button>
                      <button
                        type="button"
                        onClick={() => setInquiryTopic("consultation")}
                        className={`px-4 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                          inquiryTopic === "consultation"
                            ? "bg-[#D10101] text-white"
                            : "bg-[#F8F7F5] text-[#6E6B68] border border-[#E5E3E0] hover:text-[#1C1C1C]"
                        }`}
                      >
                        {t("nav.book_consultation")}
                      </button>
                    </div>
                  </div>

                  {/* Full Name & Email Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-[#6E6B68]">
                        {t("contact.full_name")}
                      </label>
                      <input
                        ref={nameInputRef}
                        type="text"
                        required
                        value={formData.fullName}
                        onChange={(e) =>
                          setFormData({ ...formData, fullName: e.target.value })
                        }
                        placeholder={tr("Ihr Name", "Your name", "اسمك الكامل")}
                        className="w-full h-12 px-4 rounded-xl border border-[#E5E3E0] bg-[#F8F7F5] text-sm text-[#1C1C1C] placeholder-[#8E8B85] focus:outline-none focus:border-[#D10101] transition-colors"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-[#6E6B68]">
                        {t("contact.email")}
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        placeholder="your@email.com"
                        className="w-full h-12 px-4 rounded-xl border border-[#E5E3E0] bg-[#F8F7F5] text-sm text-[#1C1C1C] placeholder-[#8E8B85] focus:outline-none focus:border-[#D10101] transition-colors"
                      />
                    </div>
                  </div>

                  {/* Phone Input */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-[#6E6B68]">
                      {tr("Telefon (optional)", "Phone (optional)", "رقم الهاتف (اختياري)")}
                    </label>
                    <input
                      type="tel"
                      inputMode="tel"
                      dir="ltr"
                      value={formData.phone}
                      onChange={(e) => {
                        setFormData({ ...formData, phone: sanitizePhoneInput(e.target.value) });
                        if (formError) setFormError(null);
                      }}
                      placeholder="+49 ..."
                      className="w-full h-12 px-4 rounded-xl border border-[#E5E3E0] bg-[#F8F7F5] text-sm text-[#1C1C1C] placeholder-[#8E8B85] focus:outline-none focus:border-[#D10101] transition-colors"
                    />
                  </div>

                  {/* Message Textarea */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-[#6E6B68]">
                      {t("contact.message")}
                    </label>
                    <textarea
                      required
                      rows={5}
                      value={formData.message}
                      onChange={(e) =>
                        setFormData({ ...formData, message: e.target.value })
                      }
                      placeholder={t("contact.message_placeholder")}
                      className="w-full p-4 rounded-xl border border-[#E5E3E0] bg-[#F8F7F5] text-sm text-[#1C1C1C] placeholder-[#8E8B85] focus:outline-none focus:border-[#D10101] transition-colors resize-none"
                    />
                  </div>

                  {/* Privacy Notice Box */}
                  <div className="p-4 rounded-xl border border-[#E5E3E0] bg-[#F8F7F5] flex items-start gap-3 text-xs text-[#6E6B68]">
                    <Info size={16} className="text-[#D10101] shrink-0 mt-0.5" />
                    <span>
                      {lang === "ar" ? (
                        <>
                          يرجى الاطلاع على{" "}
                          <Link href="/privacy" className="text-[#1C1C1C] font-semibold underline">
                            سياسة الخصوصية
                          </Link>{" "}
                          لمعرفة كيفية تعاملنا مع بياناتك الشخصية.
                        </>
                      ) : lang === "de" ? (
                        <>
                          Bitte beachten Sie unsere{" "}
                          <Link href="/privacy" className="text-[#1C1C1C] font-semibold underline">
                            Datenschutzerklärung
                          </Link>{" "}
                          für Informationen zum Umgang mit Ihren personenbezogenen Daten.
                        </>
                      ) : (
                        <>
                          Please see our{" "}
                          <Link href="/privacy" className="text-[#1C1C1C] font-semibold underline">
                            Privacy Policy
                          </Link>{" "}
                          for information on how we handle your personal data.
                        </>
                      )}
                    </span>
                  </div>

                  {/* Validation / Server Error */}
                  {formError && (
                    <div className="p-3.5 rounded-xl bg-[#FFF1F1] border border-[#D10101]/30 text-xs text-[#D10101] flex items-start gap-2 font-medium">
                      <AlertCircle size={16} className="shrink-0 mt-0.5" />
                      <span>{formError}</span>
                    </div>
                  )}

                  {/* Form Actions */}
                  <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <span className="text-xs text-[#8E8B85]">
                      {tr("* Pflichtfeld", "* Required field", "* حقل مطلوب")}
                    </span>
                    <button
                      type="submit"
                      className="w-full sm:w-auto h-12 px-8 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-all active:scale-95"
                    >
                      <span>{t("contact.send_btn")}</span>
                      <ArrowRight size={16} className={lang === "ar" ? "rotate-180" : ""} />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* 02 — Area Selector: Find Your Local Contact */}
        <LocalContactSection />

        {/* 03 — Location Map */}
        <section className="mb-24">
          <div className="mb-8">
            <span className="text-xs font-bold uppercase tracking-wider text-[#D10101] block mb-2">
              {t("contact.our_office")}
            </span>
            <h2
              className="text-3xl sm:text-4xl font-bold text-[#1C1C1C]"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              {t("home.contact_title")}
            </h2>
            <p className="text-sm text-[#6E6B68] mt-1">
              {officeAddress}
            </p>
          </div>

          <div className="relative w-full h-[440px] sm:h-[500px] rounded-[32px] overflow-hidden bg-[#EAE8E4] border border-[#E5E3E0] shadow-md">
            <Image
              src="/images/map-placeholder.png"
              alt="Location map of Nashwan Immobilien in Hockenheim"
              fill
              className="object-cover"
            />

            {/* Office Pin in Center */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-2">
              <div className="w-12 h-12 rounded-full bg-[#D10101] text-white flex items-center justify-center shadow-2xl animate-bounce">
                <MapPin size={24} />
              </div>
              <div className="bg-white/95 backdrop-blur-md rounded-2xl px-5 py-3 shadow-xl border border-[#E5E3E0] text-center">
                <h4 className="text-sm font-bold text-[#1C1C1C]">
                  Nashwan Immobilien
                </h4>
                <p className="text-xs text-[#8E8B85]">
                  Hinter Den Bergen 14A, Hockenheim
                </p>
              </div>
            </div>
          </div>
        </section>

        {extraSections.map((section) => (
          <SectionRegistry key={section.id} section={section} />
        ))}

        {/* 04 — Consultation Band */}
        <section className="bg-[#1C1C1C] text-white rounded-[32px] p-8 sm:p-12 lg:p-14 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2">
            <h3
              className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              {tr("Sprechen Sie lieber persönlich mit uns?", "Prefer to Talk in Person?", "تفضّل التحدث معنا شخصياً؟")}
            </h3>
            <p className="text-neutral-400 text-sm sm:text-base">
              {tr(
                "Vereinbaren Sie eine kostenlose Erstberatung mit unserem Büro.",
                "Book a free initial consultation with our office.",
                "احجز استشارة أولية مجانية مع فريق مكتبنا."
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={handleBookConsultationClick}
            className="h-12 px-8 rounded-full bg-white hover:bg-neutral-100 text-[#1C1C1C] text-sm font-bold flex items-center justify-center gap-2 shadow-lg transition-transform active:scale-95 shrink-0 cursor-pointer"
          >
            <span>{t("nav.book_consultation")}</span>
            <ArrowRight size={16} className={`text-[#D10101] ${lang === "ar" ? "rotate-180" : ""}`} />
          </button>
        </section>
      </main>

      {/* Spacer before footer */}
      <div className="h-24" />

      <Footer />
    </div>
  );
}
