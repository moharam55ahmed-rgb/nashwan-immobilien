"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  Search,
  MapPin,
  ChevronDown,
  Bell,
  Heart,
  ArrowRight,
  SlidersHorizontal,
  LayoutGrid,
  Map as MapIcon,
  RotateCcw,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ALL_PROPERTIES, Property } from "@/data/properties";
import { propertyApi, portalApi } from "@/lib/api";
import { adaptBackendProperty } from "@/lib/propertyAdapter";
import { useLanguage } from "@/context/LanguageContext";

export default function PropertiesPage() {
  const router = useRouter();
  const pathname = usePathname();
  const { lang, t, tr } = useLanguage();
  const [properties, setProperties] = useState<Property[]>(ALL_PROPERTIES);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"All" | "Buy" | "Rent">("All");
  const [selectedType, setSelectedType] = useState<string>("All");
  const [locationSearch, setLocationSearch] = useState<string>("");
  const [selectedRooms, setSelectedRooms] = useState<string>("Any");
  const [viewMode, setViewMode] = useState<"grid" | "map">("grid");
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});
  const [isSavedSearch, setIsSavedSearch] = useState(false);

  useEffect(() => {
    let isMounted = true;
    if (typeof window !== "undefined") {
      const sp = new URLSearchParams(window.location.search);
      const tParam = (sp.get("type") || "").toLowerCase();
      if (tParam === "buy") setActiveTab("Buy");
      else if (tParam === "rent") setActiveTab("Rent");
      const locParam = sp.get("location");
      if (locParam) setLocationSearch(locParam);
      const typeParam = sp.get("propertyType");
      if (typeParam) setSelectedType(typeParam);

      if (localStorage.getItem("nashwan_token")) {
        portalApi
          .getSavedProperties()
          .then((res) => {
            if (!isMounted) return;
            const map: Record<string, boolean> = {};
            (res?.ids || []).forEach((id) => {
              map[String(id)] = true;
            });
            setFavorites(map);
          })
          .catch(() => {});
      }
    }
    async function fetchProperties() {
      try {
        const res = await propertyApi.getAll();
        const rawItems = (res as any)?.data || (Array.isArray(res) ? res : []);
        if (Array.isArray(rawItems) && rawItems.length > 0 && isMounted) {
          const adapted = rawItems.map(adaptBackendProperty);
          setProperties(adapted);
        }
      } catch (err) {
        console.warn("[PropertiesPage] API fetch fallback to mock properties:", err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }
    fetchProperties();
    return () => {
      isMounted = false;
    };
  }, []);

  const getCurrentRedirectTarget = () => {
    if (typeof window !== "undefined" && window.location.search) {
      return `${pathname || "/properties"}${window.location.search}`;
    }
    return pathname || "/properties";
  };

  const toggleFavorite = async (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const token = typeof window !== "undefined" ? localStorage.getItem("nashwan_token") : null;
    if (!token) {
      router.push(`/auth/signin?redirect=${encodeURIComponent(getCurrentRedirectTarget())}`);
      return;
    }
    try {
      const res = await portalApi.toggleSavedProperty(id);
      if (Array.isArray(res?.ids)) {
        const map: Record<string, boolean> = {};
        res.ids.forEach((pid) => {
          map[String(pid)] = true;
        });
        setFavorites(map);
      } else {
        setFavorites((prev) => ({ ...prev, [id]: Boolean(res?.saved) }));
      }
    } catch {
      router.push(`/auth/signin?redirect=${encodeURIComponent(getCurrentRedirectTarget())}`);
    }
  };

  const filteredProperties = properties.filter((p) => {
    if (activeTab !== "All" && p.type !== activeTab) return false;
    if (selectedType !== "All" && p.category !== selectedType) return false;
    if (locationSearch.trim() !== "") {
      const q = locationSearch.toLowerCase();
      const hay = `${p.location} ${p.title} ${p.de?.location || ""} ${p.de?.title || ""} ${p.ar?.location || ""} ${p.ar?.title || ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const resetFilters = () => {
    setActiveTab("All");
    setSelectedType("All");
    setLocationSearch("");
    setSelectedRooms("Any");
  };

  return (
    <div className="min-h-screen bg-[#F8F7F5] text-[#1C1C1C] flex flex-col justify-between selection:bg-[#D10101] selection:text-white overflow-x-clip">
      <Navbar />

      <main className="pt-32 sm:pt-36 pb-24 max-w-[1392px] w-full mx-auto px-6 md:px-8 flex-1">
        {/* Breadcrumb & Page Header */}
        <div className="mb-10">
          <div className="flex items-center gap-2 text-sm text-[#8E8B85] mb-4">
            <Link href="/" className="hover:text-[#1C1C1C] transition-colors">
              {t("nav.home")}
            </Link>
            <span>/</span>
            <span className="text-[#1C1C1C] font-medium">{t("nav.properties")}</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E5E3E0]">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#D10101] block mb-2">
                {tr("Aktuelle Angebote", "Available Listings", "الوحدات والعقارات المتاحة")}
              </span>
              <h1
                className="text-4xl sm:text-5xl font-bold tracking-tight text-[#1C1C1C]"
                style={{ fontFamily: "var(--font-manrope)" }}
              >
                {t("props.title")}
              </h1>
              <p className="text-base text-[#6E6B68] mt-2 max-w-2xl">
                {t("props.subtitle")}
              </p>
            </div>

            {/* Buy / Rent Segmented Switch */}
            <div className="bg-[#EAE8E4] p-1.5 rounded-full flex items-center shrink-0">
              {(["All", "Buy", "Rent"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-5 py-2 rounded-full text-sm font-semibold transition-all ${
                    activeTab === tab
                      ? "bg-white text-[#1C1C1C] shadow-sm"
                      : "text-[#6E6B68] hover:text-[#1C1C1C]"
                  }`}
                >
                  {tab === "All" ? t("props.filter_all") : tab === "Buy" ? t("props.filter_buy") : t("props.filter_rent")}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main Listing Layout: Sidebar + Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Filter Sidebar (lg:col-span-4 xl:col-span-3.5) */}
          <aside className="lg:col-span-4 xl:col-span-3.5 space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-[#E5E3E0] shadow-sm">
              <div className="flex items-center justify-between pb-5 border-b border-[#E5E3E0] mb-6">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal size={18} className="text-[#D10101]" />
                  <h3 className="font-bold text-lg text-[#1C1C1C]">
                    {tr("Filter", "Filters", "تصفية النتائج")}
                  </h3>
                </div>
                <button
                  onClick={resetFilters}
                  className="flex items-center gap-1 text-xs font-semibold text-[#8E8B85] hover:text-[#D10101] transition-colors"
                >
                  <RotateCcw size={13} />
                  <span>{tr("Zurücksetzen", "Reset all", "إعادة تعيين")}</span>
                </button>
              </div>

              {/* Location Input */}
              <div className="space-y-2 mb-5">
                <label className="text-xs font-bold uppercase tracking-wider text-[#6E6B68]">
                  {tr("Standort", "Location", "الموقع")}
                </label>
                <div className="relative">
                  <MapPin
                    size={18}
                    className="absolute start-3.5 top-1/2 -translate-y-1/2 text-[#8E8B85]"
                  />
                  <input
                    type="text"
                    value={locationSearch}
                    onChange={(e) => setLocationSearch(e.target.value)}
                    placeholder={tr("z. B. Hockenheim, Schwetzingen", "e.g. Hockenheim, Schwetzingen", "مثال: هوكنهايم، شفيتسينغن")}
                    className="w-full h-11 ps-10 pe-3.5 rounded-xl border border-[#E5E3E0] bg-[#F8F7F5] text-sm text-[#1C1C1C] placeholder-[#8E8B85] focus:outline-none focus:border-[#D10101] transition-colors"
                  />
                </div>
              </div>

              {/* Property Type Dropdown */}
              <div className="space-y-2 mb-5">
                <label className="text-xs font-bold uppercase tracking-wider text-[#6E6B68]">
                  {tr("Immobilienart", "Property Type", "نوع العقار")}
                </label>
                <div className="relative">
                  <select
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E5E3E0] bg-[#F8F7F5] text-sm text-[#1C1C1C] focus:outline-none focus:border-[#D10101] transition-colors appearance-none cursor-pointer"
                  >
                    <option value="All">{tr("Alle Arten", "All Types", "جميع الأنواع")}</option>
                    <option value="House">{tr("Häuser", "Houses", "منازل وفلل")}</option>
                    <option value="Apartment">{tr("Wohnungen", "Apartments", "شقق")}</option>
                    <option value="Land & Plots">{tr("Grundstücke", "Land & Plots", "أراضي وقطع بناء")}</option>
                    <option value="Commercial">{tr("Gewerbe", "Commercial", "عقارات تجارية")}</option>
                  </select>
                  <ChevronDown
                    size={16}
                    className="absolute end-3.5 top-1/2 -translate-y-1/2 text-[#8E8B85] pointer-events-none"
                  />
                </div>
              </div>

              {/* Price Range */}
              <div className="space-y-2 mb-5">
                <label className="text-xs font-bold uppercase tracking-wider text-[#6E6B68]">
                  {tr("Preisspanne (€)", "Price Range (€)", "نطاق السعر (€)")}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder={tr("Min.", "Min", "الحد الأدنى")}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E5E3E0] bg-[#F8F7F5] text-sm text-[#1C1C1C] placeholder-[#8E8B85] focus:outline-none focus:border-[#D10101] transition-colors"
                  />
                  <input
                    type="text"
                    placeholder={tr("Max.", "Max", "الحد الأقصى")}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E5E3E0] bg-[#F8F7F5] text-sm text-[#1C1C1C] placeholder-[#8E8B85] focus:outline-none focus:border-[#D10101] transition-colors"
                  />
                </div>
              </div>

              {/* Rooms Selector */}
              <div className="space-y-2 mb-5">
                <label className="text-xs font-bold uppercase tracking-wider text-[#6E6B68]">
                  {tr("Zimmer", "Rooms", "عدد الغرف")}
                </label>
                <div className="grid grid-cols-6 gap-1">
                  {["Any", "1+", "2+", "3+", "4+", "5+"].map((r) => (
                    <button
                      key={r}
                      onClick={() => setSelectedRooms(r)}
                      className={`h-9 rounded-lg text-xs font-semibold transition-all ${
                        selectedRooms === r
                          ? "bg-[#D10101] text-white"
                          : "bg-[#F8F7F5] text-[#6E6B68] hover:text-[#1C1C1C] hover:bg-[#EAE8E4]"
                      }`}
                    >
                      {r === "Any" ? tr("Alle", "Any", "الكل") : r}
                    </button>
                  ))}
                </div>
              </div>

              {/* Area Range */}
              <div className="space-y-2 mb-6">
                <label className="text-xs font-bold uppercase tracking-wider text-[#6E6B68]">
                  {tr("Wohnfläche (m²)", "Living Area (m²)", "مساحة المعيشة (م²)")}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder={tr("Min. m²", "Min m²", "أدنى م²")}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E5E3E0] bg-[#F8F7F5] text-sm text-[#1C1C1C] placeholder-[#8E8B85] focus:outline-none focus:border-[#D10101] transition-colors"
                  />
                  <input
                    type="text"
                    placeholder={tr("Max. m²", "Max m²", "أقصى م²")}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E5E3E0] bg-[#F8F7F5] text-sm text-[#1C1C1C] placeholder-[#8E8B85] focus:outline-none focus:border-[#D10101] transition-colors"
                  />
                </div>
              </div>

              {/* Apply / Show Properties */}
              <button className="w-full h-12 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-all active:scale-98">
                <span>
                  {tr(
                    `${filteredProperties.length} Immobilien anzeigen`,
                    `Show ${filteredProperties.length} Properties`,
                    `عرض ${filteredProperties.length} عقار`
                  )}
                </span>
                <ArrowRight size={16} className={lang === "ar" ? "rotate-180" : ""} />
              </button>
            </div>

            {/* Save Search Alert Card */}
            <div className="bg-[#1C1C1C] text-white rounded-3xl p-6 relative overflow-hidden">
              <div className="flex items-center gap-2.5 mb-2.5">
                <div className="w-8 h-8 rounded-full bg-[#D10101] flex items-center justify-center shrink-0">
                  <Bell size={15} className="text-white" />
                </div>
                <h4 className="font-bold text-base">
                  {tr("Suche speichern", "Save this search", "احفظ هذا البحث")}
                </h4>
              </div>
              <p className="text-xs text-neutral-400 leading-relaxed mb-4">
                {tr(
                  "Erhalten Sie sofort eine Benachrichtigung, sobald neue Immobilien nach Ihren Kriterien veröffentlicht werden.",
                  "Get notified as soon as new properties matching these criteria are published.",
                  "احصل على إشعار فوري بمجرد نشر عقارات جديدة تطابق هذه المعايير."
                )}
              </p>
              <button
                onClick={() => setIsSavedSearch(!isSavedSearch)}
                className={`w-full h-10 rounded-full font-semibold text-xs transition-all flex items-center justify-center gap-2 ${
                  isSavedSearch
                    ? "bg-[#FFF1F1] text-[#D10101]"
                    : "bg-white text-[#1C1C1C] hover:bg-neutral-200"
                }`}
              >
                {isSavedSearch
                  ? tr("Suchbenachrichtigung gespeichert ✓", "Search Alert Saved ✓", "تم حفظ تنبيه البحث ✓")
                  : tr("Suchbenachrichtigung erstellen", "Create Search Alert", "إنشاء تنبيه بحث")}
              </button>
            </div>
          </aside>

          {/* Right Column: Results & Property Cards (lg:col-span-8 xl:col-span-8.5) */}
          <div className="lg:col-span-8 xl:col-span-8.5 space-y-6">
            {/* Results Toolbar */}
            <div className="bg-white rounded-2xl px-6 py-4 border border-[#E5E3E0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-sm font-semibold text-[#1C1C1C]">
                  {tr(
                    `${filteredProperties.length} Immobilien verfügbar`,
                    `${filteredProperties.length} properties available`,
                    `${filteredProperties.length} عقار متاح`
                  )}
                </span>
                <span className="text-xs text-[#8E8B85] block sm:inline sm:ms-2">
                  {tr("im Rhein-Neckar-Kreis", "in Rhein-Neckar-Kreis", "في منطقة راين-نيكار-كرايس")}
                </span>
              </div>

              <div className="flex items-center gap-3">
                {/* Sort Dropdown */}
                <div className="relative">
                  <select className="h-9 ps-3.5 pe-8 rounded-full border border-[#E5E3E0] bg-[#F8F7F5] text-xs font-medium text-[#1C1C1C] appearance-none focus:outline-none cursor-pointer">
                    <option>{tr("Neueste zuerst", "Newest first", "الأحدث أولاً")}</option>
                    <option>{tr("Preis: Aufsteigend", "Price: Low to High", "السعر: من الأقل للأعلى")}</option>
                    <option>{tr("Preis: Absteigend", "Price: High to Low", "السعر: من الأعلى للأقل")}</option>
                    <option>{tr("Fläche: Größte zuerst", "Area: Largest first", "المساحة: الأكبر أولاً")}</option>
                  </select>
                  <ChevronDown
                    size={14}
                    className="absolute end-3 top-1/2 -translate-y-1/2 text-[#8E8B85] pointer-events-none"
                  />
                </div>

                {/* Grid / Map Switcher */}
                <div className="bg-[#EAE8E4] p-1 rounded-full flex items-center">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={`p-1.5 rounded-full transition-all ${
                      viewMode === "grid"
                        ? "bg-white text-[#1C1C1C] shadow-sm"
                        : "text-[#6E6B68] hover:text-[#1C1C1C]"
                    }`}
                    aria-label="Grid view"
                  >
                    <LayoutGrid size={15} />
                  </button>
                  <button
                    onClick={() => setViewMode("map")}
                    className={`p-1.5 rounded-full transition-all ${
                      viewMode === "map"
                        ? "bg-white text-[#1C1C1C] shadow-sm"
                        : "text-[#6E6B68] hover:text-[#1C1C1C]"
                    }`}
                    aria-label="Map view"
                  >
                    <MapIcon size={15} />
                  </button>
                </div>
              </div>
            </div>

            {/* Properties Grid */}
            {viewMode === "grid" ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredProperties.map((property) => (
                  <Link
                    key={property.id}
                    href={`/properties/${property.slug}`}
                    className="group bg-white rounded-3xl overflow-hidden border border-[#E5E3E0] shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col cursor-pointer"
                  >
                    {/* Media Container with 4:3 Aspect Ratio and authentic Carved Notch */}
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EAE8E4]">
                      <Image
                        src={property.image}
                        alt={property.title}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                      />

                      {/* Top Badges */}
                      <div className="absolute top-4 left-4 flex items-center gap-2 z-10">
                        <span className="px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase bg-[#1C1C1C] text-white shadow-sm">
                          {property.type === "Rent" ? t("common.for_rent") : t("common.for_sale")}
                        </span>
                        {property.isVerified && (
                          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/95 text-[#1C1C1C] shadow-sm">
                            {tr("Geprüft", "Verified", "موثّق")}
                          </span>
                        )}
                      </div>

                      {/* Favorite Heart Button */}
                      <button
                        onClick={(e) => toggleFavorite(property.id, e)}
                        className={`absolute top-4 right-4 z-10 w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                          favorites[property.id]
                            ? "bg-[#D10101] text-white shadow-md"
                            : "bg-white/90 hover:bg-white text-[#1C1C1C] shadow-sm"
                        }`}
                        aria-label={tr("Zu Favoriten hinzufügen", "Add to favorites", "إضافة إلى المفضلة")}
                      >
                        <Heart
                          size={18}
                          className={favorites[property.id] ? "fill-white" : ""}
                        />
                      </button>

                      {/* Carved Notch Bottom-Right with Circular Arrow Button */}
                      <div className="absolute bottom-0 right-0 z-10 pointer-events-none">
                        <div className="relative w-24 h-24">
                          <svg
                            className="absolute bottom-0 right-0 w-24 h-24 text-white fill-current"
                            viewBox="0 0 96 96"
                          >
                            <path d="M0,96 C48,96 96,48 96,0 L96,96 Z" />
                          </svg>

                          <div className="pointer-events-auto absolute bottom-2 right-2 w-14 h-14 rounded-full bg-[#1C1C1C] group-hover:bg-[#D10101] text-white flex items-center justify-center transition-colors shadow-md">
                            <ArrowRight
                              size={20}
                              className="group-hover:translate-x-0.5 -rotate-45 group-hover:rotate-0 transition-transform duration-300"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Info Area */}
                    <div className="p-6 flex flex-col flex-1 justify-between gap-4">
                      <div className="space-y-1.5">
                        <span className="text-xs font-semibold text-[#8E8B85]">
                          {lang === "ar"
                            ? property.ar?.facts || property.facts
                            : lang === "de"
                            ? property.de?.facts || property.facts
                            : property.facts}
                        </span>
                        <h3
                          className="text-xl font-bold text-[#1C1C1C] group-hover:text-[#D10101] transition-colors"
                          style={{ fontFamily: "var(--font-manrope)" }}
                        >
                          {lang === "ar"
                            ? property.ar?.title || property.title
                            : lang === "de"
                            ? property.de?.title || property.title
                            : property.title}
                        </h3>
                        <div className="flex items-center gap-1.5 text-xs text-[#6E6B68]">
                          <MapPin size={13} className="text-[#D10101]" />
                          <span>
                            {lang === "ar"
                              ? property.ar?.location || property.location
                              : lang === "de"
                              ? property.de?.location || property.location
                              : property.location}
                          </span>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-[#E5E3E0] flex items-center justify-between">
                        <div>
                          <span className="text-[11px] font-medium text-[#8E8B85] uppercase tracking-wider block">
                            {lang === "ar"
                              ? property.ar?.priceLabel || property.priceLabel
                              : lang === "de"
                              ? property.de?.priceLabel || property.priceLabel
                              : property.priceLabel}
                          </span>
                          <span
                            dir="ltr"
                            className="text-2xl font-bold text-[#1C1C1C] inline-block"
                            style={{ fontFamily: "var(--font-manrope)" }}
                          >
                            {lang === "ar"
                              ? property.ar?.price || property.price
                              : lang === "de"
                              ? property.de?.price || property.price
                              : property.price}
                          </span>
                        </div>

                        <span className="text-xs font-bold text-[#D10101] group-hover:translate-x-0.5 transition-transform flex items-center gap-1">
                          {tr("Details ansehen →", "View details →", "عرض التفاصيل ←")}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              /* Map View Placeholder */
              <div className="bg-white rounded-3xl p-8 border border-[#E5E3E0] text-center space-y-4">
                <div className="relative w-full h-[520px] rounded-2xl overflow-hidden bg-[#EAE8E4]">
                  <Image
                    src="/images/map-placeholder.png"
                    alt="Map of properties"
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                    <div className="bg-white/95 backdrop-blur-md rounded-2xl p-6 shadow-xl max-w-sm text-center">
                      <MapPin size={32} className="text-[#D10101] mx-auto mb-2" />
                      <h4 className="font-bold text-lg text-[#1C1C1C]">
                        {tr("Interaktive Karte", "Interactive Map", "الخريطة التفاعلية")}
                      </h4>
                      <p className="text-xs text-[#6E6B68] mt-1">
                        {tr(
                          `Anzeige von ${filteredProperties.length} Immobilien in Hockenheim und dem Rhein-Neckar-Kreis.`,
                          `Viewing ${filteredProperties.length} properties across Hockenheim and the Rhein-Neckar-Kreis region.`,
                          `عرض ${filteredProperties.length} عقار في هوكنهايم ومنطقة راين-نيكار-كرايس.`
                        )}
                      </p>
                      <button
                        onClick={() => setViewMode("grid")}
                        className="mt-4 px-5 py-2 rounded-full bg-[#1C1C1C] text-white text-xs font-semibold hover:bg-[#D10101] transition-colors"
                      >
                        {tr("Zurück zur Rasteransicht", "Back to Grid View", "العودة لعرض الشبكة")}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Spacer before footer */}
      <div className="h-24" />

      <Footer />
    </div>
  );
}
