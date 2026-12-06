"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Check,
  Home,
  KeyRound,
  Upload,
  FileText,
  Image as ImageIcon,
  Trash2,
  MapPin,
  Phone,
  Mail,
  MessageSquare,
  Info,
  Calendar,
  Maximize2,
  DoorOpen,
  Edit3,
  Layers,
  AlertTriangle,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PropertyTypeCard } from "@/components/forms/PropertyTypeCard";
import { FIGMA_PROPERTY_TYPES } from "@/components/forms/propertyTypeData";
import { useServiceFormConfig, CustomQuestionsBlock } from "@/components/forms/DynamicServiceFields";
import { useLanguage } from "@/context/LanguageContext";
import { formApi } from "@/lib/api";
import { sanitizePhoneInput, isValidPhone, isValidEmail } from "@/lib/validation";

// Step 2: Property Conditions from Figma
const PROPERTY_CONDITIONS = [
  "Select condition",
  "First occupancy (Erstbezug)",
  "New (Neuwertig)",
  "Like new (Sehr gepflegt)",
  "Well maintained (Gepflegt)",
  "Partially renovated (Teilrenoviert)",
  "Needs renovation (Renovierungsbedürftig)",
];

const PROPERTY_TYPE_DE: Record<string, { label: string; description: string }> = {
  "single-family": { label: "Einfamilienhaus", description: "Freistehendes Wohnhaus" },
  "two-family": { label: "Zweifamilienhaus", description: "Zwei Wohneinheiten" },
  "multi-family": { label: "Mehrfamilienhaus", description: "Mehrere Wohneinheiten" },
  condominium: { label: "Eigentumswohnung", description: "Wohnung im Teileigentum" },
  terraced: { label: "Reihenhaus", description: "Haus in geschlossener Reihe" },
  "semi-detached": { label: "Doppelhaushälfte", description: "Zweigeteiltes Wohnhaus" },
  bungalow: { label: "Bungalow", description: "Ebenerdiges Wohnhaus" },
  commercial: { label: "Gewerbeimmobilie", description: "Büro, Laden oder Praxis" },
  land: { label: "Grundstück", description: "Bau- oder Freizeitgrundstück" },
  other: { label: "Sonstiges", description: "Weitere Immobilienarten" },
};

const PROPERTY_TYPE_AR: Record<string, { label: string; description: string }> = {
  "single-family": { label: "منزل عائلي منفرد", description: "Einfamilienhaus" },
  "two-family": { label: "منزل لعائلتين", description: "Zweifamilienhaus" },
  "multi-family": { label: "مبنى متعدد العائلات", description: "Mehrfamilienhaus" },
  condominium: { label: "شقة تمليك", description: "Eigentumswohnung" },
  terraced: { label: "منزل متلاصق (تاون هاوس)", description: "Reihenhaus" },
  "semi-detached": { label: "منزل شبه منفصل", description: "Doppelhaushälfte" },
  bungalow: { label: "بنغالو (طابق واحد)", description: "Bungalow" },
  commercial: { label: "عقار تجاري", description: "Gewerbe" },
  land: { label: "أرض / قطعة أرض", description: "Grundstück" },
  other: { label: "أخرى", description: "Sonstiges" },
};

const CONDITION_DE: Record<string, string> = {
  "Select condition": "Zustand auswählen",
  "First occupancy (Erstbezug)": "Erstbezug",
  "New (Neuwertig)": "Neuwertig",
  "Like new (Sehr gepflegt)": "Sehr gepflegt",
  "Well maintained (Gepflegt)": "Gepflegt",
  "Partially renovated (Teilrenoviert)": "Teilrenoviert",
  "Needs renovation (Renovierungsbedürftig)": "Renovierungsbedürftig",
};

const CONDITION_AR: Record<string, string> = {
  "Select condition": "اختر الحالة",
  "First occupancy (Erstbezug)": "سكن أول (Erstbezug)",
  "New (Neuwertig)": "جديد (Neuwertig)",
  "Like new (Sehr gepflegt)": "شبه جديد / ممتاز (Sehr gepflegt)",
  "Well maintained (Gepflegt)": "بحالة جيدة (Gepflegt)",
  "Partially renovated (Teilrenoviert)": "مجدد جزئياً (Teilrenoviert)",
  "Needs renovation (Renovierungsbedürftig)": "يحتاج إلى تجديد (Renovierungsbedürftig)",
};

const SELLING_TIMEFRAMES = [
  { value: "Immediately (Sofort)", de: "Sofort", ar: "فوراً (Sofort)" },
  { value: "In 3 months", de: "In 3 Monaten", ar: "خلال 3 أشهر" },
  { value: "In 6 months", de: "In 6 Monaten", ar: "خلال 6 أشهر" },
  { value: "In 12 months", de: "In 12 Monaten", ar: "خلال 12 شهراً" },
  { value: "More than 12 months", de: "In mehr als 12 Monaten", ar: "أكثر من 12 شهراً" },
];

// Step 4: Reasons for Valuation from Figma #219:11121
const VALUATION_REASONS = [
  { id: "Intention to sell (Verkaufsabsicht)", label: "Intention to sell (Verkaufsabsicht)", de: "Verkaufsabsicht", ar: "نية البيع (Verkaufsabsicht)" },
  { id: "Market value inquiry (Marktwert)", label: "Market value inquiry (Marktwert)", de: "Marktwert ermitteln", ar: "معرفة القيمة السوقية (Marktwert)" },
  { id: "Inheritance (Erbschaft)", label: "Inheritance (Erbschaft)", de: "Erbschaft", ar: "ميراث (Erbschaft)" },
  { id: "Divorce (Scheidung)", label: "Divorce (Scheidung)", de: "Scheidung", ar: "طلاق (Scheidung)" },
];

interface UploadedFileItem {
  id: string;
  name: string;
  size: string;
}

