"use client";

import React, { useState, useEffect } from "react";
import { MapPin, Phone, Mail, ChevronDown } from "lucide-react";
import { cmsApi, LocalContactItem } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import { normalizeMediaUrl } from "@/lib/media";

const FALLBACK_CONTACTS: LocalContactItem[] = [
  {
    id: 1,
    area_name: "Hockenheim",
    area_name_de: "Hockenheim",
    area_name_ar: "هوكنهايم",
    agent_name: "Nashwan Darman",
    agent_role: "Owner, Nashwan Immobilien",
    agent_role_de: "Inhaber, Nashwan Immobilien",
    agent_role_ar: "المالك، نشوان للعقارات",
    agent_photo_url: null,
    initials: "ND",
    phone: "+49 176 63262176",
    email: "info@nashwan-immobilien.de",
    address: "Hinter Den Bergen 14A, 68766 Hockenheim",
    description: "Headquarters & Primary Brokerage",
    description_de: "Hauptsitz & Immobilienvermittlung",
    sort_order: 1,
    is_active: true,
  },
  {
    id: 2,
    area_name: "Schwetzingen",
    area_name_de: "Schwetzingen",
    area_name_ar: "شفيتسينغن",
    agent_name: "Nashwan Darman",
    agent_role: "Owner, Nashwan Immobilien",
    agent_role_de: "Inhaber, Nashwan Immobilien",
    agent_role_ar: "المالك، نشوان للعقارات",
    agent_photo_url: null,
    initials: "ND",
    phone: "+49 176 63262176",
    email: "info@nashwan-immobilien.de",
    address: "Schwetzingen & Umgebung",
    description: "Residential & Historic Properties",
    description_de: "Wohn- & Bestandsimmobilien",
    sort_order: 2,
    is_active: true,
  },
  {
    id: 3,
    area_name: "Walldorf / Wiesloch",
    area_name_de: "Walldorf / Wiesloch",
    area_name_ar: "فالدورف / فيسلوخ",
    agent_name: "Nashwan Darman",
    agent_role: "Owner, Nashwan Immobilien",
    agent_role_de: "Inhaber, Nashwan Immobilien",
    agent_role_ar: "المالك، نشوان للعقارات",
    agent_photo_url: null,
    initials: "ND",
    phone: "+49 176 63262176",
    email: "info@nashwan-immobilien.de",
    address: "Walldorf & Wiesloch",
    description: "Commercial & Family Homes",
    description_de: "Gewerbe & Einfamilienhäuser",
    sort_order: 3,
    is_active: true,
  },
  {
    id: 4,
    area_name: "Ketsch",
    area_name_de: "Ketsch",
    area_name_ar: "كيتش",
    agent_name: "Nashwan Darman",
    agent_role: "Owner, Nashwan Immobilien",
    agent_role_de: "Inhaber, Nashwan Immobilien",
    agent_role_ar: "المالك، نشوان للعقارات",
    agent_photo_url: null,
    initials: "ND",
    phone: "+49 176 63262176",
    email: "info@nashwan-immobilien.de",
    address: "Ketsch, Rhein-Neckar-Kreis",
    description: "Plots & Single-Family Homes",
    description_de: "Grundstücke & Einfamilienhäuser",
    sort_order: 4,
    is_active: true,
  },
  {
    id: 5,
    area_name: "Mannheim & Heidelberg",
    area_name_de: "Mannheim & Heidelberg",
    area_name_ar: "مانهايم وهايدلبرغ",
    agent_name: "Nashwan Darman",
    agent_role: "Owner, Nashwan Immobilien",
    agent_role_de: "Inhaber, Nashwan Immobilien",
    agent_role_ar: "المالك، نشوان للعقارات",
    agent_photo_url: null,
    initials: "ND",
    phone: "+49 176 63262176",
    email: "info@nashwan-immobilien.de",
    address: "Greater Metropolitan Region",
    description: "Apartments & Urban Investments",
    description_de: "Wohnungen & Kapitalanlagen",
    sort_order: 5,
    is_active: true,
  },
  {
    id: 6,
    area_name: "Other location",
    area_name_de: "Anderer Ort",
    area_name_ar: "منطقة أخرى",
    agent_name: "Nashwan Darman",
    agent_role: "Owner, Nashwan Immobilien",
    agent_role_de: "Inhaber, Nashwan Immobilien",
    agent_role_ar: "المالك، نشوان للعقارات",
    agent_photo_url: null,
    initials: "ND",
    phone: "+49 176 63262176",
    email: "info@nashwan-immobilien.de",
    address: "Rhein-Neckar-Kreis & Surrounding",
    description: "General Office Team Coverage",
    description_de: "Allgemeine Betreuung durch unser Büroteam",
    sort_order: 99,
    is_active: true,
  },
];

