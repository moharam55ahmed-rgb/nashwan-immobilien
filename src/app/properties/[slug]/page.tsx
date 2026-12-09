"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter, usePathname } from "next/navigation";
import {
  Home,
  MapPin,
  Heart,
  Calendar,
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
  CheckSquare,
  Lock,
  FileText,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Euro,
  Building2,
  Layers,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ALL_PROPERTIES, getPropertyBySlug, Property } from "@/data/properties";
import { propertyApi, formApi, portalApi } from "@/lib/api";
import { adaptBackendProperty } from "@/lib/propertyAdapter";
import { useLanguage } from "@/context/LanguageContext";
import { isValidEmail } from "@/lib/validation";

export default function SinglePropertyPage() {
  const router = useRouter();
  const pathname = usePathname();
  const { lang, t, tr } = useLanguage();
  const params = useParams();
  const slug = params?.slug as string;
  const initialProp = getPropertyBySlug(slug) || ALL_PROPERTIES[0];
  const [property, setProperty] = useState<Property>(initialProp);
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let isMounted = true;
    if (slug) {
      propertyApi
        .getBySlug(slug)
        .then((res: any) => {
          const p = res?.data || res;
          if (p && p.id && isMounted) {
            setProperty(adaptBackendProperty(p));
          }
        })
        .catch((err) => {
          console.warn("[SinglePropertyPage] Fetch error, using initial property:", err);
        });
    }
    if (typeof window !== "undefined" && localStorage.getItem("nashwan_token")) {
      portalApi
        .getSavedProperties()
        .then((res) => {
          if (!isMounted) return;
          const map: Record<string, boolean> = {};
          (res?.ids || []).forEach((id) => {
            map[String(id)] = true;
          });
          setSavedIds(map);
        })
        .catch(() => {});
    }
    return () => {
      isMounted = false;
    };
  }, [slug]);

  const isFavorite = Boolean(savedIds[String(property.id)]);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentImageIdx, setCurrentImageIdx] = useState(0);
  const [viewingModalOpen, setViewingModalOpen] = useState(false);
  const [viewingDate, setViewingDate] = useState("");
  const [viewingTime, setViewingTime] = useState("10:00");
  const [viewingName, setViewingName] = useState("");
  const [viewingEmail, setViewingEmail] = useState("");
  const [viewingSubmitting, setViewingSubmitting] = useState(false);
  const [viewingError, setViewingError] = useState<string | null>(null);
  const [viewingSuccess, setViewingSuccess] = useState(false);
  const [exposeLoading, setExposeLoading] = useState(false);
  const [exposeError, setExposeError] = useState<string | null>(null);
  const [exposeUnlocked, setExposeUnlocked] = useState(false);

  // Keyboard navigation for lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!lightboxOpen) return;
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowLeft") {
        setCurrentImageIdx((prev) =>
          prev === 0 ? property.gallery.length - 1 : prev - 1
        );
      }
      if (e.key === "ArrowRight") {
        setCurrentImageIdx((prev) =>
          prev === property.gallery.length - 1 ? 0 : prev + 1
        );
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxOpen, property.gallery.length]);

  const redirectToSignIn = () => {
    const target = pathname || `/properties/${slug || ""}`;
    router.push(`/auth/signin?redirect=${encodeURIComponent(target)}`);
  };

  const handleToggleFavorite = async () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("nashwan_token") : null;
    if (!token) {
      redirectToSignIn();
      return;
    }
    try {
      const res = await portalApi.toggleSavedProperty(property.id);
      if (Array.isArray(res?.ids)) {
        const map: Record<string, boolean> = {};
        res.ids.forEach((pid) => {
          map[String(pid)] = true;
        });
        setSavedIds(map);
      } else {
        setSavedIds((prev) => ({ ...prev, [String(property.id)]: Boolean(res?.saved) }));
      }
    } catch {
      redirectToSignIn();
    }
  };

  const handleOpenViewingModal = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("nashwan_token") : null;
    if (!token) {
      redirectToSignIn();
      return;
    }
    setViewingError(null);
    setViewingSuccess(false);
    try {
      const rawUser = localStorage.getItem("nashwan_user");
      if (rawUser) {
        const user = JSON.parse(rawUser);
        if (!viewingName && user?.name) setViewingName(user.name);
        if (!viewingEmail && user?.email) setViewingEmail(user.email);
      }
    } catch {
      // ignore invalid stored user JSON
    }
    setViewingModalOpen(true);
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = typeof window !== "undefined" ? localStorage.getItem("nashwan_token") : null;
    if (!token) {
      redirectToSignIn();
      return;
    }
    setViewingError(null);
    if (!viewingName.trim()) {
      setViewingError(tr("Bitte geben Sie Ihren Namen ein.", "Please enter your name.", "يرجى إدخال الاسم الكامل."));
      return;
    }
    if (!isValidEmail(viewingEmail)) {
      setViewingError(tr("Bitte geben Sie eine gültige E-Mail-Adresse ein.", "Please enter a valid email address.", "يرجى إدخال بريد إلكتروني صحيح."));
      return;
    }
    if (!viewingDate) {
      setViewingError(tr("Bitte wählen Sie ein Datum aus.", "Please select a date.", "يرجى اختيار التاريخ."));
      return;
    }
    setViewingSubmitting(true);
    try {
      await formApi.submitAppointment({
        property_id: Number(property.id) || 1,
        appointment_date: viewingDate,
        appointment_time: viewingTime,
        location: property.location || "Hockenheim",
        notes: `Booked by ${viewingName.trim()} (${viewingEmail.trim()})`,
      });
      setViewingSuccess(true);
    } catch (err: any) {
      const msg = err?.message || "";
      if (/unauthenticated|unauthorized|401/i.test(msg)) {
        redirectToSignIn();
        return;
      }
      setViewingError(
        msg ||
          tr(
            "Der Termin konnte nicht angefragt werden. Bitte versuchen Sie es erneut.",
            "Could not submit viewing request. Please try again.",
            "تعذّر إرسال طلب المعاينة. يرجى المحاولة مرة أخرى."
          )
      );
    } finally {
      setViewingSubmitting(false);
    }
  };

  const handleRequestExpose = async () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("nashwan_token") : null;
    if (!token) {
      redirectToSignIn();
      return;
    }
    setExposeError(null);
    setExposeLoading(true);
    try {
      await formApi.requestExposeAccess(Number(property.id) || 1);
      setExposeUnlocked(true);
    } catch (err: any) {
      const msg = err?.message || "";
      if (/unauthenticated|unauthorized|401/i.test(msg)) {
        redirectToSignIn();
        return;
      }
      setExposeError(
        msg ||
          tr(
            "Exposé-Anfrage konnte nicht gesendet werden. Bitte versuchen Sie es erneut.",
            "Could not request exposé access. Please try again.",
            "تعذّر إرسال طلب ملف العقار. يرجى المحاولة مرة أخرى."
          )
      );
    } finally {
      setExposeLoading(false);
    }
  };

  const otherProperties = ALL_PROPERTIES.filter((p) => p.slug !== property.slug).slice(0, 3);

  const propTitle =
    lang === "ar"
      ? property.ar?.title || property.title
      : lang === "de"
      ? property.de?.title || property.title
      : property.title;
  const propCategory =
    lang === "ar"
      ? property.ar?.category || property.specs.propertyType
      : lang === "de"
      ? property.de?.category || property.specs.propertyType
      : property.specs.propertyType;
  const propLocation =
    lang === "ar"
      ? property.ar?.location || property.location
      : lang === "de"
      ? property.de?.location || property.location
      : property.location;
  const propPriceLabel =
    lang === "ar"
      ? property.ar?.priceLabel || property.priceLabel
      : lang === "de"
      ? property.de?.priceLabel || property.priceLabel
      : property.priceLabel;
  const propPrice =
    lang === "ar"
      ? property.ar?.price || property.price
      : lang === "de"
      ? property.de?.price || property.price
      : property.price;
  const propFeatures =
    lang === "ar" && property.ar?.features && property.ar.features.length > 0
      ? property.ar.features
      : lang === "de" && property.de?.features && property.de.features.length > 0
      ? property.de.features
      : property.features;

  const customFieldRows: Array<{ label: string; value: string }> = (() => {
    const cf = property.custom_fields;
    if (!cf) return [];
    if (Array.isArray(cf)) {
      return cf
        .map((item) => {
          if (!item || typeof item !== "object") return null;
          const label =
            (lang === "ar" ? item.label_ar : lang === "de" ? item.label_de : item.label) ||
            item.label ||
            item.key ||
            "";
          const rawVal =
            (lang === "ar" ? item.value_ar : lang === "de" ? item.value_de : item.value) ??
            item.value;
          if (!label || rawVal === null || rawVal === undefined || rawVal === "") return null;
          return {
            label: String(label),
            value: typeof rawVal === "boolean" ? (rawVal ? t("common.yes") : t("common.no")) : String(rawVal),
          };
        })
        .filter((x): x is { label: string; value: string } => Boolean(x));
    }
    if (typeof cf === "object") {
      return Object.entries(cf)
        .map(([k, v]) => {
          if (v === null || v === undefined || v === "") return null;
          if (typeof v === "object" && !Array.isArray(v)) {
            const label =
              (lang === "ar" ? v.label_ar : lang === "de" ? v.label_de : v.label) ||
              v.label ||
              k.replace(/_/g, " ");
            const rawVal =
              (lang === "ar" ? v.value_ar : lang === "de" ? v.value_de : v.value) ?? v.value;
            if (rawVal === null || rawVal === undefined || rawVal === "") return null;
            return {
              label: String(label),
              value: typeof rawVal === "boolean" ? (rawVal ? t("common.yes") : t("common.no")) : String(rawVal),
            };
          }
          return {
            label: k.replace(/_/g, " "),
            value: typeof v === "boolean" ? (v ? t("common.yes") : t("common.no")) : String(v),
          };
        })
        .filter((x): x is { label: string; value: string } => Boolean(x));
    }
    return [];
  })();

  return (
    <div className="min-h-screen bg-[#F8F7F5] text-[#1C1C1C] flex flex-col justify-between selection:bg-[#D10101] selection:text-white overflow-x-clip">
      <Navbar />

      <main className="pt-32 sm:pt-36 pb-24 max-w-[1392px] w-full mx-auto px-6 md:px-8 flex-1">
        {/* 01 — Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-[#8E8B85] mb-6">
          <Link href="/" className="hover:text-[#1C1C1C] transition-colors">
            {t("nav.home")}
          </Link>
          <span>/</span>
          <Link href="/properties" className="hover:text-[#1C1C1C] transition-colors">
            {t("nav.properties")}
          </Link>
          <span>/</span>
          <span className="text-[#1C1C1C] font-medium">
            {propTitle}
          </span>
        </div>

        {/* 02 — Property Header Row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#E5E3E0] mb-8">
          <div className="space-y-3">
            {/* Badges */}
            <div className="flex items-center gap-2">
              <span className="px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#1C1C1C] text-white">
                {property.type === "Buy" ? t("common.for_sale") : t("common.for_rent")}
              </span>
              {property.isVerified && (
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white border border-[#E5E3E0] text-[#1C1C1C]">
                  {tr("Geprüft", "Verified", "موثّق")}
                </span>
              )}
            </div>

            <h1
              className="text-3xl sm:text-5xl font-bold tracking-tight text-[#1C1C1C]"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              {propTitle}
            </h1>

            {/* Meta Row: Type & Location */}
            <div className="flex flex-wrap items-center gap-4 text-sm text-[#6E6B68]">
              <div className="flex items-center gap-1.5 font-medium">
                <Home size={16} className="text-[#D10101]" />
                <span>{propCategory}</span>
              </div>
              <span className="text-[#8E8B85]">·</span>
              <div className="flex items-center gap-1.5 font-medium">
                <MapPin size={16} className="text-[#D10101]" />
                <span>{propLocation}</span>
              </div>
            </div>
          </div>

          {/* Price Block & Action CTAs */}
          <div className="flex flex-col items-start lg:items-end gap-3 shrink-0">
            <span className="text-xs font-bold uppercase tracking-wider text-[#8E8B85]">
              {propPriceLabel}
            </span>
            <span
              dir="ltr"
              className="text-4xl sm:text-5xl font-bold text-[#1C1C1C]"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              {propPrice}
            </span>

            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleToggleFavorite}
                className={`h-11 px-4 rounded-full border border-[#E5E3E0] flex items-center gap-2 text-xs font-semibold transition-all cursor-pointer ${
                  isFavorite
                    ? "bg-[#D10101] border-[#D10101] text-white"
                    : "bg-white text-[#1C1C1C] hover:bg-[#F8F7F5]"
                }`}
                aria-label={tr("Zu Favoriten speichern", "Save to favourites", "حفظ في المفضلة")}
              >
                <Heart size={16} className={isFavorite ? "fill-white" : ""} />
                <span>
                  {isFavorite
                    ? tr("Gespeichert", "Saved", "محفوظ")
                    : tr("Merken", "Save", "حفظ")}
                </span>
              </button>

              <button
                type="button"
                onClick={handleOpenViewingModal}
                className="h-11 px-6 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-xs font-bold flex items-center gap-2 shadow-sm transition-all active:scale-95 cursor-pointer"
              >
                <Calendar size={15} />
                <span>{t("props.book_viewing")}</span>
              </button>
            </div>
          </div>
        </div>

        {/* 03 — Property Gallery Grid */}
        <div className="mb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-auto lg:h-[560px]">
            {/* Main Primary Image (lg:col-span-8) */}
            <div
              onClick={() => {
                setCurrentImageIdx(0);
                setLightboxOpen(true);
              }}
              className="group relative lg:col-span-8 h-[360px] sm:h-[460px] lg:h-full rounded-3xl overflow-hidden bg-[#EAE8E4] cursor-pointer shadow-sm"
            >
              <Image
                src={property.gallery[0] || property.image}
                alt={property.title}
                fill
                priority
                className="object-cover group-hover:scale-103 transition-transform duration-500 ease-out"
              />

              {/* Counter Badge */}
              <div className="absolute top-4 left-4 z-10 px-3.5 py-1.5 rounded-full bg-[#1C1C1C]/80 backdrop-blur-md text-white text-xs font-bold">
                1 / {property.gallery.length}
              </div>

              {/* Bottom-Right Carved Notch with Maximize Button */}
              <div className="absolute bottom-0 right-0 z-10 pointer-events-none">
                <div className="relative w-24 h-24">
                  <svg
                    className="absolute bottom-0 right-0 w-24 h-24 text-[#F8F7F5] fill-current"
                    viewBox="0 0 96 96"
                  >
                    <path d="M0,96 C48,96 96,48 96,0 L96,96 Z" />
                  </svg>
                  <div className="pointer-events-auto absolute bottom-2 right-2 w-14 h-14 rounded-full bg-white hover:bg-[#D10101] text-[#1C1C1C] hover:text-white border border-[#E5E3E0] flex items-center justify-center transition-colors shadow-md">
                    <Maximize2 size={18} />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Stack: 2 Secondary Images (lg:col-span-4) */}
            <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-4 h-auto lg:h-full">
              <div
                onClick={() => {
                  setCurrentImageIdx(1);
                  setLightboxOpen(true);
                }}
                className="group relative h-[180px] sm:h-[220px] lg:h-[272px] rounded-3xl overflow-hidden bg-[#EAE8E4] cursor-pointer shadow-sm"
              >
                <Image
                  src={property.gallery[1] || property.image}
                  alt={`${property.title} photo 2`}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>

              <div
                onClick={() => {
                  setCurrentImageIdx(2);
                  setLightboxOpen(true);
                }}
                className="group relative h-[180px] sm:h-[220px] lg:h-[272px] rounded-3xl overflow-hidden bg-[#EAE8E4] cursor-pointer shadow-sm"
              >
                <Image
                  src={property.gallery[2] || property.image}
                  alt={`${property.title} photo 3`}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />

                {/* View All Photos Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxOpen(true);
                  }}
                  className="absolute bottom-4 left-4 z-10 px-4 py-2 rounded-full bg-white/95 hover:bg-white text-[#1C1C1C] text-xs font-bold shadow-md flex items-center gap-1.5 transition-all"
                >
                  <Maximize2 size={14} />
                  <span>
                    {tr(
                      `Alle ${property.gallery.length} Fotos ansehen`,
                      `View all ${property.gallery.length} photos`,
                      `عرض جميع الصور (${property.gallery.length})`
                    )}
                  </span>
                </button>
              </div>
            </div>
          </div>

          <p className="text-xs text-[#8E8B85] mt-3">
            {tr(
              "Beispielbilder – Platzhalterfotos zur Darstellung, keine Aufnahmen eines konkreten Einzelobjekts.",
              "Sample images — placeholder photography from different sample properties, not a single real listing.",
              "صور توضيحية للعرض — يمكن استبدالها بصور العقار الفعلية من لوحة التحكم."
            )}
          </p>
        </div>

        {/* 04 — Main Content Layout (Overview, Description, Features, Location, Exposé) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mb-20">
          <div className="lg:col-span-8 space-y-16">
            {/* 01 — Overview: Key Facts */}
            <section className="space-y-6">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#D10101]">
                  {tr("01 — Übersicht", "01 — Overview", "01 — نظرة عامة")}
                </span>
                <span className="text-[#8E8B85]">·</span>
                <h2
                  className="text-2xl font-bold text-[#1C1C1C]"
                  style={{ fontFamily: "var(--font-manrope)" }}
                >
                  {tr("Eckdaten", "Key Facts", "المواصفات الأساسية")}
                </h2>
              </div>

              <div className="bg-white rounded-3xl p-8 border border-[#E5E3E0] shadow-sm divide-y divide-[#E5E3E0]">
                {[
                  { label: tr("Immobilienart", "Property type", "نوع العقار"), value: propCategory, icon: Home },
                  { label: propPriceLabel, value: propPrice, icon: Euro, ltr: true },
                  { label: t("props.living_area"), value: property.specs.livingArea, icon: Layers },
                  { label: t("common.rooms"), value: property.specs.rooms, icon: Building2 },
                  { label: t("props.bedrooms"), value: property.specs.bedrooms, icon: Home },
                  { label: t("props.bathrooms"), value: property.specs.bathrooms, icon: Sparkles },
                  { label: t("props.plot_area"), value: property.specs.plotArea, icon: Layers },
                  { label: t("props.year_built"), value: property.specs.yearBuilt, icon: Clock },
                  { label: t("props.energy_class"), value: property.specs.energyCertificate, icon: ShieldCheck },
                  ...customFieldRows.map((cf) => ({
                    label: cf.label,
                    value: cf.value,
                    icon: Sparkles,
                  })),
                ].map((spec, i) => (
                  <div
                    key={i}
                    className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#F8F7F5] flex items-center justify-center text-[#8E8B85]">
                        <spec.icon size={16} />
                      </div>
                      <span className="text-xs sm:text-sm text-[#8E8B85] font-medium">
                        {spec.label}
                      </span>
                    </div>
                    <span dir={spec.ltr ? "ltr" : undefined} className="text-xs sm:text-sm font-bold text-[#1C1C1C]">
                      {spec.value}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* 02 — Description: About This Property */}
            <section className="space-y-6">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#D10101]">
                  {tr("02 — Beschreibung", "02 — Description", "02 — الوصف")}
                </span>
                <span className="text-[#8E8B85]">·</span>
                <h2
                  className="text-2xl font-bold text-[#1C1C1C]"
                  style={{ fontFamily: "var(--font-manrope)" }}
                >
                  {t("props.description")}
                </h2>
              </div>

              <div className="bg-white rounded-3xl p-8 sm:p-10 border border-[#E5E3E0] shadow-sm space-y-6">
                {lang === "ar" && property.ar?.description ? (
                  <p className="text-base sm:text-lg font-medium text-[#1C1C1C] leading-relaxed whitespace-pre-line">
                    {property.ar.description}
                  </p>
                ) : lang === "de" && property.de?.description ? (
                  <p className="text-base sm:text-lg font-medium text-[#1C1C1C] leading-relaxed whitespace-pre-line">
                    {property.de.description}
                  </p>
                ) : (
                  <>
                    <p className="text-lg sm:text-xl font-medium text-[#1C1C1C] leading-relaxed">
                      {property.description.intro}
                    </p>
                    <p className="text-sm sm:text-base text-[#6E6B68] leading-relaxed">
                      {property.description.body1}
                    </p>
                    <p className="text-sm sm:text-base text-[#6E6B68] leading-relaxed">
                      {property.description.body2}
                    </p>
                  </>
                )}
              </div>
            </section>

            {/* 03 — Features */}
            <section className="space-y-6">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#D10101]">
                  {tr("03 — Ausstattung", "03 — Features", "03 — المميزات")}
                </span>
                <span className="text-[#8E8B85]">·</span>
                <h2
                  className="text-2xl font-bold text-[#1C1C1C]"
                  style={{ fontFamily: "var(--font-manrope)" }}
                >
                  {t("props.features")}
                </h2>
              </div>

              <div className="bg-white rounded-3xl p-8 border border-[#E5E3E0] shadow-sm grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {propFeatures.map((feature, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#F8F7F5] border border-[#E5E3E0]"
                  >
                    <CheckSquare size={18} className="text-[#D10101] shrink-0" />
                    <span className="text-sm font-semibold text-[#1C1C1C]">{feature}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* 04 — Location */}
            <section className="space-y-6">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#D10101]">
                  {tr("04 — Lage", "04 — Location", "04 — الموقع")}
                </span>
                <span className="text-[#8E8B85]">·</span>
                <h2
                  className="text-2xl font-bold text-[#1C1C1C]"
                  style={{ fontFamily: "var(--font-manrope)" }}
                >
                  {tr("Lage", "Location", "الموقع")}
                </h2>
              </div>

              <div className="bg-white rounded-3xl p-8 border border-[#E5E3E0] shadow-sm space-y-4">
                <div className="flex items-center gap-2 text-base font-bold text-[#1C1C1C]">
                  <MapPin size={18} className="text-[#D10101]" />
                  <span>{propLocation}</span>
                </div>
                <p className="text-xs text-[#8E8B85]">
                  {tr(
                    "Nur ungefähre Lage. Die Karte zeigt die allgemeine Umgebung, nicht die genaue Adresse.",
                    "General location only. The map shows an approximate area, not the exact address.",
                    "موقع تقريبي فقط. تعرض الخريطة المنطقة العامة وليس العنوان الدقيق."
                  )}
                </p>

                <div className="relative w-full h-[320px] rounded-2xl overflow-hidden bg-[#EAE8E4]">
                  <Image
                    src="/images/map-placeholder.png"
                    alt="Approximate map area"
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-black/10 flex items-center justify-center">
                    <div className="w-32 h-32 rounded-full border-2 border-dashed border-[#D10101] bg-[#D10101]/10 flex items-center justify-center animate-pulse">
                      <div className="w-4 h-4 rounded-full bg-[#D10101] border-2 border-white shadow-md" />
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Right Column: Sticky Sidebar with Exposé Access & Consultation CTA */}
          <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
            {/* Full Property Exposé Card (Figma State=Locked) */}
            <div className="bg-white rounded-3xl p-8 border border-[#E5E3E0] shadow-sm space-y-6">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-full bg-[#FFF1F1] text-[#D10101] flex items-center justify-center">
                  <Lock size={18} />
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#F8F7F5] text-[#8E8B85] border border-[#E5E3E0]">
                  {exposeUnlocked
                    ? tr("Zugang freigegeben", "Access Granted", "تم منح الصلاحية")
                    : tr("Geschützt", "Protected", "محمي")}
                </span>
              </div>

              <div className="space-y-2">
                <h3
                  className="text-xl font-bold text-[#1C1C1C]"
                  style={{ fontFamily: "var(--font-manrope)" }}
                >
                  {tr("Vollständiges Exposé", "Full Property Exposé", "ملف العقار الكامل (Exposé)")}
                </h3>
                <p className="text-xs text-[#6E6B68] leading-relaxed">
                  {tr(
                    "Erhalten Sie geprüfte Grundrisse, Energieausweise und vollständige Objektunterlagen.",
                    "Access verified floor plans, energy certificates, and full legal documentation.",
                    "احصل على المخططات الهندسية الموثقة وشهادات الطاقة وكامل المستندات القانونية."
                  )}
                </p>
              </div>

              {exposeUnlocked ? (
                <div className="p-4 rounded-2xl bg-[#FFF1F1] border border-[#D10101]/20 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#D10101]">
                    <CheckCircle2 size={16} />
                    <span>{tr("Exposé zum Download bereit", "Exposé Ready for Download", "الملف جاهز للتحميل")}</span>
                  </div>
                  <p className="text-xs text-[#6E6B68]">
                    {tr(
                      `Vollständiges Dokumentenpaket für ${propTitle} (PDF, 4,2 MB).`,
                      `Full documentation package for ${propTitle} (PDF, 4.2 MB).`,
                      `حزمة المستندات الكاملة لـ ${propTitle}`
                    )}
                  </p>
                  <Link
                    href="/account/exposes"
                    className="w-full h-10 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <FileText size={14} />
                    <span>{tr("In Meine Exposés öffnen", "Open in My Exposés", "فتح في ملفات العقارات")}</span>
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2.5 text-xs text-[#6E6B68]">
                    <div className="flex items-center gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-[#EAE8E4] text-[#1C1C1C] font-bold text-[10px] flex items-center justify-center">
                        1
                      </span>
                      <span>{tr("Verifiziertes Kundenprofil", "Verified client profile", "حساب عميل موثّق")}</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-[#EAE8E4] text-[#1C1C1C] font-bold text-[10px] flex items-center justify-center">
                        2
                      </span>
                      <span>{tr("Identitätsbestätigung", "Identity confirmation", "موافقة المكتب والتحقق")}</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-[#EAE8E4] text-[#1C1C1C] font-bold text-[10px] flex items-center justify-center">
                        3
                      </span>
                      <span>{tr("Sofortiger digitaler Zugang", "Instant digital access", "وصول رقمي مباشر للملف")}</span>
                    </div>
                  </div>

                  {exposeError && (
                    <div className="p-3 rounded-xl bg-[#FFF1F1] border border-[#D10101]/30 text-xs text-[#D10101] flex items-start gap-2 font-medium">
                      <AlertCircle size={15} className="shrink-0 mt-0.5" />
                      <span>{exposeError}</span>
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={exposeLoading}
                    onClick={handleRequestExpose}
                    className="w-full h-11 rounded-full bg-[#1C1C1C] hover:bg-black disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-2 transition-all active:scale-98 shadow-sm cursor-pointer"
                  >
                    <Lock size={14} />
                    <span>
                      {exposeLoading
                        ? tr("Wird angefordert...", "Requesting...", "جاري إرسال الطلب...")
                        : t("props.request_expose")}
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* Quick Consultation CTA */}
            <div className="bg-[#1C1C1C] text-white rounded-3xl p-8 space-y-4 shadow-xl">
              <span className="text-xs font-bold uppercase tracking-wider text-[#D10101]">
                {tr("Fragen zu diesem Objekt?", "Questions about this listing?", "هل لديك استفسار عن هذا العقار؟")}
              </span>
              <h4
                className="text-2xl font-bold leading-tight"
                style={{ fontFamily: "var(--font-manrope)" }}
              >
                {tr("Sprechen Sie direkt mit unserem Team.", "Speak Directly with Our Team.", "تحدث مباشرة مع فريقنا.")}
              </h4>
              <p className="text-xs text-neutral-400 leading-relaxed">
                {tr(
                  "Kontaktieren Sie unser Büro in Hockenheim für eine persönliche Beratung oder weitere Unterlagen.",
                  "Contact our Hockenheim office for personal advice or to request additional documents.",
                  "تواصل مع مكتبنا في هوكنهايم للحصول على استشارة شخصية أو طلب مستندات إضافية."
                )}
              </p>
              <div className="pt-2 flex flex-col gap-2.5">
                <a
                  href="tel:+4917663262176"
                  className="w-full h-11 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                >
                  <span>{tr("Anrufen:", "Call", "اتصل على")}</span>
                  <span dir="ltr" className="inline-block">+49 176 63262176</span>
                </a>
                <Link
                  href="/contact"
                  className="w-full h-11 rounded-full border border-white/20 hover:bg-white/10 text-white text-xs font-semibold flex items-center justify-center transition-colors"
                >
                  {tr("Kontaktformular", "Contact Form", "نموذج التواصل")}
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* 05 — Book a Viewing Panel */}
        <section className="bg-[#1C1C1C] text-white rounded-[32px] p-8 sm:p-14 lg:p-16 mb-24 shadow-2xl relative overflow-hidden">
          <div className="max-w-2xl space-y-4 relative z-10">
            <span className="text-xs font-bold uppercase tracking-wider text-[#D10101]">
              {tr("Kostenfrei", "Free of charge", "مجاناً بالكامل")}
            </span>
            <h2
              className="text-3xl sm:text-5xl font-bold text-white tracking-tight"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              {t("props.book_viewing")}
            </h2>
            <p className="text-neutral-400 text-sm sm:text-base leading-relaxed">
              {tr(
                "Vereinbaren Sie eine kostenlose Besichtigung dieser Immobilie. Im nächsten Schritt wählen Sie Ihr Wunschdatum und Ihre Uhrzeit.",
                "Request a free viewing of this property. You will choose an available date and time in the next step. Sign-in with a verified email address is required.",
                "اطلب معاينة مجانية لهذا العقار. ستختار التاريخ والوقت المناسبين في الخطوة التالية."
              )}
            </p>
            <div className="pt-4 flex flex-col sm:flex-row items-center gap-4">
              <button
                type="button"
                onClick={handleOpenViewingModal}
                className="w-full sm:w-auto h-13 px-8 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-lg transition-transform active:scale-95 cursor-pointer"
              >
                <Calendar size={16} />
                <span>{t("props.book_viewing")}</span>
                <ArrowRight size={16} className={lang === "ar" ? "rotate-180" : ""} />
              </button>
              <Link
                href="/contact"
                className="w-full sm:w-auto h-13 px-8 rounded-full border border-white/20 hover:bg-white/10 text-white text-sm font-semibold flex items-center justify-center transition-colors"
              >
                {t("common.contact_us")}
              </Link>
            </div>
          </div>
        </section>

        {/* 06 — Related Properties */}
        <section className="space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#D10101] block mb-1">
                {tr("Weitere verfügbare Immobilien", "More Available Spaces", "مزيد من الوحدات المتاحة")}
              </span>
              <h2
                className="text-2xl sm:text-3xl font-bold text-[#1C1C1C]"
                style={{ fontFamily: "var(--font-manrope)" }}
              >
                {tr("Weitere passende Objekte", "Other Properties You May Like", "عقارات أخرى قد تعجبك")}
              </h2>
            </div>
            <Link
              href="/properties"
              className="text-xs font-bold text-[#D10101] hover:underline flex items-center gap-1"
            >
              <span>{tr("Alle ansehen", "View all", "عرض الكل")}</span>
              <ArrowRight size={14} className={lang === "ar" ? "rotate-180" : ""} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {otherProperties.map((p) => (
              <Link
                key={p.slug}
                href={`/properties/${p.slug}`}
                className="group bg-white rounded-3xl overflow-hidden border border-[#E5E3E0] shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EAE8E4]">
                  <Image
                    src={p.image}
                    alt={lang === "ar" ? (p.ar?.title || p.title) : lang === "de" ? (p.de?.title || p.title) : p.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-4 start-4 z-10">
                    <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#1C1C1C] text-white">
                      {p.type === "Buy" ? t("common.for_sale") : t("common.for_rent")}
                    </span>
                  </div>
                </div>

                <div className="p-6 flex flex-col justify-between flex-1 gap-4">
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-[#8E8B85]">
                      {lang === "ar" ? (p.ar?.facts || p.facts) : lang === "de" ? (p.de?.facts || p.facts) : p.facts}
                    </span>
                    <h4
                      className="text-lg font-bold text-[#1C1C1C] group-hover:text-[#D10101] transition-colors"
                      style={{ fontFamily: "var(--font-manrope)" }}
                    >
                      {lang === "ar" ? (p.ar?.title || p.title) : lang === "de" ? (p.de?.title || p.title) : p.title}
                    </h4>
                    <p className="text-xs text-[#6E6B68]">
                      {lang === "ar" ? (p.ar?.location || p.location) : lang === "de" ? (p.de?.location || p.location) : p.location}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[#E5E3E0] flex items-center justify-between">
                    <span dir="ltr" className="text-lg font-bold text-[#1C1C1C]">
                      {lang === "ar" ? (p.ar?.price || p.price) : lang === "de" ? (p.de?.price || p.price) : p.price}
                    </span>
                    <span className="text-xs font-bold text-[#D10101] group-hover:translate-x-0.5 transition-transform">
                      {tr("Details →", "Details →", "التفاصيل ←")}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>

      {/* Spacer */}
      <div className="h-24" />

      {/* 07 — Gallery Lightbox Modal (Figma 03c) */}
      {lightboxOpen && (
        <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col justify-between p-6 sm:p-10 animate-in fade-in duration-200">
          {/* Top Bar: Counter, Title, Close Button */}
          <div className="flex items-center justify-between text-white pb-4">
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded-full bg-white/20 text-xs font-bold">
                {currentImageIdx + 1} / {property.gallery.length}
              </span>
              <span className="text-sm font-medium text-white/80 hidden sm:inline">
                {propTitle} — {tr("Galerievorschau", "gallery preview", "معاينة الصور")}
              </span>
            </div>

            <button
              onClick={() => setLightboxOpen(false)}
              className="w-11 h-11 rounded-full bg-white/10 hover:bg-white text-white hover:text-[#1C1C1C] flex items-center justify-center transition-all cursor-pointer"
              aria-label="Close lightbox"
            >
              <X size={20} />
            </button>
          </div>

          {/* Center Stage: Image and Prev/Next buttons */}
          <div className="relative flex-1 flex items-center justify-center my-4">
            <button
              onClick={() =>
                setCurrentImageIdx((prev) =>
                  prev === 0 ? property.gallery.length - 1 : prev - 1
                )
              }
              className="absolute left-2 sm:left-6 z-10 w-12 h-12 rounded-full bg-white/20 hover:bg-white text-white hover:text-[#1C1C1C] flex items-center justify-center transition-all cursor-pointer"
              aria-label="Previous photo"
            >
              <ChevronLeft size={24} />
            </button>

            <div className="relative w-full max-w-5xl h-full max-h-[70vh] rounded-2xl overflow-hidden">
              <Image
                src={property.gallery[currentImageIdx]}
                alt={`${property.title} view ${currentImageIdx + 1}`}
                fill
                className="object-contain"
              />
            </div>

            <button
              onClick={() =>
                setCurrentImageIdx((prev) =>
                  prev === property.gallery.length - 1 ? 0 : prev + 1
                )
              }
              className="absolute right-2 sm:right-6 z-10 w-12 h-12 rounded-full bg-white/20 hover:bg-white text-white hover:text-[#1C1C1C] flex items-center justify-center transition-all cursor-pointer"
              aria-label="Next photo"
            >
              <ChevronRight size={24} />
            </button>
          </div>

          {/* Bottom Thumbnails Strip */}
          <div className="flex items-center justify-center gap-3 overflow-x-auto py-2">
            {property.gallery.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentImageIdx(idx)}
                className={`relative w-20 h-14 rounded-xl overflow-hidden transition-all shrink-0 ${
                  currentImageIdx === idx
                    ? "ring-2 ring-[#D10101] scale-105"
                    : "opacity-50 hover:opacity-100"
                }`}
              >
                <Image src={img} alt={`Thumbnail ${idx + 1}`} fill className="object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 08 — Book a Viewing Modal */}
      {viewingModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[32px] p-8 sm:p-10 max-w-lg w-full shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setViewingModalOpen(false)}
              className="absolute top-6 right-6 w-9 h-9 rounded-full bg-[#F8F7F5] hover:bg-[#EAE8E4] flex items-center justify-center text-[#1C1C1C]"
              aria-label="Close modal"
            >
              <X size={18} />
            </button>

            {viewingSuccess ? (
              <div className="text-center py-6 space-y-4">
                <CheckCircle2 size={54} className="text-[#D10101] mx-auto" />
                <h3 className="text-2xl font-bold text-[#1C1C1C]">
                  {tr("Besichtigung angefragt!", "Viewing Requested!", "تم إرسال طلب المعاينة!")}
                </h3>
                <p className="text-sm text-[#6E6B68]">
                  {lang === "ar" ? (
                    <>
                      شكراً لك، {viewingName}. تم إرسال طلب معاينة <strong>{propTitle}</strong> بتاريخ{" "}
                      <strong>{viewingDate}</strong> الساعة <strong>{viewingTime}</strong>. سيتواصل معك فريقنا لتأكيد الموعد قريباً.
                    </>
                  ) : lang === "de" ? (
                    <>
                      Vielen Dank, {viewingName}. Ihre Besichtigungsanfrage für <strong>{propTitle}</strong> am{" "}
                      <strong>{viewingDate}</strong> um <strong>{viewingTime}</strong> Uhr wurde übermittelt. Unser Team bestätigt Ihren Termin in Kürze.
                    </>
                  ) : (
                    <>
                      Thank you, {viewingName}. Your viewing request for <strong>{propTitle}</strong> on{" "}
                      <strong>{viewingDate}</strong> at <strong>{viewingTime}</strong> has been submitted. Our team will confirm your appointment shortly.
                    </>
                  )}
                </p>
                <button
                  onClick={() => {
                    setViewingModalOpen(false);
                    setViewingSuccess(false);
                  }}
                  className="mt-4 px-6 py-2.5 rounded-full bg-[#1C1C1C] text-white text-xs font-bold hover:bg-[#D10101] transition-colors"
                >
                  {tr("Fertig", "Done", "تم")}
                </button>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} className="space-y-5">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#D10101]">
                    {tr("Terminvereinbarung", "Appointment Scheduling", "تحديد موعد")}
                  </span>
                  <h3
                    className="text-2xl font-bold text-[#1C1C1C] mt-1"
                    style={{ fontFamily: "var(--font-manrope)" }}
                  >
                    {t("props.book_viewing")}
                  </h3>
                  <p className="text-xs text-[#8E8B85] mt-1">{propTitle}</p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#6E6B68] uppercase">
                    {tr("Vollständiger Name *", "Full Name *", "الاسم الكامل *")}
                  </label>
                  <input
                    type="text"
                    required
                    value={viewingName}
                    onChange={(e) => setViewingName(e.target.value)}
                    placeholder={tr("Ihr Name", "Your name", "اسمك الكامل")}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E5E3E0] bg-[#F8F7F5] text-sm focus:outline-none focus:border-[#D10101]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#6E6B68] uppercase">
                    {tr("E-Mail-Adresse *", "Email *", "البريد الإلكتروني *")}
                  </label>
                  <input
                    type="email"
                    required
                    value={viewingEmail}
                    onChange={(e) => setViewingEmail(e.target.value)}
                    placeholder="your@email.com"
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E5E3E0] bg-[#F8F7F5] text-sm focus:outline-none focus:border-[#D10101]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#6E6B68] uppercase">
                      {tr("Datum *", "Date *", "التاريخ *")}
                    </label>
                    <input
                      type="date"
                      required
                      value={viewingDate}
                      onChange={(e) => setViewingDate(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl border border-[#E5E3E0] bg-[#F8F7F5] text-sm focus:outline-none focus:border-[#D10101]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#6E6B68] uppercase">
                      {tr("Uhrzeit *", "Time *", "الوقت *")}
                    </label>
                    <select
                      value={viewingTime}
                      onChange={(e) => setViewingTime(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl border border-[#E5E3E0] bg-[#F8F7F5] text-sm focus:outline-none focus:border-[#D10101]"
                    >
                      <option value="09:00">09:00</option>
                      <option value="10:00">10:00</option>
                      <option value="11:30">11:30</option>
                      <option value="14:00">14:00</option>
                      <option value="15:30">15:30</option>
                      <option value="17:00">17:00</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={viewingSubmitting}
                  className="w-full h-12 rounded-full bg-[#D10101] hover:bg-[#B50000] disabled:opacity-60 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
                >
                  <Calendar size={16} />
                  <span>
                    {viewingSubmitting
                      ? tr("Wird gesendet...", "Submitting...", "جاري الإرسال...")
                      : tr("Besichtigungsanfrage absenden", "Confirm Viewing Request", "تأكيد طلب المعاينة")}
                  </span>
                </button>
                {viewingError && (
                  <div className="p-3 rounded-xl bg-[#FFF1F1] border border-[#D10101]/30 text-xs text-[#D10101] flex items-start gap-2 font-medium">
                    <AlertCircle size={15} className="shrink-0 mt-0.5" />
                    <span>{viewingError}</span>
                  </div>
                )}
              </form>
            )}
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
