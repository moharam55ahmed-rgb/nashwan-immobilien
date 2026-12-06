"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { PortalLayout } from "@/components/portal/PortalLayout";
import { authApi, portalApi } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import { sanitizePhoneInput, isValidPhone, isValidEmail } from "@/lib/validation";
import { CheckCircle2, User, Mail, Phone, Save, AlertCircle } from "lucide-react";

export default function AccountSettingsPage() {
  const { tr } = useLanguage();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem("nashwan_user");
        if (raw) {
          const u = JSON.parse(raw);
          setName(u.name || "");
          setEmail(u.email || "");
          setPhone(u.phone || "");
        }
      } catch {}
    }
    authApi
      .getMe()
      .then((me) => {
        if (me) {
          setName(me.name || "");
          setEmail(me.email || "");
          setPhone(me.phone || "");
        }
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!isValidEmail(email)) {
      setError(
        tr(
          "Bitte geben Sie eine gültige E-Mail-Adresse ein.",
          "Please enter a valid email address.",
          "يرجى إدخال عنوان بريد إلكتروني صحيح."
        )
      );
      return;
    }
    if (phone.trim() && !isValidPhone(phone)) {
      setError(
        tr(
          "Bitte geben Sie eine gültige Telefonnummer ein (nur Ziffern, 7–18 Stellen).",
          "Please enter a valid phone number (digits only, 7–18 digits).",
          "يرجى إدخال رقم هاتف صحيح بالأرقام فقط (7 إلى 18 رقماً)."
        )
      );
      return;
    }
    setSaving(true);
    try {
      const res: any = await portalApi.updateProfile({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
      });
      if (typeof window !== "undefined") {
        const current = JSON.parse(localStorage.getItem("nashwan_user") || "{}");
        localStorage.setItem(
          "nashwan_user",
          JSON.stringify({ ...current, ...(res?.user || { name, email, phone }) })
        );
        window.dispatchEvent(new Event("nashwan-auth-change"));
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      setError(
        err?.message ||
          tr(
            "Profiländerungen konnten nicht gespeichert werden.",
            "Could not save profile changes.",
            "تعذّر حفظ تغييرات الملف الشخصي."
          )
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <PortalLayout activeTab="settings">
      <div className="space-y-8 max-w-3xl">
        {/* Breadcrumbs */}
        <div className="text-xs font-medium text-[#8E8B85] flex items-center gap-2">
          <Link href="/account/property-requests" className="hover:text-[#1C1C1C]">
            {tr("Kundenportal", "Client Portal", "بوابة العملاء")}
          </Link>
          <span>&gt;</span>
          <span className="text-[#1C1C1C] font-semibold">
            {tr("Kontoeinstellungen", "Account Settings", "إعدادات الحساب")}
          </span>
        </div>

        {/* Header */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] tracking-tight">
            {tr("Kontoeinstellungen", "Account Settings", "إعدادات الحساب")}
          </h1>
          <p className="text-sm text-[#6E6B68] mt-1">
            {tr(
              "Verwalten Sie Ihr persönliches Profil, E-Mail-Benachrichtigungen und Kontakteinstellungen.",
              "Manage your personal profile, email notifications, and contact preferences.",
              "إدارة ملفك الشخصي، إشعارات البريد الإلكتروني، وتفضيلات التواصل."
            )}
          </p>
        </div>

        {saved && (
          <div className="p-4 rounded-xl bg-[#DCFCE7] border border-[#16A34A]/30 text-[#16A34A] text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 size={16} />
            <span>
              {tr(
                "Ihre Kontoeinstellungen wurden erfolgreich aktualisiert.",
                "Your account settings have been updated successfully.",
                "تم تحديث إعدادات حسابك بنجاح."
              )}
            </span>
          </div>
        )}
        {error && (
          <div className="p-4 rounded-xl bg-[#FFF1F1] border border-[#D10101]/30 text-[#D10101] text-xs font-semibold flex items-center gap-2">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {/* Form Card */}
        <form onSubmit={handleSave} noValidate className="p-6 sm:p-8 rounded-2xl bg-white border border-[#E5E3E0] space-y-6 shadow-sm">
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-[#1C1C1C]">
              {tr("Persönliche Daten", "Personal Information", "المعلومات الشخصية")}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#1C1C1C]">
                  {tr("Vollständiger Name", "Full Name", "الاسم الكامل")}
                </label>
                <div className="relative">
                  <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8E8B85]" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 bg-[#F8F7F5] border border-[#E5E3E0] rounded-xl text-xs text-[#1C1C1C] focus:outline-none focus:border-[#1C1C1C]"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#1C1C1C]">
                  {tr("E-Mail-Adresse", "Email Address", "البريد الإلكتروني")}
                </label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8E8B85]" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 bg-[#F8F7F5] border border-[#E5E3E0] rounded-xl text-xs text-[#1C1C1C] focus:outline-none focus:border-[#1C1C1C]"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1.5 pt-1">
              <label className="text-xs font-semibold text-[#1C1C1C]">
                {tr("Telefonnummer", "Phone Number", "رقم الهاتف")}
              </label>
              <div className="relative sm:w-1/2">
                <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8E8B85]" />
                <input
                  type="tel"
                  inputMode="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(sanitizePhoneInput(e.target.value))}
                  className="w-full pl-9 pr-4 py-2.5 bg-[#F8F7F5] border border-[#E5E3E0] rounded-xl text-xs text-[#1C1C1C] focus:outline-none focus:border-[#1C1C1C]"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E5E3E0]/70 flex items-center justify-between">
            <span className="text-xs text-[#8E8B85]">
              {tr(
                "Alle Änderungen werden in Ihrem Profil gespeichert",
                "All changes are saved to your profile",
                "يتم حفظ جميع التغييرات في ملفك الشخصي"
              )}
            </span>
            <button
              type="submit"
              disabled={saving}
              className="px-6 h-11 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-xs font-bold transition-all shadow-sm active:scale-95 flex items-center gap-2 cursor-pointer"
            >
              <Save size={14} />
              <span>
                {saving
                  ? tr("Wird gespeichert...", "Saving...", "جارٍ الحفظ...")
                  : tr("Änderungen speichern", "Save Changes", "حفظ التغييرات")}
              </span>
            </button>
          </div>
        </form>
      </div>
    </PortalLayout>
  );
}