function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "NI";
  return parts
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("");
}

export function LocalContactSection() {
  const { t, pick, tr, isRtl } = useLanguage();
  const [contacts, setContacts] = useState<LocalContactItem[]>(FALLBACK_CONTACTS);
  const [selectedArea, setSelectedArea] = useState<string>("");
  const [imgErrorId, setImgErrorId] = useState<number | null>(null);

  useEffect(() => {
    cmsApi.getLocalContacts().then((rows) => {
      if (rows && rows.length > 0) {
        setContacts(rows);
      }
    });
  }, []);

  const currentContact = selectedArea
    ? contacts.find((c) => c.area_name === selectedArea) || null
    : null;

  const rawPhotoUrl = currentContact?.agent_photo_url || currentContact?.agent_photo;
  const normalizedPhotoUrl = normalizeMediaUrl(rawPhotoUrl);
  const photoUrl =
    normalizedPhotoUrl && currentContact && imgErrorId !== currentContact.id
      ? normalizedPhotoUrl
      : null;

  const displayAreaName = currentContact
    ? pick(currentContact.area_name, currentContact.area_name_ar, currentContact.area_name_de)
    : "";
  const displayAgentName = currentContact
    ? pick(currentContact.agent_name, currentContact.agent_name_ar, currentContact.agent_name_de)
    : "";
  const displayAgentRole = currentContact
    ? pick(currentContact.agent_role, currentContact.agent_role_ar, currentContact.agent_role_de)
    : "";
  const initials = currentContact
    ? currentContact.initials || computeInitials(currentContact.agent_name)
    : "ND";

  return (
    <section className="mb-24 space-y-10">
      {/* Top Heading Row — exact Figma proportions */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-3">
          <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#D10101] block">
            {t("local_contact.badge")}
          </span>
          <h2
            className="text-4xl sm:text-5xl lg:text-[52px] font-bold text-[#1C1C1C] tracking-[-0.03em] leading-[1.05]"
            style={{ fontFamily: "var(--font-manrope)" }}
          >
            {t("local_contact.title")}
          </h2>
        </div>

        <p className="text-sm sm:text-[15px] text-[#6E6B68] max-w-[360px] leading-[1.6] lg:pb-1">
          {t("local_contact.subtitle")}
        </p>
      </div>

      {/* Bottom Two-Card Composition */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Card: Area Dropdown Selector */}
        <div className="lg:col-span-4 bg-white rounded-[24px] p-6 sm:p-7 border border-[#EFECE8] shadow-[0_2px_14px_rgba(0,0,0,0.03)] space-y-3.5">
          <label
            htmlFor="local-contact-area-select"
            className="text-xs sm:text-[13px] font-bold text-[#1C1C1C] block"
          >
            {t("local_contact.select_label")}
          </label>

          <div className="relative">
            <MapPin
              size={17}
              strokeWidth={1.8}
              className={`absolute ${isRtl ? "right-4" : "left-4"} top-1/2 -translate-y-1/2 text-[#5A5855] pointer-events-none`}
            />
            <select
              id="local-contact-area-select"
              value={selectedArea}
              onChange={(e) => {
                setSelectedArea(e.target.value);
                setImgErrorId(null);
              }}
              className={`w-full h-12 ${isRtl ? "pr-11 pl-10" : "pl-11 pr-10"} rounded-xl border border-[#E5E3E0] bg-white text-sm appearance-none focus:outline-none focus:border-[#D10101] cursor-pointer transition-colors ${
                selectedArea ? "font-medium text-[#1C1C1C]" : "font-normal text-[#8E8B85]"
              }`}
            >
              <option value="">{t("local_contact.choose_placeholder")}</option>
              {contacts.map((c) => (
                <option key={c.id + "-" + c.area_name} value={c.area_name} className="text-[#1C1C1C]">
                  {pick(c.area_name, c.area_name_ar, c.area_name_de)}
                </option>
              ))}
            </select>
            <ChevronDown
              size={17}
              strokeWidth={1.8}
              className={`absolute ${isRtl ? "left-4" : "right-4"} top-1/2 -translate-y-1/2 text-[#5A5855] pointer-events-none`}
            />
          </div>

          <p className="text-xs text-[#6E6B68] leading-[1.55] pt-0.5">
            {t("local_contact.helper")}
          </p>
        </div>

        {/* Right Card: Empty State (before selection) OR Contact Card (after selection) */}
        <div className="lg:col-span-8 bg-white rounded-[24px] p-7 sm:p-9 border border-[#EFECE8] shadow-[0_2px_14px_rgba(0,0,0,0.03)] min-h-[340px] flex flex-col justify-center">
          {!currentContact ? (
            /* Exact Figma Empty State */
            <div className="py-10 px-4 flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#FFF1F1] text-[#D10101] flex items-center justify-center">
                <MapPin size={20} strokeWidth={1.9} />
              </div>
              <div className="space-y-2">
                <h3
                  className="text-2xl sm:text-[26px] font-semibold text-[#1C1C1C] tracking-[-0.02em]"
                  style={{ fontFamily: "var(--font-manrope)" }}
                >
                  {t("local_contact.empty_title")}
                </h3>
                <p className="text-sm text-[#6E6B68] max-w-md mx-auto">
                  {t("local_contact.empty_sub")}
                </p>
              </div>
            </div>
          ) : (
            /* Exact Figma Selected Contact Card */
            <div className="flex flex-col sm:flex-row gap-7 sm:gap-9 items-center sm:items-stretch">
              {/* Representative Portrait Box */}
              <div className="w-full sm:w-[235px] h-[255px] sm:h-[275px] rounded-[20px] bg-[#FFF1F1] overflow-hidden flex items-center justify-center shrink-0">
                {photoUrl ? (
                  <img
                    src={photoUrl}
                    alt={displayAgentName}
                    onError={() => setImgErrorId(currentContact.id)}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <span
                    className="text-[56px] font-semibold text-[#D10101] tracking-tight select-none"
                    style={{ fontFamily: "var(--font-manrope)" }}
                  >
                    {initials}
                  </span>
                )}
              </div>

              {/* Representative Details Column */}
              <div className="flex-1 min-w-0 w-full flex flex-col justify-between py-1 space-y-5">
                <div className="space-y-1.5 pb-5 border-b border-[#EFECE8]">
                  <span className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#D10101] block">
                    {t("local_contact.your_contact_for")} {displayAreaName.toUpperCase()}
                  </span>
                  <h3
                    className="text-2xl sm:text-[28px] font-semibold text-[#1C1C1C] tracking-[-0.02em] leading-tight"
                    style={{ fontFamily: "var(--font-manrope)" }}
                  >
                    {displayAgentName}
                  </h3>
                  <p className="text-sm text-[#6E6B68] pt-0.5">
                    {displayAgentRole}
                  </p>
                </div>

                {/* Phone & Email Rows */}
                <div className="space-y-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-full bg-[#FFF1F1] text-[#D10101] flex items-center justify-center shrink-0">
                      <Phone size={16} strokeWidth={1.9} />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#8E8B85] block">
                        {t("local_contact.office_phone")}
                      </span>
                      <a
                        href={`tel:${currentContact.phone.replace(/\s+/g, "")}`}
                        dir="ltr"
                        className="text-sm sm:text-[15px] font-medium text-[#1C1C1C] underline underline-offset-4 hover:text-[#D10101] transition-colors inline-block"
                      >
                        {currentContact.phone}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-full bg-[#FFF1F1] text-[#D10101] flex items-center justify-center shrink-0">
                      <Mail size={16} strokeWidth={1.9} />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#8E8B85] block">
                        {t("local_contact.office_email")}
                      </span>
                      <a
                        href={`mailto:${currentContact.email}`}
                        dir="ltr"
                        className="text-sm sm:text-[15px] font-medium text-[#1C1C1C] underline underline-offset-4 hover:text-[#D10101] transition-colors break-all inline-block"
                      >
                        {currentContact.email}
                      </a>
                    </div>
                  </div>
                </div>

                {/* Action Pill Buttons */}
                <div className="pt-1 flex flex-wrap items-center gap-3">
                  <a
                    href={`tel:${currentContact.phone.replace(/\s+/g, "")}`}
                    className="h-11 px-6 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-xs sm:text-[13px] font-semibold inline-flex items-center gap-2 transition-all active:scale-95"
                  >
                    <span>{t("local_contact.call_btn")}</span>
                    <Phone size={14} strokeWidth={2} />
                  </a>
                  <a
                    href={`mailto:${currentContact.email}?subject=${encodeURIComponent(
                      tr(
                        `Immobilienanfrage — ${displayAreaName}`,
                        `Property Inquiry — ${displayAreaName}`,
                        `استفسار عقاري — ${displayAreaName}`
                      )
                    )}`}
                    className="h-11 px-6 rounded-full border border-[#1C1C1C] hover:bg-[#1C1C1C] hover:text-white text-[#1C1C1C] text-xs sm:text-[13px] font-semibold inline-flex items-center gap-2 transition-all active:scale-95"
                  >
                    <span>{t("local_contact.email_btn")}</span>
                    <Mail size={14} strokeWidth={2} />
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
