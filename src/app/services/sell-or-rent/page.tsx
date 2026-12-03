"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowLeft,
  Check,
  Home,
  KeyRound,
  FileText,
  Image as ImageIcon,
  Trash2,
  MapPin,
  Phone,
  Mail,
  MessageSquare,
  Info,
  Edit3,
  Tag,
  Upload,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useServiceFormConfig, CustomQuestionsBlock } from "@/components/forms/DynamicServiceFields";
import { useLanguage } from "@/context/LanguageContext";
import { formApi } from "@/lib/api";
import { sanitizePhoneInput, isValidPhone, isValidEmail } from "@/lib/validation";

// Property Types for Step 2 Dropdown
const PROPERTY_TYPE_OPTIONS = [
  "Select property type",
  "Single-family house",
  "Two-family house",
  "Multi-family building",
  "Condominium",
  "Terraced house",
  "Semi-detached house",
  "Bungalow",
  "Commercial property",
  "Land / plot",
  "Other",
];

const PROPERTY_TYPE_AR: Record<string, string> = {
  "Select property type": "اختر نوع العقار",
  "Single-family house": "منزل عائلي منفرد",
  "Two-family house": "منزل لعائلتين",
  "Multi-family building": "مبنى متعدد العائلات",
  Condominium: "شقة تمليك",
  "Terraced house": "منزل متلاصق (تاون هاوس)",
  "Semi-detached house": "منزل شبه منفصل",
  Bungalow: "بنغالو (طابق واحد)",
  "Commercial property": "عقار تجاري",
  "Land / plot": "أرض / قطعة أرض",
  Other: "أخرى",
};

// Property Conditions for Step 2 Dropdown
const PROPERTY_CONDITIONS = [
  "Select condition",
  "First occupancy (Erstbezug)",
  "New (Neuwertig)",
  "Like new (Sehr gepflegt)",
  "Well maintained (Gepflegt)",
  "Partially renovated (Teilrenoviert)",
  "Needs renovation (Renovierungsbedürftig)",
];

const CONDITION_AR: Record<string, string> = {
  "Select condition": "اختر الحالة",
  "First occupancy (Erstbezug)": "سكن أول (Erstbezug)",
  "New (Neuwertig)": "جديد (Neuwertig)",
  "Like new (Sehr gepflegt)": "شبه جديد / ممتاز (Sehr gepflegt)",
  "Well maintained (Gepflegt)": "بحالة جيدة (Gepflegt)",
  "Partially renovated (Teilrenoviert)": "مجدد جزئياً (Teilrenoviert)",
  "Needs renovation (Renovierungsbedürftig)": "يحتاج إلى تجديد (Renovierungsbedürftig)",
};

// File item interface
interface UploadedFileItem {
  id: string;
  name: string;
  size: string;
}