export default function ValuationPage() {
  const { isDe, isAr, tr } = useLanguage();

  /**
   * 5-Step Official Figma Valuation Journey:
   * Step 1: Property Type (08 — Figma #219:9654)
   * Step 2: Details & Condition (08a — Figma #219:10227)
   * Step 3: Usage & Specific Details (08b — Figma #219:10674)
   * Step 4: Reason, Documents & Contact (08c — Figma #219:11037)
   * Step 5: Review & Submit (08d — Figma #220:10959)
   * Step 5 Confirmation: Submission Success (08e — Figma #220:11701)
   */
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submissionReference, setSubmissionReference] = useState<string>("REF-0003");

  // Form State
  // Step 1: Property Type
  const [propertyType, setPropertyType] = useState<string>("single-family");

  // Step 2: Location & basic information
  const [address, setAddress] = useState<string>("");
  const [yearBuilt, setYearBuilt] = useState<string>("");
  const [livingArea, setLivingArea] = useState<string>("");
  const [plotArea, setPlotArea] = useState<string>("");

  // Step 2: Rooms & building features
  const [rooms, setRooms] = useState<string>("");
  const [bathrooms, setBathrooms] = useState<string>("");
  const [floors, setFloors] = useState<string>("");
  const [hasBasement, setHasBasement] = useState<"Yes" | "No">("Yes");
  const [hasGarage, setHasGarage] = useState<"Yes" | "No">("Yes");
  const [hasBalcony, setHasBalcony] = useState<"Yes" | "No">("No");

  // Step 2: Condition & renovations
  const [condition, setCondition] = useState<string>("Well maintained (Gepflegt)");
  const [roofStatus, setRoofStatus] = useState<string>("");
  const [windowsStatus, setWindowsStatus] = useState<string>("");
  const [heatingStatus, setHeatingStatus] = useState<string>("");
  const [energyCertificateInfo, setEnergyCertificateInfo] = useState<string>("");

  // Step 3: Usage & specific details
  const [usage, setUsage] = useState<"Owner-occupied (Eigennutzung)" | "Rented (Vermietung)">("Owner-occupied (Eigennutzung)");
  const [rentalIncome, setRentalIncome] = useState<string>("");
  const [vacancy, setVacancy] = useState<string>("");
  const [rentalContracts, setRentalContracts] = useState<string>("");

  // Step 3: Selling plans
  const [consideringSelling, setConsideringSelling] = useState<"Yes" | "No">("Yes");
  const [sellingTimeframe, setSellingTimeframe] = useState<string>("In 6 months");

  // Step 3: Property-specific questions (Condominium)
  const [monthlyHausgeld, setMonthlyHausgeld] = useState<string>("");
  const [maintenanceReserve, setMaintenanceReserve] = useState<string>("");
  const [buildingUnits, setBuildingUnits] = useState<string>("");

  // Step 4: Reason for valuation
  const [valuationReason, setValuationReason] = useState<string>("Market value inquiry (Marktwert)");

  // Step 4: Documents (Uploads)
  const [photos, setPhotos] = useState<UploadedFileItem[]>([]);
  const [floorPlans, setFloorPlans] = useState<UploadedFileItem[]>([]);
  const [energyCertificates, setEnergyCertificates] = useState<UploadedFileItem[]>([]);

  // Step 4: Contact details & preferred method
  const [preferredContactMethod, setPreferredContactMethod] = useState<"Phone" | "WhatsApp" | "Email">("Email");
  const [fullName, setFullName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [phone, setPhone] = useState<string>("");

  // Validation errors
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // Dynamic service fields & custom admin questions
  const serviceConfig = useServiceFormConfig("valuation");
  const [customAnswers, setCustomAnswers] = useState<Record<string, string>>({});
  const setCustomAnswer = (key: string, value: string) => {
    setCustomAnswers((prev) => ({ ...prev, [key]: value }));
    if (errors[`custom_${key}`]) {
      setErrors((prev) => ({ ...prev, [`custom_${key}`]: "" }));
    }
  };

  const fAddress = serviceConfig.getField("address", { label: tr("Adresse der Immobilie", "Property address (Adresse)", "عنوان العقار (Adresse)"), placeholder: tr("Straße, Hausnummer, PLZ, Ort", "Street, house number, postcode, city", "الشارع، رقم المنزل، الرمز البريدي، المدينة"), required: true });
  const fYearBuilt = serviceConfig.getField("year_built", { label: tr("Baujahr", "Year built (Baujahr)", "سنة البناء (Baujahr)"), placeholder: tr("z. B. 1995", "e.g. 1995", "مثال: 1995"), required: true });
  const fLivingArea = serviceConfig.getField("living_area", { label: tr("Wohnfläche", "Living area (Wohnfläche)", "المساحة السكنية (Wohnfläche)"), placeholder: tr("Fläche in m²", "Area in m²", "المساحة بالمتر المربع"), required: true });
  const fPlotArea = serviceConfig.getField("plot_area", { label: tr("Grundstücksfläche", "Plot area (Grundstücksfläche)", "مساحة الأرض (Grundstücksfläche)"), placeholder: tr("Fläche in m²", "Area in m²", "المساحة بالمتر المربع"), required: false });
  const fRooms = serviceConfig.getField("rooms", { label: tr("Zimmer", "Rooms (Zimmer)", "الغرف (Zimmer)"), placeholder: tr("z. B. 5", "e.g. 5", "مثال: 5"), required: true });
  const fBathrooms = serviceConfig.getField("bathrooms", { label: tr("Bäder", "Bathrooms (Bäder)", "الحمامات (Bäder)"), placeholder: tr("z. B. 2", "e.g. 2", "مثال: 2"), required: true });
  const fFloors = serviceConfig.getField("floors", { label: tr("Etagen", "Floors (Etagen)", "الطوابق (Etagen)"), placeholder: tr("z. B. 2", "e.g. 2", "مثال: 2"), required: true });
  const fCondition = serviceConfig.getField("condition", { label: tr("Gesamtzustand", "Overall condition (Zustand)", "الحالة العامة (Zustand)"), placeholder: tr("Zustand auswählen", "Select condition", "اختر الحالة"), required: true, options: PROPERTY_CONDITIONS.slice(1) });
  const fRoof = serviceConfig.getField("roof_status", { label: tr("Dach", "Roof (Dach)", "السقف (Dach)"), placeholder: tr("Letzte Sanierung / Zustand", "Last renovation / status", "آخر تجديد / الحالة"), required: false });
  const fWindows = serviceConfig.getField("windows_status", { label: tr("Fenster", "Windows (Fenster)", "النوافذ (Fenster)"), placeholder: tr("Letzte Sanierung / Zustand", "Last renovation / status", "آخر تجديد / الحالة"), required: false });
  const fHeating = serviceConfig.getField("heating_status", { label: tr("Heizung", "Heating (Heizung)", "التدفئة (Heizung)"), placeholder: tr("Letzte Sanierung / Zustand", "Last renovation / status", "آخر تجديد / الحالة"), required: false });
  const fEnergy = serviceConfig.getField("energy_certificate_info", { label: tr("Angaben zum Energieausweis", "Energy certificate information (Energieausweis)", "معلومات شهادة الطاقة (Energieausweis)"), placeholder: tr("z. B. Ausweistyp und Energieeffizienzklasse", "e.g. certificate type and energy class", "مثال: نوع الشهادة وفئة الطاقة"), helperText: tr("Den Energieausweis selbst können Sie in Schritt 4 hochladen.", "You can upload the certificate itself in step 4.", "يمكنك رفع الشهادة نفسها في الخطوة الرابعة."), required: false });

  // File input refs
  const photoInputRef = useRef<HTMLInputElement>(null);
  const floorPlanInputRef = useRef<HTMLInputElement>(null);
  const energyCertInputRef = useRef<HTMLInputElement>(null);

  // Selected property type object (English original kept for API payload)
  const selectedTypeObj =
    FIGMA_PROPERTY_TYPES.find((p) => p.id === propertyType) || FIGMA_PROPERTY_TYPES[0];

  // Localized display helpers (preserve English state/payload values)
  const displayTypeLabel = (opt: typeof selectedTypeObj) =>
    isAr && PROPERTY_TYPE_AR[opt.id]
      ? PROPERTY_TYPE_AR[opt.id].label
      : isDe && PROPERTY_TYPE_DE[opt.id]
      ? PROPERTY_TYPE_DE[opt.id].label
      : opt.label;
  const displayTypeDesc = (opt: typeof selectedTypeObj) =>
    isAr && PROPERTY_TYPE_AR[opt.id]
      ? PROPERTY_TYPE_AR[opt.id].description
      : isDe && PROPERTY_TYPE_DE[opt.id]
      ? PROPERTY_TYPE_DE[opt.id].description
      : opt.description;
  const displayCondition = (val: string) =>
    isAr ? (CONDITION_AR[val] ?? val) : isDe ? (CONDITION_DE[val] ?? val) : val;
  const displayYesNo = (val: "Yes" | "No") =>
    val === "Yes" ? tr("Ja", "Yes", "نعم") : tr("Nein", "No", "لا");
  const displayUsage = (val: "Owner-occupied (Eigennutzung)" | "Rented (Vermietung)") =>
    val === "Owner-occupied (Eigennutzung)"
      ? tr("Eigennutzung", "Owner-occupied (Eigennutzung)", "سكن شخصي (Eigennutzung)")
      : tr("Vermietung", "Rented (Vermietung)", "مؤجر (Vermietung)");
  const displayTimeframe = (val: string) => {
    const found = SELLING_TIMEFRAMES.find((t) => t.value === val);
    if (!found) return val;
    return isAr ? found.ar : isDe ? found.de : found.value;
  };
  const displayReason = (val: string) => {
    const found = VALUATION_REASONS.find((r) => r.id === val);
    if (!found) return val;
    return isAr ? found.ar : isDe ? found.de : found.label;
  };
  const displayContactMethod = (val: "Phone" | "WhatsApp" | "Email") => {
    if (val === "Phone") return tr("Telefon", "Phone", "الهاتف");
    if (val === "WhatsApp") return tr("WhatsApp", "WhatsApp", "واتساب");
    return tr("E-Mail", "Email", "البريد الإلكتروني");
  };

  // Format file size
  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  // Generic File Upload Handler
  const handleUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: React.Dispatch<React.SetStateAction<UploadedFileItem[]>>
  ) => {
    if (e.target.files) {
      const newFiles: UploadedFileItem[] = Array.from(e.target.files).map((f) => ({
        id: Math.random().toString(36).substring(2, 9),
        name: f.name,
        size: formatFileSize(f.size),
      }));
      setter((prev) => [...prev, ...newFiles]);
    }
  };

  // Validation: Step 2
  const validateStep2 = () => {
    const errs: { [key: string]: string } = {
      ...serviceConfig.validateCustomStep(2, customAnswers),
    };
    if (fAddress.visible && fAddress.required && !address.trim()) errs.address = tr(`${fAddress.label} ist erforderlich`, `${fAddress.label} is required`, `${fAddress.label} مطلوب`);
    if (fYearBuilt.visible && fYearBuilt.required && !yearBuilt.trim()) errs.yearBuilt = tr(`${fYearBuilt.label} ist erforderlich`, `${fYearBuilt.label} is required`, `${fYearBuilt.label} مطلوب`);
    if (fLivingArea.visible && fLivingArea.required && !livingArea.trim()) errs.livingArea = tr(`${fLivingArea.label} ist erforderlich`, `${fLivingArea.label} is required`, `${fLivingArea.label} مطلوب`);
    if (fRooms.visible && fRooms.required && !rooms.trim()) errs.rooms = tr(`${fRooms.label} ist erforderlich`, `${fRooms.label} is required`, `${fRooms.label} مطلوب`);
    if (fBathrooms.visible && fBathrooms.required && !bathrooms.trim()) errs.bathrooms = tr(`${fBathrooms.label} ist erforderlich`, `${fBathrooms.label} is required`, `${fBathrooms.label} مطلوب`);
    if (fFloors.visible && fFloors.required && !floors.trim()) errs.floors = tr(`${fFloors.label} ist erforderlich`, `${fFloors.label} is required`, `${fFloors.label} مطلوب`);
    if (fCondition.visible && fCondition.required && (!condition || condition === "Select condition")) errs.condition = tr(`Bitte wählen Sie ${fCondition.label}`, `Please select ${fCondition.label}`, `يرجى اختيار ${fCondition.label}`);
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Validation: Step 3
  const validateStep3 = () => {
    const errs: { [key: string]: string } = {
      ...serviceConfig.validateCustomStep(3, customAnswers),
    };
    if (usage === "Rented (Vermietung)") {
      if (!rentalIncome.trim()) errs.rentalIncome = tr("Mieteinnahmen sind erforderlich, wenn die Immobilie vermietet ist", "Rental income is required when rented", "دخل الإيجار مطلوب عندما يكون العقار مؤجراً");
      if (!vacancy.trim()) errs.vacancy = tr("Angaben zum Leerstand sind erforderlich, wenn die Immobilie vermietet ist", "Vacancy information is required when rented", "معلومات الشغور مطلوبة عندما يكون العقار مؤجراً");
      if (!rentalContracts.trim()) errs.rentalContracts = tr("Angaben zu den Mietverträgen sind erforderlich, wenn die Immobilie vermietet ist", "Rental contract info is required when rented", "معلومات عقود الإيجار مطلوبة عندما يكون العقار مؤجراً");
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Validation: Step 4
  const validateStep4 = () => {
    const errs: { [key: string]: string } = {
      ...serviceConfig.validateCustomStep(4, customAnswers),
    };
    if (!fullName.trim()) errs.fullName = tr("Vollständiger Name ist erforderlich", "Full name is required", "الاسم الكامل مطلوب");
    if (preferredContactMethod === "Email") {
      if (!email.trim()) {
        errs.email = tr("E-Mail-Adresse ist erforderlich", "Email address is required", "عنوان البريد الإلكتروني مطلوب");
      } else if (!isValidEmail(email)) {
        errs.email = tr("Bitte geben Sie eine gültige E-Mail-Adresse ein", "Please enter a valid email address", "يرجى إدخال عنوان بريد إلكتروني صحيح");
      }
    } else {
      if (!phone.trim()) {
        errs.phone = tr("Telefonnummer ist erforderlich", "Phone number is required", "رقم الهاتف مطلوب");
      } else if (!isValidPhone(phone)) {
        errs.phone = tr(
          "Bitte geben Sie eine gültige Telefonnummer ein (nur Ziffern, 7–18 Stellen)",
          "Please enter a valid phone number (digits only, 7–18 digits)",
          "يرجى إدخال رقم صحيح بالأرقام فقط (7 إلى 18 رقماً)"
        );
      }
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Next step handler
  const handleContinue = () => {
    if (currentStep === 1) {
      setCurrentStep(2);
      window.scrollTo({ top: 120, behavior: "smooth" });
    } else if (currentStep === 2) {
      if (validateStep2()) {
        setCurrentStep(3);
        window.scrollTo({ top: 120, behavior: "smooth" });
      }
    } else if (currentStep === 3) {
      if (validateStep3()) {
        setCurrentStep(4);
        window.scrollTo({ top: 120, behavior: "smooth" });
      }
    } else if (currentStep === 4) {
      if (validateStep4()) {
        setCurrentStep(5);
        window.scrollTo({ top: 120, behavior: "smooth" });
      }
    } else if (currentStep === 5) {
      // Live API submission (shows real error if backend rejects/unreachable)
      setSubmitError(null);
      setIsSubmitting(true);
      formApi
        .submitValuation({
          property_type: selectedTypeObj.label,
          address,
          year_built: parseInt(yearBuilt) || 2000,
          living_area: parseFloat(livingArea) || 120,
          plot_area: plotArea ? parseFloat(plotArea) : null,
          rooms: parseFloat(rooms) || 3,
          bathrooms: parseInt(bathrooms) || 1,
          floors: parseInt(floors) || 1,
          has_basement: hasBasement === "Yes",
          has_garage: hasGarage === "Yes",
          has_balcony: hasBalcony === "Yes",
          condition,
          roof_status: roofStatus || null,
          windows_status: windowsStatus || null,
          heating_status: heatingStatus || null,
          energy_certificate_info: energyCertificateInfo || null,
          usage,
          rental_income: rentalIncome || null,
          vacancy: vacancy || null,
          rental_contracts: rentalContracts || null,
          considering_selling: consideringSelling === "Yes",
          selling_timeframe: sellingTimeframe,
          monthly_hausgeld: monthlyHausgeld ? parseFloat(monthlyHausgeld) : null,
          maintenance_reserve: maintenanceReserve ? parseFloat(maintenanceReserve) : null,
          building_units: buildingUnits ? parseInt(buildingUnits) : null,
          valuation_reason: valuationReason,
          full_name: fullName,
          email: email || "",
          phone: phone || "",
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
              tr(
                "Ihre Bewertungsanfrage konnte nicht gesendet werden. Bitte versuchen Sie es erneut.",
                "Could not submit your valuation request. Please try again.",
                "تعذر إرسال طلب التقييم الخاص بك. يرجى المحاولة مرة أخرى."
              )
          );
        })
        .finally(() => {
          setIsSubmitting(false);
        });
    }
  };

  // Back step handler
  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
      window.scrollTo({ top: 120, behavior: "smooth" });
    }
  };

  // Edit action handler from Review (Step 5)
  const handleEdit = (targetStep: number) => {
    setCurrentStep(targetStep);
    window.scrollTo({ top: 120, behavior: "smooth" });
  };

  // Dynamic header information
  const getHeaderInfo = () => {
    switch (currentStep) {
      case 1:
        return {
          stepBadge: tr("Schritt 01 von 05 — Objektart", "Step 01 of 05 — Property Type", "الخطوة 01 من 05 — نوع العقار"),
          title: tr("Welche Art von Immobilie besitzen Sie?", "What Type of Property Do You Own?", "ما نوع العقار الذي تملكه؟"),
          subtitle: tr(
            "Erfahren Sie den geschätzten Marktwert Ihrer Immobilie durch eine professionelle Bewertung unseres Teams. Beginnen Sie mit der Wahl der Objektart — die folgenden Fragen passen sich Ihrer Auswahl an.",
            "Discover the estimated market value of your property with a professional valuation from our team. Start by choosing the property type — the following questions adapt to your choice.",
            "اكتشف القيمة السوقية التقديرية لعقارك عبر تقييم احترافي من فريقنا. ابدأ باختيار نوع العقار — ستتكيف الأسئلة التالية وفقاً لاختيارك."
          ),
        };
      case 2:
        return {
          stepBadge: tr("Schritt 02 von 05 — Details & Zustand", "Step 02 of 05 — Details & Condition", "الخطوة 02 من 05 — التفاصيل والحالة"),
          title: tr("Immobiliendetails & Zustand", "Property Details & Condition", "تفاصيل العقار وحالته"),
          subtitle: tr(
            "Schritt 2 von 5 · Geben Sie uns Auskunft über Lage, Größe und Zustand Ihrer Immobilie.",
            "Step 2 of 5 · Tell us about the location, size and condition of your property.",
            "الخطوة 2 من 5 · أخبرنا عن موقع العقار ومساحته وحالته."
          ),
        };
      case 3:
        return {
          stepBadge: tr("Schritt 03 von 05 — Nutzung & spezifische Angaben", "Step 03 of 05 — Usage & Specific Details", "الخطوة 03 من 05 — الاستخدام والتفاصيل الخاصة"),
          title: tr("Nutzung & spezifische Angaben", "Usage & Specific Details", "الاستخدام والتفاصيل الخاصة"),
          subtitle: tr(
            "Schritt 3 von 5 · Teilen Sie uns mit, wie die Immobilie genutzt wird und ob Sie einen Verkauf in Betracht ziehen.",
            "Step 3 of 5 · Tell us how the property is used and whether you are considering selling.",
            "الخطوة 3 من 5 · أخبرنا بكيفية استخدام العقار وما إذا كنت تفكر في بيعه."
          ),
        };
      case 4:
        return {
          stepBadge: tr("Schritt 04 von 05 — Anlass, Unterlagen & Kontakt", "Step 04 of 05 — Reason, Documents & Contact", "الخطوة 04 من 05 — السبب والمستندات والتواصل"),
          title: tr("Anlass, Unterlagen & Kontakt", "Reason, Documents & Contact", "السبب والمستندات والتواصل"),
          subtitle: tr(
            "Schritt 4 von 5 · Teilen Sie uns mit, weshalb Sie die Bewertung wünschen und wie wir Sie erreichen können.",
            "Step 4 of 5 · Tell us why you need the valuation and how we can reach you.",
            "الخطوة 4 من 5 · أخبرنا بسبب رغبتك في التقييم وكيف يمكننا التواصل معك."
          ),
        };
      case 5:
        return {
          stepBadge: tr("Schritt 05 von 05 — Prüfen & absenden", "Step 05 of 05 — Review & Submit", "الخطوة 05 من 05 — المراجعة والإرسال"),
          title: tr("Prüfen & absenden", "Review & Submit", "المراجعة والإرسال"),
          subtitle: tr(
            "Schritt 5 von 5 — prüfen Sie alle Angaben vor dem Absenden.",
            "Step 5 of 5 — check all information before submitting.",
            "الخطوة 5 من 5 — راجع جميع المعلومات قبل الإرسال."
          ),
        };
      default:
        return {
          stepBadge: tr("Schritt 05 von 05", "Step 05 of 05", "الخطوة 05 من 05"),
          title: tr("Kostenlose Immobilienbewertung", "Free Property Valuation", "تقييم عقاري مجاني"),
          subtitle: "",
        };
    }
  };

  const headerInfo = getHeaderInfo();

  // Sidebar 5-step items
  const sidebarSteps = [
    { number: 1, title: tr("Objektart", "Property type", "نوع العقار") },
    { number: 2, title: tr("Details & Zustand", "Details & condition", "التفاصيل والحالة") },
    { number: 3, title: tr("Nutzung & spezifische Angaben", "Usage & specific details", "الاستخدام والتفاصيل الخاصة") },
    { number: 4, title: tr("Anlass, Unterlagen & Kontakt", "Reason, documents & contact", "السبب والمستندات والتواصل") },
    { number: 5, title: tr("Prüfen & absenden", "Review & submit", "المراجعة والإرسال") },
  ];

  return (
    <div className="min-h-screen bg-[#F8F7F5] text-[#1C1C1C] flex flex-col justify-between selection:bg-[#D10101] selection:text-white">
      <Navbar />

      <main className="pt-32 sm:pt-36 pb-24 max-w-[1392px] w-full mx-auto px-6 md:px-8 flex-1">
        {/* Breadcrumb (Figma #219:9655) */}
        <div className="flex items-center gap-2 text-sm text-[#8E8B85] mb-6">
          <Link href="/" className="hover:text-[#1C1C1C] transition-colors">
            {tr("Startseite", "Home", "الرئيسية")}
          </Link>
          <span>/</span>
          <span className="text-[#8E8B85]">{tr("Leistungen", "Services", "الخدمات")}</span>
          <span>/</span>
          <span className="text-[#1C1C1C] font-medium">
            {tr("Kostenlose Immobilienbewertung", "Free Property Valuation", "تقييم عقاري مجاني")}
          </span>
        </div>

        {/* STEP 5 CONFIRMATION: Submission Success (Figma #220:11701) */}
        {isSubmitted ? (
          <div className="py-6 flex flex-col items-center">
            {/* Status Panel (Figma #220:11701: width 840px, rounded-[32px]) */}
            <div className="max-w-[840px] w-full bg-white rounded-[32px] p-6 sm:p-12 md:p-16 border border-[#E5E3E0] shadow-sm space-y-7">
              {/* Live Request Confirmation Badge */}
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                  <span>
                    {isAr ? (
                      <>
                        <strong>تم تسجيل طلب التقييم:</strong> تم إنشاء الرقم المرجعي <strong>{submissionReference}</strong> وتعيينه لفريق التقييم لدينا.
                      </>
                    ) : isDe ? (
                      <>
                        <strong>Bewertungsanfrage registriert:</strong> Die Referenznummer <strong>{submissionReference}</strong> wurde erstellt und unserem Bewertungsteam zugewiesen.
                      </>
                    ) : (
                      <>
                        <strong>Valuation Request Registered:</strong> Reference <strong>{submissionReference}</strong> has been created and assigned to our valuation desk.
                      </>
                    )}
                  </span>
                </div>
                <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-200 text-emerald-900 tracking-wider shrink-0">
                  {submissionReference}
                </span>
              </div>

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
                  {tr("Kostenlose Immobilienbewertung", "Free Property Valuation", "تقييم عقاري مجاني")}
                </span>
                <h1
                  className="text-3xl sm:text-4xl md:text-[38px] font-bold text-[#1C1C1C] tracking-tight leading-[1.2]"
                  style={{ fontFamily: "var(--font-manrope)" }}
                >
                  {tr("Ihre Bewertungsanfrage wurde übermittelt", "Your Valuation Request Has Been Submitted", "تم إرسال طلب التقييم الخاص بك")}
                </h1>
                <p className="text-base text-[#6E6B68] leading-relaxed max-w-2xl">
                  {tr(
                    "Ihre Anfrage ist bei uns eingegangen. Unser Team prüft Ihre Angaben und erstellt die Bewertung. Sie können den Status in Ihrem Konto verfolgen.",
                    "Your request has been received. Our team will review the information and prepare the valuation. You can track the request in your account.",
                    "تم استلام طلبك بنجاح. سيقوم فريقنا بمراجعة المعلومات وإعداد التقييم. يمكنك متابعة حالة الطلب في حسابك."
                  )}
                </p>
              </div>

              {/* Submission Summary Table */}
              <div className="border-t border-b border-[#E5E3E0] divide-y divide-[#E5E3E0] py-1 text-sm">
                <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="text-[#8E8B85]">{tr("Anfrageart", "Request type", "نوع الطلب")}</span>
                  <span className="font-semibold text-[#1C1C1C]">
                    {tr("Immobilienbewertung", "Property Valuation", "تقييم عقاري")}
                  </span>
                </div>
                <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="text-[#8E8B85]">{tr("Objektart", "Property type", "نوع العقار")}</span>
                  <span className="font-semibold text-[#1C1C1C]">
                    {isDe ? displayTypeLabel(selectedTypeObj) : `${displayTypeLabel(selectedTypeObj)} (${displayTypeDesc(selectedTypeObj)})`}
                  </span>
                </div>
                <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="text-[#8E8B85]">{tr("Adresse der Immobilie", "Property address", "عنوان العقار")}</span>
                  <span className="font-semibold text-[#1C1C1C]">{address || "—"}</span>
                </div>
                <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="text-[#8E8B85]">{tr("Status", "Status", "الحالة")}</span>
                  <span className="font-semibold text-[#16A34A]">{tr("Eingereicht", "Submitted", "تم الإرسال")}</span>
                </div>
                <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="text-[#8E8B85]">{tr("Kosten", "Cost", "التكلفة")}</span>
                  <span className="font-semibold text-[#1C1C1C]">{tr("Kostenlos", "Free of charge", "مجاني بالكامل")}</span>
                </div>
              </div>

              {/* Inline Message Note */}
              <div className="p-4 rounded-xl border border-[#E5E3E0] bg-[#F8F7F5] flex items-start gap-3 text-xs text-[#6E6B68] leading-relaxed">
                <Info size={16} className="text-[#D10101] shrink-0 mt-0.5" />
                <span>
                  {tr(
                    "Das Bewertungsergebnis wird in dieser Anfrage unter «Meine Anfragen» angezeigt, sobald unser Büro sie abgeschlossen hat. Eingereichte Anfragen können nicht bearbeitet oder storniert werden.",
                    "The valuation result will be shown in this request under My Requests once our office has completed it. Submitted requests cannot be edited or cancelled.",
                    "ستظهر نتيجة التقييم داخل هذا الطلب ضمن «طلباتي» بمجرد انتهاء مكتبنا من إعداده. لا يمكن تعديل الطلبات المرسلة أو إلغاؤها."
                  )}
                </span>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row items-center gap-3.5">
                <Link
                  href="/account/valuation-requests"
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
          /* Multi-Step Journey Layout: Form Content (8 cols) + Sticky 5-Step Sidebar (4 cols) */
          <div>
            {/* Step Header */}
            <div className="pb-8 border-b border-[#E5E3E0] mb-10">
              <span className="text-xs font-bold uppercase tracking-wider text-[#D10101] block mb-2">
                {tr("Professionelle Bewertung", "Professional Valuation", "تقييم احترافي")} · {headerInfo.stepBadge}
              </span>
              <h1
                className="text-3xl sm:text-5xl font-bold tracking-tight text-[#1C1C1C]"
                style={{ fontFamily: "var(--font-manrope)" }}
              >
                {headerInfo.title}
              </h1>
              <p className="text-base text-[#6E6B68] mt-2 max-w-2xl leading-relaxed">
                {headerInfo.subtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              {/* Form Area (lg:col-span-8) */}
              <div className="lg:col-span-8 space-y-8">
                {/* ================= STEP 1: Property Type (Figma #219:9654) ================= */}
                {currentStep === 1 && (
                  <div className="bg-white rounded-[32px] p-6 sm:p-10 border border-[#E5E3E0] shadow-sm space-y-8">
                    <div className="space-y-1">
                      <h3
                        className="text-2xl font-semibold text-[#1C1C1C] tracking-tight"
                        style={{ fontFamily: "var(--font-manrope)" }}
                      >
                        {tr("Objektart", "Property type", "نوع العقار")}
                      </h3>
                      <label className="text-sm font-medium text-[#6E6B68] block">
                        {tr("Objektart *", "Property type (Objektart) *", "نوع العقار (Objektart) *")}
                      </label>
                    </div>

                    {/* 4-Column Desktop Property Selection Grid with 10 exact Figma Types */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                      {FIGMA_PROPERTY_TYPES.map((option) => (
                        <PropertyTypeCard
                          key={option.id}
                          option={{
                            ...option,
                            label: displayTypeLabel(option),
                            description: displayTypeDesc(option),
                          }}
                          isSelected={propertyType === option.id}
                          onSelect={setPropertyType}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* ================= STEP 2: Details & Condition (Figma #219:10227) ================= */}
                {currentStep === 2 && (
                  <div className="space-y-8">
                    {/* Card 1: Location & basic information */}
                    <div className="bg-white rounded-[32px] p-6 sm:p-10 border border-[#E5E3E0] shadow-sm space-y-6">
                      <h3
                        className="text-2xl font-semibold text-[#1C1C1C] tracking-tight"
                        style={{ fontFamily: "var(--font-manrope)" }}
                      >
                        {tr("Lage & Basisangaben", "Location & basic information", "الموقع والمعلومات الأساسية")}
                      </h3>

                      {/* Property Address */}
                      {fAddress.visible && (
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-[#1C1C1C] flex items-center gap-1.5">
                            <span>{fAddress.labelWithStar}</span>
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

                      {/* Year built, Living area, Plot area in 3 columns */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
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
                      </div>
                    </div>

                    {/* Card 2: Rooms & building features (Matches user screenshot media_1795467998579_15067cda.png) */}
                    <div className="bg-white rounded-[32px] p-6 sm:p-10 border border-[#E5E3E0] shadow-sm space-y-6">
                      <h3
                        className="text-2xl font-semibold text-[#1C1C1C] tracking-tight"
                        style={{ fontFamily: "var(--font-manrope)" }}
                      >
                        {tr("Zimmer & Gebäudeausstattung", "Rooms & building features", "الغرف ومواصفات المبنى")}
                      </h3>

                      {/* Rooms, Bathrooms, Floors in 3 columns */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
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

                        {fBathrooms.visible && (
                          <div className="space-y-2">
                            <label className="text-sm font-medium text-[#1C1C1C] block">
                              {fBathrooms.labelWithStar}
                            </label>
                            <input
                              type="text"
                              value={bathrooms}
                              onChange={(e) => {
                                setBathrooms(e.target.value);
                                if (errors.bathrooms) setErrors((prev) => ({ ...prev, bathrooms: "" }));
                              }}
                              placeholder={fBathrooms.placeholder}
                              className={`w-full h-12 px-4 rounded-xl border bg-white text-sm text-[#1C1C1C] placeholder:text-[#8E8B85] focus:outline-none transition-colors ${
                                errors.bathrooms
                                  ? "border-[#D10101] bg-[#FFF1F1]"
                                  : "border-[#E5E3E0] focus:border-[#D10101]"
                              }`}
                            />
                            {errors.bathrooms && (
                              <p className="text-xs text-[#D10101] font-medium">{errors.bathrooms}</p>
                            )}
                          </div>
                        )}

                        {fFloors.visible && (
                          <div className="space-y-2">
                            <label className="text-sm font-medium text-[#1C1C1C] block">
                              {fFloors.labelWithStar}
                            </label>
                            <input
                              type="text"
                              value={floors}
                              onChange={(e) => {
                                setFloors(e.target.value);
                                if (errors.floors) setErrors((prev) => ({ ...prev, floors: "" }));
                              }}
                              placeholder={fFloors.placeholder}
                              className={`w-full h-12 px-4 rounded-xl border bg-white text-sm text-[#1C1C1C] placeholder:text-[#8E8B85] focus:outline-none transition-colors ${
                                errors.floors
                                  ? "border-[#D10101] bg-[#FFF1F1]"
                                  : "border-[#E5E3E0] focus:border-[#D10101]"
                              }`}
                            />
                            {errors.floors && (
                              <p className="text-xs text-[#D10101] font-medium">{errors.floors}</p>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Stacked Yes/No Toggle Rows with Subtle Horizontal Dividers */}
                      <div className="pt-4 space-y-0">
                        {/* Basement */}
                        <div className="flex items-center justify-between py-5 border-b border-[#F0EEEB]">
                          <span className="text-sm font-medium text-[#1C1C1C]">
                            {tr("Keller *", "Basement (Keller) *", "قبو (Keller) *")}
                          </span>
                          <div className="inline-flex rounded-full p-1 bg-[#EDEDEB] w-48 sm:w-52 h-11">
                            <button
                              type="button"
                              onClick={() => setHasBasement("Yes")}
                              className={`flex-1 flex items-center justify-center text-sm font-medium rounded-full transition-all cursor-pointer ${
                                hasBasement === "Yes"
                                  ? "bg-white text-[#1C1C1C] shadow-xs font-semibold"
                                  : "text-[#5A5855] hover:text-[#1C1C1C]"
                              }`}
                            >
                              {tr("Ja", "Yes", "نعم")}
                            </button>
                            <button
                              type="button"
                              onClick={() => setHasBasement("No")}
                              className={`flex-1 flex items-center justify-center text-sm font-medium rounded-full transition-all cursor-pointer ${
                                hasBasement === "No"
                                  ? "bg-white text-[#1C1C1C] shadow-xs font-semibold"
                                  : "text-[#5A5855] hover:text-[#1C1C1C]"
                              }`}
                            >
                              {tr("Nein", "No", "لا")}
                            </button>
                          </div>
                        </div>

                        {/* Garage */}
                        <div className="flex items-center justify-between py-5 border-b border-[#F0EEEB]">
                          <span className="text-sm font-medium text-[#1C1C1C]">
                            {tr("Garage *", "Garage *", "كراج *")}
                          </span>
                          <div className="inline-flex rounded-full p-1 bg-[#EDEDEB] w-48 sm:w-52 h-11">
                            <button
                              type="button"
                              onClick={() => setHasGarage("Yes")}
                              className={`flex-1 flex items-center justify-center text-sm font-medium rounded-full transition-all cursor-pointer ${
                                hasGarage === "Yes"
                                  ? "bg-white text-[#1C1C1C] shadow-xs font-semibold"
                                  : "text-[#5A5855] hover:text-[#1C1C1C]"
                              }`}
                            >
                              {tr("Ja", "Yes", "نعم")}
                            </button>
                            <button
                              type="button"
                              onClick={() => setHasGarage("No")}
                              className={`flex-1 flex items-center justify-center text-sm font-medium rounded-full transition-all cursor-pointer ${
                                hasGarage === "No"
                                  ? "bg-white text-[#1C1C1C] shadow-xs font-semibold"
                                  : "text-[#5A5855] hover:text-[#1C1C1C]"
                              }`}
                            >
                              {tr("Nein", "No", "لا")}
                            </button>
                          </div>
                        </div>

                        {/* Balcony */}
                        <div className="flex items-center justify-between py-5">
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
                      </div>
                    </div>

                    {/* Card 3: Condition & renovations */}
                    <div className="bg-white rounded-[32px] p-6 sm:p-10 border border-[#E5E3E0] shadow-sm space-y-6">
                      <h3
                        className="text-2xl font-semibold text-[#1C1C1C] tracking-tight"
                        style={{ fontFamily: "var(--font-manrope)" }}
                      >
                        {tr("Zustand & Sanierungen", "Condition & renovations", "الحالة والتجديدات")}
                      </h3>

                      {/* Overall condition */}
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
                            {fCondition.placeholder || tr("Zustand auswählen", "Select condition", "اختر الحالة")}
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

                      {/* Renovation status 3 columns */}
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-[#1C1C1C] block">
                          {tr("Sanierungsstand *", "Renovation status (Sanierungsstand) *", "حالة التجديد (Sanierungsstand) *")}
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                          <div className="space-y-1.5">
                            <label className="text-xs text-[#6E6B68]">{fRoof.labelWithStar}</label>
                            <input
                              type="text"
                              value={roofStatus}
                              onChange={(e) => setRoofStatus(e.target.value)}
                              placeholder={fRoof.placeholder}
                              className="w-full h-12 px-4 rounded-xl border border-[#E5E3E0] bg-white text-sm text-[#1C1C1C] placeholder:text-[#8E8B85] focus:outline-none focus:border-[#D10101]"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-xs text-[#6E6B68]">{fWindows.labelWithStar}</label>
                            <input
                              type="text"
                              value={windowsStatus}
                              onChange={(e) => setWindowsStatus(e.target.value)}
                              placeholder={fWindows.placeholder}
                              className="w-full h-12 px-4 rounded-xl border border-[#E5E3E0] bg-white text-sm text-[#1C1C1C] placeholder:text-[#8E8B85] focus:outline-none focus:border-[#D10101]"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-xs text-[#6E6B68]">{fHeating.labelWithStar}</label>
                            <input
                              type="text"
                              value={heatingStatus}
                              onChange={(e) => setHeatingStatus(e.target.value)}
                              placeholder={fHeating.placeholder}
                              className="w-full h-12 px-4 rounded-xl border border-[#E5E3E0] bg-white text-sm text-[#1C1C1C] placeholder:text-[#8E8B85] focus:outline-none focus:border-[#D10101]"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Energy certificate info */}
                      <div className="space-y-1.5 pt-2">
                        <label className="text-sm font-medium text-[#1C1C1C] block">
                          {fEnergy.labelWithStar}
                        </label>
                        <input
                          type="text"
                          value={energyCertificateInfo}
                          onChange={(e) => setEnergyCertificateInfo(e.target.value)}
                          placeholder={fEnergy.placeholder}
                          className="w-full h-12 px-4 rounded-xl border border-[#E5E3E0] bg-white text-sm text-[#1C1C1C] placeholder:text-[#8E8B85] focus:outline-none focus:border-[#D10101]"
                        />
                        {fEnergy.helperText && (
                          <p className="text-xs text-[#8E8B85]">{fEnergy.helperText}</p>
                        )}
                      </div>
                    </div>

                    <CustomQuestionsBlock
                      fields={serviceConfig.getCustomFieldsForStep(2)}
                      values={customAnswers}
                      errors={errors}
                      onChange={setCustomAnswer}
                    />
                  </div>
                )}

                {/* ================= STEP 3: Usage & Specific Details (Figma #219:10674) ================= */}
                {currentStep === 3 && (
                  <div className="space-y-8">
                    {/* Card 1: Current usage (Matches user screenshot media_1795467959673_e6bf0479.png) */}
                    <div className="bg-white rounded-[32px] p-6 sm:p-10 border border-[#E5E3E0] shadow-sm space-y-6">
                      <div className="space-y-1">
                        <h3
                          className="text-2xl font-semibold text-[#1C1C1C] tracking-tight"
                          style={{ fontFamily: "var(--font-manrope)" }}
                        >
                          {tr("Aktuelle Nutzung", "Current usage", "الاستخدام الحالي")}
                        </h3>
                        <label className="text-sm font-medium text-[#6E6B68] block">
                          {tr("Wie wird die Immobilie aktuell genutzt? *", "How is the property used? *", "كيف يُستخدم العقار حالياً؟ *")}
                        </label>
                      </div>

                      {/* 2 Options: Owner-occupied vs Rented */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <button
                          type="button"
                          onClick={() => setUsage("Owner-occupied (Eigennutzung)")}
                          className={`p-5 rounded-2xl border text-start flex items-center justify-between gap-4 transition-all cursor-pointer bg-white ${
                            usage === "Owner-occupied (Eigennutzung)"
                              ? "border-2 border-[#D10101] shadow-xs"
                              : "border-[#E5E3E0] hover:border-[#1C1C1C]"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-[#FFF1F1] text-[#D10101]">
                              <Home size={20} />
                            </div>
                            <span className="font-semibold text-sm text-[#1C1C1C]">
                              {displayUsage("Owner-occupied (Eigennutzung)")}
                            </span>
                          </div>
                          <div
                            className={`w-5 h-5 rounded-full flex items-center justify-center border-2 ${
                              usage === "Owner-occupied (Eigennutzung)"
                                ? "border-[#D10101] bg-[#D10101]"
                                : "border-[#D1D0CE] bg-white"
                            }`}
                          >
                            {usage === "Owner-occupied (Eigennutzung)" && (
                              <div className="w-2 h-2 rounded-full bg-white" />
                            )}
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setUsage("Rented (Vermietung)")}
                          className={`p-5 rounded-2xl border text-start flex items-center justify-between gap-4 transition-all cursor-pointer bg-white ${
                            usage === "Rented (Vermietung)"
                              ? "border-2 border-[#D10101] shadow-xs"
                              : "border-[#E5E3E0] hover:border-[#1C1C1C]"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-[#FFF1F1] text-[#D10101]">
                              <KeyRound size={20} />
                            </div>
                            <span className="font-semibold text-sm text-[#1C1C1C]">
                              {displayUsage("Rented (Vermietung)")}
                            </span>
                          </div>
                          <div
                            className={`w-5 h-5 rounded-full flex items-center justify-center border-2 ${
                              usage === "Rented (Vermietung)"
                                ? "border-[#D10101] bg-[#D10101]"
                                : "border-[#D1D0CE] bg-white"
                            }`}
                          >
                            {usage === "Rented (Vermietung)" && (
                              <div className="w-2 h-2 rounded-full bg-white" />
                            )}
                          </div>
                        </button>
                      </div>

                      {/* Conditional fields when Rented */}
                      {usage === "Rented (Vermietung)" && (
                        <div className="pt-2 space-y-4 animate-in fade-in duration-200">
                          <div className="space-y-1.5">
                            <label className="text-sm font-medium text-[#1C1C1C] block">
                              {tr("Mieteinnahmen *", "Rental income (Mieteinnahmen) *", "دخل الإيجار (Mieteinnahmen) *")}
                            </label>
                            <input
                              type="text"
                              value={rentalIncome}
                              onChange={(e) => {
                                setRentalIncome(e.target.value);
                                if (errors.rentalIncome) setErrors((prev) => ({ ...prev, rentalIncome: "" }));
                              }}
                              placeholder={tr("Betrag in €", "Amount in €", "المبلغ باليورو (€)")}
                              className={`w-full h-12 px-4 rounded-xl border bg-white text-sm text-[#1C1C1C] placeholder:text-[#8E8B85] focus:outline-none transition-colors ${
                                errors.rentalIncome
                                  ? "border-[#D10101] bg-[#FFF1F1]"
                                  : "border-[#E5E3E0] focus:border-[#D10101]"
                              }`}
                            />
                            {errors.rentalIncome && (
                              <p className="text-xs text-[#D10101] font-medium">{errors.rentalIncome}</p>
                            )}
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-sm font-medium text-[#1C1C1C] block">
                              {tr("Leerstand *", "Vacancy (Leerstand) *", "الوحدات الشاغرة (Leerstand) *")}
                            </label>
                            <input
                              type="text"
                              value={vacancy}
                              onChange={(e) => {
                                setVacancy(e.target.value);
                                if (errors.vacancy) setErrors((prev) => ({ ...prev, vacancy: "" }));
                              }}
                              placeholder={tr("Beschreiben Sie leerstehende Einheiten oder Zeiträume", "Describe any vacant units or periods", "اذكر أي وحدات شاغرة أو فترات شغور")}
                              className={`w-full h-12 px-4 rounded-xl border bg-white text-sm text-[#1C1C1C] placeholder:text-[#8E8B85] focus:outline-none transition-colors ${
                                errors.vacancy
                                  ? "border-[#D10101] bg-[#FFF1F1]"
                                  : "border-[#E5E3E0] focus:border-[#D10101]"
                              }`}
                            />
                            {errors.vacancy && (
                              <p className="text-xs text-[#D10101] font-medium">{errors.vacancy}</p>
                            )}
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-sm font-medium text-[#1C1C1C] block">
                              {tr("Mietverträge *", "Rental contracts (Verträge) *", "عقود الإيجار (Verträge) *")}
                            </label>
                            <textarea
                              rows={3}
                              value={rentalContracts}
                              onChange={(e) => {
                                setRentalContracts(e.target.value);
                                if (errors.rentalContracts) setErrors((prev) => ({ ...prev, rentalContracts: "" }));
                              }}
                              placeholder={tr("Angaben zu bestehenden Mietverträgen", "Information about current rental contracts", "معلومات حول عقود الإيجار الحالية")}
                              className={`w-full p-4 rounded-xl border bg-white text-sm text-[#1C1C1C] placeholder:text-[#8E8B85] focus:outline-none transition-colors resize-y ${
                                errors.rentalContracts
                                  ? "border-[#D10101] bg-[#FFF1F1]"
                                  : "border-[#E5E3E0] focus:border-[#D10101]"
                              }`}
                            />
                            {errors.rentalContracts && (
                              <p className="text-xs text-[#D10101] font-medium">{errors.rentalContracts}</p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Card 2: Selling plans (Matches user screenshot media_1795467961896_008be869.png) */}
                    <div className="bg-white rounded-[32px] p-6 sm:p-10 border border-[#E5E3E0] shadow-sm space-y-5">
                      <div className="space-y-1">
                        <h3
                          className="text-2xl font-semibold text-[#1C1C1C] tracking-tight"
                          style={{ fontFamily: "var(--font-manrope)" }}
                        >
                          {tr("Verkaufsabsichten", "Selling plans", "خطط البيع")}
                        </h3>
                        <label className="text-sm font-medium text-[#6E6B68] block">
                          {tr("Ziehen Sie einen Verkauf dieser Immobilie in Betracht? *", "Are you considering selling this property? *", "هل تفكر في بيع هذا العقار؟ *")}
                        </label>
                      </div>

                      <div className="inline-flex rounded-full p-1 bg-[#EDEDEB] w-48 sm:w-52 h-11">
                        <button
                          type="button"
                          onClick={() => setConsideringSelling("Yes")}
                          className={`flex-1 flex items-center justify-center text-sm font-medium rounded-full transition-all cursor-pointer ${
                            consideringSelling === "Yes"
                              ? "bg-white text-[#1C1C1C] shadow-xs font-semibold"
                              : "text-[#5A5855] hover:text-[#1C1C1C]"
                          }`}
                        >
                          {tr("Ja", "Yes", "نعم")}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConsideringSelling("No")}
                          className={`flex-1 flex items-center justify-center text-sm font-medium rounded-full transition-all cursor-pointer ${
                            consideringSelling === "No"
                              ? "bg-white text-[#1C1C1C] shadow-xs font-semibold"
                              : "text-[#5A5855] hover:text-[#1C1C1C]"
                          }`}
                        >
                          {tr("Nein", "No", "لا")}
                        </button>
                      </div>

                      {consideringSelling === "Yes" && (
                        <div className="pt-2 space-y-1.5 animate-in fade-in duration-200">
                          <label className="text-sm font-medium text-[#1C1C1C] block">
                            {tr("Geplanter Verkaufszeitraum", "Expected selling timeframe", "الإطار الزمني المتوقع للبيع")}
                          </label>
                          <select
                            value={sellingTimeframe}
                            onChange={(e) => setSellingTimeframe(e.target.value)}
                            className="w-full sm:w-80 h-12 px-4 rounded-xl border border-[#E5E3E0] bg-white text-sm text-[#1C1C1C] focus:outline-none focus:border-[#D10101]"
                          >
                            {SELLING_TIMEFRAMES.map((tf) => (
                              <option key={tf.value} value={tf.value}>
                                {isAr ? tf.ar : isDe ? tf.de : tf.value}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      <p className="text-xs text-[#8E8B85]">
                        {tr("Diese Angabe hilft unserem Team bei der Vorbereitung Ihrer Bewertung.", "This helps our team prepare your valuation.", "يساعد ذلك فريقنا في إعداد تقييم أدق لعقارك.")}
                      </p>
                    </div>

                    {/* Card 3: Property-specific questions (Matches user screenshot media_1795467961896_008be869.png) */}
                    <div className="bg-white rounded-[32px] p-6 sm:p-10 border border-[#E5E3E0] shadow-sm space-y-5">
                      <h3
                        className="text-2xl font-semibold text-[#1C1C1C] tracking-tight"
                        style={{ fontFamily: "var(--font-manrope)" }}
                      >
                        {tr("Objektspezifische Fragen", "Property-specific questions", "أسئلة خاصة بنوع العقار")}
                      </h3>

                      {propertyType === "condominium" ? (
                        <div className="space-y-4 animate-in fade-in duration-200">
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                            <div className="space-y-1.5">
                              <label className="text-sm font-medium text-[#1C1C1C] block">
                                {tr("Monatliches Hausgeld *", "Monthly housing fee (Hausgeld) *", "الرسوم الشهرية للمبنى (Hausgeld) *")}
                              </label>
                              <input
                                type="text"
                                value={monthlyHausgeld}
                                onChange={(e) => setMonthlyHausgeld(e.target.value)}
                                placeholder={tr("Betrag in € pro Monat", "Amount in € per month", "المبلغ باليورو شهرياً")}
                                className="w-full h-12 px-4 rounded-xl border border-[#E5E3E0] bg-white text-sm text-[#1C1C1C] focus:outline-none focus:border-[#D10101]"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="text-sm font-medium text-[#1C1C1C] block">
                                {tr("Instandhaltungsrücklage", "Maintenance reserve (Rücklage)", "احتياطي الصيانة (Rücklage)")}
                              </label>
                              <input
                                type="text"
                                value={maintenanceReserve}
                                onChange={(e) => setMaintenanceReserve(e.target.value)}
                                placeholder={tr("Betrag in €", "Amount in €", "المبلغ باليورو (€)")}
                                className="w-full h-12 px-4 rounded-xl border border-[#E5E3E0] bg-white text-sm text-[#1C1C1C] focus:outline-none focus:border-[#D10101]"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="text-sm font-medium text-[#1C1C1C] block">
                                {tr("Wohneinheiten im Gebäude", "Units in building (Wohneinheiten)", "عدد الوحدات في المبنى (Wohneinheiten)")}
                              </label>
                              <input
                                type="text"
                                value={buildingUnits}
                                onChange={(e) => setBuildingUnits(e.target.value)}
                                placeholder={tr("z. B. 12", "e.g. 12", "مثال: 12")}
                                className="w-full h-12 px-4 rounded-xl border border-[#E5E3E0] bg-white text-sm text-[#1C1C1C] focus:outline-none focus:border-[#D10101]"
                              />
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="p-4 rounded-2xl border border-[#E5E3E0] bg-white flex items-center gap-3 text-sm text-[#1C1C1C]">
                          <div className="w-5 h-5 rounded-full border-[1.5px] border-[#3B82F6] text-[#3B82F6] flex items-center justify-center font-bold text-xs shrink-0">
                            i
                          </div>
                          <span>
                            {tr(
                              "Für diese Objektart sind keine zusätzlichen Fragen erforderlich.",
                              "There are no additional questions for this property type.",
                              "لا توجد أسئلة إضافية لهذا النوع من العقارات."
                            )}
                          </span>
                        </div>
                      )}
                    </div>

                    <CustomQuestionsBlock
                      fields={serviceConfig.getCustomFieldsForStep(3)}
                      values={customAnswers}
                      errors={errors}
                      onChange={setCustomAnswer}
                    />
                  </div>
                )}

                {/* ================= STEP 4: Reason, Documents & Contact (Figma #219:11037) ================= */}
                {currentStep === 4 && (
                  <div className="space-y-8">
                    {/* Card 1: Reason for the valuation */}
                    <div className="bg-white rounded-[32px] p-6 sm:p-10 border border-[#E5E3E0] shadow-sm space-y-6">
                      <div className="space-y-1">
                        <h3
                          className="text-2xl font-semibold text-[#1C1C1C] tracking-tight"
                          style={{ fontFamily: "var(--font-manrope)" }}
                        >
                          {tr("Anlass der Bewertung", "Reason for the valuation", "سبب التقييم")}
                        </h3>
                        <label className="text-sm font-medium text-[#6E6B68] block">
                          {tr("Warum wünschen Sie eine Bewertung? *", "Why would you like a valuation? (Anlass) *", "لماذا ترغب في تقييم العقار؟ (Anlass) *")}
                        </label>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        {VALUATION_REASONS.map((r) => (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() => setValuationReason(r.id)}
                            className={`p-4 rounded-2xl border text-start flex items-center justify-between gap-3 transition-all cursor-pointer ${
                              valuationReason === r.id
                                ? "bg-[#FFF1F1] border-2 border-[#D10101] shadow-xs"
                                : "bg-[#F8F7F5] border-[#E5E3E0] hover:border-[#1C1C1C]"
                            }`}
                          >
                            <span className="font-semibold text-sm text-[#1C1C1C]">
                              {isAr ? r.ar : isDe ? r.de : r.label}
                            </span>
                            <div
                              className={`w-5 h-5 rounded-full flex items-center justify-center border-2 shrink-0 ${
                                valuationReason === r.id
                                  ? "border-[#D10101] bg-[#D10101]"
                                  : "border-[#D1D0CE] bg-white"
                              }`}
                            >
                              {valuationReason === r.id && (
                                <div className="w-2 h-2 rounded-full bg-white" />
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Card 2: Documents */}
                    <div className="bg-white rounded-[32px] p-6 sm:p-10 border border-[#E5E3E0] shadow-sm space-y-8">
                      <div className="space-y-1">
                        <h3
                          className="text-2xl font-semibold text-[#1C1C1C] tracking-tight"
                          style={{ fontFamily: "var(--font-manrope)" }}
                        >
                          {tr("Unterlagen", "Supporting documents", "المستندات الداعمة")}
                        </h3>
                        <p className="text-xs text-[#8E8B85]">
                          {tr(
                            "Laden Sie Fotos, Grundrisse und den Energieausweis hoch, um die manuelle Erstellung Ihrer Bewertung zu beschleunigen.",
                            "Upload photos, floor plans, and energy certificates to expedite your manual report.",
                            "ارفع الصور والمخططات الطابقية وشهادة الطاقة لتسريع إعداد التقرير اليدوي."
                          )}
                        </p>
                      </div>

                      {/* Upload 1: Property photos */}
                      <div className="space-y-2">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                          <label className="text-xs font-bold text-[#1C1C1C] uppercase tracking-wider flex items-center gap-1.5">
                            <ImageIcon size={14} className="text-[#6E6B68]" />
                            <span>{tr("Immobilienfotos *", "Property photos (Fotos) *", "صور العقار (Fotos) *")}</span>
                          </label>
                          <span className="text-xs text-[#8E8B85]">
                            {tr("Außen- und Innenaufnahmen der Immobilie.", "Exterior and interior photos of the property.", "صور خارجية وداخلية للعقار.")}
                          </span>
                        </div>
                        <div className="border-2 border-dashed border-[#E5E3E0] hover:border-[#1C1C1C] rounded-2xl p-5 bg-[#F8F7F5] text-center space-y-2 transition-colors">
                          <input
                            type="file"
                            ref={photoInputRef}
                            multiple
                            accept="image/*"
                            onChange={(e) => handleUpload(e, setPhotos)}
                            className="hidden"
                          />
                          <p className="text-sm font-medium text-[#1C1C1C]">
                            {photos.length === 0
                              ? tr("Datei hierher ziehen oder zum Hochladen auswählen.", "Drag a file here or choose a file to upload.", "اسحب ملفاً هنا أو اختر ملفاً للرفع.")
                              : tr(`${photos.length} Foto(s) ausgewählt.`, `${photos.length} photo(s) selected.`, `تم اختيار ${photos.length} صورة.`)}
                          </p>
                          <button
                            type="button"
                            onClick={() => photoInputRef.current?.click()}
                            className="px-4 py-1.5 rounded-full bg-white border border-[#1C1C1C] text-xs font-bold text-[#1C1C1C] hover:bg-[#1C1C1C] hover:text-white transition-colors cursor-pointer"
                          >
                            {tr("Datei auswählen", "Choose File", "اختيار ملف")}
                          </button>
                        </div>
                        {photos.length > 0 && (
                          <div className="space-y-1 pt-1">
                            {photos.map((p) => (
                              <div key={p.id} className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-[#E5E3E0] text-xs">
                                <span className="truncate">{p.name} ({p.size})</span>
                                <button type="button" onClick={() => setPhotos((prev) => prev.filter((item) => item.id !== p.id))} className="text-[#8E8B85] hover:text-[#D10101] p-1">
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Upload 2: Floor plans */}
                      <div className="space-y-2 pt-2 border-t border-[#E5E3E0]">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                          <label className="text-xs font-bold text-[#1C1C1C] uppercase tracking-wider flex items-center gap-1.5">
                            <FileText size={14} className="text-[#6E6B68]" />
                            <span>{tr("Grundrisse *", "Floor plans (Grundrisse) *", "المخططات الطابقية (Grundrisse) *")}</span>
                          </label>
                          <span className="text-xs text-[#8E8B85]">
                            {tr("Grundrisse aller Etagen.", "Floor plans of all levels.", "مخططات طابقية لجميع الطوابق.")}
                          </span>
                        </div>
                        <div className="border-2 border-dashed border-[#E5E3E0] hover:border-[#1C1C1C] rounded-2xl p-5 bg-[#F8F7F5] text-center space-y-2 transition-colors">
                          <input
                            type="file"
                            ref={floorPlanInputRef}
                            multiple
                            accept=".pdf,.png,.jpg"
                            onChange={(e) => handleUpload(e, setFloorPlans)}
                            className="hidden"
                          />
                          <p className="text-sm font-medium text-[#1C1C1C]">
                            {floorPlans.length === 0
                              ? tr("Datei hierher ziehen oder zum Hochladen auswählen.", "Drag a file here or choose a file to upload.", "اسحب ملفاً هنا أو اختر ملفاً للرفع.")
                              : tr(`${floorPlans.length} Grundriss(e) ausgewählt.`, `${floorPlans.length} floor plan(s) selected.`, `تم اختيار ${floorPlans.length} مخطط طابقي.`)}
                          </p>
                          <button
                            type="button"
                            onClick={() => floorPlanInputRef.current?.click()}
                            className="px-4 py-1.5 rounded-full bg-white border border-[#1C1C1C] text-xs font-bold text-[#1C1C1C] hover:bg-[#1C1C1C] hover:text-white transition-colors cursor-pointer"
                          >
                            {tr("Datei auswählen", "Choose File", "اختيار ملف")}
                          </button>
                        </div>
                        {floorPlans.length > 0 && (
                          <div className="space-y-1 pt-1">
                            {floorPlans.map((f) => (
                              <div key={f.id} className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-[#E5E3E0] text-xs">
                                <span className="truncate">{f.name} ({f.size})</span>
                                <button type="button" onClick={() => setFloorPlans((prev) => prev.filter((item) => item.id !== f.id))} className="text-[#8E8B85] hover:text-[#D10101] p-1">
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Upload 3: Energy certificate */}
                      <div className="space-y-2 pt-2 border-t border-[#E5E3E0]">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                          <label className="text-xs font-bold text-[#1C1C1C] uppercase tracking-wider flex items-center gap-1.5">
                            <FileText size={14} className="text-[#6E6B68]" />
                            <span>{tr("Energieausweis *", "Energy certificate (Energieausweis) *", "شهادة الطاقة (Energieausweis) *")}</span>
                          </label>
                          <span className="text-xs text-[#8E8B85]">
                            {tr("Eine Kopie des aktuellen Energieausweises.", "A copy of the current energy certificate.", "نسخة من شهادة الطاقة الحالية.")}
                          </span>
                        </div>
                        <div className="border-2 border-dashed border-[#E5E3E0] hover:border-[#1C1C1C] rounded-2xl p-5 bg-[#F8F7F5] text-center space-y-2 transition-colors">
                          <input
                            type="file"
                            ref={energyCertInputRef}
                            multiple
                            accept=".pdf,.png,.jpg"
                            onChange={(e) => handleUpload(e, setEnergyCertificates)}
                            className="hidden"
                          />
                          <p className="text-sm font-medium text-[#1C1C1C]">
                            {energyCertificates.length === 0
                              ? tr("Datei hierher ziehen oder zum Hochladen auswählen.", "Drag a file here or choose a file to upload.", "اسحب ملفاً هنا أو اختر ملفاً للرفع.")
                              : tr(`${energyCertificates.length} Energieausweis-Datei(en) ausgewählt.`, `${energyCertificates.length} certificate file(s) selected.`, `تم اختيار ${energyCertificates.length} ملف شهادة.`)}
                          </p>
                          <button
                            type="button"
                            onClick={() => energyCertInputRef.current?.click()}
                            className="px-4 py-1.5 rounded-full bg-white border border-[#1C1C1C] text-xs font-bold text-[#1C1C1C] hover:bg-[#1C1C1C] hover:text-white transition-colors cursor-pointer"
                          >
                            {tr("Datei auswählen", "Choose File", "اختيار ملف")}
                          </button>
                        </div>
                        {energyCertificates.length > 0 && (
                          <div className="space-y-1 pt-1">
                            {energyCertificates.map((c) => (
                              <div key={c.id} className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-[#E5E3E0] text-xs">
                                <span className="truncate">{c.name} ({c.size})</span>
                                <button type="button" onClick={() => setEnergyCertificates((prev) => prev.filter((item) => item.id !== c.id))} className="text-[#8E8B85] hover:text-[#D10101] p-1">
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Card 3: Preferred contact method & recipient */}
                    <div className="bg-white rounded-[32px] p-6 sm:p-10 border border-[#E5E3E0] shadow-sm space-y-6">
                      <div className="space-y-1">
                        <h3
                          className="text-2xl font-semibold text-[#1C1C1C] tracking-tight"
                          style={{ fontFamily: "var(--font-manrope)" }}
                        >
                          {tr("Bevorzugter Kontaktweg", "Preferred contact method", "وسيلة التواصل المفضلة")}
                        </h3>
                        <label className="text-sm font-medium text-[#6E6B68] block">
                          {tr("Wie sollen wir Sie kontaktieren? *", "How should we contact you? *", "كيف تفضل أن نتواصل معك؟ *")}
                        </label>
                      </div>

                      {/* 3 Contact Method Cards */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                        <button
                          type="button"
                          onClick={() => setPreferredContactMethod("Phone")}
                          className={`p-4 rounded-2xl border text-start flex flex-col justify-between gap-3 transition-all cursor-pointer ${
                            preferredContactMethod === "Phone"
                              ? "bg-[#FFF1F1] border-2 border-[#D10101] shadow-xs"
                              : "bg-[#F8F7F5] border-[#E5E3E0] hover:border-[#1C1C1C]"
                          }`}
                        >
                          <div className="flex items-center justify-between w-full">
                            <div className={`w-9 h-9 rounded-full flex items-center justify-center ${preferredContactMethod === "Phone" ? "bg-white text-[#D10101]" : "bg-white text-[#1C1C1C]"}`}>
                              <Phone size={18} />
                            </div>
                            <div className={`w-5 h-5 rounded-full flex items-center justify-center border-2 ${preferredContactMethod === "Phone" ? "border-[#D10101] bg-[#D10101]" : "border-[#D1D0CE] bg-white"}`}>
                              {preferredContactMethod === "Phone" && <div className="w-2 h-2 rounded-full bg-white" />}
                            </div>
                          </div>
                          <span className="font-semibold text-sm text-[#1C1C1C]">{displayContactMethod("Phone")}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setPreferredContactMethod("WhatsApp")}
                          className={`p-4 rounded-2xl border text-start flex flex-col justify-between gap-3 transition-all cursor-pointer ${
                            preferredContactMethod === "WhatsApp"
                              ? "bg-[#FFF1F1] border-2 border-[#D10101] shadow-xs"
                              : "bg-[#F8F7F5] border-[#E5E3E0] hover:border-[#1C1C1C]"
                          }`}
                        >
                          <div className="flex items-center justify-between w-full">
                            <div className={`w-9 h-9 rounded-full flex items-center justify-center ${preferredContactMethod === "WhatsApp" ? "bg-white text-[#D10101]" : "bg-white text-[#1C1C1C]"}`}>
                              <MessageSquare size={18} />
                            </div>
                            <div className={`w-5 h-5 rounded-full flex items-center justify-center border-2 ${preferredContactMethod === "WhatsApp" ? "border-[#D10101] bg-[#D10101]" : "border-[#D1D0CE] bg-white"}`}>
                              {preferredContactMethod === "WhatsApp" && <div className="w-2 h-2 rounded-full bg-white" />}
                            </div>
                          </div>
                          <span className="font-semibold text-sm text-[#1C1C1C]">{displayContactMethod("WhatsApp")}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setPreferredContactMethod("Email")}
                          className={`p-4 rounded-2xl border text-start flex flex-col justify-between gap-3 transition-all cursor-pointer ${
                            preferredContactMethod === "Email"
                              ? "bg-[#FFF1F1] border-2 border-[#D10101] shadow-xs"
                              : "bg-[#F8F7F5] border-[#E5E3E0] hover:border-[#1C1C1C]"
                          }`}
                        >
                          <div className="flex items-center justify-between w-full">
                            <div className={`w-9 h-9 rounded-full flex items-center justify-center ${preferredContactMethod === "Email" ? "bg-white text-[#D10101]" : "bg-white text-[#1C1C1C]"}`}>
                              <Mail size={18} />
                            </div>
                            <div className={`w-5 h-5 rounded-full flex items-center justify-center border-2 ${preferredContactMethod === "Email" ? "border-[#D10101] bg-[#D10101]" : "border-[#D1D0CE] bg-white"}`}>
                              {preferredContactMethod === "Email" && <div className="w-2 h-2 rounded-full bg-white" />}
                            </div>
                          </div>
                          <span className="font-semibold text-sm text-[#1C1C1C]">{displayContactMethod("Email")}</span>
                        </button>
                      </div>

                      <p className="text-xs text-[#8E8B85]">
                        {tr(
                          "Wählen Sie einen Kontaktweg — nur das gewählte Feld ist erforderlich.",
                          "Choose one method — only the selected method is required.",
                          "اختر وسيلة واحدة — يُطلب إدخال بيانات الوسيلة المختارة فقط."
                        )}
                      </p>

                      {/* Recipient Full Name */}
                      <div className="space-y-2 pt-2">
                        <label className="text-xs font-bold text-[#1C1C1C] uppercase tracking-wider block">
                          {tr("Vollständiger Name *", "Full Name *", "الاسم الكامل *")}
                        </label>
                        <input
                          type="text"
                          value={fullName}
                          onChange={(e) => {
                            setFullName(e.target.value);
                            if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: "" }));
                          }}
                          placeholder={tr("Ihr vollständiger Name", "Your full name", "اسمك الكامل")}
                          className={`w-full h-12 px-4 rounded-xl border bg-[#F8F7F5] text-sm text-[#1C1C1C] placeholder:text-[#8E8B85] focus:outline-none transition-colors ${
                            errors.fullName
                              ? "border-[#D10101] bg-[#FFF1F1]"
                              : "border-[#E5E3E0] focus:border-[#D10101] focus:bg-white"
                          }`}
                        />
                        {errors.fullName && (
                          <p className="text-xs text-[#D10101] font-medium">{errors.fullName}</p>
                        )}
                      </div>

                      {/* Conditional input based on method */}
                      {preferredContactMethod === "Email" ? (
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-[#1C1C1C] uppercase tracking-wider flex items-center gap-1.5">
                            <Mail size={14} className="text-[#6E6B68]" />
                            <span>{tr("E-Mail-Adresse *", "Email address *", "عنوان البريد الإلكتروني *")}</span>
                          </label>
                          <input
                            type="email"
                            value={email}
                            onChange={(e) => {
                              setEmail(e.target.value);
                              if (errors.email) setErrors((prev) => ({ ...prev, email: "" }));
                            }}
                            placeholder="name@example.com"
                            className={`w-full h-12 px-4 rounded-xl border bg-[#F8F7F5] text-sm text-[#1C1C1C] placeholder:text-[#8E8B85] focus:outline-none transition-colors ${
                              errors.email
                                ? "border-[#D10101] bg-[#FFF1F1]"
                                : "border-[#E5E3E0] focus:border-[#D10101] focus:bg-white"
                            }`}
                          />
                          {errors.email && (
                            <p className="text-xs text-[#D10101] font-medium">{errors.email}</p>
                          )}
                          <p className="text-xs text-[#8E8B85]">
                            {tr(
                              "Sofern vorhanden aus Ihrem Konto vorausgefüllt — bitte prüfen.",
                              "Prefilled from your account where available — please check.",
                              "يتم ملؤه تلقائياً من حسابك إن وجد — يرجى التحقق منه."
                            )}
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-[#1C1C1C] uppercase tracking-wider flex items-center gap-1.5">
                            <Phone size={14} className="text-[#6E6B68]" />
                            <span>
                              {preferredContactMethod === "WhatsApp"
                                ? tr("WhatsApp-Nummer *", "WhatsApp number *", "رقم واتساب *")
                                : tr("Telefonnummer *", "Phone number *", "رقم الهاتف *")}
                            </span>
                          </label>
                          <input
                            type="tel"
                            inputMode="tel"
                            dir="ltr"
                            value={phone}
                            onChange={(e) => {
                              setPhone(sanitizePhoneInput(e.target.value));
                              if (errors.phone) setErrors((prev) => ({ ...prev, phone: "" }));
                            }}
                            placeholder="+49 151 2345 6789"
                            className={`w-full h-12 px-4 rounded-xl border bg-[#F8F7F5] text-sm text-[#1C1C1C] placeholder:text-[#8E8B85] focus:outline-none transition-colors ${
                              errors.phone
                                ? "border-[#D10101] bg-[#FFF1F1]"
                                : "border-[#E5E3E0] focus:border-[#D10101] focus:bg-white"
                            }`}
                          />
                          {errors.phone && (
                            <p className="text-xs text-[#D10101] font-medium">{errors.phone}</p>
                          )}
                        </div>
                      )}
                    </div>

                    <CustomQuestionsBlock
                      fields={serviceConfig.getCustomFieldsForStep(4)}
                      values={customAnswers}
                      errors={errors}
                      onChange={setCustomAnswer}
                    />
                  </div>
                )}

                {/* ================= STEP 5: Review & Submit (Figma #220:10959) ================= */}
                {currentStep === 5 && (
                  <div className="space-y-6">
                    {/* Submission Warning Note (Figma #220:10959) */}
                    <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/70 text-amber-900 text-xs flex items-start gap-3 shadow-xs">
                      <AlertTriangle size={16} className="text-amber-600 shrink-0 mt-0.5" />
                      <span>
                        {tr(
                          "Nach dem Absenden kann Ihre Bewertungsanfrage nicht mehr bearbeitet oder storniert werden. Bitte prüfen Sie alle Angaben sorgfältig.",
                          "Once submitted, your valuation request cannot be edited or cancelled. Please review all information carefully.",
                          "بمجرد الإرسال، لا يمكن تعديل طلب التقييم أو إلغاؤه. يرجى مراجعة جميع المعلومات بعناية."
                        )}
                      </span>
                    </div>

                    {/* Summary 1: Property type */}
                    <div className="bg-white rounded-[24px] p-6 sm:p-7 border border-[#E5E3E0] shadow-sm space-y-4">
                      <div className="flex items-center justify-between pb-3 border-b border-[#E5E3E0]">
                        <h4 className="text-lg font-bold text-[#1C1C1C]" style={{ fontFamily: "var(--font-manrope)" }}>
                          {tr("Objektart", "Property type", "نوع العقار")}
                        </h4>
                        <button type="button" onClick={() => handleEdit(1)} className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D10101] hover:underline cursor-pointer">
                          <Edit3 size={13} />
                          <span>{tr("Bearbeiten", "Edit", "تعديل")}</span>
                        </button>
                      </div>
                      <div className="flex items-center justify-between text-sm py-1">
                        <span className="text-[#8E8B85]">{tr("Ausgewählte Objektart", "Selected Type", "النوع المختار")}</span>
                        <span className="font-semibold text-[#1C1C1C]">
                          {isDe ? displayTypeLabel(selectedTypeObj) : `${displayTypeLabel(selectedTypeObj)} (${displayTypeDesc(selectedTypeObj)})`}
                        </span>
                      </div>
                    </div>

                    {/* Summary 2: Location & basic information */}
                    <div className="bg-white rounded-[24px] p-6 sm:p-7 border border-[#E5E3E0] shadow-sm space-y-4">
                      <div className="flex items-center justify-between pb-3 border-b border-[#E5E3E0]">
                        <h4 className="text-lg font-bold text-[#1C1C1C]" style={{ fontFamily: "var(--font-manrope)" }}>
                          {tr("Lage & Basisangaben", "Location & basic information", "الموقع والمعلومات الأساسية")}
                        </h4>
                        <button type="button" onClick={() => handleEdit(2)} className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D10101] hover:underline cursor-pointer">
                          <Edit3 size={13} />
                          <span>{tr("Bearbeiten", "Edit", "تعديل")}</span>
                        </button>
                      </div>
                      <div className="divide-y divide-[#E5E3E0] text-sm">
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{tr("Adresse der Immobilie", "Property address", "عنوان العقار")}</span>
                          <span className="font-semibold text-[#1C1C1C]">{address || "—"}</span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{tr("Baujahr", "Year built", "سنة البناء")}</span>
                          <span className="font-semibold text-[#1C1C1C]">{yearBuilt || "—"}</span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{tr("Wohnfläche", "Living area", "المساحة السكنية")}</span>
                          <span className="font-semibold text-[#1C1C1C]">
                            {livingArea ? `${livingArea} ${isAr ? "م²" : "m²"}` : "—"}
                          </span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{tr("Grundstücksfläche", "Plot area", "مساحة الأرض")}</span>
                          <span className="font-semibold text-[#1C1C1C]">
                            {plotArea ? `${plotArea} ${isAr ? "م²" : "m²"}` : "—"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Summary 3: Rooms & building features */}
                    <div className="bg-white rounded-[24px] p-6 sm:p-7 border border-[#E5E3E0] shadow-sm space-y-4">
                      <div className="flex items-center justify-between pb-3 border-b border-[#E5E3E0]">
                        <h4 className="text-lg font-bold text-[#1C1C1C]" style={{ fontFamily: "var(--font-manrope)" }}>
                          {tr("Zimmer & Gebäudeausstattung", "Rooms & building features", "الغرف ومواصفات المبنى")}
                        </h4>
                        <button type="button" onClick={() => handleEdit(2)} className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D10101] hover:underline cursor-pointer">
                          <Edit3 size={13} />
                          <span>{tr("Bearbeiten", "Edit", "تعديل")}</span>
                        </button>
                      </div>
                      <div className="divide-y divide-[#E5E3E0] text-sm">
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{tr("Zimmer", "Rooms", "الغرف")}</span>
                          <span className="font-semibold text-[#1C1C1C]">{rooms || "—"}</span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{tr("Bäder", "Bathrooms", "الحمامات")}</span>
                          <span className="font-semibold text-[#1C1C1C]">{bathrooms || "—"}</span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{tr("Etagen", "Floors", "الطوابق")}</span>
                          <span className="font-semibold text-[#1C1C1C]">{floors || "—"}</span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{tr("Keller", "Basement", "قبو")}</span>
                          <span className="font-semibold text-[#1C1C1C]">{displayYesNo(hasBasement)}</span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{tr("Garage", "Garage", "كراج")}</span>
                          <span className="font-semibold text-[#1C1C1C]">{displayYesNo(hasGarage)}</span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{tr("Balkon", "Balcony", "شرفة")}</span>
                          <span className="font-semibold text-[#1C1C1C]">{displayYesNo(hasBalcony)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Summary 4: Condition & renovations */}
                    <div className="bg-white rounded-[24px] p-6 sm:p-7 border border-[#E5E3E0] shadow-sm space-y-4">
                      <div className="flex items-center justify-between pb-3 border-b border-[#E5E3E0]">
                        <h4 className="text-lg font-bold text-[#1C1C1C]" style={{ fontFamily: "var(--font-manrope)" }}>
                          {tr("Zustand & Sanierungen", "Condition & renovations", "الحالة والتجديدات")}
                        </h4>
                        <button type="button" onClick={() => handleEdit(2)} className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D10101] hover:underline cursor-pointer">
                          <Edit3 size={13} />
                          <span>{tr("Bearbeiten", "Edit", "تعديل")}</span>
                        </button>
                      </div>
                      <div className="divide-y divide-[#E5E3E0] text-sm">
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{tr("Gesamtzustand", "Overall condition", "الحالة العامة")}</span>
                          <span className="font-semibold text-[#1C1C1C]">{condition ? displayCondition(condition) : "—"}</span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{tr("Dach", "Roof", "السقف")}</span>
                          <span className="font-semibold text-[#1C1C1C]">{roofStatus || "—"}</span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{tr("Fenster", "Windows", "النوافذ")}</span>
                          <span className="font-semibold text-[#1C1C1C]">{windowsStatus || "—"}</span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{tr("Heizung", "Heating", "التدفئة")}</span>
                          <span className="font-semibold text-[#1C1C1C]">{heatingStatus || "—"}</span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{tr("Angaben zum Energieausweis", "Energy certificate information", "معلومات شهادة الطاقة")}</span>
                          <span className="font-semibold text-[#1C1C1C]">{energyCertificateInfo || "—"}</span>
                        </div>
                      </div>
                    </div>

                    {/* Summary 5: Usage */}
                    <div className="bg-white rounded-[24px] p-6 sm:p-7 border border-[#E5E3E0] shadow-sm space-y-4">
                      <div className="flex items-center justify-between pb-3 border-b border-[#E5E3E0]">
                        <h4 className="text-lg font-bold text-[#1C1C1C]" style={{ fontFamily: "var(--font-manrope)" }}>
                          {tr("Nutzung", "Usage", "الاستخدام")}
                        </h4>
                        <button type="button" onClick={() => handleEdit(3)} className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D10101] hover:underline cursor-pointer">
                          <Edit3 size={13} />
                          <span>{tr("Bearbeiten", "Edit", "تعديل")}</span>
                        </button>
                      </div>
                      <div className="divide-y divide-[#E5E3E0] text-sm">
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{tr("Nutzung", "Usage", "الاستخدام")}</span>
                          <span className="font-semibold text-[#1C1C1C]">{displayUsage(usage)}</span>
                        </div>
                        {usage === "Rented (Vermietung)" && (
                          <>
                            <div className="py-2.5 flex items-center justify-between">
                              <span className="text-[#8E8B85]">{tr("Mieteinnahmen", "Rental income", "دخل الإيجار")}</span>
                              <span className="font-semibold text-[#1C1C1C]">{rentalIncome || "—"}</span>
                            </div>
                            <div className="py-2.5 flex items-center justify-between">
                              <span className="text-[#8E8B85]">{tr("Leerstand", "Vacancy", "الوحدات الشاغرة")}</span>
                              <span className="font-semibold text-[#1C1C1C]">{vacancy || "—"}</span>
                            </div>
                            <div className="py-2.5 flex items-center justify-between">
                              <span className="text-[#8E8B85]">{tr("Mietverträge", "Rental contracts", "عقود الإيجار")}</span>
                              <span className="font-semibold text-[#1C1C1C]">{rentalContracts || "—"}</span>
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Summary 6: Selling plans */}
                    <div className="bg-white rounded-[24px] p-6 sm:p-7 border border-[#E5E3E0] shadow-sm space-y-4">
                      <div className="flex items-center justify-between pb-3 border-b border-[#E5E3E0]">
                        <h4 className="text-lg font-bold text-[#1C1C1C]" style={{ fontFamily: "var(--font-manrope)" }}>
                          {tr("Verkaufsabsichten", "Selling plans", "خطط البيع")}
                        </h4>
                        <button type="button" onClick={() => handleEdit(3)} className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D10101] hover:underline cursor-pointer">
                          <Edit3 size={13} />
                          <span>{tr("Bearbeiten", "Edit", "تعديل")}</span>
                        </button>
                      </div>
                      <div className="divide-y divide-[#E5E3E0] text-sm">
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{tr("Verkauf in Betracht gezogen", "Considering selling", "التفكير في البيع")}</span>
                          <span className="font-semibold text-[#1C1C1C]">{displayYesNo(consideringSelling)}</span>
                        </div>
                        {consideringSelling === "Yes" && (
                          <div className="py-2.5 flex items-center justify-between">
                            <span className="text-[#8E8B85]">{tr("Geplanter Verkaufszeitraum", "Expected selling timeframe", "الإطار الزمني المتوقع للبيع")}</span>
                            <span className="font-semibold text-[#1C1C1C]">{displayTimeframe(sellingTimeframe)}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Summary 7: Reason & Documents */}
                    <div className="bg-white rounded-[24px] p-6 sm:p-7 border border-[#E5E3E0] shadow-sm space-y-4">
                      <div className="flex items-center justify-between pb-3 border-b border-[#E5E3E0]">
                        <h4 className="text-lg font-bold text-[#1C1C1C]" style={{ fontFamily: "var(--font-manrope)" }}>
                          {tr("Anlass & Unterlagen", "Reason & Documents", "السبب والمستندات")}
                        </h4>
                        <button type="button" onClick={() => handleEdit(4)} className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D10101] hover:underline cursor-pointer">
                          <Edit3 size={13} />
                          <span>{tr("Bearbeiten", "Edit", "تعديل")}</span>
                        </button>
                      </div>
                      <div className="divide-y divide-[#E5E3E0] text-sm">
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{tr("Anlass", "Reason", "السبب")}</span>
                          <span className="font-semibold text-[#1C1C1C]">{displayReason(valuationReason)}</span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{tr("Immobilienfotos", "Property photos", "صور العقار")}</span>
                          <span className="font-semibold text-[#1C1C1C] truncate max-w-xs">
                            {photos.length > 0 ? photos.map((p) => p.name).join(", ") : tr("Keine hochgeladen", "None uploaded", "لم يتم رفع ملفات")}
                          </span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{tr("Grundrisse", "Floor plans", "المخططات الطابقية")}</span>
                          <span className="font-semibold text-[#1C1C1C] truncate max-w-xs">
                            {floorPlans.length > 0 ? floorPlans.map((f) => f.name).join(", ") : tr("Keine hochgeladen", "None uploaded", "لم يتم رفع ملفات")}
                          </span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{tr("Energieausweis", "Energy certificate", "شهادة الطاقة")}</span>
                          <span className="font-semibold text-[#1C1C1C] truncate max-w-xs">
                            {energyCertificates.length > 0 ? energyCertificates.map((c) => c.name).join(", ") : tr("Keine hochgeladen", "None uploaded", "لم يتم رفع ملفات")}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Summary 8: Preferred contact method */}
                    <div className="bg-white rounded-[24px] p-6 sm:p-7 border border-[#E5E3E0] shadow-sm space-y-4">
                      <div className="flex items-center justify-between pb-3 border-b border-[#E5E3E0]">
                        <h4 className="text-lg font-bold text-[#1C1C1C]" style={{ fontFamily: "var(--font-manrope)" }}>
                          {tr("Bevorzugter Kontaktweg", "Preferred contact method", "وسيلة التواصل المفضلة")}
                        </h4>
                        <button type="button" onClick={() => handleEdit(4)} className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D10101] hover:underline cursor-pointer">
                          <Edit3 size={13} />
                          <span>{tr("Bearbeiten", "Edit", "تعديل")}</span>
                        </button>
                      </div>
                      <div className="divide-y divide-[#E5E3E0] text-sm">
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{tr("Vollständiger Name", "Full Name", "الاسم الكامل")}</span>
                          <span className="font-semibold text-[#1C1C1C]">{fullName || "—"}</span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{tr("Kontaktweg", "Method", "الوسيلة")}</span>
                          <span className="font-semibold text-[#1C1C1C]">{displayContactMethod(preferredContactMethod)}</span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">{tr("E-Mail / Telefonnummer", "Contact Address / Number", "البريد الإلكتروني / الرقم")}</span>
                          <span className="font-semibold text-[#1C1C1C]">
                            {preferredContactMethod === "Email" ? email || "—" : phone || "—"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {serviceConfig.getAllVisibleCustomFields().some((cf) => (customAnswers[cf.field_key] ?? "").trim() !== "") && (
                      <div className="bg-white rounded-[24px] p-6 sm:p-7 border border-[#E5E3E0] shadow-sm space-y-4">
                        <div className="flex items-center justify-between pb-3 border-b border-[#E5E3E0]">
                          <h4 className="font-semibold text-lg text-[#1C1C1C]">
                            {tr("Zusätzliche Fragen", "Additional Questions", "أسئلة إضافية")}
                          </h4>
                        </div>
                        <div className="divide-y divide-[#E5E3E0] text-sm">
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
                  </div>
                )}

                {submitError && (
                  <div className="p-4 rounded-xl bg-[#FFF1F1] border border-[#D10101]/30 text-xs text-[#D10101] font-semibold">
                    {submitError}
                  </div>
                )}

                {/* Step Action Buttons (Image 4 & Image 5: Red button on the right, Previous on the left) */}
                <div className="space-y-3 pt-4">
                  <div className="flex items-center justify-between">
                    {currentStep > 1 ? (
                      <button
                        type="button"
                        onClick={handleBack}
                        className="h-12 px-8 rounded-full border border-[#1C1C1C] bg-white hover:bg-[#F8F7F5] text-[#1C1C1C] text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <ArrowLeft size={16} className={isAr ? "rotate-180" : ""} />
                        <span>{tr("Vorheriger Schritt", "Previous Step", "الخطوة السابقة")}</span>
                      </button>
                    ) : (
                      <span className="text-xs text-[#8E8B85]">
                        {tr("Alle mit * markierten Felder sind Pflichtfelder.", "All fields marked * are required.", "جميع الحقول المميزة بـ * مطلوبة.")}
                      </span>
                    )}

                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={handleContinue}
                      className="h-12 px-8 rounded-full bg-[#D10101] hover:bg-[#B50000] disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-sm transition-all active:scale-98 cursor-pointer ms-auto"
                    >
                      <span>
                        {isSubmitting
                          ? tr("Wird übermittelt...", "Submitting...", "جاري الإرسال...")
                          : currentStep === 5
                          ? tr("Bewertungsanfrage absenden", "Submit Valuation Request", "إرسال طلب التقييم")
                          : tr("Weiter", "Continue", "متابعة")}
                      </span>
                      <ArrowRight size={16} className={isAr ? "rotate-180" : ""} />
                    </button>
                  </div>

                  {currentStep > 1 && (
                    <p className="text-xs text-[#8E8B85]">
                      {currentStep === 5
                        ? tr(
                            "Kostenlos. Auf dieser Website wird kein Preis automatisch berechnet — unser Büro erstellt die Bewertung manuell.",
                            "Free of charge. No price is calculated on this website — our office prepares the valuation manually.",
                            "مجاناً بالكامل. لا يتم احتساب السعر تلقائياً على الموقع — يقوم مكتبنا بإعداد التقييم يدوياً."
                          )
                        : tr(
                            "Alle mit * markierten Felder sind Pflichtfelder.",
                            "All fields marked * are required.",
                            "جميع الحقول المميزة بـ * مطلوبة."
                          )}
                    </p>
                  )}
                </div>
              </div>

              {/* Sticky Sidebar (lg:col-span-4) — Exact 5-Step Structure */}
              <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-6">
                <div className="bg-white rounded-[32px] p-6 sm:p-8 border border-[#E5E3E0] shadow-sm space-y-6">
                  {/* Header */}
                  <div className="flex items-center justify-between pb-3 border-b border-[#E5E3E0]">
                    <h3
                      className="text-xl font-bold text-[#1C1C1C]"
                      style={{ fontFamily: "var(--font-manrope)" }}
                    >
                      {tr("Ihre Anfrage", "Your Request", "طلبك")}
                    </h3>
                    <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#FFF1F1] text-[#D10101]">
                      {tr("Bewertung", "Valuation", "تقييم")}
                    </span>
                  </div>

                  {/* 5 Progress Steps */}
                  <div className="space-y-4">
                    {sidebarSteps.map((step) => {
                      const isCompleted = step.number < currentStep;
                      const isActive = step.number === currentStep;

                      return (
                        <div key={step.number} className="flex items-start gap-3.5">
                          {/* Step Circle Indicator */}
                          <div
                            className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-bold transition-all ${
                              isCompleted
                                ? "bg-[#16A34A] text-white"
                                : isActive
                                ? "bg-[#D10101] text-white shadow-xs"
                                : "bg-[#F8F7F5] border border-[#E5E3E0] text-[#8E8B85]"
                            }`}
                          >
                            {isCompleted ? <Check size={14} strokeWidth={2.5} /> : step.number}
                          </div>

                          {/* Step Info */}
                          <div className="space-y-0.5">
                            <h4
                              className={`text-sm font-bold leading-snug ${
                                isActive
                                  ? "text-[#1C1C1C]"
                                  : isCompleted
                                  ? "text-[#1C1C1C]/80"
                                  : "text-[#8E8B85]"
                              }`}
                            >
                              {step.title}
                            </h4>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Selected Type Summary Box (Active if Step >= 2) */}
                  {currentStep >= 2 && (
                    <div className="p-4 rounded-2xl bg-[#F8F7F5] border border-[#E5E3E0] space-y-1 animate-in fade-in duration-200">
                      <span className="text-[11px] font-bold text-[#8E8B85] uppercase tracking-wider block">
                        {tr("Objektart", "Property type", "نوع العقار")}
                      </span>
                      <span className="text-sm font-bold text-[#1C1C1C] block">
                        {isDe ? displayTypeLabel(selectedTypeObj) : `${displayTypeLabel(selectedTypeObj)} (${displayTypeDesc(selectedTypeObj)})`}
                      </span>
                    </div>
                  )}

                  {/* 3 Official Figma Notes */}
                  <div className="border-t border-[#E5E3E0] pt-4 space-y-3">
                    <div className="flex items-start gap-2.5 text-xs text-[#6E6B68]">
                      <Info size={15} className="text-[#D10101] shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{tr("Kostenlos.", "Free of charge.", "مجاناً بالكامل.")}</span>
                    </div>

                    <div className="flex items-start gap-2.5 text-xs text-[#6E6B68]">
                      <Info size={15} className="text-[#D10101] shrink-0 mt-0.5" />
                      <span className="leading-relaxed">
                        {tr(
                          "Die Bewertung wird manuell von unserem Büro erstellt — die Website berechnet keinen automatischen Preis.",
                          "The valuation is prepared manually by our office — the website does not calculate a price.",
                          "يتم إعداد التقييم يدوياً بواسطة مكتبنا — لا يقوم الموقع باحتساب السعر تلقائياً."
                        )}
                      </span>
                    </div>

                    <div className="flex items-start gap-2.5 text-xs text-[#6E6B68]">
                      <Info size={15} className="text-[#D10101] shrink-0 mt-0.5" />
                      <span className="leading-relaxed">
                        {tr(
                          "Nach dem Absenden erscheint Ihre Anfrage unter «Meine Anfragen». Einmal eingereicht, kann sie nicht storniert werden.",
                          "After submission, your request appears under My Requests. It cannot be cancelled once submitted.",
                          "بعد الإرسال، يظهر طلبك ضمن «طلباتي». لا يمكن إلغاء الطلب بعد إرساله."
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

      <div className="h-16" />
      <Footer />
    </div>
  );
}
