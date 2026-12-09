"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { PortalLayout } from "@/components/portal/PortalLayout";
import { portalApi } from "@/lib/api";
import { adaptBackendProperty } from "@/lib/propertyAdapter";
import { Property } from "@/data/properties";
import { useLanguage } from "@/context/LanguageContext";
import { Heart, MapPin, ArrowRight, Trash2, Building2 } from "lucide-react";

export default function SavedPropertiesPage() {
  const { lang, tr, isRtl } = useLanguage();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    portalApi
      .getSavedProperties()
      .then((res) => {
        if (!active) return;
        const items = Array.isArray(res?.data) ? res.data : [];
        setProperties(items.map(adaptBackendProperty));
      })
      .catch((err: any) => {
        if (!active) return;
        setError(
          err?.message ||
            tr(
              "Gespeicherte Immobilien konnten nicht geladen werden.",
              "Could not load saved properties.",
              "تعذّر تحميل العقارات المحفوظة."
            )
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [tr]);

  const handleRemove = async (propertyId: string) => {
    setRemovingId(propertyId);
    setError(null);
    try {
      await portalApi.toggleSavedProperty(propertyId);
      setProperties((prev) => prev.filter((item) => item.id !== propertyId));
    } catch (err: any) {
      setError(
        err?.message ||
          tr(
            "Immobilie konnte nicht aus der Merkliste entfernt werden.",
            "Could not remove property from saved list.",
            "تعذّر إزالة العقار من القائمة المحفوظة."
          )
      );
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <PortalLayout activeTab="saved-properties">
      <div className="space-y-8">
        {/* Breadcrumbs */}
        <div className="text-xs font-medium text-[#8E8B85] flex items-center gap-2">
          <Link href="/account/overview" className="hover:text-[#1C1C1C]">
            {tr("Kundenportal", "Client Portal", "بوابة العملاء")}
          </Link>
          <span>&gt;</span>
          <span className="text-[#1C1C1C] font-semibold">
            {tr("Merkliste", "Saved Properties", "العقارات المحفوظة")}
          </span>
        </div>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] tracking-tight">
              {tr("Merkliste", "Saved Properties", "العقارات المحفوظة")}
            </h1>
            <p className="text-sm text-[#6E6B68] mt-1">
              {tr(
                "Ihre gespeicherten Immobilien bei Nashwan Immobilien auf einen Blick.",
                "Your saved properties at Nashwan Immobilien at a glance.",
                "العقارات التي قمت بحفظها لدى Nashwan Immobilien في مكان واحد."
              )}
            </p>
          </div>

          <Link
            href="/properties"
            className="inline-flex items-center gap-2 px-5 h-11 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-xs font-bold transition-all shadow-sm self-start sm:self-auto shrink-0"
          >
            <span>{tr("Immobilien entdecken", "Browse Properties", "تصفح العقارات")}</span>
            <ArrowRight size={14} className={isRtl ? "rotate-180" : ""} />
          </Link>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-[#FFF1F1] border border-[#D10101]/30 text-xs text-[#D10101] font-medium">
            {error}
          </div>
        )}

        {loading ? (
          <div className="p-12 rounded-2xl bg-white border border-[#E5E3E0] text-center text-sm text-[#8E8B85]">
            {tr(
              "Gespeicherte Immobilien werden geladen...",
              "Loading your saved properties...",
              "جارٍ تحميل العقارات المحفوظة..."
            )}
          </div>
        ) : properties.length === 0 ? (
          <div className="p-12 rounded-2xl bg-white border border-[#E5E3E0] text-center space-y-4 shadow-xs">
            <div className="w-14 h-14 rounded-2xl bg-[#FFF1F1] text-[#D10101] flex items-center justify-center mx-auto">
              <Heart size={26} />
            </div>
            <div className="space-y-1.5 max-w-md mx-auto">
              <h2 className="text-lg font-bold text-[#1C1C1C]">
                {tr(
                  "Noch keine Immobilien gespeichert",
                  "No saved properties yet",
                  "لا توجد عقارات محفوظة بعد"
                )}
              </h2>
              <p className="text-xs text-[#6E6B68] leading-relaxed">
                {tr(
                  "Speichern Sie interessante Kauf- oder Mietobjekte über das Herzsymbol, um sie hier jederzeit schnell wiederzufinden.",
                  "Save interesting properties for sale or rent using the heart icon so you can revisit them quickly here.",
                  "احفظ العقارات التي تهمك للشراء أو الإيجار عبر أيقونة القلب لتتمكن من الوصول إليها هنا بسهولة."
                )}
              </p>
            </div>
            <Link
              href="/properties"
              className="inline-flex items-center gap-2 px-6 h-11 rounded-full bg-[#1C1C1C] hover:bg-[#D10101] text-white text-xs font-bold transition-colors"
            >
              <Building2 size={15} />
              <span>{tr("Zu den Immobilien", "Explore Properties", "استكشف العقارات")}</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((prop) => {
              const title =
                lang === "ar"
                  ? prop.ar?.title || prop.title
                  : lang === "de"
                  ? prop.de?.title || prop.title
                  : prop.title;
              const location =
                lang === "ar"
                  ? prop.ar?.location || prop.location
                  : lang === "de"
                  ? prop.de?.location || prop.location
                  : prop.location;
              const facts =
                lang === "ar"
                  ? prop.ar?.facts || prop.facts
                  : lang === "de"
                  ? prop.de?.facts || prop.facts
                  : prop.facts;
              const price =
                lang === "ar"
                  ? prop.ar?.price || prop.price
                  : lang === "de"
                  ? prop.de?.price || prop.price
                  : prop.price;
              const priceLabel =
                lang === "ar"
                  ? prop.ar?.priceLabel || prop.priceLabel
                  : lang === "de"
                  ? prop.de?.priceLabel || prop.priceLabel
                  : prop.priceLabel;

              return (
                <div
                  key={prop.id}
                  className="rounded-2xl bg-white border border-[#E5E3E0] overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow"
                >
                  {/* Image */}
                  <Link href={`/properties/${prop.slug}`} className="relative w-full h-52 bg-neutral-100 overflow-hidden block group">
                    <Image
                      src={prop.image || "/images/hero-main.png"}
                      alt={title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3.5 start-3.5 z-10">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold shadow-sm ${
                          prop.type === "Rent"
                            ? "bg-white text-[#1C1C1C]"
                            : "bg-[#1C1C1C] text-white"
                        }`}
                      >
                        {prop.type === "Rent"
                          ? tr("Zur Miete", "For Rent", "للإيجار")
                          : tr("Zum Kauf", "For Sale", "للبيع")}
                      </span>
                    </div>
                  </Link>

                  {/* Body */}
                  <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wide text-[#8E8B85] block">
                        {facts}
                      </span>
                      <Link
                        href={`/properties/${prop.slug}`}
                        className="text-lg font-bold text-[#1C1C1C] hover:text-[#D10101] transition-colors block line-clamp-2"
                      >
                        {title}
                      </Link>
                      <div className="flex items-center gap-1.5 text-xs text-[#6E6B68]">
                        <MapPin size={13} className="text-[#8E8B85] shrink-0" />
                        <span className="truncate">{location}</span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#E5E3E0]/70 space-y-4">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-xs text-[#8E8B85]">{priceLabel}</span>
                        <span className="text-lg font-bold text-[#1C1C1C]" dir="ltr">
                          {price}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Link
                          href={`/properties/${prop.slug}`}
                          className="flex-1 h-10 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <span>{tr("Immobilie ansehen", "View Property", "عرض العقار")}</span>
                          <ArrowRight size={14} className={isRtl ? "rotate-180" : ""} />
                        </Link>
                        <button
                          type="button"
                          disabled={removingId === prop.id}
                          onClick={() => handleRemove(prop.id)}
                          className="h-10 px-4 rounded-full border border-[#E5E3E0] hover:border-[#D10101] hover:bg-[#FFF1F1] text-[#6E6B68] hover:text-[#D10101] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                          title={tr("Entfernen", "Remove", "إزالة")}
                        >
                          <Trash2 size={14} />
                          <span>{tr("Entfernen", "Remove", "إزالة")}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </PortalLayout>
  );
}
