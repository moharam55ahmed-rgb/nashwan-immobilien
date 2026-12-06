"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowLeft,
  Check,
  KeyRound,
  Home,
  Building2,
  Trees,
  Briefcase,
  MapPin,
  Calendar,
  Upload,
  Trash2,
  Info,
  Edit3,
  X,
  FileText,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useServiceFormConfig, CustomQuestionsBlock } from "@/components/forms/DynamicServiceFields";
import { useLanguage } from "@/context/LanguageContext";
import { formApi } from "@/lib/api";

// Property Types for Step 2
interface PropertyTypeItem {
  id: string;
  label: string;
  labelDe: string;
  labelAr: string;
  icon: React.ReactNode;
}

const PROPERTY_TYPES: PropertyTypeItem[] = [
  { id: "Apartments", label: "Apartments", labelDe: "Wohnungen", labelAr: "شقق", icon: <Building2 size={20} /> },
  { id: "Houses", label: "Houses", labelDe: "Häuser", labelAr: "منازل", icon: <Home size={20} /> },
  { id: "Land & Plots", label: "Land & Plots", labelDe: "Grundstücke", labelAr: "أراضٍ وقطع أراضٍ", icon: <Trees size={20} /> },
  { id: "Commercial", label: "Commercial", labelDe: "Gewerbe", labelAr: "عقارات تجارية", icon: <Briefcase size={20} /> },
];

interface UploadedFileItem {
  id: string;
  name: string;
  size: string;
}