export default function SellOrRentPage() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";

  /**
   * Exact 4-Step Sequence from Official Figma & Reference Screenshots:
   * Step 1: Request type (Sell my property / Rent out my property + How it works)
   * Step 2: Property details (Property type select, address, living/plot area, rooms, year, condition + Additional info)
   * Step 3: Documents & contact (Photos upload, floor plans upload, contact details: name, email, phone, contact method)
   * Step 4: Review & submit (Review banner, 5 cards with working Edit buttons, Previous & Submit buttons)
   * Confirmation: Thank You screen (Request sent, summary table, info note, View My Property Requests & Homepage buttons)
   */
  const [step, setStep] = useState<number>(1);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submissionReference, setSubmissionReference] = useState<string>("PR-0001");

  // Form State
  // Step 1: Request Type
  const [requestType, setRequestType] = useState<string>("Sell my property");

  // Step 2: Property Details
  const [propertyType, setPropertyType] = useState<string>("Single-family house");
  const [address, setAddress] = useState<string>("");
  const [livingArea, setLivingArea] = useState<string>("");
  const [plotArea, setPlotArea] = useState<string>("");
  const [rooms, setRooms] = useState<string>("");
  const [yearBuilt, setYearBuilt] = useState<string>("");
  const [condition, setCondition] = useState<string>("Well maintained (Gepflegt)");
  const [additionalInfo, setAdditionalInfo] = useState<string>("");

  // Step 3: Uploads & Contact
  const [photos, setPhotos] = useState<UploadedFileItem[]>([]);
  const [documents, setDocuments] = useState<UploadedFileItem[]>([]);
  const [fullName, setFullName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [preferredContactMethod, setPreferredContactMethod] = useState<"Phone" | "WhatsApp" | "Email">("Email");

  // Validation errors
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // Dynamic service fields & custom admin questions
  const serviceConfig = useServiceFormConfig("sell_or_rent");
  const [customAnswers, setCustomAnswers] = useState<Record<string, string>>({});
  const setCustomAnswer = (key: string, value: string) => {
    setCustomAnswers((prev) => ({ ...prev, [key]: value }));
    if (errors[`custom_${key}`]) {
      setErrors((prev) => ({ ...prev, [`custom_${key}`]: "" }));
    }
  };

  const fPropType = serviceConfig.getField("property_type", { label: isAr ? "نوع العقار" : "Property Type", placeholder: isAr ? "اختر نوع العقار" : "Select property type", required: true, options: PROPERTY_TYPE_OPTIONS.slice(1) });
  const fAddress = serviceConfig.getField("address", { label: isAr ? "عنوان العقار" : "Property Address", placeholder: isAr ? "الشارع، رقم المنزل، الرمز البريدي، المدينة" : "Street, house number, postcode, city", required: true });
  const fLivingArea = serviceConfig.getField("living_area", { label: isAr ? "المساحة السكنية" : "Living Area", placeholder: isAr ? "المساحة بالمتر المربع" : "Area in m²", required: true });
  const fPlotArea = serviceConfig.getField("plot_area", { label: isAr ? "مساحة الأرض" : "Plot Area", placeholder: isAr ? "المساحة بالمتر المربع" : "Area in m²", required: false });
  const fRooms = serviceConfig.getField("rooms", { label: isAr ? "عدد الغرف" : "Number of Rooms", placeholder: isAr ? "مثال: 4" : "e.g. 4", required: true });
  const fYearBuilt = serviceConfig.getField("year_built", { label: isAr ? "سنة البناء" : "Year Built", placeholder: isAr ? "مثال: 1998" : "e.g. 1998", required: true });
  const fCondition = serviceConfig.getField("condition", { label: isAr ? "حالة العقار" : "Property Condition", placeholder: isAr ? "اختر الحالة" : "Select condition", required: true, options: PROPERTY_CONDITIONS.slice(1) });
  const fAdditional = serviceConfig.getField("additional_info", {
    label: isAr ? "معلومات إضافية" : "Additional Information",
    placeholder: isAr
      ? "أخبرنا بأي تفاصيل أخرى تود مشاركتها، مثل التجديدات الأخيرة أو المزايا الخاصة أو الإطار الزمني المفضل لديك."
      : "Tell us anything else we should know, such as recent renovations, special features or your preferred timeline.",
    helperText: isAr ? "اختياري" : "Optional",
    required: false,
  });

  // Display helpers (preserve English state & API payload values)
  const displayRequestType = (val: string) => {
    if (!isAr) return val;
    if (val === "Sell my property") return "بيع عقاري";
    if (val === "Rent out my property") return "تأجير عقاري";
    return val;
  };
  const displayPropertyType = (val: string) => (isAr ? (PROPERTY_TYPE_AR[val] ?? val) : val);
  const displayCondition = (val: string) => (isAr ? (CONDITION_AR[val] ?? val) : val);
  const displayContactMethod = (val: "Phone" | "WhatsApp" | "Email") => {
    if (!isAr) return val;
    if (val === "Phone") return "الهاتف";
    if (val === "WhatsApp") return "واتساب";
    return "البريد الإلكتروني";
  };

  // File input refs
  const photoInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);

  // Format file size
  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  // Handle Photo Upload
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles: UploadedFileItem[] = Array.from(e.target.files).map((file) => ({
        id: Math.random().toString(36).substring(2, 9),
        name: file.name,
        size: formatFileSize(file.size),
      }));
      setPhotos((prev) => [...prev, ...newFiles]);
    }
  };

  // Handle Document Upload
  const handleDocUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles: UploadedFileItem[] = Array.from(e.target.files).map((file) => ({
        id: Math.random().toString(36).substring(2, 9),
        name: file.name,
        size: formatFileSize(file.size),
      }));
      setDocuments((prev) => [...prev, ...newFiles]);
    }
  };

  // Validate Step 2 (Property Details)
  const validateStep2 = () => {
    const errs: { [key: string]: string } = {
      ...serviceConfig.validateCustomStep(2, customAnswers),
    };
    if (fPropType.visible && fPropType.required && (!propertyType || propertyType === "Select property type")) {
      errs.propertyType = isAr ? `يرجى اختيار ${fPropType.label}` : `Please select ${fPropType.label}`;
    }
    if (fAddress.visible && fAddress.required && !address.trim()) errs.address = isAr ? `${fAddress.label} مطلوب` : `${fAddress.label} is required`;
    if (fLivingArea.visible && fLivingArea.required && !livingArea.trim()) errs.livingArea = isAr ? `${fLivingArea.label} مطلوب` : `${fLivingArea.label} is required`;
    if (fRooms.visible && fRooms.required && !rooms.trim()) errs.rooms = isAr ? `${fRooms.label} مطلوب` : `${fRooms.label} is required`;
    if (fYearBuilt.visible && fYearBuilt.required && !yearBuilt.trim()) errs.yearBuilt = isAr ? `${fYearBuilt.label} مطلوب` : `${fYearBuilt.label} is required`;
    if (fCondition.visible && fCondition.required && (!condition || condition === "Select condition")) {
      errs.condition = isAr ? `يرجى اختيار ${fCondition.label}` : `Please select ${fCondition.label}`;
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Validate Step 3 (Contact Details)
  const validateStep3 = () => {
    const errs: { [key: string]: string } = {
      ...serviceConfig.validateCustomStep(3, customAnswers),
    };
    if (!fullName.trim()) errs.fullName = isAr ? "الاسم الكامل مطلوب" : "Full name is required";
    if (preferredContactMethod === "Email" && !email.trim()) {
      errs.email = isAr ? "عنوان البريد الإلكتروني مطلوب" : "Email address is required";
    } else if (email.trim() && !isValidEmail(email)) {
      errs.email = isAr ? "يرجى إدخال عنوان بريد إلكتروني صحيح" : "Please enter a valid email address";
    }
    if (preferredContactMethod !== "Email" && !phone.trim()) {
      errs.phone = isAr ? "رقم الهاتف مطلوب" : "Phone number is required";
    } else if (phone.trim() && !isValidPhone(phone)) {
      errs.phone = isAr
        ? "يرجى إدخال رقم صحيح بالأرقام فقط (7 إلى 18 رقماً)"
        : "Please enter a valid phone number (digits only, 7–18 digits)";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Forward Navigation Handler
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
      setSubmitError(null);
      setIsSubmitting(true);
      formApi
        .submitSellOrRent({
          request_type: requestType,
          property_type: propertyType,
          address,
          living_area: livingArea ? parseFloat(livingArea) : null,
          plot_area: plotArea ? parseFloat(plotArea) : null,
          rooms: rooms ? parseFloat(rooms) : null,
          year_built: yearBuilt ? parseInt(yearBuilt) : null,
          condition,
          additional_info: additionalInfo,
          full_name: fullName,
          email,
          phone,
          preferred_contact_method: preferredContactMethod,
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
              (isAr
                ? "تعذر إرسال طلب العقار الخاص بك. يرجى المحاولة مرة أخرى."
                : "Could not submit your property request. Please try again.")
          );
        })
        .finally(() => {
          setIsSubmitting(false);
        });
    }
  };

  // Backward Navigation Handler
  const handleBack = () => {
    if (step > 1) {
      setStep((prev) => prev - 1);
      window.scrollTo({ top: 120, behavior: "smooth" });
    }
  };

  // Edit Step from Review Screen (Step 4)
  const handleEditTargetStep = (targetStep: number) => {
    setStep(targetStep);
    window.scrollTo({ top: 120, behavior: "smooth" });
  };

  // Step Header Details
  const getHeaderContext = () => {
    switch (step) {
      case 1:
        return {
          title: isAr ? "بيع أو تأجير عقارك" : "Sell or Rent Out Your Property",
          subtitle: isAr
            ? "هل تخطط لبيع عقارك أو تأجيره؟ شارك تفاصيل عقارك مع فريقنا، وسنرشدك خلال الخطوات التالية."
            : "Planning to sell or rent out your property? Share your property details with our team, and we’ll guide you through the next steps.",
        };
      case 2:
        return {
          title: isAr ? "تفاصيل العقار" : "Property Details",
          subtitle: isAr
            ? "الخطوة 2 من 4 · أخبرنا عن العقار الذي ترغب في بيعه أو تأجيره."
            : "Step 2 of 4 · Tell us about the property you would like to sell or rent out.",
        };
      case 3:
        return {
          title: isAr ? "الصور والمستندات والتواصل" : "Photos, Documents & Contact",
          subtitle: isAr
            ? "الخطوة 3 من 4 · أضف الصور أو المستندات إن توفرت وأخبرنا بكيفية التواصل معك."
            : "Step 3 of 4 · Add photos or documents if available and tell us how to reach you.",
        };
      case 4:
        return {
          title: isAr ? "مراجعة طلبك" : "Review Your Request",
          subtitle: isAr
            ? "الخطوة 4 من 4 · يرجى مراجعة بياناتك قبل إرسال الطلب."
            : "Step 4 of 4 · Please check your details before sending your request.",
        };
      default:
        return {
          title: isAr ? "بيع أو تأجير عقارك" : "Sell or Rent Out Your Property",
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
            {isAr ? "الرئيسية" : "Home"}
          </Link>
          <span>/</span>
          <span className="text-[#8E8B85]">{isAr ? "الخدمات" : "Services"}</span>
          <span>/</span>
          <span className="text-[#1C1C1C] font-medium">
            {isAr ? "بيع أو تأجير عقارك" : "Sell or Rent Out Your Property"}
          </span>
        </div>

        {/* ================= CONFIRMATION SCREEN (Image 11 & 12) ================= */}
        {isSubmitted ? (
          <div className="py-6 flex flex-col items-center">
            <div className="max-w-[840px] w-full bg-white rounded-[32px] p-6 sm:p-12 md:p-16 border border-[#E5E3E0] shadow-sm space-y-7">
              {/* Status Row */}
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full border-[1.5px] border-[#16A34A] flex items-center justify-center text-[#16A34A] bg-[#DCFCE7]/30">
                  <Check size={20} strokeWidth={2.5} />
                </div>
                <div className="px-3.5 py-1 rounded-full border border-[#16A34A] text-[#16A34A] text-xs font-semibold bg-[#DCFCE7]/20">
                  {isAr ? `تم إرسال الطلب · ${submissionReference}` : `Request sent · ${submissionReference}`}
                </div>
              </div>

              {/* Heading Group */}
              <div className="space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#D10101] block">
                  {isAr ? "بيع أو تأجير عقارك" : "SELL OR RENT OUT YOUR PROPERTY"}
                </span>
                <h1
                  className="text-3xl sm:text-4xl md:text-[38px] font-bold text-[#1C1C1C] tracking-tight leading-[1.2]"
                  style={{ fontFamily: "var(--font-manrope)" }}
                >
                  {isAr ? "شكراً لك — تم إرسال طلب العقار الخاص بك" : "Thank You — Your Property Request Has Been Sent"}
                </h1>
                <p className="text-base text-[#6E6B68] leading-relaxed max-w-2xl">
                  {isAr
                    ? "سيقوم فريقنا بمراجعة تفاصيل عقارك والتواصل معك عبر وسيلة التواصل المفضلة لديك. يمكنك متابعة طلبك في بوابة العملاء ضمن «طلبات عقاراتي»."
                    : "Our team will review your details and contact you via your preferred contact method. You can follow your request in your client portal under My Property Requests."}
                </p>
              </div>

              {/* Summary Table */}
              <div className="border-t border-b border-[#E5E3E0] divide-y divide-[#E5E3E0] py-1 text-sm">
                <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="text-[#8E8B85]">{isAr ? "نوع الطلب" : "Request type"}</span>
                  <span className="font-semibold text-[#1C1C1C]">{displayRequestType(requestType)}</span>
                </div>
                <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="text-[#8E8B85]">{isAr ? "نوع العقار" : "Property type"}</span>
                  <span className="font-semibold text-[#1C1C1C]">{displayPropertyType(propertyType)}</span>
                </div>
                <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="text-[#8E8B85]">{isAr ? "عنوان العقار" : "Property address"}</span>
                  <span className="font-semibold text-[#1C1C1C]">{address || "—"}</span>
                </div>
                <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="text-[#8E8B85]">{isAr ? "وسيلة التواصل المفضلة" : "Preferred contact method"}</span>
                  <span className="font-semibold text-[#1C1C1C]">
                    {displayContactMethod(preferredContactMethod)} {email ? `· ${email}` : ""}
                  </span>
                </div>
              </div>

              {/* Info Note */}
              <div className="p-4 rounded-xl border border-[#E5E3E0] bg-[#F8F7F5] flex items-start gap-3 text-xs text-[#6E6B68] leading-relaxed">
                <Info size={16} className="text-[#3B82F6] shrink-0 mt-0.5" />
                <span>
                  {isAr
                    ? "لا يتم نشر عقارك تلقائياً. يقوم مكتبنا بترتيب الإعلان فقط بعد إتمام جميع الاتفاقات اللازمة."
                    : "Your property is not published automatically. Our office arranges the listing only after all agreements are in place."}
                </span>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row items-center gap-3.5">
                <Link
                  href="/account/property-requests"
                  className="w-full sm:w-auto h-[52px] px-8 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-sm font-bold flex items-center justify-center gap-2.5 shadow-sm transition-all cursor-pointer"
                >
                  <span>{isAr ? "عرض طلبات عقاراتي" : "View My Property Requests"}</span>
                  <ArrowRight size={16} className={isAr ? "rotate-180" : ""} />
                </Link>
                <Link
                  href="/"
                  className="w-full sm:w-auto h-[52px] px-8 rounded-full bg-white hover:bg-[#F8F7F5] border border-[#1C1C1C] text-[#1C1C1C] text-sm font-semibold flex items-center justify-center transition-colors cursor-pointer"
                >
                  {isAr ? "العودة إلى الرئيسية" : "Back to Homepage"}
                </Link>
              </div>
            </div>
          </div>
        ) : (
          /* ================= MULTI-STEP JOURNEY (Steps 1 to 4) ================= */
          <div>
            {/* Step Header */}
            <div className="pb-8 border-b border-[#E5E3E0] mb-10">
              <span className="text-xs font-bold uppercase tracking-wider text-[#D10101] block mb-2">
                {isAr ? "بيع أو تأجير عقارك" : "SELL OR RENT OUT YOUR PROPERTY"}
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
                    {/* Card 1: What would you like to do? */}
                    <div className="bg-white rounded-[32px] p-6 sm:p-10 border border-[#E5E3E0] shadow-sm space-y-6">
                      <div className="space-y-1">
                        <h3
                          className="text-2xl font-semibold text-[#1C1C1C] tracking-tight"
                          style={{ fontFamily: "var(--font-manrope)" }}
                        >
                          {isAr ? "ماذا تود أن تفعل؟" : "What would you like to do?"}
                        </h3>
                        <label className="text-sm font-medium text-[#6E6B68] block">
                          {isAr ? "اختر خياراً واحداً *" : "Choose one option *"}
                        </label>
                      </div>

                      {/* 2 Side-by-Side Option Cards */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Sell my property */}
                        <button
                          type="button"
                          onClick={() => setRequestType("Sell my property")}
                          className={`p-6 rounded-2xl border text-start flex flex-col justify-between gap-4 transition-all cursor-pointer bg-white ${
                            requestType === "Sell my property"
                              ? "border-2 border-[#D10101] shadow-xs"
                              : "border-[#E5E3E0] hover:border-[#1C1C1C]"
                          }`}
                        >
                          <div className="flex items-center justify-between w-full">
                            <div className="w-12 h-12 rounded-full flex items-center justify-center bg-[#F8F7F5] text-[#1C1C1C]">
                              <Tag size={20} />
                            </div>
                            <div
                              className={`w-5 h-5 rounded-full flex items-center justify-center border-2 ${
                                requestType === "Sell my property"
                                  ? "border-[#D10101] bg-[#D10101]"
                                  : "border-[#D1D0CE] bg-white"
                              }`}
                            >
                              {requestType === "Sell my property" && (
                                <div className="w-2 h-2 rounded-full bg-white" />
                              )}
                            </div>
                          </div>
                          <div className="space-y-1.5">
                            <span className="font-semibold text-base text-[#1C1C1C] block">
                              {isAr ? "بيع عقاري" : "Sell my property"}
                            </span>
                            <p className="text-xs text-[#6E6B68] leading-relaxed">
                              {isAr
                                ? "اعثر على المشتري المناسب لمنزلك أو شقتك أو أرضك بدعم من فريقنا."
                                : "Find the right buyer for your house, apartment or plot with the support of our team."}
                            </p>
                          </div>
                        </button>

                        {/* Rent out my property */}
                        <button
                          type="button"
                          onClick={() => setRequestType("Rent out my property")}
                          className={`p-6 rounded-2xl border text-start flex flex-col justify-between gap-4 transition-all cursor-pointer bg-white ${
                            requestType === "Rent out my property"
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
                                requestType === "Rent out my property"
                                  ? "border-[#D10101] bg-[#D10101]"
                                  : "border-[#D1D0CE] bg-white"
                              }`}
                            >
                              {requestType === "Rent out my property" && (
                                <div className="w-2 h-2 rounded-full bg-white" />
                              )}
                            </div>
                          </div>
                          <div className="space-y-1.5">
                            <span className="font-semibold text-base text-[#1C1C1C] block">
                              {isAr ? "تأجير عقاري" : "Rent out my property"}
                            </span>
                            <p className="text-xs text-[#6E6B68] leading-relaxed">
                              {isAr
                                ? "اعثر على مستأجرين مناسبين لعقارك بدعم من فريقنا."
                                : "Find suitable tenants for your property with the support of our team."}
                            </p>
                          </div>
                        </button>
                      </div>
                    </div>

                    {/* Card 2: How it works (Exact Figma 4 items vertical list - Images 1 & 4) */}
                    <div className="bg-white rounded-[32px] p-6 sm:p-10 border border-[#E5E3E0] shadow-sm space-y-6">
                      <h3
                        className="text-2xl font-semibold text-[#1C1C1C] tracking-tight"
                        style={{ fontFamily: "var(--font-manrope)" }}
                      >
                        {isAr ? "كيف تعمل الخدمة" : "How it works"}
                      </h3>
                      <div className="space-y-6">
                        <div className="flex items-start gap-4">
                          <div className="w-8 h-8 rounded-full bg-[#FFF1F1] text-[#D10101] font-bold text-sm flex items-center justify-center shrink-0">
                            1
                          </div>
                          <div>
                            <h4 className="font-semibold text-base text-[#1C1C1C]">
                              {isAr ? "شارك تفاصيل عقارك" : "Share your property details"}
                            </h4>
                            <p className="text-sm text-[#6E6B68] leading-relaxed mt-0.5">
                              {isAr
                                ? "أخبرنا عن عقارك وما إذا كنت ترغب في بيعه أو تأجيره."
                                : "Tell us about your property and whether you would like to sell it or rent it out."}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-4">
                          <div className="w-8 h-8 rounded-full bg-[#FFF1F1] text-[#D10101] font-bold text-sm flex items-center justify-center shrink-0">
                            2
                          </div>
                          <div>
                            <h4 className="font-semibold text-base text-[#1C1C1C]">
                              {isAr ? "نراجع طلبك" : "We review your request"}
                            </h4>
                            <p className="text-sm text-[#6E6B68] leading-relaxed mt-0.5">
                              {isAr
                                ? "يقوم فريقنا بمراجعة بياناتك والتواصل معك لمناقشة الخطوات التالية."
                                : "Our team reviews your details and contacts you to discuss the next steps."}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-4">
                          <div className="w-8 h-8 rounded-full bg-[#FFF1F1] text-[#D10101] font-bold text-sm flex items-center justify-center shrink-0">
                            3
                          </div>
                          <div>
                            <h4 className="font-semibold text-base text-[#1C1C1C]">
                              {isAr ? "الاتفاقيات والمستندات" : "Agreements and documents"}
                            </h4>
                            <p className="text-sm text-[#6E6B68] leading-relaxed mt-0.5">
                              {isAr
                                ? "تتم الاتفاقيات ومراجعة مستنداتك مباشرة مع مكتبنا."
                                : "Agreements and the review of your documents are handled directly with our office."}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-4">
                          <div className="w-8 h-8 rounded-full bg-[#FFF1F1] text-[#D10101] font-bold text-sm flex items-center justify-center shrink-0">
                            4
                          </div>
                          <div>
                            <h4 className="font-semibold text-base text-[#1C1C1C]">
                              {isAr ? "طرح عقارك في السوق" : "Your property goes to market"}
                            </h4>
                            <p className="text-sm text-[#6E6B68] leading-relaxed mt-0.5">
                              {isAr
                                ? "بمجرد الاتفاق على كافة التفاصيل، يقوم مكتبنا بإعداد ونشر إعلان عقارك."
                                : "Once everything has been agreed, our office prepares and publishes your property listing."}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Navigation: Image 4 (Text on left, Red Continue button on right) */}
                    <div className="flex items-center justify-between pt-2">
                      <p className="text-xs text-[#8E8B85]">
                        {isAr ? "جميع الحقول المميزة بـ * مطلوبة." : "All fields marked * are required."}
                      </p>
                      <button
                        type="button"
                        onClick={handleContinue}
                        className="h-12 px-8 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-sm font-semibold flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                      >
                        <span>{isAr ? "متابعة" : "Continue"}</span>
                        <ArrowRight size={16} className={isAr ? "rotate-180" : ""} />
                      </button>
                    </div>
                  </div>
                )}

                {/* ---------------- STEP 2: Property details (Images 2 & 3) ---------------- */}
                {step === 2 && (
                  <div className="space-y-8">
                    {/* Card 1: Property details */}
                    <div className="bg-white rounded-[32px] p-6 sm:p-10 border border-[#E5E3E0] shadow-sm space-y-6">
                      <h3
                        className="text-2xl font-semibold text-[#1C1C1C] tracking-tight"
                        style={{ fontFamily: "var(--font-manrope)" }}
                      >
                        {isAr ? "تفاصيل العقار" : "Property details"}
                      </h3>

                      {/* Property Type Dropdown */}
                      {fPropType.visible && (
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-[#1C1C1C] block">
                            {fPropType.labelWithStar}
                          </label>
                          <select
                            value={propertyType}
                            onChange={(e) => {
                              setPropertyType(e.target.value);
                              if (errors.propertyType) {
                                setErrors((prev) => ({ ...prev, propertyType: "" }));
                              }
                            }}
                            className={`w-full h-12 px-4 rounded-xl border bg-white text-sm text-[#1C1C1C] focus:outline-none transition-colors ${
                              errors.propertyType
                                ? "border-[#D10101] bg-[#FFF1F1]"
                                : "border-[#E5E3E0] focus:border-[#D10101]"
                            }`}
                          >
                            <option value="Select property type" disabled>
                              {fPropType.placeholder || (isAr ? "اختر نوع العقار" : "Select property type")}
                            </option>
                            {fPropType.options.map((opt, i) => (
                              <option key={i} value={opt}>
                                {displayPropertyType(opt)}
                              </option>
                            ))}
                          </select>
                          {errors.propertyType && (
                            <p className="text-xs text-[#D10101] font-medium">{errors.propertyType}</p>
                          )}
                        </div>
                      )}

                      {/* Property Address */}
                      {fAddress.visible && (
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-[#1C1C1C] block">
                            {fAddress.labelWithStar}
                          </label>
                          <div className="relative">
                            <MapPin
                              size={16}
                              className="absolute start-4 top-1/2 -translate-y-1/2 text-[#8E8B85]"
                            />
                            <input
                              type="text"
                              value={address}
                              onChange={(e) => {
                                setAddress(e.target.value);
                                if (errors.address) setErrors((prev) => ({ ...prev, address: "" }));
                              }}
                              placeholder={fAddress.placeholder}
                              className={`w-full h-12 ps-11 pe-4 rounded-xl border bg-white text-sm text-[#1C1C1C] placeholder:text-[#8E8B85] focus:outline-none transition-colors ${
                                errors.address
                                  ? "border-[#D10101] bg-[#FFF1F1]"
                                  : "border-[#E5E3E0] focus:border-[#D10101]"
                              }`}
                            />
                          </div>
                          {errors.address && (
                            <p className="text-xs text-[#D10101] font-medium">{errors.address}</p>
                          )}
                        </div>
                      )}

                      {/* Living Area, Plot Area, Number of Rooms in 3 columns */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                        {fLivingArea.visible && (
                          <div className="space-y-2">
                            <label className="text-sm font-medium text-[#1C1C1C] block">
                              {fLivingArea.labelWithStar}
                            </label>
                            <input
                              type="text"
                              value={livingArea}
                              onChange={(e) => {
                                setLivingArea(e.target.value);
                                if (errors.livingArea) setErrors((prev) => ({ ...prev, livingArea: "" }));
                              }}
                              placeholder={fLivingArea.placeholder}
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

                        {fPlotArea.visible && (
                          <div className="space-y-2">
                            <label className="text-sm font-medium text-[#1C1C1C] block">
                              {fPlotArea.labelWithStar}
                            </label>
                            <input
                              type="text"
                              value={plotArea}
                              onChange={(e) => setPlotArea(e.target.value)}
                              placeholder={fPlotArea.placeholder}
                              className="w-full h-12 px-4 rounded-xl border border-[#E5E3E0] bg-white text-sm text-[#1C1C1C] placeholder:text-[#8E8B85] focus:outline-none focus:border-[#D10101] transition-colors"
                            />
                          </div>
                        )}

                        {fRooms.visible && (
                          <div className="space-y-2">
                            <label className="text-sm font-medium text-[#1C1C1C] block">
                              {fRooms.labelWithStar}
                            </label>
                            <input
                              type="text"
                              value={rooms}
                              onChange={(e) => {
                                setRooms(e.target.value);
                                if (errors.rooms) setErrors((prev) => ({ ...prev, rooms: "" }));
                              }}
                              placeholder={fRooms.placeholder}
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
                      </div>

                      {/* Year Built & Property Condition in 2 columns */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        {fYearBuilt.visible && (
                          <div className="space-y-2">
                            <label className="text-sm font-medium text-[#1C1C1C] block">
                              {fYearBuilt.labelWithStar}
                            </label>
                            <input
                              type="text"
                              value={yearBuilt}
                              onChange={(e) => {
                                setYearBuilt(e.target.value);
                                if (errors.yearBuilt) setErrors((prev) => ({ ...prev, yearBuilt: "" }));
                              }}
                              placeholder={fYearBuilt.placeholder}
                              className={`w-full h-12 px-4 rounded-xl border bg-white text-sm text-[#1C1C1C] placeholder:text-[#8E8B85] focus:outline-none transition-colors ${
                                errors.yearBuilt
                                  ? "border-[#D10101] bg-[#FFF1F1]"
                                  : "border-[#E5E3E0] focus:border-[#D10101]"
                              }`}
                            />
                            {errors.yearBuilt && (
                              <p className="text-xs text-[#D10101] font-medium">{errors.yearBuilt}</p>
                            )}
                          </div>
                        )}

                        {fCondition.visible && (
                          <div className="space-y-2">
                            <label className="text-sm font-medium text-[#1C1C1C] block">
                              {fCondition.labelWithStar}
                            </label>
                            <select
                              value={condition}
                              onChange={(e) => {
                                setCondition(e.target.value);
                                if (errors.condition) setErrors((prev) => ({ ...prev, condition: "" }));
                              }}
                              className={`w-full h-12 px-4 rounded-xl border bg-white text-sm text-[#1C1C1C] focus:outline-none transition-colors ${
                                errors.condition
                                  ? "border-[#D10101] bg-[#FFF1F1]"
                                  : "border-[#E5E3E0] focus:border-[#D10101]"
                              }`}
                            >
                              <option value="Select condition" disabled>
                                {fCondition.placeholder || (isAr ? "اختر الحالة" : "Select condition")}
                              </option>
                              {fCondition.options.map((cond, idx) => (
                                <option key={idx} value={cond}>
                                  {displayCondition(cond)}
                                </option>
                              ))}
                            </select>
                            {errors.condition && (
                              <p className="text-xs text-[#D10101] font-medium">{errors.condition}</p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Card 2: Additional information */}
                    {fAdditional.visible && (
                      <div className="bg-white rounded-[32px] p-6 sm:p-10 border border-[#E5E3E0] shadow-sm space-y-4">
                        <h3
                          className="text-2xl font-semibold text-[#1C1C1C] tracking-tight"
                          style={{ fontFamily: "var(--font-manrope)" }}
                        >
                          {isAr ? "معلومات إضافية" : "Additional information"}
                        </h3>

                        <div className="space-y-1.5">
                          <label className="text-sm font-medium text-[#1C1C1C] block">
                            {fAdditional.labelWithStar}
                          </label>
                          <textarea
                            rows={4}
                            value={additionalInfo}
                            onChange={(e) => setAdditionalInfo(e.target.value)}
                            placeholder={fAdditional.placeholder}
                            className="w-full p-4 rounded-xl border border-[#E5E3E0] bg-white text-sm text-[#1C1C1C] placeholder:text-[#8E8B85] focus:outline-none focus:border-[#D10101] resize-y"
                          />
                          <p className="text-xs text-[#8E8B85]">
                            {fAdditional.helperText || (isAr ? "اختياري" : "Optional")}
                          </p>
                        </div>
                      </div>
                    )}

                    <CustomQuestionsBlock
                      fields={serviceConfig.getCustomFieldsForStep(2)}
                      values={customAnswers}
                      errors={errors}
                      onChange={setCustomAnswer}
                    />

                    {/* Navigation Buttons: Previous on left, Continue on right */}
                    <div className="space-y-3 pt-2">
                      <div className="flex items-center justify-between">
                        <button
                          type="button"
                          onClick={handleBack}
                          className="h-12 px-8 rounded-full border border-[#1C1C1C] bg-white hover:bg-[#F8F7F5] text-[#1C1C1C] text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                        >
                          <ArrowLeft size={16} className={isAr ? "rotate-180" : ""} />
                          <span>{isAr ? "الخطوة السابقة" : "Previous Step"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleContinue}
                          className="h-12 px-8 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-sm font-semibold flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                        >
                          <span>{isAr ? "متابعة" : "Continue"}</span>
                          <ArrowRight size={16} className={isAr ? "rotate-180" : ""} />
                        </button>
                      </div>
                      <p className="text-xs text-[#8E8B85]">
                        {isAr ? "جميع الحقول المميزة بـ * مطلوبة." : "All fields marked * are required."}
                      </p>
                    </div>
                  </div>
                )}

                {/* ---------------- STEP 3: Photos, Documents & Contact (Images 4, 5, 6) ---------------- */}
                {step === 3 && (
                  <div className="space-y-8">
                    {/* Card 1: Photos & documents */}
                    <div className="bg-white rounded-[32px] p-6 sm:p-10 border border-[#E5E3E0] shadow-sm space-y-8">
                      <h3
                        className="text-2xl font-semibold text-[#1C1C1C] tracking-tight"
                        style={{ fontFamily: "var(--font-manrope)" }}
                      >
                        {isAr ? "الصور والمستندات" : "Photos & documents"}
                      </h3>

                      {/* Upload 1: Property Photos */}
                      <div className="space-y-2">
                        <div className="space-y-0.5">
                          <label className="text-sm font-medium text-[#1C1C1C] block">
                            {isAr ? "صور العقار" : "Property Photos"}
                          </label>
                          <p className="text-xs text-[#8E8B85]">
                            {isAr
                              ? "اختياري · تساعد الصور فريقنا على تكوين انطباع أولي عن عقارك."
                              : "Optional · Photos help our team get a first impression of your property."}
                          </p>
                        </div>
                        <div className="border-2 border-dashed border-[#E5E3E0] hover:border-[#1C1C1C] rounded-2xl p-6 bg-white flex flex-col sm:flex-row items-center justify-between gap-4 transition-colors">
                          <input
                            type="file"
                            ref={photoInputRef}
                            multiple
                            accept="image/*"
                            onChange={handlePhotoUpload}
                            className="hidden"
                          />
                          <div className="flex items-center gap-3.5">
                            <div className="w-10 h-10 rounded-full border border-[#E5E3E0] flex items-center justify-center text-[#6E6B68] bg-[#F8F7F5] shrink-0">
                              <Upload size={18} />
                            </div>
                            <div className="space-y-0.5 text-start">
                              <p className="text-sm font-medium text-[#1C1C1C]">
                                {isAr ? "اسحب ملفاً هنا أو اختر ملفاً للرفع." : "Drag a file here or choose a file to upload."}
                              </p>
                              <p className="text-xs text-[#8E8B85]">
                                {photos.length === 0
                                  ? isAr
                                    ? "لم يتم اختيار أي ملف."
                                    : "No file selected."
                                  : isAr
                                  ? `تم اختيار ${photos.length} ملف`
                                  : `${photos.length} file(s) selected`}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => photoInputRef.current?.click()}
                            className="h-10 px-5 rounded-full border border-[#1C1C1C] bg-white hover:bg-[#F8F7F5] text-xs font-semibold text-[#1C1C1C] transition-colors cursor-pointer shrink-0"
                          >
                            {isAr ? "اختيار ملف" : "Choose File"}
                          </button>
                        </div>
                        {photos.length > 0 && (
                          <div className="space-y-1.5 pt-1">
                            {photos.map((p) => (
                              <div
                                key={p.id}
                                className="flex items-center justify-between p-2.5 rounded-xl bg-[#F8F7F5] border border-[#E5E3E0] text-xs"
                              >
                                <span className="truncate text-[#1C1C1C] font-medium">
                                  {p.name} ({p.size})
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPhotos((prev) => prev.filter((item) => item.id !== p.id))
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

                      {/* Upload 2: Floor Plans & Other Documents */}
                      <div className="space-y-2 pt-2">
                        <div className="space-y-0.5">
                          <label className="text-sm font-medium text-[#1C1C1C] block">
                            {isAr ? "المخططات الطابقية والمستندات الأخرى" : "Floor Plans & Other Documents"}
                          </label>
                          <p className="text-xs text-[#8E8B85]">
                            {isAr
                              ? "اختياري · على سبيل المثال المخططات الطابقية أو شهادة الطاقة."
                              : "Optional · For example floor plans or an energy certificate."}
                          </p>
                        </div>
                        <div className="border-2 border-dashed border-[#E5E3E0] hover:border-[#1C1C1C] rounded-2xl p-6 bg-white flex flex-col sm:flex-row items-center justify-between gap-4 transition-colors">
                          <input
                            type="file"
                            ref={docInputRef}
                            multiple
                            accept=".pdf,.png,.jpg,.jpeg"
                            onChange={handleDocUpload}
                            className="hidden"
                          />
                          <div className="flex items-center gap-3.5">
                            <div className="w-10 h-10 rounded-full border border-[#E5E3E0] flex items-center justify-center text-[#6E6B68] bg-[#F8F7F5] shrink-0">
                              <Upload size={18} />
                            </div>
                            <div className="space-y-0.5 text-start">
                              <p className="text-sm font-medium text-[#1C1C1C]">
                                {isAr ? "اسحب ملفاً هنا أو اختر ملفاً للرفع." : "Drag a file here or choose a file to upload."}
                              </p>
                              <p className="text-xs text-[#8E8B85]">
                                {documents.length === 0
                                  ? isAr
                                    ? "لم يتم اختيار أي ملف."
                                    : "No file selected."
                                  : isAr
                                  ? `تم اختيار ${documents.length} ملف`
                                  : `${documents.length} file(s) selected`}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => docInputRef.current?.click()}
                            className="h-10 px-5 rounded-full border border-[#1C1C1C] bg-white hover:bg-[#F8F7F5] text-xs font-semibold text-[#1C1C1C] transition-colors cursor-pointer shrink-0"
                          >
                            {isAr ? "اختيار ملف" : "Choose File"}
                          </button>
                        </div>
                        {documents.length > 0 && (
                          <div className="space-y-1.5 pt-1">
                            {documents.map((d) => (
                              <div
                                key={d.id}
                                className="flex items-center justify-between p-2.5 rounded-xl bg-[#F8F7F5] border border-[#E5E3E0] text-xs"
                              >
                                <span className="truncate text-[#1C1C1C] font-medium">
                                  {d.name} ({d.size})
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setDocuments((prev) => prev.filter((item) => item.id !== d.id))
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

                    {/* Card 2: Your contact details */}
                    <div className="bg-white rounded-[32px] p-6 sm:p-10 border border-[#E5E3E0] shadow-sm space-y-6">
                      <h3
                        className="text-2xl font-semibold text-[#1C1C1C] tracking-tight"
                        style={{ fontFamily: "var(--font-manrope)" }}
                      >
                        {isAr ? "بيانات التواصل الخاصة بك" : "Your contact details"}
                      </h3>

                      {/* Full Name */}
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-[#1C1C1C] block">
                          {isAr ? "الاسم الكامل *" : "Full Name *"}
                        </label>
                        <div className="relative">
                          <span className="absolute start-4 top-1/2 -translate-y-1/2 text-[#8E8B85]">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                          </span>
                          <input
                            type="text"
                            value={fullName}
                            onChange={(e) => {
                              setFullName(e.target.value);
                              if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: "" }));
                            }}
                            placeholder={isAr ? "الاسم الأول واسم العائلة" : "First and last name"}
                            className={`w-full h-12 ps-11 pe-4 rounded-xl border bg-white text-sm text-[#1C1C1C] placeholder:text-[#8E8B85] focus:outline-none transition-colors ${
                              errors.fullName
                                ? "border-[#D10101] bg-[#FFF1F1]"
                                : "border-[#E5E3E0] focus:border-[#D10101]"
                            }`}
                          />
                        </div>
                        {errors.fullName && (
                          <p className="text-xs text-[#D10101] font-medium">{errors.fullName}</p>
                        )}
                      </div>

                      {/* Email Address & Phone Number in 2 columns */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-[#1C1C1C] block">
                            {isAr ? "عنوان البريد الإلكتروني *" : "Email Address *"}
                          </label>
                          <div className="relative">
                            <Mail
                              size={16}
                              className="absolute start-4 top-1/2 -translate-y-1/2 text-[#8E8B85]"
                            />
                            <input
                              type="email"
                              value={email}
                              onChange={(e) => {
                                setEmail(e.target.value);
                                if (errors.email) setErrors((prev) => ({ ...prev, email: "" }));
                              }}
                              placeholder="name@example.com"
                              className={`w-full h-12 ps-11 pe-4 rounded-xl border bg-white text-sm text-[#1C1C1C] placeholder:text-[#8E8B85] focus:outline-none transition-colors ${
                                errors.email
                                  ? "border-[#D10101] bg-[#FFF1F1]"
                                  : "border-[#E5E3E0] focus:border-[#D10101]"
                              }`}
                            />
                          </div>
                          {errors.email && (
                            <p className="text-xs text-[#D10101] font-medium">{errors.email}</p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <label className="text-sm font-medium text-[#1C1C1C] block">
                            {isAr ? "رقم الهاتف *" : "Phone Number *"}
                          </label>
                          <div className="relative">
                            <Phone
                              size={16}
                              className="absolute start-4 top-1/2 -translate-y-1/2 text-[#8E8B85]"
                            />
                            <input
                              type="tel"
                              inputMode="tel"
                              dir="ltr"
                              value={phone}
                              onChange={(e) => {
                                setPhone(sanitizePhoneInput(e.target.value));
                                if (errors.phone) setErrors((prev) => ({ ...prev, phone: "" }));
                              }}
                              placeholder="+49"
                              className={`w-full h-12 ps-11 pe-4 rounded-xl border bg-white text-sm text-[#1C1C1C] placeholder:text-[#8E8B85] focus:outline-none transition-colors ${
                                errors.phone
                                  ? "border-[#D10101] bg-[#FFF1F1]"
                                  : "border-[#E5E3E0] focus:border-[#D10101]"
                              }`}
                            />
                          </div>
                          {errors.phone && (
                            <p className="text-xs text-[#D10101] font-medium">{errors.phone}</p>
                          )}
                        </div>
                      </div>

                      {/* Preferred Contact Method */}
                      <div className="space-y-2 pt-2">
                        <label className="text-sm font-medium text-[#1C1C1C] block">
                          {isAr ? "وسيلة التواصل المفضلة *" : "Preferred Contact Method *"}
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                          {/* Phone */}
                          <button
                            type="button"
                            onClick={() => setPreferredContactMethod("Phone")}
                            className={`p-4 rounded-2xl border text-start flex items-center justify-between transition-all cursor-pointer bg-white ${
                              preferredContactMethod === "Phone"
                                ? "border-2 border-[#D10101] shadow-xs"
                                : "border-[#E5E3E0] hover:border-[#1C1C1C]"
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full flex items-center justify-center bg-[#F8F7F5] text-[#1C1C1C]">
                                <Phone size={18} />
                              </div>
                              <span className="font-semibold text-sm text-[#1C1C1C]">
                                {displayContactMethod("Phone")}
                              </span>
                            </div>
                            <div
                              className={`w-5 h-5 rounded-full flex items-center justify-center border-2 ${
                                preferredContactMethod === "Phone"
                                  ? "border-[#D10101] bg-[#D10101]"
                                  : "border-[#D1D0CE] bg-white"
                              }`}
                            >
                              {preferredContactMethod === "Phone" && (
                                <div className="w-2 h-2 rounded-full bg-white" />
                              )}
                            </div>
                          </button>

                          {/* WhatsApp */}
                          <button
                            type="button"
                            onClick={() => setPreferredContactMethod("WhatsApp")}
                            className={`p-4 rounded-2xl border text-start flex items-center justify-between transition-all cursor-pointer bg-white ${
                              preferredContactMethod === "WhatsApp"
                                ? "border-2 border-[#D10101] shadow-xs"
                                : "border-[#E5E3E0] hover:border-[#1C1C1C]"
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full flex items-center justify-center bg-[#F8F7F5] text-[#1C1C1C]">
                                <MessageSquare size={18} />
                              </div>
                              <span className="font-semibold text-sm text-[#1C1C1C]">
                                {displayContactMethod("WhatsApp")}
                              </span>
                            </div>
                            <div
                              className={`w-5 h-5 rounded-full flex items-center justify-center border-2 ${
                                preferredContactMethod === "WhatsApp"
                                  ? "border-[#D10101] bg-[#D10101]"
                                  : "border-[#D1D0CE] bg-white"
                              }`}
                            >
                              {preferredContactMethod === "WhatsApp" && (
                                <div className="w-2 h-2 rounded-full bg-white" />
                              )}
                            </div>
                          </button>

                          {/* Email */}
                          <button
                            type="button"
                            onClick={() => setPreferredContactMethod("Email")}
                            className={`p-4 rounded-2xl border text-start flex items-center justify-between transition-all cursor-pointer bg-white ${
                              preferredContactMethod === "Email"
                                ? "border-2 border-[#D10101] shadow-xs"
                                : "border-[#E5E3E0] hover:border-[#1C1C1C]"
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full flex items-center justify-center bg-[#FFF1F1] text-[#D10101]">
                                <Mail size={18} />
                              </div>
                              <span className="font-semibold text-sm text-[#1C1C1C]">
                                {displayContactMethod("Email")}
                              </span>
                            </div>
                            <div
                              className={`w-5 h-5 rounded-full flex items-center justify-center border-2 ${
                                preferredContactMethod === "Email"
                                  ? "border-[#D10101] bg-[#D10101]"
                                  : "border-[#D1D0CE] bg-white"
                              }`}
                            >
                              {preferredContactMethod === "Email" && (
                                <div className="w-2 h-2 rounded-full bg-white" />
                              )}
                            </div>
                          </button>
                        </div>
                        <p className="text-xs text-[#8E8B85]">
                          {isAr
                            ? "اختر الطريقة التي تفضل أن يتواصل بها فريقنا معك."
                            : "Choose how you would like our team to contact you."}
                        </p>
                      </div>
                    </div>

                    <CustomQuestionsBlock
                      fields={serviceConfig.getCustomFieldsForStep(3)}
                      values={customAnswers}
                      errors={errors}
                      onChange={setCustomAnswer}
                    />

                    {/* Navigation Buttons: Previous on left, Continue on right */}
                    <div className="space-y-3 pt-2">
                      <div className="flex items-center justify-between">
                        <button
                          type="button"
                          onClick={handleBack}
                          className="h-12 px-8 rounded-full border border-[#1C1C1C] bg-white hover:bg-[#F8F7F5] text-[#1C1C1C] text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                        >
                          <ArrowLeft size={16} className={isAr ? "rotate-180" : ""} />
                          <span>{isAr ? "الخطوة السابقة" : "Previous Step"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleContinue}
                          className="h-12 px-8 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-sm font-semibold flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                        >
                          <span>{isAr ? "المتابعة للمراجعة" : "Continue to Review"}</span>
                          <ArrowRight size={16} className={isAr ? "rotate-180" : ""} />
                        </button>
                      </div>
                      <p className="text-xs text-[#8E8B85]">
                        {isAr ? "جميع الحقول المميزة بـ * مطلوبة." : "All fields marked * are required."}
                      </p>
                    </div>
                  </div>
                )}

                {/* ---------------- STEP 4: Review Your Request (Images 7, 8, 9, 10) ---------------- */}
                {step === 4 && (
                  <div className="space-y-6">
                    {/* Info Alert Box */}
                    <div className="p-4 rounded-2xl border border-[#E5E3E0] bg-white flex items-center gap-3 text-sm text-[#1C1C1C]">
                      <div className="w-5 h-5 rounded-full border-[1.5px] border-[#3B82F6] text-[#3B82F6] flex items-center justify-center font-bold text-xs shrink-0">
                        i
                      </div>
                      <span>
                        {isAr
                          ? "بعد إرسال طلبك، سيقوم فريقنا بمراجعة بياناتك والتواصل معك لمناقشة الخطوات التالية."
                          : "After you send your request, our team will review your details and contact you to discuss the next steps."}
                      </span>
                    </div>

                    {/* 1. Request type */}
                    <div className="bg-white rounded-2xl p-6 border border-[#E5E3E0] shadow-xs space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-lg text-[#1C1C1C]">
                          {isAr ? "نوع الطلب" : "Request type"}
                        </h4>
                        <button
                          type="button"
                          onClick={() => handleEditTargetStep(1)}
                          className="text-[#D10101] hover:text-[#B50000] text-sm font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Edit3 size={15} />
                          <span>{isAr ? "تعديل" : "Edit"}</span>
                        </button>
                      </div>
                      <div className="border-t border-[#F0EEEB] pt-3 flex items-center justify-between text-sm">
                        <span className="text-[#8E8B85]">{isAr ? "نوع الطلب" : "Request type"}</span>
                        <span className="font-semibold text-[#1C1C1C]">{displayRequestType(requestType)}</span>
                      </div>
                    </div>

                    {/* 2. Property details */}
                    <div className="bg-white rounded-2xl p-6 border border-[#E5E3E0] shadow-xs space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-lg text-[#1C1C1C]">
                          {isAr ? "تفاصيل العقار" : "Property details"}
                        </h4>
                        <button
                          type="button"
                          onClick={() => handleEditTargetStep(2)}
                          className="text-[#D10101] hover:text-[#B50000] text-sm font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Edit3 size={15} />
                          <span>{isAr ? "تعديل" : "Edit"}</span>
                        </button>
                      </div>
                      <div className="border-t border-[#F0EEEB] divide-y divide-[#F0EEEB] text-sm">
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{isAr ? "نوع العقار" : "Property Type"}</span>
                          <span className="font-semibold text-[#1C1C1C]">{displayPropertyType(propertyType)}</span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{isAr ? "عنوان العقار" : "Property Address"}</span>
                          <span className="font-semibold text-[#1C1C1C]">{address || "—"}</span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{isAr ? "المساحة السكنية" : "Living Area"}</span>
                          <span className="font-semibold text-[#1C1C1C]">
                            {livingArea ? `${livingArea} ${isAr ? "م²" : "m²"}` : "—"}
                          </span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{isAr ? "مساحة الأرض" : "Plot Area"}</span>
                          <span className="font-semibold text-[#1C1C1C]">
                            {plotArea ? `${plotArea} ${isAr ? "م²" : "m²"}` : "—"}
                          </span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{isAr ? "عدد الغرف" : "Number of Rooms"}</span>
                          <span className="font-semibold text-[#1C1C1C]">{rooms || "—"}</span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{isAr ? "سنة البناء" : "Year Built"}</span>
                          <span className="font-semibold text-[#1C1C1C]">{yearBuilt || "—"}</span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{isAr ? "حالة العقار" : "Property Condition"}</span>
                          <span className="font-semibold text-[#1C1C1C]">{displayCondition(condition)}</span>
                        </div>
                      </div>
                    </div>

                    {/* 3. Additional information */}
                    <div className="bg-white rounded-2xl p-6 border border-[#E5E3E0] shadow-xs space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-lg text-[#1C1C1C]">
                          {isAr ? "معلومات إضافية" : "Additional information"}
                        </h4>
                        <button
                          type="button"
                          onClick={() => handleEditTargetStep(2)}
                          className="text-[#D10101] hover:text-[#B50000] text-sm font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Edit3 size={15} />
                          <span>{isAr ? "تعديل" : "Edit"}</span>
                        </button>
                      </div>
                      <div className="border-t border-[#F0EEEB] pt-3 flex flex-col sm:flex-row sm:items-center justify-between text-sm gap-1">
                        <span className="text-[#8E8B85]">{isAr ? "معلومات إضافية" : "Additional Information"}</span>
                        <span className="font-semibold text-[#1C1C1C] text-end max-w-md">
                          {additionalInfo || (isAr ? "لا يوجد" : "None")}
                        </span>
                      </div>
                    </div>

                    {/* 4. Photos & documents */}
                    <div className="bg-white rounded-2xl p-6 border border-[#E5E3E0] shadow-xs space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-lg text-[#1C1C1C]">
                          {isAr ? "الصور والمستندات" : "Photos & documents"}
                        </h4>
                        <button
                          type="button"
                          onClick={() => handleEditTargetStep(3)}
                          className="text-[#D10101] hover:text-[#B50000] text-sm font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Edit3 size={15} />
                          <span>{isAr ? "تعديل" : "Edit"}</span>
                        </button>
                      </div>
                      <div className="border-t border-[#F0EEEB] divide-y divide-[#F0EEEB] text-sm">
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{isAr ? "صور العقار" : "Property Photos"}</span>
                          <span className="font-semibold text-[#1C1C1C] truncate max-w-xs">
                            {photos.length > 0 ? photos.map((p) => p.name).join(", ") : isAr ? "لم يتم رفع ملفات" : "None uploaded"}
                          </span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">
                            {isAr ? "المخططات الطابقية والمستندات الأخرى" : "Floor Plans & Other Documents"}
                          </span>
                          <span className="font-semibold text-[#1C1C1C] truncate max-w-xs">
                            {documents.length > 0 ? documents.map((d) => d.name).join(", ") : isAr ? "لم يتم رفع ملفات" : "None uploaded"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* 5. Contact details */}
                    <div className="bg-white rounded-2xl p-6 border border-[#E5E3E0] shadow-xs space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-lg text-[#1C1C1C]">
                          {isAr ? "بيانات التواصل" : "Contact details"}
                        </h4>
                        <button
                          type="button"
                          onClick={() => handleEditTargetStep(3)}
                          className="text-[#D10101] hover:text-[#B50000] text-sm font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Edit3 size={15} />
                          <span>{isAr ? "تعديل" : "Edit"}</span>
                        </button>
                      </div>
                      <div className="border-t border-[#F0EEEB] divide-y divide-[#F0EEEB] text-sm">
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{isAr ? "الاسم الكامل" : "Full Name"}</span>
                          <span className="font-semibold text-[#1C1C1C]">{fullName || "—"}</span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{isAr ? "عنوان البريد الإلكتروني" : "Email Address"}</span>
                          <span className="font-semibold text-[#1C1C1C]">{email || "—"}</span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{isAr ? "رقم الهاتف" : "Phone Number"}</span>
                          <span className="font-semibold text-[#1C1C1C]">{phone || "—"}</span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{isAr ? "وسيلة التواصل المفضلة" : "Preferred Contact Method"}</span>
                          <span className="font-semibold text-[#1C1C1C]">{displayContactMethod(preferredContactMethod)}</span>
                        </div>
                      </div>
                    </div>

                    {serviceConfig.getAllVisibleCustomFields().some((cf) => (customAnswers[cf.field_key] ?? "").trim() !== "") && (
                      <div className="bg-white rounded-2xl p-6 border border-[#E5E3E0] shadow-xs space-y-3">
                        <h4 className="font-semibold text-lg text-[#1C1C1C]">
                          {isAr ? "أسئلة إضافية" : "Additional Questions"}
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

                    {/* Navigation Buttons: Previous on left, Submit on right */}
                    <div className="space-y-3 pt-4">
                      <div className="flex items-center justify-between">
                        <button
                          type="button"
                          onClick={handleBack}
                          className="h-12 px-8 rounded-full border border-[#1C1C1C] bg-white hover:bg-[#F8F7F5] text-[#1C1C1C] text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                        >
                          <ArrowLeft size={16} className={isAr ? "rotate-180" : ""} />
                          <span>{isAr ? "الخطوة السابقة" : "Previous Step"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleContinue}
                          className="h-12 px-8 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-sm font-semibold flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                        >
                          <span>{isAr ? "إرسال طلب العقار" : "Submit Property Request"}</span>
                          <ArrowRight size={16} className={isAr ? "rotate-180" : ""} />
                        </button>
                      </div>
                      <p className="text-xs text-[#8E8B85]">
                        {isAr
                          ? "لا يتم نشر عقارك تلقائياً. يقوم مكتبنا بترتيب الإعلان فقط بعد إتمام جميع الاتفاقات اللازمة."
                          : "Your property is not published automatically. Our office arranges the listing only after all agreements are in place."}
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
                      {isAr ? "طلبك" : "Your Request"}
                    </h3>
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#1C1C1C] text-white">
                      {isAr ? "بيع أو تأجير" : "Sell or Rent Out"}
                    </span>
                  </div>

                  {/* 4 Steps Indicator */}
                  <div className="space-y-4">
                    {[
                      { num: 1, label: isAr ? "نوع الطلب" : "Request type" },
                      { num: 2, label: isAr ? "تفاصيل العقار" : "Property details" },
                      { num: 3, label: isAr ? "المستندات والتواصل" : "Documents & contact" },
                      { num: 4, label: isAr ? "المراجعة والإرسال" : "Review & submit" },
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

                  {/* Step Summary Card (When Step >= 2) */}
                  {step >= 2 && (
                    <div className="pt-4 border-t border-[#E5E3E0] space-y-2">
                      <div className="p-4 rounded-2xl bg-[#F8F7F5] space-y-1">
                        <span className="text-xs text-[#8E8B85]">{isAr ? "نوع الطلب" : "Request type"}</span>
                        <p className="text-sm font-semibold text-[#1C1C1C]">{displayRequestType(requestType)}</p>
                      </div>
                    </div>
                  )}

                  {/* 3 Figma Disclaimers */}
                  <div className="pt-4 border-t border-[#E5E3E0] space-y-3.5 text-xs text-[#6E6B68] leading-relaxed">
                    <div className="flex items-start gap-2.5">
                      <Info size={15} className="text-[#8E8B85] shrink-0 mt-0.5" />
                      <span>
                        {isAr
                          ? "لا يتم نشر عقارك تلقائياً — يقوم مكتبنا بمراجعة كل طلب شخصياً."
                          : "Your property is not published automatically — our office reviews every request personally."}
                      </span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Info size={15} className="text-[#8E8B85] shrink-0 mt-0.5" />
                      <span>
                        {isAr
                          ? "تتم الاتفاقيات ومراجعة مستنداتك مباشرة مع مكتبنا."
                          : "Agreements and the review of your documents are handled directly with our office."}
                      </span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Info size={15} className="text-[#8E8B85] shrink-0 mt-0.5" />
                      <span>
                        {isAr
                          ? "يتم ترتيب عملية البيع أو التأجير مع مكتبنا وإتمامها خارج هذا الموقع."
                          : "The sale or rental itself is arranged with our office and completed outside this website."}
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
