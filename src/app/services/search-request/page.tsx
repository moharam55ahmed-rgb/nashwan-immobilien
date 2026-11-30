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
import { formApi } from "@/lib/api";

// Property Types for Step 2
interface PropertyTypeItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}

const PROPERTY_TYPES: PropertyTypeItem[] = [
  { id: "Apartments", label: "Apartments", icon: <Building2 size={20} /> },
  { id: "Houses", label: "Houses", icon: <Home size={20} /> },
  { id: "Land & Plots", label: "Land & Plots", icon: <Trees size={20} /> },
  { id: "Commercial", label: "Commercial", icon: <Briefcase size={20} /> },
];

interface UploadedFileItem {
  id: string;
  name: string;
  size: string;
}

export default function SearchRequestPage() {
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

  const fMaxBudget = serviceConfig.getField("max_budget", { label: requestType === "Rent" ? "Maximum base rent (max. Kaltmiete)" : "Maximum purchase price (max. Kaufpreis)", placeholder: requestType === "Rent" ? "Amount in € per month" : "Amount in €", required: true });
  const fMinRooms = serviceConfig.getField("min_rooms", { label: "Number of rooms (Zimmer)", placeholder: "e.g. 3", required: true });
  const fMinLivingArea = serviceConfig.getField("min_living_area", { label: "Living area (Wohnfläche)", placeholder: "Area in m²", required: true });
  const fAdults = serviceConfig.getField("adults_count", { label: "Number of adults (Erwachsene)", placeholder: "e.g. 2", required: true });
  const fChildren = serviceConfig.getField("children_count", { label: "Number of children (Kinder)", placeholder: "e.g. 0", required: false });
  const fMoveIn = serviceConfig.getField("desired_move_in_date", { label: "Desired move-in date (Einzugsdatum)", placeholder: "DD.MM.YYYY", required: true });
  const fNetIncome = serviceConfig.getField("net_income", { label: "Household net income (Haushaltsnettoeinkommen)", placeholder: "Amount in € per month", required: true });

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
    if (fMaxBudget.visible && fMaxBudget.required && !maxBudget.trim()) errs.maxBudget = "Budget is required";
    if (fMinRooms.visible && fMinRooms.required && !rooms.trim()) errs.rooms = "Rooms count is required";
    if (fMinLivingArea.visible && fMinLivingArea.required && !livingArea.trim()) errs.livingArea = "Living area is required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateStep3 = () => {
    const errs: { [key: string]: string } = {
      ...serviceConfig.validateCustomStep(3, customAnswers),
    };
    if (fAdults.visible && fAdults.required && !adults.trim()) errs.adults = "Number of adults is required";
    if (fMoveIn.visible && fMoveIn.required && !moveInDate.trim()) errs.moveInDate = "Desired move-in date is required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateStep4 = () => {
    const errs: { [key: string]: string } = {
      ...serviceConfig.validateCustomStep(4, customAnswers),
    };
    if (fNetIncome.visible && fNetIncome.required && !netIncome.trim()) errs.netIncome = "Household net income is required";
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
          setSubmitError(err?.message || "Could not submit your search request. Please try again.");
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
    switch (step) {
      case 1:
        return {
          title: "Tell Us What You Are Looking For.",
          subtitle:
            "Submit your detailed requirements for a property you would like to rent or buy. Start by choosing the type of request.",
        };
      case 2:
        return {
          title: "Property Preferences",
          subtitle: `Step 2 of 5 · ${requestType} request`,
        };
      case 3:
        return {
          title: "Household & Requirements",
          subtitle: `Step 3 of 5 · ${requestType} request`,
        };
      case 4:
        return {
          title: "Financial Details & Documents",
          subtitle: `Step 4 of 5 · ${requestType} request`,
        };
      case 5:
        return {
          title: "Review & Submit",
          subtitle: `Step 5 of 5 · ${requestType} request — check all information before submitting.`,
        };
      default:
        return {
          title: "Tell Us What You Are Looking For.",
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
            Home
          </Link>
          <span>/</span>
          <span className="text-[#8E8B85]">Services</span>
          <span>/</span>
          <span className="text-[#1C1C1C] font-medium">Property Search Request</span>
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
                  Submitted
                </div>
              </div>

              {/* Heading Group */}
              <div className="space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#D10101] block">
                  PROPERTY SEARCH REQUEST
                </span>
                <h1
                  className="text-3xl sm:text-4xl md:text-[38px] font-bold text-[#1C1C1C] tracking-tight leading-[1.2]"
                  style={{ fontFamily: "var(--font-manrope)" }}
                >
                  Your Search Request Has Been Submitted
                </h1>
                <p className="text-base text-[#6E6B68] leading-relaxed max-w-2xl">
                  Your request has been received. You can track its progress in your account.
                </p>
              </div>

              {/* Summary Table */}
              <div className="border-t border-b border-[#E5E3E0] divide-y divide-[#E5E3E0] py-1 text-sm">
                <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="text-[#8E8B85]">Request type</span>
                  <span className="font-semibold text-[#1C1C1C]">{requestType}</span>
                </div>
                <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="text-[#8E8B85]">Submitted on</span>
                  <span className="font-semibold text-[#1C1C1C]">{new Date().toLocaleDateString("de-DE")}</span>
                </div>
                <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="text-[#8E8B85]">Reference</span>
                  <span className="font-semibold text-[#1C1C1C]">{submissionReference}</span>
                </div>
                <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="text-[#8E8B85]">Cost</span>
                  <span className="font-semibold text-[#1C1C1C]">Free of charge</span>
                </div>
              </div>

              {/* Info Note */}
              <div className="p-4 rounded-xl border border-[#E5E3E0] bg-[#F8F7F5] flex items-start gap-3 text-xs text-[#6E6B68] leading-relaxed">
                <Info size={16} className="text-[#3B82F6] shrink-0 mt-0.5" />
                <span>
                  You can view your request under My Requests. Submitted requests cannot be edited or cancelled.
                </span>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row items-center gap-3.5">
                <Link
                  href="/account/search-requests"
                  className="w-full sm:w-auto h-[52px] px-8 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-sm font-bold flex items-center justify-center gap-2.5 shadow-sm transition-all cursor-pointer"
                >
                  <span>View My Request</span>
                  <ArrowRight size={16} />
                </Link>
                <Link
                  href="/"
                  className="w-full sm:w-auto h-[52px] px-8 rounded-full bg-white hover:bg-[#F8F7F5] border border-[#1C1C1C] text-[#1C1C1C] text-sm font-semibold flex items-center justify-center transition-colors cursor-pointer"
                >
                  Back to Homepage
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
                PROPERTY SEARCH REQUEST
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
                          Request type
                        </h3>
                        <label className="text-sm font-medium text-[#6E6B68] block">
                          Would you like to rent or buy? *
                        </label>
                      </div>

                      {/* 2 Options: Rent vs Buy */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Rent */}
                        <button
                          type="button"
                          onClick={() => setRequestType("Rent")}
                          className={`p-6 rounded-2xl border text-left flex flex-col justify-between gap-4 transition-all cursor-pointer bg-white ${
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
                              Rent
                            </span>
                            <p className="text-xs text-[#6E6B68]">
                              Looking for a rental property.
                            </p>
                          </div>
                        </button>

                        {/* Buy */}
                        <button
                          type="button"
                          onClick={() => setRequestType("Buy")}
                          className={`p-6 rounded-2xl border text-left flex flex-col justify-between gap-4 transition-all cursor-pointer bg-white ${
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
                              Buy
                            </span>
                            <p className="text-xs text-[#6E6B68]">
                              Looking for a property to purchase.
                            </p>
                          </div>
                        </button>
                      </div>

                      <p className="text-xs text-[#8E8B85]">
                        The following questions depend on your choice.
                      </p>
                    </div>

                    {/* Navigation: Image 4 */}
                    <div className="flex items-center justify-between pt-2">
                      <p className="text-xs text-[#8E8B85]">All fields marked * are required.</p>
                      <button
                        type="button"
                        onClick={handleContinue}
                        className="h-12 px-8 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-sm font-semibold flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                      >
                        <span>Continue</span>
                        <ArrowRight size={16} />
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
                          What kind of property?
                        </h3>
                        <label className="text-sm font-medium text-[#6E6B68] block">
                          Property type (Objektart) *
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
                              className={`p-5 rounded-2xl border text-left flex flex-col justify-between h-32 transition-all cursor-pointer bg-white ${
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
                                {pt.label}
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
                        Preferred location(s)
                      </h3>

                      <div className="space-y-2">
                        <div className="relative">
                          <MapPin
                            size={16}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8E8B85]"
                          />
                          <input
                            type="text"
                            value={cityInput}
                            onChange={(e) => setCityInput(e.target.value)}
                            onKeyDown={handleAddCity}
                            placeholder="Search and add a city"
                            className="w-full h-12 pl-11 pr-4 rounded-xl border border-[#E5E3E0] bg-white text-sm text-[#1C1C1C] placeholder:text-[#8E8B85] focus:outline-none focus:border-[#D10101]"
                          />
                        </div>
                        <p className="text-xs text-[#8E8B85]">You can add more than one city.</p>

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
                            Search radius *
                          </label>
                          <span className="text-sm font-semibold text-[#1C1C1C] px-3 py-1 rounded-lg bg-[#F8F7F5] border border-[#E5E3E0]">
                            {searchRadius} km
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
                          <span>10 km</span>
                          <span>100 km</span>
                        </div>
                        <p className="text-xs text-[#8E8B85]">
                          Choose a radius between 10 and 100 km around your preferred cities.
                        </p>
                      </div>
                    </div>

                    {/* Card 3: Budget & size */}
                    <div className="bg-white rounded-[32px] p-6 sm:p-10 border border-[#E5E3E0] shadow-sm space-y-6">
                      <h3
                        className="text-2xl font-semibold text-[#1C1C1C] tracking-tight"
                        style={{ fontFamily: "var(--font-manrope)" }}
                      >
                        Budget & size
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
                                ? "Base rent only (Kaltmiete), excluding utilities and heating."
                                : "Purchase price excluding notary, land registry and property transfer tax.")}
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
                          <ArrowLeft size={16} />
                          <span>Previous Step</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleContinue}
                          className="h-12 px-8 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-sm font-semibold flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                        >
                          <span>Continue</span>
                          <ArrowRight size={16} />
                        </button>
                      </div>
                      <p className="text-xs text-[#8E8B85]">All fields marked * are required.</p>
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
                        Household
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
                              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8E8B85]"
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
                              className={`w-full h-12 pl-11 pr-4 rounded-xl border bg-white text-sm text-[#1C1C1C] placeholder:text-[#8E8B85] focus:outline-none transition-colors ${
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
                        Requirements
                      </h3>

                      <div className="space-y-0">
                        {/* Pets */}
                        <div className="flex items-center justify-between py-5 border-b border-[#F0EEEB]">
                          <span className="text-sm font-medium text-[#1C1C1C]">
                            Pets (Haustiere) *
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
                              Yes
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
                              No
                            </button>
                          </div>
                        </div>

                        {/* Parking space or garage */}
                        <div className="flex items-center justify-between py-5 border-b border-[#F0EEEB]">
                          <span className="text-sm font-medium text-[#1C1C1C]">
                            Parking space or garage (Stellplatz/Garage) *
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
                              Yes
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
                              No
                            </button>
                          </div>
                        </div>

                        {/* Balcony */}
                        <div className="flex items-center justify-between py-5 border-b border-[#F0EEEB]">
                          <span className="text-sm font-medium text-[#1C1C1C]">
                            Balcony (Balkon) *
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
                              Yes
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
                              No
                            </button>
                          </div>
                        </div>

                        {/* Terrace */}
                        <div className="flex items-center justify-between py-5 border-b border-[#F0EEEB]">
                          <span className="text-sm font-medium text-[#1C1C1C]">
                            Terrace (Terrasse) *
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
                              Yes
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
                              No
                            </button>
                          </div>
                        </div>

                        {/* Elevator */}
                        <div className="flex items-center justify-between py-5">
                          <span className="text-sm font-medium text-[#1C1C1C]">
                            Elevator (Aufzug) *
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
                              Yes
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
                              No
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
                          <ArrowLeft size={16} />
                          <span>Previous Step</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleContinue}
                          className="h-12 px-8 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-sm font-semibold flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                        >
                          <span>Continue</span>
                          <ArrowRight size={16} />
                        </button>
                      </div>
                      <p className="text-xs text-[#8E8B85]">All fields marked * are required.</p>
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
                          Financial details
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
                        Documents
                      </h3>

                      {/* SCHUFA */}
                      <div className="space-y-2">
                        <div className="space-y-0.5">
                          <label className="text-sm font-medium text-[#1C1C1C] block">
                            SCHUFA (SCHUFA-Auskunft) *
                          </label>
                          <p className="text-xs text-[#8E8B85]">
                            Accepted file types and size limit: pending technical confirmation.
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
                            <div className="space-y-0.5 text-left">
                              <p className="text-sm font-medium text-[#1C1C1C]">
                                Drag a file here or choose a file to upload.
                              </p>
                              <p className="text-xs text-[#8E8B85]">
                                {schufaDocs.length === 0
                                  ? "No file selected."
                                  : `${schufaDocs.length} file(s) selected`}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => schufaInputRef.current?.click()}
                            className="h-10 px-5 rounded-full border border-[#1C1C1C] bg-white hover:bg-[#F8F7F5] text-xs font-semibold text-[#1C1C1C] transition-colors cursor-pointer shrink-0"
                          >
                            Choose File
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
                            Supporting documents (Nachweise) *
                          </label>
                          <p className="text-xs text-[#8E8B85]">
                            Document list and accepted file types: pending confirmation.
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
                            <div className="space-y-0.5 text-left">
                              <p className="text-sm font-medium text-[#1C1C1C]">
                                Drag a file here or choose a file to upload.
                              </p>
                              <p className="text-xs text-[#8E8B85]">
                                {supportingDocs.length === 0
                                  ? "No file selected."
                                  : `${supportingDocs.length} file(s) selected`}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => supportInputRef.current?.click()}
                            className="h-10 px-5 rounded-full border border-[#1C1C1C] bg-white hover:bg-[#F8F7F5] text-xs font-semibold text-[#1C1C1C] transition-colors cursor-pointer shrink-0"
                          >
                            Choose File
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
                          <ArrowLeft size={16} />
                          <span>Previous Step</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleContinue}
                          className="h-12 px-8 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-sm font-semibold flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                        >
                          <span>Continue to Review</span>
                          <ArrowRight size={16} />
                        </button>
                      </div>
                      <p className="text-xs text-[#8E8B85]">All fields marked * are required.</p>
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
                        Once submitted, your request cannot be edited or cancelled. Please review all information carefully.
                      </span>
                    </div>

                    {/* Sample Data Badge */}
                    <div>
                      <span className="px-3 py-1 rounded-full border border-dashed border-[#8E8B85] text-xs text-[#8E8B85]">
                        Sample data — fictional values for layout only
                      </span>
                    </div>

                    {/* 1. Request type */}
                    <div className="bg-white rounded-2xl p-6 border border-[#E5E3E0] shadow-xs space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-lg text-[#1C1C1C]">Request type</h4>
                        <button
                          type="button"
                          onClick={() => handleEditTargetStep(1)}
                          className="text-[#D10101] hover:text-[#B50000] text-sm font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Edit3 size={15} />
                          <span>Edit</span>
                        </button>
                      </div>
                      <div className="border-t border-[#F0EEEB] pt-3 flex items-center justify-between text-sm">
                        <span className="text-[#8E8B85]">Request type</span>
                        <span className="font-semibold text-[#1C1C1C]">{requestType}</span>
                      </div>
                    </div>

                    {/* 2. Property preferences */}
                    <div className="bg-white rounded-2xl p-6 border border-[#E5E3E0] shadow-xs space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-lg text-[#1C1C1C]">Property preferences</h4>
                        <button
                          type="button"
                          onClick={() => handleEditTargetStep(2)}
                          className="text-[#D10101] hover:text-[#B50000] text-sm font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Edit3 size={15} />
                          <span>Edit</span>
                        </button>
                      </div>
                      <div className="border-t border-[#F0EEEB] divide-y divide-[#F0EEEB] text-sm">
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">Property type</span>
                          <span className="font-semibold text-[#1C1C1C]">{propertyType}</span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">Preferred cities</span>
                          <span className="font-semibold text-[#1C1C1C]">
                            {preferredCities.length > 0 ? preferredCities.join(", ") : "—"}
                          </span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">Search radius</span>
                          <span className="font-semibold text-[#1C1C1C]">{searchRadius} km</span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">
                            {requestType === "Rent"
                              ? "Maximum base rent (Kaltmiete)"
                              : "Maximum purchase price"}
                          </span>
                          <span className="font-semibold text-[#1C1C1C]">
                            € {maxBudget} {requestType === "Rent" ? "per month" : ""}
                          </span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">Rooms</span>
                          <span className="font-semibold text-[#1C1C1C]">{rooms}</span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">Living area</span>
                          <span className="font-semibold text-[#1C1C1C]">{livingArea} m²</span>
                        </div>
                      </div>
                    </div>

                    {/* 3. Household & requirements */}
                    <div className="bg-white rounded-2xl p-6 border border-[#E5E3E0] shadow-xs space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-lg text-[#1C1C1C]">
                          Household & requirements
                        </h4>
                        <button
                          type="button"
                          onClick={() => handleEditTargetStep(3)}
                          className="text-[#D10101] hover:text-[#B50000] text-sm font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Edit3 size={15} />
                          <span>Edit</span>
                        </button>
                      </div>
                      <div className="border-t border-[#F0EEEB] divide-y divide-[#F0EEEB] text-sm">
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">Adults</span>
                          <span className="font-semibold text-[#1C1C1C]">{adults}</span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">Children</span>
                          <span className="font-semibold text-[#1C1C1C]">{children}</span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">Desired move-in date</span>
                          <span className="font-semibold text-[#1C1C1C]">{moveInDate}</span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">Pets</span>
                          <span className="font-semibold text-[#1C1C1C]">{hasPets}</span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">Parking space or garage</span>
                          <span className="font-semibold text-[#1C1C1C]">{hasParking}</span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">Balcony</span>
                          <span className="font-semibold text-[#1C1C1C]">{hasBalcony}</span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">Terrace</span>
                          <span className="font-semibold text-[#1C1C1C]">{hasTerrace}</span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">Elevator</span>
                          <span className="font-semibold text-[#1C1C1C]">{hasElevator}</span>
                        </div>
                      </div>
                    </div>

                    {/* 4. Financial details */}
                    <div className="bg-white rounded-2xl p-6 border border-[#E5E3E0] shadow-xs space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-lg text-[#1C1C1C]">Financial details</h4>
                        <button
                          type="button"
                          onClick={() => handleEditTargetStep(4)}
                          className="text-[#D10101] hover:text-[#B50000] text-sm font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Edit3 size={15} />
                          <span>Edit</span>
                        </button>
                      </div>
                      <div className="border-t border-[#F0EEEB] pt-3 flex items-center justify-between text-sm">
                        <span className="text-[#8E8B85]">Household net income</span>
                        <span className="font-semibold text-[#1C1C1C]">€ {netIncome} per month</span>
                      </div>
                    </div>

                    {/* 5. Documents */}
                    <div className="bg-white rounded-2xl p-6 border border-[#E5E3E0] shadow-xs space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-lg text-[#1C1C1C]">Documents</h4>
                        <button
                          type="button"
                          onClick={() => handleEditTargetStep(4)}
                          className="text-[#D10101] hover:text-[#B50000] text-sm font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Edit3 size={15} />
                          <span>Edit</span>
                        </button>
                      </div>
                      <div className="border-t border-[#F0EEEB] divide-y divide-[#F0EEEB] text-sm">
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">SCHUFA</span>
                          <span className="font-semibold text-[#1C1C1C]">
                            {schufaDocs.length > 0
                              ? `${schufaDocs.map((d) => d.name).join(", ")} · Uploaded`
                              : "Uploaded"}
                          </span>
                        </div>
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-[#8E8B85]">Supporting documents (Nachweise)</span>
                          <span className="font-semibold text-[#1C1C1C]">
                            {supportingDocs.length > 0
                              ? `${supportingDocs.map((d) => d.name).join(", ")} · Uploaded`
                              : "Uploaded"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {serviceConfig.getAllVisibleCustomFields().some((cf) => (customAnswers[cf.field_key] ?? "").trim() !== "") && (
                      <div className="bg-white rounded-2xl p-6 border border-[#E5E3E0] shadow-xs space-y-3">
                        <h4 className="font-semibold text-lg text-[#1C1C1C]">Additional Questions</h4>
                        <div className="border-t border-[#F0EEEB] divide-y divide-[#F0EEEB] text-sm">
                          {serviceConfig.getAllVisibleCustomFields().map((cf) => {
                            const ans = (customAnswers[cf.field_key] ?? "").trim();
                            if (!ans) return null;
                            return (
                              <div key={cf.field_key} className="py-2.5 flex items-center justify-between gap-4">
                                <span className="text-[#8E8B85]">{cf.label}</span>
                                <span className="font-semibold text-[#1C1C1C] text-right">{ans}</span>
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
                          <ArrowLeft size={16} />
                          <span>Previous Step</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleContinue}
                          className="h-12 px-8 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-sm font-semibold flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                        >
                          <span>Submit Search Request</span>
                          <ArrowRight size={16} />
                        </button>
                      </div>
                      <p className="text-xs text-[#8E8B85]">
                        Submitting is free of charge. No payment is required.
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
                      Your Request
                    </h3>
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#1C1C1C] text-white">
                      {requestType}
                    </span>
                  </div>

                  {/* 5 Steps Indicator */}
                  <div className="space-y-4">
                    {[
                      { num: 1, label: "Request type" },
                      { num: 2, label: "Property preferences" },
                      { num: 3, label: "Household & requirements" },
                      { num: 4, label: "Financial details & documents" },
                      { num: 5, label: "Review & submit" },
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
                      <span>Free of charge.</span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Info size={15} className="text-[#8E8B85] shrink-0 mt-0.5" />
                      <span>Steps adapt to your choice of Rent or Buy.</span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Info size={15} className="text-[#8E8B85] shrink-0 mt-0.5" />
                      <span>
                        After submission, your request is shown under My Requests in your account. It cannot be edited or cancelled once submitted.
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