export default function SearchRequestPage() {
  const { isDe, isAr, tr } = useLanguage();

  /**
   * Exact 5-Step Sequence from Official Figma & Reference Screenshots:
   * Step 1: Request type (Rent / Buy)
   * Step 2: Property preferences (Property type, Preferred cities, Search radius slider, Budget, Rooms, Living area)
   * Step 3: Household & requirements (Adults, Children, Move-in date, Pets, Parking/Garage, Balcony, Terrace, Elevator)
   * Step 4: Financial details & documents (Household net income / Equity, SCHUFA upload, Supporting documents upload)
   * Step 5: Review & submit (Warning alert, sample data badge, 5 summary cards with working Edit buttons)
   * Confirmation Screen: Your Search Request Has Been Submitted (Status pill, summary table, info note, View My Request, Back to Homepage)
   */
  const [step, setStep] = useState<number>(1);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submissionReference, setSubmissionReference] = useState<string>("SR-0042");

  // Step 1: Request Type
  const [requestType, setRequestType] = useState<"Rent" | "Buy">("Rent");

  // Step 2: Property Preferences
  const [propertyType, setPropertyType] = useState<string>("Apartments");
  const [cityInput, setCityInput] = useState<string>("");
  const [preferredCities, setPreferredCities] = useState<string[]>(["Hockenheim", "Schwetzingen"]);
  const [searchRadius, setSearchRadius] = useState<number>(25);
  const [maxBudget, setMaxBudget] = useState<string>("1,200");
  const [rooms, setRooms] = useState<string>("3");
  const [livingArea, setLivingArea] = useState<string>("80");

  // Step 3: Household & Requirements
  const [adults, setAdults] = useState<string>("2");
  const [children, setChildren] = useState<string>("1");
  const [moveInDate, setMoveInDate] = useState<string>("01.02.2027");
  const [hasPets, setHasPets] = useState<"Yes" | "No">("No");
  const [hasParking, setHasParking] = useState<"Yes" | "No">("Yes");
  const [hasBalcony, setHasBalcony] = useState<"Yes" | "No">("Yes");
  const [hasTerrace, setHasTerrace] = useState<"Yes" | "No">("No");
  const [hasElevator, setHasElevator] = useState<"Yes" | "No">("No");

  // Step 4: Financial Details & Documents
  const [netIncome, setNetIncome] = useState<string>("3,800");
  const [schufaDocs, setSchufaDocs] = useState<UploadedFileItem[]>([]);
  const [supportingDocs, setSupportingDocs] = useState<UploadedFileItem[]>([]);

  // Validation errors
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // Dynamic service fields & custom admin questions
  const serviceConfig = useServiceFormConfig("search_request");
  const [customAnswers, setCustomAnswers] = useState<Record<string, string>>({});
  const setCustomAnswer = (key: string, value: string) => {
    setCustomAnswers((prev) => ({ ...prev, [key]: value }));
    if (errors[`custom_${key}`]) {
      setErrors((prev) => ({ ...prev, [`custom_${key}`]: "" }));
    }
  };

  const fMaxBudget = serviceConfig.getField("max_budget", {
    label:
      requestType === "Rent"
        ? tr("Maximale Kaltmiete", "Maximum base rent (max. Kaltmiete)", "الحد الأقصى للإيجار الأساسي (max. Kaltmiete)")
        : tr("Maximaler Kaufpreis", "Maximum purchase price (max. Kaufpreis)", "الحد الأقصى لسعر الشراء (max. Kaufpreis)"),
    placeholder:
      requestType === "Rent"
        ? tr("Betrag in € pro Monat", "Amount in € per month", "المبلغ باليورو شهرياً")
        : tr("Betrag in €", "Amount in €", "المبلغ باليورو (€)"),
    required: true,
  });
  const fMinRooms = serviceConfig.getField("min_rooms", { label: tr("Anzahl Zimmer", "Number of rooms (Zimmer)", "عدد الغرف (Zimmer)"), placeholder: tr("z. B. 3", "e.g. 3", "مثال: 3"), required: true });
  const fMinLivingArea = serviceConfig.getField("min_living_area", { label: tr("Wohnfläche", "Living area (Wohnfläche)", "المساحة السكنية (Wohnfläche)"), placeholder: tr("Fläche in m²", "Area in m²", "المساحة بالمتر المربع"), required: true });
  const fAdults = serviceConfig.getField("adults_count", { label: tr("Anzahl Erwachsene", "Number of adults (Erwachsene)", "عدد البالغين (Erwachsene)"), placeholder: tr("z. B. 2", "e.g. 2", "مثال: 2"), required: true });
  const fChildren = serviceConfig.getField("children_count", { label: tr("Anzahl Kinder", "Number of children (Kinder)", "عدد الأطفال (Kinder)"), placeholder: tr("z. B. 0", "e.g. 0", "مثال: 0"), required: false });
  const fMoveIn = serviceConfig.getField("desired_move_in_date", { label: tr("Gewünschtes Einzugsdatum", "Desired move-in date (Einzugsdatum)", "تاريخ الانتقال المطلوب (Einzugsdatum)"), placeholder: tr("TT.MM.JJJJ", "DD.MM.YYYY", "DD.MM.YYYY"), required: true });
  const fNetIncome = serviceConfig.getField("net_income", { label: tr("Haushaltsnettoeinkommen", "Household net income (Haushaltsnettoeinkommen)", "صافي دخل الأسرة (Haushaltsnettoeinkommen)"), placeholder: tr("Betrag in € pro Monat", "Amount in € per month", "المبلغ باليورو شهرياً"), required: true });

  // Display helpers (preserve English state & API payload values)
  const displayRequestType = (val: "Rent" | "Buy") =>
    val === "Rent" ? tr("Mieten", "Rent", "إيجار") : tr("Kaufen", "Buy", "شراء");
  const displayPropertyType = (val: string) => {
    const found = PROPERTY_TYPES.find((p) => p.id === val);
    return found ? (isAr ? found.labelAr : isDe ? found.labelDe : found.label) : val;
  };
  const displayYesNo = (val: "Yes" | "No") =>
    val === "Yes" ? tr("Ja", "Yes", "نعم") : tr("Nein", "No", "لا");

  // File input refs
  const schufaInputRef = useRef<HTMLInputElement>(null);
  const supportInputRef = useRef<HTMLInputElement>(null);

  // Format file size
  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const handleSchufaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles: UploadedFileItem[] = Array.from(e.target.files).map((f) => ({
        id: Math.random().toString(36).substring(2, 9),
        name: f.name,
        size: formatFileSize(f.size),
      }));
      setSchufaDocs((prev) => [...prev, ...newFiles]);
    }
  };

  const handleSupportUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles: UploadedFileItem[] = Array.from(e.target.files).map((f) => ({
        id: Math.random().toString(36).substring(2, 9),
        name: f.name,
        size: formatFileSize(f.size),
      }));
      setSupportingDocs((prev) => [...prev, ...newFiles]);
    }
  };

  // Add City
  const handleAddCity = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && cityInput.trim()) {
      e.preventDefault();
      if (!preferredCities.includes(cityInput.trim())) {
        setPreferredCities([...preferredCities, cityInput.trim()]);
      }
      setCityInput("");
    }
  };

  const handleRemoveCity = (cityToRemove: string) => {
    setPreferredCities(preferredCities.filter((c) => c !== cityToRemove));
  };

  // Step validations
  const validateStep2 = () => {
    const errs: { [key: string]: string } = {
      ...serviceConfig.validateCustomStep(2, customAnswers),
    };
    if (fMaxBudget.visible && fMaxBudget.required && !maxBudget.trim()) errs.maxBudget = tr("Budget ist erforderlich", "Budget is required", "الميزانية مطلوبة");
    if (fMinRooms.visible && fMinRooms.required && !rooms.trim()) errs.rooms = tr("Anzahl der Zimmer ist erforderlich", "Rooms count is required", "عدد الغرف مطلوب");
    if (fMinLivingArea.visible && fMinLivingArea.required && !livingArea.trim()) errs.livingArea = tr("Wohnfläche ist erforderlich", "Living area is required", "المساحة السكنية مطلوبة");
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateStep3 = () => {
    const errs: { [key: string]: string } = {
      ...serviceConfig.validateCustomStep(3, customAnswers),
    };
    if (fAdults.visible && fAdults.required && !adults.trim()) errs.adults = tr("Anzahl der Erwachsenen ist erforderlich", "Number of adults is required", "عدد البالغين مطلوب");
    if (fMoveIn.visible && fMoveIn.required && !moveInDate.trim()) errs.moveInDate = tr("Gewünschtes Einzugsdatum ist erforderlich", "Desired move-in date is required", "تاريخ الانتقال المطلوب مطلوب");
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateStep4 = () => {
    const errs: { [key: string]: string } = {
      ...serviceConfig.validateCustomStep(4, customAnswers),
    };
    if (fNetIncome.visible && fNetIncome.required && !netIncome.trim()) errs.netIncome = tr("Haushaltsnettoeinkommen ist erforderlich", "Household net income is required", "صافي دخل الأسرة مطلوب");
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleContinue = () => {
    if (step === 1) {
      setStep(2);
      window.scrollTo({ top: 120, behavior: "smooth" });
    } else if (step === 2) {
      if (validateStep2()) {
        setStep(3);
        window.scrollTo({ top: 120, behavior: "smooth" });
      }
    } else if (step === 3) {
      if (validateStep3()) {
        setStep(4);
        window.scrollTo({ top: 120, behavior: "smooth" });
      }
    } else if (step === 4) {
      if (validateStep4()) {
        setStep(5);
        window.scrollTo({ top: 120, behavior: "smooth" });
      }
    } else if (step === 5) {
      setSubmitError(null);
      setIsSubmitting(true);
      formApi
        .submitSearchRequest({
          request_type: requestType,
          property_types: [propertyType],
          preferred_cities: preferredCities,
          search_radius_km: searchRadius,
          max_budget: parseFloat(maxBudget.replace(/,/g, "")) || 1200,
          min_rooms: parseFloat(rooms) || 3,
          min_living_area: parseFloat(livingArea) || 80,
          adults_count: parseInt(adults) || 1,
          children_count: parseInt(children) || 0,
          desired_move_in_date: moveInDate,
          has_pets: hasPets === "Yes",
          has_parking: hasParking === "Yes",
          has_balcony: hasBalcony === "Yes",
          has_terrace: hasTerrace === "Yes",
          has_elevator: hasElevator === "Yes",
          household_net_income: parseFloat(netIncome.replace(/,/g, "")) || null,
          custom_answers: serviceConfig.buildCustomPayload(customAnswers),
        })
        .then((res) => {
          if (res && res.reference_no) {
            setSubmissionReference(res.reference_no);
          }
          setIsSubmitted(true);
          window.scrollTo({ top: 120, behavior: "smooth" });
        })
        .catch((err: any) => {
          setSubmitError(
            err?.message ||
              tr(
                "Ihr Suchauftrag konnte nicht gesendet werden. Bitte versuchen Sie es erneut.",
                "Could not submit your search request. Please try again.",
                "تعذر إرسال طلب البحث الخاص بك. يرجى المحاولة مرة أخرى."
              )
          );
        })
        .finally(() => {
          setIsSubmitting(false);
        });
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep((prev) => prev - 1);
      window.scrollTo({ top: 120, behavior: "smooth" });
    }
  };

  const handleEditTargetStep = (targetStep: number) => {
    setStep(targetStep);
    window.scrollTo({ top: 120, behavior: "smooth" });
  };

  // Header Context
  const getHeaderContext = () => {
    const reqTypeLabel = displayRequestType(requestType);
    const reqTypeDePhrase = requestType === "Rent" ? "Mietanfrage" : "Kaufanfrage";
    switch (step) {
      case 1:
        return {
          title: tr("Sagen Sie uns, wonach Sie suchen.", "Tell Us What You Are Looking For.", "أخبرنا عمّا تبحث عنه."),
          subtitle: tr(
            "Übermitteln Sie uns Ihre detaillierten Anforderungen für Ihre gewünschte Miet- oder Kaufimmobilie. Beginnen Sie mit der Wahl der Anfrageart.",
            "Submit your detailed requirements for a property you would like to rent or buy. Start by choosing the type of request.",
            "قدّم متطلباتك التفصيلية للعقار الذي ترغب في استئجاره أو شرائه. ابدأ باختيار نوع الطلب."
          ),
        };
      case 2:
        return {
          title: tr("Immobilienpräferenzen", "Property Preferences", "تفضيلات العقار"),
          subtitle: tr(`Schritt 2 von 5 · ${reqTypeDePhrase}`, `Step 2 of 5 · ${requestType} request`, `الخطوة 2 من 5 · طلب ${reqTypeLabel}`),
        };
      case 3:
        return {
          title: tr("Haushalt & Anforderungen", "Household & Requirements", "الأسرة والمتطلبات"),
          subtitle: tr(`Schritt 3 von 5 · ${reqTypeDePhrase}`, `Step 3 of 5 · ${requestType} request`, `الخطوة 3 من 5 · طلب ${reqTypeLabel}`),
        };
      case 4:
        return {
          title: tr("Finanzielle Angaben & Unterlagen", "Financial Details & Documents", "التفاصيل المالية والمستندات"),
          subtitle: tr(`Schritt 4 von 5 · ${reqTypeDePhrase}`, `Step 4 of 5 · ${requestType} request`, `الخطوة 4 من 5 · طلب ${reqTypeLabel}`),
        };
      case 5:
        return {
          title: tr("Prüfen & absenden", "Review & Submit", "المراجعة والإرسال"),
          subtitle: tr(
            `Schritt 5 von 5 · ${reqTypeDePhrase} — prüfen Sie alle Angaben vor dem Absenden.`,
            `Step 5 of 5 · ${requestType} request — check all information before submitting.`,
            `الخطوة 5 من 5 · طلب ${reqTypeLabel} — راجع جميع المعلومات قبل الإرسال.`
          ),
        };
      default:
        return {
          title: tr("Sagen Sie uns, wonach Sie suchen.", "Tell Us What You Are Looking For.", "أخبرنا عمّا تبحث عنه."),
          subtitle: "",
        };
    }
  };

  const headerContext = getHeaderContext();

  return (
    <div className="min-h-screen bg-[#F8F7F5] text-[#1C1C1C] flex flex-col justify-between selection:bg-[#D10101] selection:text-white">
      <Navbar />

      <main className="pt-32 sm:pt-36 pb-24 max-w-[1392px] w-full mx-auto px-6 md:px-8 flex-1">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-[#8E8B85] mb-6">
          <Link href="/" className="hover:text-[#1C1C1C] transition-colors">
            {tr("Startseite", "Home", "الرئيسية")}
          </Link>
          <span>/</span>
          <span className="text-[#8E8B85]">{tr("Leistungen", "Services", "الخدمات")}</span>
          <span>/</span>
          <span className="text-[#1C1C1C] font-medium">
            {tr("Suchauftrag", "Property Search Request", "طلب البحث عن عقار")}
          </span>
        </div>

        {/* ================= CONFIRMATION SCREEN (Images 14 & 15) ================= */}
        {isSubmitted ? (
          <div className="py-6 flex flex-col items-center">
            <div className="max-w-[840px] w-full bg-white rounded-[32px] p-6 sm:p-12 md:p-16 border border-[#E5E3E0] shadow-sm space-y-7">
              {/* Status Row */}
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full border-[1.5px] border-[#16A34A] flex items-center justify-center text-[#16A34A] bg-[#DCFCE7]/30">
                  <Check size={20} strokeWidth={2.5} />
                </div>
                <div className="px-3.5 py-1 rounded-full border border-[#16A34A] text-[#16A34A] text-xs font-semibold bg-[#DCFCE7]/20">
                  {tr("Eingereicht", "Submitted", "تم الإرسال")}
                </div>
              </div>

              {/* Heading Group */}
              <div className="space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#D10101] block">
                  {tr("SUCHAUFTRAG", "PROPERTY SEARCH REQUEST", "طلب البحث عن عقار")}
                </span>
                <h1
                  className="text-3xl sm:text-4xl md:text-[38px] font-bold text-[#1C1C1C] tracking-tight leading-[1.2]"
                  style={{ fontFamily: "var(--font-manrope)" }}
                >
                  {tr("Ihr Suchauftrag wurde übermittelt", "Your Search Request Has Been Submitted", "تم إرسال طلب البحث الخاص بك")}
                </h1>
                <p className="text-base text-[#6E6B68] leading-relaxed max-w-2xl">
                  {tr(
                    "Ihre Anfrage ist bei uns eingegangen. Sie können den Fortschritt jederzeit in Ihrem Konto verfolgen.",
                    "Your request has been received. You can track its progress in your account.",
                    "تم استلام طلبك بنجاح. يمكنك متابعة حالته في حسابك."
                  )}
                </p>
              </div>

              {/* Summary Table */}
              <div className="border-t border-b border-[#E5E3E0] divide-y divide-[#E5E3E0] py-1 text-sm">
                <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="text-[#8E8B85]">{tr("Anfrageart", "Request type", "نوع الطلب")}</span>
                  <span className="font-semibold text-[#1C1C1C]">{displayRequestType(requestType)}</span>
                </div>
                <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="text-[#8E8B85]">{tr("Eingereicht am", "Submitted on", "تاريخ الإرسال")}</span>
                  <span className="font-semibold text-[#1C1C1C]">{new Date().toLocaleDateString("de-DE")}</span>
                </div>
                <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="text-[#8E8B85]">{tr("Referenznummer", "Reference", "الرقم المرجعي")}</span>
                  <span className="font-semibold text-[#1C1C1C]">{submissionReference}</span>
                </div>
                <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="text-[#8E8B85]">{tr("Kosten", "Cost", "التكلفة")}</span>
                  <span className="font-semibold text-[#1C1C1C]">{tr("Kostenlos", "Free of charge", "مجاني بالكامل")}</span>
                </div>
              </div>

              {/* Info Note */}
              <div className="p-4 rounded-xl border border-[#E5E3E0] bg-[#F8F7F5] flex items-start gap-3 text-xs text-[#6E6B68] leading-relaxed">
                <Info size={16} className="text-[#3B82F6] shrink-0 mt-0.5" />
                <span>
                  {tr(
                    "Sie können Ihre Anfrage unter «Meine Anfragen» einsehen. Eingereichte Anfragen können nicht bearbeitet oder storniert werden.",
                    "You can view your request under My Requests. Submitted requests cannot be edited or cancelled.",
                    "يمكنك عرض طلبك ضمن «طلباتي». لا يمكن تعديل الطلبات المرسلة أو إلغاؤها."
                  )}
                </span>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row items-center gap-3.5">
                <Link
                  href="/account/search-requests"
                  className="w-full sm:w-auto h-[52px] px-8 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-sm font-bold flex items-center justify-center gap-2.5 shadow-sm transition-all cursor-pointer"
                >
                  <span>{tr("Meine Anfrage ansehen", "View My Request", "عرض طلبي")}</span>
                  <ArrowRight size={16} className={isAr ? "rotate-180" : ""} />
                </Link>
                <Link
                  href="/"
                  className="w-full sm:w-auto h-[52px] px-8 rounded-full bg-white hover:bg-[#F8F7F5] border border-[#1C1C1C] text-[#1C1C1C] text-sm font-semibold flex items-center justify-center transition-colors cursor-pointer"
                >
                  {tr("Zurück zur Startseite", "Back to Homepage", "العودة إلى الرئيسية")}
                </Link>
              </div>
            </div>
          </div>
        ) : (
          /* ================= MULTI-STEP JOURNEY (Steps 1 to 5) ================= */
          <div>
            {/* Step Header */}
            <div className="pb-8 border-b border-[#E5E3E0] mb-10">
              <span className="text-xs font-bold uppercase tracking-wider text-[#D10101] block mb-2">
                {tr("SUCHAUFTRAG", "PROPERTY SEARCH REQUEST", "طلب البحث عن عقار")}
              </span>
              <h1
                className="text-3xl sm:text-5xl font-bold tracking-tight text-[#1C1C1C]"
                style={{ fontFamily: "var(--font-manrope)" }}
              >
                {headerContext.title}
              </h1>
              <p className="text-base text-[#6E6B68] mt-2 max-w-2xl leading-relaxed">
                {headerContext.subtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              {/* Form Content Area (8 Cols) */}
              <div className="lg:col-span-8 space-y-8">
                {/* ---------------- STEP 1: Request type (Image 1) ---------------- */}
                {step === 1 && (
                  <div className="space-y-8">
                    <div className="bg-white rounded-[32px] p-6 sm:p-10 border border-[#E5E3E0] shadow-sm space-y-6">
                      <div className="space-y-1">
                        <h3
                          className="text-2xl font-semibold text-[#1C1C1C] tracking-tight"
                          style={{ fontFamily: "var(--font-manrope)" }}
                        >
                          {tr("Anfrageart", "Request type", "نوع الطلب")}
                        </h3>
                        <label className="text-sm font-medium text-[#6E6B68] block">
                          {tr("Möchten Sie mieten oder kaufen? *", "Would you like to rent or buy? *", "هل ترغب في الاستئجار أم الشراء؟ *")}
                        </label>
                      </div>

                      {/* 2 Options: Rent vs Buy */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Rent */}
                        <button
                          type="button"
                          onClick={() => setRequestType("Rent")}
                          className={`p-6 rounded-2xl border text-start flex flex-col justify-between gap-4 transition-all cursor-pointer bg-white ${
                            requestType === "Rent"
                              ? "border-2 border-[#D10101] shadow-xs"
                              : "border-[#E5E3E0] hover:border-[#1C1C1C]"
                          }`}
                        >
                          <div className="flex items-center justify-between w-full">
                            <div className="w-12 h-12 rounded-full flex items-center justify-center bg-[#F8F7F5] text-[#1C1C1C]">
                              <KeyRound size={20} />
                            </div>
                            <div
                              className={`w-5 h-5 rounded-full flex items-center justify-center border-2 ${
                                requestType === "Rent"
                                  ? "border-[#D10101] bg-[#D10101]"
                                  : "border-[#D1D0CE] bg-white"
                              }`}
                            >
                              {requestType === "Rent" && (
                                <div className="w-2 h-2 rounded-full bg-white" />
                              )}
                            </div>
                          </div>
                          <div className="space-y-1">
                            <span className="font-semibold text-base text-[#1C1C1C] block">
                              {tr("Mieten", "Rent", "إيجار")}
                            </span>
                            <p className="text-xs text-[#6E6B68]">
                              {tr("Ich suche eine Mietimmobilie.", "Looking for a rental property.", "أبحث عن عقار للإيجار.")}
                            </p>
                          </div>
                        </button>

                        {/* Buy */}
                        <button
                          type="button"
                          onClick={() => setRequestType("Buy")}
                          className={`p-6 rounded-2xl border text-start flex flex-col justify-between gap-4 transition-all cursor-pointer bg-white ${
                            requestType === "Buy"
                              ? "border-2 border-[#D10101] shadow-xs"
                              : "border-[#E5E3E0] hover:border-[#1C1C1C]"
                          }`}
                        >
                          <div className="flex items-center justify-between w-full">
                            <div className="w-12 h-12 rounded-full flex items-center justify-center bg-[#F8F7F5] text-[#1C1C1C]">
                              <Home size={20} />
                            </div>
                            <div
                              className={`w-5 h-5 rounded-full flex items-center justify-center border-2 ${
                                requestType === "Buy"
                                  ? "border-[#D10101] bg-[#D10101]"
                                  : "border-[#D1D0CE] bg-white"
                              }`}
                            >
                              {requestType === "Buy" && (
                                <div className="w-2 h-2 rounded-full bg-white" />
                              )}
                            </div>
                          </div>
                          <div className="space-y-1">
                            <span className="font-semibold text-base text-[#1C1C1C] block">
                              {tr("Kaufen", "Buy", "شراء")}
                            </span>
                            <p className="text-xs text-[#6E6B68]">
                              {tr("Ich suche eine Immobilie zum Kauf.", "Looking for a property to purchase.", "أبحث عن عقار للشراء.")}
                            </p>
                          </div>
                        </button>
                      </div>

                      <p className="text-xs text-[#8E8B85]">
                        {tr("Die folgenden Fragen richten sich nach Ihrer Auswahl.", "The following questions depend on your choice.", "تعتمد الأسئلة التالية على اختيارك.")}
                      </p>
                    </div>

                    {/* Navigation: Image 4 */}
                    <div className="flex items-center justify-between pt-2">
                      <p className="text-xs text-[#8E8B85]">
                        {tr("Alle mit * markierten Felder sind Pflichtfelder.", "All fields marked * are required.", "جميع الحقول المميزة بـ * مطلوبة.")}
                      </p>
                      <button
                        type="button"
                        onClick={handleContinue}
                        className="h-12 px-8 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-sm font-semibold flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                      >
                        <span>{tr("Weiter", "Continue", "متابعة")}</span>
                        <ArrowRight size={16} className={isAr ? "rotate-180" : ""} />
                      </button>
                    </div>
                  </div>
                )}

                {/* ---------------- STEP 2: Property preferences (Images 2, 3, 4) ---------------- */}
                {step === 2 && (
                  <div className="space-y-8">
                    {/* Card 1: What kind of property? */}
                    <div className="bg-white rounded-[32px] p-6 sm:p-10 border border-[#E5E3E0] shadow-sm space-y-6">
                      <div className="space-y-1">
                        <h3
                          className="text-2xl font-semibold text-[#1C1C1C] tracking-tight"
                          style={{ fontFamily: "var(--font-manrope)" }}
                        >
                          {tr("Welche Art von Immobilie?", "What kind of property?", "ما نوع العقار؟")}
                        </h3>
                        <label className="text-sm font-medium text-[#6E6B68] block">
                          {tr("Objektart *", "Property type (Objektart) *", "نوع العقار (Objektart) *")}
                        </label>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {PROPERTY_TYPES.map((pt) => {
                          const isSelected = propertyType === pt.id;
                          return (
                            <button
                              key={pt.id}
                              type="button"
                              onClick={() => setPropertyType(pt.id)}
                              className={`p-5 rounded-2xl border text-start flex flex-col justify-between h-32 transition-all cursor-pointer bg-white ${
                                isSelected
                                  ? "border-2 border-[#D10101] shadow-xs"
                                  : "border-[#E5E3E0] hover:border-[#1C1C1C]"
                              }`}
                            >
                              <div className="flex items-center justify-between w-full">
                                <div className="w-10 h-10 rounded-full flex items-center justify-center bg-[#F8F7F5] text-[#1C1C1C]">
                                  {pt.icon}
                                </div>
                                <div
                                  className={`w-5 h-5 rounded-full flex items-center justify-center border-2 ${
                                    isSelected
                                      ? "border-[#D10101] bg-[#D10101]"
                                      : "border-[#D1D0CE] bg-white"
                                  }`}
                                >
                                  {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                                </div>
                              </div>
                              <span className="font-semibold text-sm text-[#1C1C1C] block">
                                {isAr ? pt.labelAr : isDe ? pt.labelDe : pt.label}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Card 2: Preferred location(s) */}
                    <div className="bg-white rounded-[32px] p-6 sm:p-10 border border-[#E5E3E0] shadow-sm space-y-6">
                      <h3
                        className="text-2xl font-semibold text-[#1C1C1C] tracking-tight"
                        style={{ fontFamily: "var(--font-manrope)" }}
                      >
                        {tr("Bevorzugte Lage(n)", "Preferred location(s)", "الموقع / المواقع المفضلة")}
                      </h3>

                      <div className="space-y-2">
                        <div className="relative">
                          <MapPin
                            size={16}
                            className="absolute start-4 top-1/2 -translate-y-1/2 text-[#8E8B85]"
                          />
                          <input
                            type="text"
                            value={cityInput}
                            onChange={(e) => setCityInput(e.target.value)}
                            onKeyDown={handleAddCity}
                            placeholder={tr("Ort suchen und hinzufügen", "Search and add a city", "ابحث وأضف مدينة")}
                            className="w-full h-12 ps-11 pe-4 rounded-xl border border-[#E5E3E0] bg-white text-sm text-[#1C1C1C] placeholder:text-[#8E8B85] focus:outline-none focus:border-[#D10101]"
                          />
                        </div>
                        <p className="text-xs text-[#8E8B85]">
                          {tr("Sie können mehrere Orte hinzufügen.", "You can add more than one city.", "يمكنك إضافة أكثر من مدينة.")}
                        </p>

                        {/* City Pills */}
                        {preferredCities.length > 0 && (
                          <div className="flex flex-wrap gap-2 pt-2">
                            {preferredCities.map((city) => (
                              <span
                                key={city}
                                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F8F7F5] border border-[#E5E3E0] text-xs font-semibold text-[#1C1C1C]"
                              >
                                {city}
                                <button
                                  type="button"
                                  onClick={() => handleRemoveCity(city)}
                                  className="text-[#8E8B85] hover:text-[#D10101]"
                                >
                                  <X size={13} />
                                </button>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Search Radius Slider */}
                      <div className="space-y-3 pt-2">
                        <div className="flex items-center justify-between">
                          <label className="text-sm font-medium text-[#1C1C1C]">
                            {tr("Suchradius *", "Search radius *", "نطاق البحث *")}
                          </label>
                          <span className="text-sm font-semibold text-[#1C1C1C] px-3 py-1 rounded-lg bg-[#F8F7F5] border border-[#E5E3E0]">
                            {searchRadius} {isAr ? "كم" : "km"}
                          </span>
                        </div>
                        <input
                          type="range"
                          min={10}
                          max={100}
                          step={5}
                          value={searchRadius}
                          onChange={(e) => setSearchRadius(Number(e.target.value))}
                          className="w-full accent-[#D10101] cursor-pointer"
                        />
                        <div className="flex items-center justify-between text-xs text-[#8E8B85]">
                          <span>10 {isAr ? "كم" : "km"}</span>
                          <span>100 {isAr ? "كم" : "km"}</span>
                        </div>
                        <p className="text-xs text-[#8E8B85]">
                          {tr(
                            "Wählen Sie einen Umkreis zwischen 10 und 100 km um Ihre bevorzugten Orte.",
                            "Choose a radius between 10 and 100 km around your preferred cities.",
                            "اختر نطاقاً يتراوح بين 10 و100 كم حول مدنك المفضلة."
                          )}
                        </p>
                      </div>
                    </div>

                    {/* Card 3: Budget & size */}
                    <div className="bg-white rounded-[32px] p-6 sm:p-10 border border-[#E5E3E0] shadow-sm space-y-6">
                      <h3
                        className="text-2xl font-semibold text-[#1C1C1C] tracking-tight"
                        style={{ fontFamily: "var(--font-manrope)" }}
                      >
                        {tr("Budget & Größe", "Budget & size", "الميزانية والمساحة")}
                      </h3>

                      {/* Maximum base rent or purchase price */}
                      {fMaxBudget.visible && (
                        <div className="space-y-1.5">
                          <label className="text-sm font-medium text-[#1C1C1C] block">
                            {fMaxBudget.labelWithStar}
                          </label>
                          <input
                            type="text"
                            value={maxBudget}
                            onChange={(e) => {
                              setMaxBudget(e.target.value);
                              if (errors.maxBudget) setErrors((prev) => ({ ...prev, maxBudget: "" }));
                            }}
                            placeholder={fMaxBudget.placeholder}
                            className={`w-full h-12 px-4 rounded-xl border bg-white text-sm text-[#1C1C1C] placeholder:text-[#8E8B85] focus:outline-none transition-colors ${
                              errors.maxBudget
                                ? "border-[#D10101] bg-[#FFF1F1]"
                                : "border-[#E5E3E0] focus:border-[#D10101]"
                            }`}
                          />
                          {errors.maxBudget && (
                            <p className="text-xs text-[#D10101] font-medium">{errors.maxBudget}</p>
                          )}
                          <p className="text-xs text-[#8E8B85]">
                            {fMaxBudget.helperText ||
                              (requestType === "Rent"
                                ? tr(
                                    "Nur Kaltmiete, ohne Nebenkosten und Heizkosten.",
                                    "Base rent only (Kaltmiete), excluding utilities and heating.",
                                    "الإيجار الأساسي فقط (Kaltmiete)، باستثناء المصاريف الإضافية والتدفئة."
                                  )
                                : tr(
                                    "Kaufpreis ohne Notar-, Grundbuchkosten und Grunderwerbsteuer.",
                                    "Purchase price excluding notary, land registry and property transfer tax.",
                                    "سعر الشراء باستثناء رسوم كاتب العدل والسجل العقاري وضريبة نقل الملكية."
                                  ))}
                          </p>
                        </div>
                      )}

                      {/* Number of rooms & Living area in 2 columns */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        {fMinRooms.visible && (
                          <div className="space-y-1.5">
                            <label className="text-sm font-medium text-[#1C1C1C] block">
                              {fMinRooms.labelWithStar}
                            </label>
                            <input
                              type="text"
                              value={rooms}
                              onChange={(e) => {
                                setRooms(e.target.value);
                                if (errors.rooms) setErrors((prev) => ({ ...prev, rooms: "" }));
                              }}
                              placeholder={fMinRooms.placeholder}
                              className={`w-full h-12 px-4 rounded-xl border bg-white text-sm text-[#1C1C1C] placeholder:text-[#8E8B85] focus:outline-none transition-colors ${
                                errors.rooms
                                  ? "border-[#D10101] bg-[#FFF1F1]"
                                  : "border-[#E5E3E0] focus:border-[#D10101]"
                              }`}
                            />
                            {errors.rooms && (
                              <p className="text-xs text-[#D10101] font-medium">{errors.rooms}</p>
                            )}
                          </div>
                        )}

                        {fMinLivingArea.visible && (
                          <div className="space-y-1.5">
                            <label className="text-sm font-medium text-[#1C1C1C] block">
                              {fMinLivingArea.labelWithStar}
                            </label>
                            <input
                              type="text"
                              value={livingArea}
                              onChange={(e) => {
                                setLivingArea(e.target.value);
                                if (errors.livingArea)
                                  setErrors((prev) => ({ ...prev, livingArea: "" }));
                              }}
                              placeholder={fMinLivingArea.placeholder}
                              className={`w-full h-12 px-4 rounded-xl border bg-white text-sm text-[#1C1C1C] placeholder:text-[#8E8B85] focus:outline-none transition-colors ${
                                errors.livingArea
                                  ? "border-[#D10101] bg-[#FFF1F1]"
                                  : "border-[#E5E3E0] focus:border-[#D10101]"
                              }`}
                            />
                            {errors.livingArea && (
                              <p className="text-xs text-[#D10101] font-medium">{errors.livingArea}</p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    <CustomQuestionsBlock
                      fields={serviceConfig.getCustomFieldsForStep(2)}
                      values={customAnswers}
                      errors={errors}
                      onChange={setCustomAnswer}
                    />

                    {/* Navigation: Previous on left, Continue on right */}
                    <div className="space-y-3 pt-2">
                      <div className="flex items-center justify-between">
                        <button
                          type="button"
                          onClick={handleBack}
                          className="h-12 px-8 rounded-full border border-[#1C1C1C] bg-white hover:bg-[#F8F7F5] text-[#1C1C1C] text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                        >
                          <ArrowLeft size={16} className={isAr ? "rotate-180" : ""} />
                          <span>{tr("Vorheriger Schritt", "Previous Step", "الخطوة السابقة")}</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleContinue}
                          className="h-12 px-8 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-sm font-semibold flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                        >
                          <span>{tr("Weiter", "Continue", "متابعة")}</span>
                          <ArrowRight size={16} className={isAr ? "rotate-180" : ""} />
                        </button>
                      </div>
                      <p className="text-xs text-[#8E8B85]">
                        {tr("Alle mit * markierten Felder sind Pflichtfelder.", "All fields marked * are required.", "جميع الحقول المميزة بـ * مطلوبة.")}
                      </p>
                    </div>
                  </div>
                )}

                {/* ---------------- STEP 3: Household & requirements (Images 5, 6, 7) ---------------- */}
                {step === 3 && (
                  <div className="space-y-8">
                    {/* Card 1: Household */}
                    <div className="bg-white rounded-[32px] p-6 sm:p-10 border border-[#E5E3E0] shadow-sm space-y-6">
                      <h3
                        className="text-2xl font-semibold text-[#1C1C1C] tracking-tight"
                        style={{ fontFamily: "var(--font-manrope)" }}
                      >
                        {tr("Haushalt", "Household", "بيانات الأسرة")}
                      </h3>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        {fAdults.visible && (
                          <div className="space-y-1.5">
                            <label className="text-sm font-medium text-[#1C1C1C] block">
                              {fAdults.labelWithStar}
                            </label>
                            <input
                              type="text"
                              value={adults}
                              onChange={(e) => {
                                setAdults(e.target.value);
                                if (errors.adults) setErrors((prev) => ({ ...prev, adults: "" }));
                              }}
                              placeholder={fAdults.placeholder}
                              className={`w-full h-12 px-4 rounded-xl border bg-white text-sm text-[#1C1C1C] placeholder:text-[#8E8B85] focus:outline-none transition-colors ${
                                errors.adults
                                  ? "border-[#D10101] bg-[#FFF1F1]"
                                  : "border-[#E5E3E0] focus:border-[#D10101]"
                              }`}
                            />
                            {errors.adults && (
                              <p className="text-xs text-[#D10101] font-medium">{errors.adults}</p>
                            )}
                          </div>
                        )}

                        {fChildren.visible && (
                          <div className="space-y-1.5">
                            <label className="text-sm font-medium text-[#1C1C1C] block">
                              {fChildren.labelWithStar}
                            </label>
                            <input
                              type="text"
                              value={children}
                              onChange={(e) => setChildren(e.target.value)}
                              placeholder={fChildren.placeholder}
                              className="w-full h-12 px-4 rounded-xl border border-[#E5E3E0] bg-white text-sm text-[#1C1C1C] placeholder:text-[#8E8B85] focus:outline-none focus:border-[#D10101]"
                            />
                          </div>
                        )}
                      </div>

                      {fMoveIn.visible && (
                        <div className="space-y-1.5">
                          <label className="text-sm font-medium text-[#1C1C1C] block">
                            {fMoveIn.labelWithStar}
                          </label>
                          <div className="relative">
                            <Calendar
                              size={16}
                              className="absolute start-4 top-1/2 -translate-y-1/2 text-[#8E8B85]"
                            />
                            <input
                              type="text"
                              value={moveInDate}
                              onChange={(e) => {
                                setMoveInDate(e.target.value);
                                if (errors.moveInDate)
                                  setErrors((prev) => ({ ...prev, moveInDate: "" }));
                              }}
                              placeholder={fMoveIn.placeholder}
                              className={`w-full h-12 ps-11 pe-4 rounded-xl border bg-white text-sm text-[#1C1C1C] placeholder:text-[#8E8B85] focus:outline-none transition-colors ${
                                errors.moveInDate
                                  ? "border-[#D10101] bg-[#FFF1F1]"
                                  : "border-[#E5E3E0] focus:border-[#D10101]"
                              }`}
                            />
                          </div>
                          {errors.moveInDate && (
                            <p className="text-xs text-[#D10101] font-medium">{errors.moveInDate}</p>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Card 2: Requirements (Stacked Yes/No Rows matching Image 6 & 7) */}
                    <div className="bg-white rounded-[32px] p-6 sm:p-10 border border-[#E5E3E0] shadow-sm space-y-6">
                      <h3
                        className="text-2xl font-semibold text-[#1C1C1C] tracking-tight"
                        style={{ fontFamily: "var(--font-manrope)" }}
                      >
                        {tr("Anforderungen", "Requirements", "المتطلبات")}
                      </h3>

                      <div className="space-y-0">
                        {/* Pets */}
                        <div className="flex items-center justify-between py-5 border-b border-[#F0EEEB]">
                          <span className="text-sm font-medium text-[#1C1C1C]">
                            {tr("Haustiere *", "Pets (Haustiere) *", "حيوانات أليفة (Haustiere) *")}
                          </span>
                          <div className="inline-flex rounded-full p-1 bg-[#EDEDEB] w-48 sm:w-52 h-11">
                            <button
                              type="button"
                              onClick={() => setHasPets("Yes")}
                              className={`flex-1 flex items-center justify-center text-sm font-medium rounded-full transition-all cursor-pointer ${
                                hasPets === "Yes"
                                  ? "bg-white text-[#1C1C1C] shadow-xs font-semibold"
                                  : "text-[#5A5855] hover:text-[#1C1C1C]"
                              }`}
                            >
                              {tr("Ja", "Yes", "نعم")}
                            </button>
                            <button
                              type="button"
                              onClick={() => setHasPets("No")}
                              className={`flex-1 flex items-center justify-center text-sm font-medium rounded-full transition-all cursor-pointer ${
                                hasPets === "No"
                                  ? "bg-white text-[#1C1C1C] shadow-xs font-semibold"
                                  : "text-[#5A5855] hover:text-[#1C1C1C]"
                              }`}
                            >
                              {tr("Nein", "No", "لا")}
                            </button>
                          </div>
                        </div>

                        {/* Parking space or garage */}
                        <div className="flex items-center justify-between py-5 border-b border-[#F0EEEB]">
                          <span className="text-sm font-medium text-[#1C1C1C]">
                            {tr("Stellplatz oder Garage *", "Parking space or garage (Stellplatz/Garage) *", "موقف سيارة أو كراج (Stellplatz/Garage) *")}
                          </span>
                          <div className="inline-flex rounded-full p-1 bg-[#EDEDEB] w-48 sm:w-52 h-11">
                            <button
                              type="button"
                              onClick={() => setHasParking("Yes")}
                              className={`flex-1 flex items-center justify-center text-sm font-medium rounded-full transition-all cursor-pointer ${
                                hasParking === "Yes"
                                  ? "bg-white text-[#1C1C1C] shadow-xs font-semibold"
                                  : "text-[#5A5855] hover:text-[#1C1C1C]"
                              }`}
                            >
                              {tr("Ja", "Yes", "نعم")}
                            </button>
                            <button
                              type="button"
                              onClick={() => setHasParking("No")}
                              className={`flex-1 flex items-center justify-center text-sm font-medium rounded-full transition-all cursor-pointer ${
                                hasParking === "No"
                                  ? "bg-white text-[#1C1C1C] shadow-xs font-semibold"
                                  : "text-[#5A5855] hover:text-[#1C1C1C]"
                              }`}
                            >
                              {tr("Nein", "No", "لا")}
                            </button>
                          </div>
                        </div>

                        {/* Balcony */}
                        <div className="flex items-center justify-between py-5 border-b border-[#F0EEEB]">
                          <span className="text-sm font-medium text-[#1C1C1C]">
                            {tr("Balkon *", "Balcony (Balkon) *", "شرفة (Balkon) *")}
                          </span>
                          <div className="inline-flex rounded-full p-1 bg-[#EDEDEB] w-48 sm:w-52 h-11">
                            <button
                              type="button"
                              onClick={() => setHasBalcony("Yes")}
                              className={`flex-1 flex items-center justify-center text-sm font-medium rounded-full transition-all cursor-pointer ${
                                hasBalcony === "Yes"
                                  ? "bg-white text-[#1C1C1C] shadow-xs font-semibold"
                                  : "text-[#5A5855] hover:text-[#1C1C1C]"
                              }`}
                            >
                              {tr("Ja", "Yes", "نعم")}
                            </button>
                            <button
                              type="button"
                              onClick={() => setHasBalcony("No")}
                              className={`flex-1 flex items-center justify-center text-sm font-medium rounded-full transition-all cursor-pointer ${
                                hasBalcony === "No"
                                  ? "bg-white text-[#1C1C1C] shadow-xs font-semibold"
                                  : "text-[#5A5855] hover:text-[#1C1C1C]"
                              }`}
                            >
                              {tr("Nein", "No", "لا")}
                            </button>
                          </div>
                        </div>

                        {/* Terrace */}
                        <div className="flex items-center justify-between py-5 border-b border-[#F0EEEB]">
                          <span className="text-sm font-medium text-[#1C1C1C]">
                            {tr("Terrasse *", "Terrace (Terrasse) *", "تراس (Terrasse) *")}
                          </span>
                          <div className="inline-flex rounded-full p-1 bg-[#EDEDEB] w-48 sm:w-52 h-11">
                            <button
                              type="button"
                              onClick={() => setHasTerrace("Yes")}
                              className={`flex-1 flex items-center justify-center text-sm font-medium rounded-full transition-all cursor-pointer ${
                                hasTerrace === "Yes"
                                  ? "bg-white text-[#1C1C1C] shadow-xs font-semibold"
                                  : "text-[#5A5855] hover:text-[#1C1C1C]"
                              }`}
                            >
                              {tr("Ja", "Yes", "نعم")}
                            </button>
                            <button
                              type="button"
                              onClick={() => setHasTerrace("No")}
                              className={`flex-1 flex items-center justify-center text-sm font-medium rounded-full transition-all cursor-pointer ${
                                hasTerrace === "No"
                                  ? "bg-white text-[#1C1C1C] shadow-xs font-semibold"
                                  : "text-[#5A5855] hover:text-[#1C1C1C]"
                              }`}
                            >
                              {tr("Nein", "No", "لا")}
                            </button>
                          </div>
                        </div>

                        {/* Elevator */}
                        <div className="flex items-center justify-between py-5">
                          <span className="text-sm font-medium text-[#1C1C1C]">
                            {tr("Aufzug *", "Elevator (Aufzug) *", "مصعد (Aufzug) *")}
                          </span>
                          <div className="inline-flex rounded-full p-1 bg-[#EDEDEB] w-48 sm:w-52 h-11">
                            <button
                              type="button"
                              onClick={() => setHasElevator("Yes")}
                              className={`flex-1 flex items-center justify-center text-sm font-medium rounded-full transition-all cursor-pointer ${
                                hasElevator === "Yes"
                                  ? "bg-white text-[#1C1C1C] shadow-xs font-semibold"
                                  : "text-[#5A5855] hover:text-[#1C1C1C]"
                              }`}
                            >
                              {tr("Ja", "Yes", "نعم")}
                            </button>
                            <button
                              type="button"
                              onClick={() => setHasElevator("No")}
                              className={`flex-1 flex items-center justify-center text-sm font-medium rounded-full transition-all cursor-pointer ${
                                hasElevator === "No"
                                  ? "bg-white text-[#1C1C1C] shadow-xs font-semibold"
                                  : "text-[#5A5855] hover:text-[#1C1C1C]"
                              }`}
                            >
                              {tr("Nein", "No", "لا")}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    <CustomQuestionsBlock
                      fields={serviceConfig.getCustomFieldsForStep(3)}
                      values={customAnswers}
                      errors={errors}
                      onChange={setCustomAnswer}
                    />

                    {/* Navigation: Previous on left, Continue on right */}
                    <div className="space-y-3 pt-2">
                      <div className="flex items-center justify-between">
                        <button
                          type="button"
                          onClick={handleBack}
                          className="h-12 px-8 rounded-full border border-[#1C1C1C] bg-white hover:bg-[#F8F7F5] text-[#1C1C1C] text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                        >
                          <ArrowLeft size={16} className={isAr ? "rotate-180" : ""} />
                          <span>{tr("Vorheriger Schritt", "Previous Step", "الخطوة السابقة")}</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleContinue}
                          className="h-12 px-8 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-sm font-semibold flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                        >
                          <span>{tr("Weiter", "Continue", "متابعة")}</span>
                          <ArrowRight size={16} className={isAr ? "rotate-180" : ""} />
                        </button>
                      </div>
                      <p className="text-xs text-[#8E8B85]">
                        {tr("Alle mit * markierten Felder sind Pflichtfelder.", "All fields marked * are required.", "جميع الحقول المميزة بـ * مطلوبة.")}
                      </p>
                    </div>
                  </div>
                )}

                {/* ---------------- STEP 4: Financial details & documents (Images 8 & 9) ---------------- */}
                {step === 4 && (
                  <div className="space-y-8">
                    {/* Card 1: Financial details */}
                    {fNetIncome.visible && (
                      <div className="bg-white rounded-[32px] p-6 sm:p-10 border border-[#E5E3E0] shadow-sm space-y-6">
                        <h3
                          className="text-2xl font-semibold text-[#1C1C1C] tracking-tight"
                          style={{ fontFamily: "var(--font-manrope)" }}
                        >
                          {tr("Finanzielle Angaben", "Financial details", "التفاصيل المالية")}
                        </h3>

                        <div className="space-y-1.5">
                          <label className="text-sm font-medium text-[#1C1C1C] block">
                            {fNetIncome.labelWithStar}
                          </label>
                          <input
                            type="text"
                            value={netIncome}
                            onChange={(e) => {
                              setNetIncome(e.target.value);
                              if (errors.netIncome) setErrors((prev) => ({ ...prev, netIncome: "" }));
                            }}
                            placeholder={fNetIncome.placeholder}
                            className={`w-full h-12 px-4 rounded-xl border bg-white text-sm text-[#1C1C1C] placeholder:text-[#8E8B85] focus:outline-none transition-colors ${
                              errors.netIncome
                                ? "border-[#D10101] bg-[#FFF1F1]"
                                : "border-[#E5E3E0] focus:border-[#D10101]"
                            }`}
                          />
                          {errors.netIncome && (
                            <p className="text-xs text-[#D10101] font-medium">{errors.netIncome}</p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Card 2: Documents */}
                    <div className="bg-white rounded-[32px] p-6 sm:p-10 border border-[#E5E3E0] shadow-sm space-y-8">
                      <h3
                        className="text-2xl font-semibold text-[#1C1C1C] tracking-tight"
                        style={{ fontFamily: "var(--font-manrope)" }}
                      >
                        {tr("Unterlagen", "Documents", "المستندات")}
                      </h3>

                      {/* SCHUFA */}
                      <div className="space-y-2">
                        <div className="space-y-0.5">
                          <label className="text-sm font-medium text-[#1C1C1C] block">
                            {tr("SCHUFA-Auskunft *", "SCHUFA (SCHUFA-Auskunft) *", "تقرير شوفا (SCHUFA-Auskunft) *")}
                          </label>
                          <p className="text-xs text-[#8E8B85]">
                            {tr(
                              "Zulässige Dateitypen und maximale Dateigröße: technische Bestätigung ausstehend.",
                              "Accepted file types and size limit: pending technical confirmation.",
                              "أنواع الملفات المقبولة والحد الأقصى للحجم: بانتظار التأكيد التقني."
                            )}
                          </p>
                        </div>
                        <div className="border-2 border-dashed border-[#E5E3E0] hover:border-[#1C1C1C] rounded-2xl p-6 bg-white flex flex-col sm:flex-row items-center justify-between gap-4 transition-colors">
                          <input
                            type="file"
                            ref={schufaInputRef}
                            multiple
                            accept=".pdf,.png,.jpg,.jpeg"
                            onChange={handleSchufaUpload}
                            className="hidden"
                          />
                          <div className="flex items-center gap-3.5">
                            <div className="w-10 h-10 rounded-full border border-[#E5E3E0] flex items-center justify-center text-[#6E6B68] bg-[#F8F7F5] shrink-0">
                              <Upload size={18} />
                            </div>
                            <div className="space-y-0.5 text-start">
                              <p className="text-sm font-medium text-[#1C1C1C]">
                                {tr("Datei hierher ziehen oder zum Hochladen auswählen.", "Drag a file here or choose a file to upload.", "اسحب ملفاً هنا أو اختر ملفاً للرفع.")}
                              </p>
                              <p className="text-xs text-[#8E8B85]">
                                {schufaDocs.length === 0
                                  ? tr("Keine Datei ausgewählt.", "No file selected.", "لم يتم اختيار أي ملف.")
                                  : tr(`${schufaDocs.length} Datei(en) ausgewählt`, `${schufaDocs.length} file(s) selected`, `تم اختيار ${schufaDocs.length} ملف`)}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => schufaInputRef.current?.click()}
                            className="h-10 px-5 rounded-full border border-[#1C1C1C] bg-white hover:bg-[#F8F7F5] text-xs font-semibold text-[#1C1C1C] transition-colors cursor-pointer shrink-0"
                          >
                            {tr("Datei auswählen", "Choose File", "اختيار ملف")}
                          </button>
                        </div>
                        {schufaDocs.length > 0 && (
                          <div className="space-y-1.5 pt-1">
                            {schufaDocs.map((f) => (
                              <div
                                key={f.id}
                                className="flex items-center justify-between p-2.5 rounded-xl bg-[#F8F7F5] border border-[#E5E3E0] text-xs"
                              >
                                <span className="truncate text-[#1C1C1C] font-medium">
                                  {f.name} ({f.size})
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setSchufaDocs((prev) => prev.filter((item) => item.id !== f.id))
                                  }
                                  className="text-[#8E8B85] hover:text-[#D10101] p-1"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Supporting Documents */}
                      <div className="space-y-2 pt-2">
                        <div className="space-y-0.5">
                          <label className="text-sm font-medium text-[#1C1C1C] block">
                            {tr("Nachweise *", "Supporting documents (Nachweise) *", "المستندات الداعمة (Nachweise) *")}
                          </label>
                          <p className="text-xs text-[#8E8B85]">
                            {tr(
                              "Liste der Unterlagen und zulässige Dateitypen: Bestätigung ausstehend.",
                              "Document list and accepted file types: pending confirmation.",
                              "قائمة المستندات وأنواع الملفات المقبولة: بانتظار التأكيد."
                            )}
                          </p>
                        </div>
                        <div className="border-2 border-dashed border-[#E5E3E0] hover:border-[#1C1C1C] rounded-2xl p-6 bg-white flex flex-col sm:flex-row items-center justify-between gap-4 transition-colors">
                          <input
                            type="file"
                            ref={supportInputRef}
                            multiple
                            accept=".pdf,.png,.jpg,.jpeg"
                            onChange={handleSupportUpload}
                            className="hidden"
                          />
                          <div className="flex items-center gap-3.5">
                            <div className="w-10 h-10 rounded-full border border-[#E5E3E0] flex items-center justify-center text-[#6E6B68] bg-[#F8F7F5] shrink-0">
                              <Upload size={18} />
                            </div>
                            <div className="space-y-0.5 text-start">
                              <p className="text-sm font-medium text-[#1C1C1C]">
                                {tr("Datei hierher ziehen oder zum Hochladen auswählen.", "Drag a file here or choose a file to upload.", "اسحب ملفاً هنا أو اختر ملفاً للرفع.")}
                              </p>
                              <p className="text-xs text-[#8E8B85]">
                                {supportingDocs.length === 0
                                  ? tr("Keine Datei ausgewählt.", "No file selected.", "لم يتم اختيار أي ملف.")
                                  : tr(`${supportingDocs.length} Datei(en) ausgewählt`, `${supportingDocs.length} file(s) selected`, `تم اختيار ${supportingDocs.length} ملف`)}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => supportInputRef.current?.click()}
                            className="h-10 px-5 rounded-full border border-[#1C1C1C] bg-white hover:bg-[#F8F7F5] text-xs font-semibold text-[#1C1C1C] transition-colors cursor-pointer shrink-0"
                          >
                            {tr("Datei auswählen", "Choose File", "اختيار ملف")}
                          </button>
                        </div>
                        {supportingDocs.length > 0 && (
                          <div className="space-y-1.5 pt-1">
                            {supportingDocs.map((f) => (
                              <div
                                key={f.id}
                                className="flex items-center justify-between p-2.5 rounded-xl bg-[#F8F7F5] border border-[#E5E3E0] text-xs"
                              >
                                <span className="truncate text-[#1C1C1C] font-medium">
                                  {f.name} ({f.size})
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setSupportingDocs((prev) =>
                                      prev.filter((item) => item.id !== f.id)
                                    )
                                  }
                                  className="text-[#8E8B85] hover:text-[#D10101] p-1"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <CustomQuestionsBlock
                      fields={serviceConfig.getCustomFieldsForStep(4)}
                      values={customAnswers}
                      errors={errors}
                      onChange={setCustomAnswer}
                    />

                    {/* Navigation: Previous on left, Continue on right */}
                    <div className="space-y-3 pt-2">
                      <div className="flex items-center justify-between">
                        <button
                          type="button"
                          onClick={handleBack}
                          className="h-12 px-8 rounded-full border border-[#1C1C1C] bg-white hover:bg-[#F8F7F5] text-[#1C1C1C] text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                        >
                          <ArrowLeft size={16} className={isAr ? "rotate-180" : ""} />
                          <span>{tr("Vorheriger Schritt", "Previous Step", "الخطوة السابقة")}</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleContinue}
                          className="h-12 px-8 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-sm font-semibold flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                        >
                          <span>{tr("Weiter zur Übersicht", "Continue to Review", "المتابعة للمراجعة")}</span>
                          <ArrowRight size={16} className={isAr ? "rotate-180" : ""} />
                        </button>
                      </div>
                      <p className="text-xs text-[#8E8B85]">
                        {tr("Alle mit * markierten Felder sind Pflichtfelder.", "All fields marked * are required.", "جميع الحقول المميزة بـ * مطلوبة.")}
                      </p>
                    </div>
                  </div>
                )}

                {/* ---------------- STEP 5: Review & submit (Images 10, 11, 12, 13) ---------------- */}
                {step === 5 && (
                  <div className="space-y-6">
                    {/* Warning Alert Box */}
                    <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/60 flex items-center gap-3 text-xs text-amber-900 leading-relaxed">
                      <Info size={16} className="text-amber-700 shrink-0" />
                      <span>
                        {tr(
                          "Nach dem Absenden kann Ihre Anfrage nicht mehr bearbeitet oder storniert werden. Bitte prüfen Sie alle Angaben sorgfältig.",
                          "Once submitted, your request cannot be edited or cancelled. Please review all information carefully.",
                          "بمجرد الإرسال، لا يمكن تعديل طلبك أو إلغاؤه. يرجى مراجعة جميع المعلومات بعناية."
                        )}
                      </span>
                    </div>

                    {/* Sample Data Badge */}
                    <div>
                      <span className="px-3 py-1 rounded-full border border-dashed border-[#8E8B85] text-xs text-[#8E8B85]">
                        {tr(
                          "Beispieldaten — fiktive Werte nur zur Darstellung",
                          "Sample data — fictional values for layout only",
                          "بيانات تجريبية — قيم افتراضية للعرض فقط"
                        )}
                      </span>
                    </div>

                    {/* 1. Request type */}
                    <div className="bg-white rounded-2xl p-6 border border-[#E5E3E0] shadow-xs space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-lg text-[#1C1C1C]">
                          {tr("Anfrageart", "Request type", "نوع الطلب")}
                        </h4>
                        <button
                          type="button"
                          onClick={() => handleEditTargetStep(1)}
                          className="text-[#D10101] hover:text-[#B50000] text-sm font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Edit3 size={15} />
                          <span>{tr("Bearbeiten", "Edit", "تعديل")}</span>
                        </button>
                      </div>
                      <div className="border-t border-[#F0EEEB] pt-3 flex items-center justify-between text-sm">
                        <span className="text-[#8E8B85]">{tr("Anfrageart", "Request type", "نوع الطلب")}</span>
                        <span className="font-semibold text-[#1C1C1C]">{displayRequestType(requestType)}</span>
                      </div>
                    </div>

                    {/* 2. Property preferences */}
                    <div className="bg-white rounded-2xl p-6 border border-[#E5E3E0] shadow-xs space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-lg text-[#1C1C1C]">
                          {tr("Immobilienpräferenzen", "Property preferences", "تفضيلات العقار")}
                        </h4>
                        <button
                          type="button"
                          onClick={() => handleEditTargetStep(2)}
                          className="text-[#D10101] hover:text-[#B50000] text-sm font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Edit3 size={15} />
                          <span>{tr("Bearbeiten", "Edit", "تعديل")}</span>
                        </button>
                      </div>
                      <div className="border-t border-[#F0EEEB] divide-y divide-[#F0EEEB] text-sm">
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{tr("Objektart", "Property type", "نوع العقار")}</span>
                          <span className="font-semibold text-[#1C1C1C]">{displayPropertyType(propertyType)}</span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{tr("Bevorzugte Orte", "Preferred cities", "المدن المفضلة")}</span>
                          <span className="font-semibold text-[#1C1C1C]">
                            {preferredCities.length > 0 ? preferredCities.join(", ") : "—"}
                          </span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{tr("Suchradius", "Search radius", "نطاق البحث")}</span>
                          <span className="font-semibold text-[#1C1C1C]">
                            {searchRadius} {isAr ? "كم" : "km"}
                          </span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">
                            {requestType === "Rent"
                              ? tr("Maximale Kaltmiete", "Maximum base rent (Kaltmiete)", "الحد الأقصى للإيجار الأساسي (Kaltmiete)")
                              : tr("Maximaler Kaufpreis", "Maximum purchase price", "الحد الأقصى لسعر الشراء")}
                          </span>
                          <span className="font-semibold text-[#1C1C1C]">
                            € {maxBudget} {requestType === "Rent" ? tr("pro Monat", "per month", "شهرياً") : ""}
                          </span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{tr("Zimmer", "Rooms", "الغرف")}</span>
                          <span className="font-semibold text-[#1C1C1C]">{rooms}</span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{tr("Wohnfläche", "Living area", "المساحة السكنية")}</span>
                          <span className="font-semibold text-[#1C1C1C]">
                            {livingArea} {isAr ? "م²" : "m²"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* 3. Household & requirements */}
                    <div className="bg-white rounded-2xl p-6 border border-[#E5E3E0] shadow-xs space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-lg text-[#1C1C1C]">
                          {tr("Haushalt & Anforderungen", "Household & requirements", "الأسرة والمتطلبات")}
                        </h4>
                        <button
                          type="button"
                          onClick={() => handleEditTargetStep(3)}
                          className="text-[#D10101] hover:text-[#B50000] text-sm font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Edit3 size={15} />
                          <span>{tr("Bearbeiten", "Edit", "تعديل")}</span>
                        </button>
                      </div>
                      <div className="border-t border-[#F0EEEB] divide-y divide-[#F0EEEB] text-sm">
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{tr("Erwachsene", "Adults", "البالغون")}</span>
                          <span className="font-semibold text-[#1C1C1C]">{adults}</span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{tr("Kinder", "Children", "الأطفال")}</span>
                          <span className="font-semibold text-[#1C1C1C]">{children}</span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{tr("Gewünschtes Einzugsdatum", "Desired move-in date", "تاريخ الانتقال المطلوب")}</span>
                          <span className="font-semibold text-[#1C1C1C]">{moveInDate}</span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{tr("Haustiere", "Pets", "حيوانات أليفة")}</span>
                          <span className="font-semibold text-[#1C1C1C]">{displayYesNo(hasPets)}</span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{tr("Stellplatz oder Garage", "Parking space or garage", "موقف سيارة أو كراج")}</span>
                          <span className="font-semibold text-[#1C1C1C]">{displayYesNo(hasParking)}</span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{tr("Balkon", "Balcony", "شرفة")}</span>
                          <span className="font-semibold text-[#1C1C1C]">{displayYesNo(hasBalcony)}</span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{tr("Terrasse", "Terrace", "تراس")}</span>
                          <span className="font-semibold text-[#1C1C1C]">{displayYesNo(hasTerrace)}</span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{tr("Aufzug", "Elevator", "مصعد")}</span>
                          <span className="font-semibold text-[#1C1C1C]">{displayYesNo(hasElevator)}</span>
                        </div>
                      </div>
                    </div>

                    {/* 4. Financial details */}
                    <div className="bg-white rounded-2xl p-6 border border-[#E5E3E0] shadow-xs space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-lg text-[#1C1C1C]">
                          {tr("Finanzielle Angaben", "Financial details", "التفاصيل المالية")}
                        </h4>
                        <button
                          type="button"
                          onClick={() => handleEditTargetStep(4)}
                          className="text-[#D10101] hover:text-[#B50000] text-sm font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Edit3 size={15} />
                          <span>{tr("Bearbeiten", "Edit", "تعديل")}</span>
                        </button>
                      </div>
                      <div className="border-t border-[#F0EEEB] pt-3 flex items-center justify-between text-sm">
                        <span className="text-[#8E8B85]">{tr("Haushaltsnettoeinkommen", "Household net income", "صافي دخل الأسرة")}</span>
                        <span className="font-semibold text-[#1C1C1C]">
                          € {netIncome} {tr("pro Monat", "per month", "شهرياً")}
                        </span>
                      </div>
                    </div>

                    {/* 5. Documents */}
                    <div className="bg-white rounded-2xl p-6 border border-[#E5E3E0] shadow-xs space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-lg text-[#1C1C1C]">
                          {tr("Unterlagen", "Documents", "المستندات")}
                        </h4>
                        <button
                          type="button"
                          onClick={() => handleEditTargetStep(4)}
                          className="text-[#D10101] hover:text-[#B50000] text-sm font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Edit3 size={15} />
                          <span>{tr("Bearbeiten", "Edit", "تعديل")}</span>
                        </button>
                      </div>
                      <div className="border-t border-[#F0EEEB] divide-y divide-[#F0EEEB] text-sm">
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{tr("SCHUFA-Auskunft", "SCHUFA", "تقرير شوفا (SCHUFA)")}</span>
                          <span className="font-semibold text-[#1C1C1C]">
                            {schufaDocs.length > 0
                              ? `${schufaDocs.map((d) => d.name).join(", ")} · ${tr("Hochgeladen", "Uploaded", "تم الرفع")}`
                              : tr("Hochgeladen", "Uploaded", "تم الرفع")}
                          </span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">
                            {tr("Nachweise", "Supporting documents (Nachweise)", "المستندات الداعمة (Nachweise)")}
                          </span>
                          <span className="font-semibold text-[#1C1C1C]">
                            {supportingDocs.length > 0
                              ? `${supportingDocs.map((d) => d.name).join(", ")} · ${tr("Hochgeladen", "Uploaded", "تم الرفع")}`
                              : tr("Hochgeladen", "Uploaded", "تم الرفع")}
                          </span>
                        </div>
                      </div>
                    </div>

                    {serviceConfig.getAllVisibleCustomFields().some((cf) => (customAnswers[cf.field_key] ?? "").trim() !== "") && (
                      <div className="bg-white rounded-2xl p-6 border border-[#E5E3E0] shadow-xs space-y-3">
                        <h4 className="font-semibold text-lg text-[#1C1C1C]">
                          {tr("Zusätzliche Fragen", "Additional Questions", "أسئلة إضافية")}
                        </h4>
                        <div className="border-t border-[#F0EEEB] divide-y divide-[#F0EEEB] text-sm">
                          {serviceConfig.getAllVisibleCustomFields().map((cf) => {
                            const ans = (customAnswers[cf.field_key] ?? "").trim();
                            if (!ans) return null;
                            return (
                              <div key={cf.field_key} className="py-2.5 flex items-center justify-between gap-4">
                                <span className="text-[#8E8B85]">{isAr && cf.label_ar ? cf.label_ar : cf.label}</span>
                                <span className="font-semibold text-[#1C1C1C] text-end">{ans}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Navigation Buttons */}
                    <div className="space-y-3 pt-4">
                      <div className="flex items-center justify-between">
                        <button
                          type="button"
                          onClick={handleBack}
                          className="h-12 px-8 rounded-full border border-[#1C1C1C] bg-white hover:bg-[#F8F7F5] text-[#1C1C1C] text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                        >
                          <ArrowLeft size={16} className={isAr ? "rotate-180" : ""} />
                          <span>{tr("Vorheriger Schritt", "Previous Step", "الخطوة السابقة")}</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleContinue}
                          className="h-12 px-8 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-sm font-semibold flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                        >
                          <span>{tr("Suchauftrag absenden", "Submit Search Request", "إرسال طلب البحث")}</span>
                          <ArrowRight size={16} className={isAr ? "rotate-180" : ""} />
                        </button>
                      </div>
                      <p className="text-xs text-[#8E8B85]">
                        {tr(
                          "Die Einreichung ist kostenlos. Es ist keine Zahlung erforderlich.",
                          "Submitting is free of charge. No payment is required.",
                          "تقديم الطلب مجاني بالكامل. لا يلزم دفع أي رسوم."
                        )}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Sticky Sidebar Area (4 Cols) */}
              <div className="lg:col-span-4 sticky top-36 space-y-6">
                <div className="bg-white rounded-[32px] p-6 sm:p-8 border border-[#E5E3E0] shadow-sm space-y-6">
                  <div className="flex items-center justify-between border-b border-[#E5E3E0] pb-4">
                    <h3
                      className="text-lg font-bold text-[#1C1C1C]"
                      style={{ fontFamily: "var(--font-manrope)" }}
                    >
                      {tr("Ihre Anfrage", "Your Request", "طلبك")}
                    </h3>
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#1C1C1C] text-white">
                      {displayRequestType(requestType)}
                    </span>
                  </div>

                  {/* 5 Steps Indicator */}
                  <div className="space-y-4">
                    {[
                      { num: 1, label: tr("Anfrageart", "Request type", "نوع الطلب") },
                      { num: 2, label: tr("Immobilienpräferenzen", "Property preferences", "تفضيلات العقار") },
                      { num: 3, label: tr("Haushalt & Anforderungen", "Household & requirements", "الأسرة والمتطلبات") },
                      { num: 4, label: tr("Finanzielle Angaben & Unterlagen", "Financial details & documents", "التفاصيل المالية والمستندات") },
                      { num: 5, label: tr("Prüfen & absenden", "Review & submit", "المراجعة والإرسال") },
                    ].map((s) => {
                      const isCurrent = step === s.num;
                      const isPassed = step > s.num;
                      return (
                        <div key={s.num} className="flex items-center gap-3 text-sm">
                          <div
                            className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                              isPassed
                                ? "bg-[#DCFCE7] text-[#16A34A] border border-[#16A34A]"
                                : isCurrent
                                ? "bg-[#D10101] text-white"
                                : "bg-[#F8F7F5] text-[#8E8B85] border border-[#E5E3E0]"
                            }`}
                          >
                            {isPassed ? <Check size={12} strokeWidth={3} /> : s.num}
                          </div>
                          <span
                            className={`font-medium ${
                              isCurrent
                                ? "text-[#1C1C1C] font-semibold"
                                : isPassed
                                ? "text-[#1C1C1C]"
                                : "text-[#8E8B85]"
                            }`}
                          >
                            {s.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Disclaimers from Image 1, 6, 9 */}
                  <div className="pt-4 border-t border-[#E5E3E0] space-y-3.5 text-xs text-[#6E6B68] leading-relaxed">
                    <div className="flex items-start gap-2.5">
                      <Info size={15} className="text-[#8E8B85] shrink-0 mt-0.5" />
                      <span>{tr("Kostenlos.", "Free of charge.", "مجاناً بالكامل.")}</span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Info size={15} className="text-[#8E8B85] shrink-0 mt-0.5" />
                      <span>
                        {tr(
                          "Die Schritte passen sich Ihrer Auswahl (Mieten oder Kaufen) an.",
                          "Steps adapt to your choice of Rent or Buy.",
                          "تتكيف الخطوات حسب اختيارك للإيجار أو الشراء."
                        )}
                      </span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Info size={15} className="text-[#8E8B85] shrink-0 mt-0.5" />
                      <span>
                        {tr(
                          "Nach dem Absenden wird Ihre Anfrage unter «Meine Anfragen» in Ihrem Konto angezeigt. Einmal eingereicht, kann sie nicht mehr bearbeitet oder storniert werden.",
                          "After submission, your request is shown under My Requests in your account. It cannot be edited or cancelled once submitted.",
                          "بعد الإرسال، يظهر طلبك ضمن «طلباتي» في حسابك. لا يمكن تعديل الطلب أو إلغاؤه بعد إرساله."
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
