"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/ui/Logo";
import { authApi } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import { sanitizePhoneInput, isValidPhone, isValidEmail } from "@/lib/validation";
import { Mail, Lock, ArrowRight, User, Phone, AlertCircle, CheckCircle2, Globe } from "lucide-react";

export default function SignInPage() {
  const router = useRouter();
  const { lang, toggleLang, t } = useLanguage();
  const isAr = lang === "ar";
  const [mode, setMode] = useState<"signin" | "register">("signin");

  // Sign In state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Register state
  const [name, setName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regPasswordConfirm, setRegPasswordConfirm] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && localStorage.getItem("nashwan_token")) {
      router.replace("/account/overview");
    }
  }, [router]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!isValidEmail(email)) {
      setError(isAr ? "يرجى إدخال عنوان بريد إلكتروني صحيح." : "Please enter a valid email address.");
      return;
    }
    setLoading(true);
    try {
      await authApi.login(email.trim(), password);
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("nashwan-auth-change"));
        window.location.href = "/account/overview";
        return;
      }
      router.push("/account/overview");
    } catch (err: any) {
      setError(err?.message || "Invalid email or password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!isValidEmail(regEmail)) {
      setError(isAr ? "يرجى إدخال عنوان بريد إلكتروني صحيح." : "Please enter a valid email address.");
      return;
    }
    if (phone.trim() && !isValidPhone(phone)) {
      setError(
        isAr
          ? "يرجى إدخال رقم هاتف صحيح بالأرقام فقط (7 إلى 18 رقماً)."
          : "Please enter a valid phone number (digits only, 7–18 digits)."
      );
      return;
    }
    if (regPassword.length < 8) {
      setError(isAr ? "كلمة المرور يجب أن تكون 8 أحرف على الأقل." : "Password must be at least 8 characters.");
      return;
    }
    if (regPassword !== regPasswordConfirm) {
      setError(isAr ? "كلمتا المرور غير متطابقتين." : "Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      await authApi.register({
        name: name.trim(),
        email: regEmail.trim(),
        phone: phone.trim() || undefined,
        password: regPassword,
        password_confirmation: regPasswordConfirm,
      });
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("nashwan-auth-change"));
        window.location.href = "/account/overview";
        return;
      }
      router.push("/account/overview");
    } catch (err: any) {
      setError(err?.message || "Could not create account. Please check your details.");
    } finally {
      setLoading(false);
    }
  };

  const fillDemoCredentials = () => {
    setMode("signin");
    setEmail("name@example.com");
    setPassword("password123");
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#F8F7F5] flex flex-col justify-center items-center px-4 sm:px-6 py-12 selection:bg-[#D10101] selection:text-white relative">
      {/* Language Switcher Top Corner */}
      <button
        type="button"
        onClick={toggleLang}
        className="absolute top-6 end-6 flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#E5E3E0] hover:border-[#D10101] hover:text-[#D10101] text-xs font-bold text-[#1C1C1C] shadow-xs transition-colors cursor-pointer"
      >
        <Globe size={14} />
        <span>{isAr ? "English" : "العربية"}</span>
      </button>

      {/* Brand Logo */}
      <div className="mb-8">
        <Link href="/">
          <Logo variant="light" width={200} height={50} />
        </Link>
      </div>

      {/* Auth Card */}
      <div className="w-full max-w-md bg-white rounded-3xl border border-[#E5E3E0] shadow-xl p-8 sm:p-10 space-y-6">
        <div className="text-center space-y-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#D10101]">
            {isAr ? "بوابة العملاء" : "CLIENT PORTAL"}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C]">
            {mode === "signin"
              ? isAr ? "تسجيل الدخول إلى حسابك" : "Sign in to your account"
              : isAr ? "إنشاء حساب جديد" : "Create your account"}
          </h1>
          <p className="text-xs text-[#6E6B68]">
            {mode === "signin"
              ? isAr
                ? "استعرض ملفات العقارات (Exposés) وتقارير التقييم ومواعيد المعاينة."
                : "Access your exposés, valuation reports, and viewing appointments."
              : isAr
                ? "سجّل الآن لمتابعة طلبات العقارات والتقييمات ومواعيد المعاينة."
                : "Register to track your property requests, valuations, and viewings."}
          </p>
        </div>

        {/* Mode Tabs */}
        <div className="grid grid-cols-2 p-1 rounded-full bg-[#F8F7F5] border border-[#E5E3E0]">
          <button
            type="button"
            onClick={() => {
              setMode("signin");
              setError(null);
            }}
            className={`py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
              mode === "signin"
                ? "bg-white text-[#1C1C1C] shadow-xs"
                : "text-[#6E6B68] hover:text-[#1C1C1C]"
            }`}
          >
            {t("auth.signin_tab")}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError(null);
            }}
            className={`py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
              mode === "register"
                ? "bg-white text-[#1C1C1C] shadow-xs"
                : "text-[#6E6B68] hover:text-[#1C1C1C]"
            }`}
          >
            {t("auth.register_tab")}
          </button>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-[#FFF1F1] border border-[#D10101]/30 text-xs text-[#D10101] flex items-start gap-2">
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {mode === "signin" ? (
          <>
            {/* Demo helper */}
            <div className="p-3 rounded-xl bg-[#DCFCE7]/50 border border-[#16A34A]/30 text-xs text-[#16A34A] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={15} />
                <span className="font-semibold">
                  {isAr ? "حساب عميل تجريبي متاح" : "Demo client account available"}
                </span>
              </div>
              <button
                type="button"
                onClick={fillDemoCredentials}
                className="text-[11px] font-bold underline cursor-pointer shrink-0"
              >
                {isAr ? "تعبئة تلقائية" : "Fill Demo"}
              </button>
            </div>

            <form onSubmit={handleSignIn} noValidate className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#1C1C1C]">{t("auth.email")}</label>
                <div className="relative">
                  <Mail size={16} className="absolute start-3.5 top-1/2 -translate-y-1/2 text-[#8E8B85]" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full ps-9 pe-4 py-3 bg-[#F8F7F5] border border-[#E5E3E0] rounded-xl text-xs text-[#1C1C1C] focus:outline-none focus:border-[#D10101] transition-colors"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-[#1C1C1C]">{t("auth.password")}</label>
                </div>
                <div className="relative">
                  <Lock size={16} className="absolute start-3.5 top-1/2 -translate-y-1/2 text-[#8E8B85]" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={isAr ? "أدخل كلمة المرور" : "Enter your password"}
                    className="w-full ps-9 pe-4 py-3 bg-[#F8F7F5] border border-[#E5E3E0] rounded-xl text-xs text-[#1C1C1C] focus:outline-none focus:border-[#D10101] transition-colors"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 rounded-full bg-[#D10101] hover:bg-[#B50000] disabled:opacity-60 text-white text-sm font-bold shadow-md transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2 mt-4"
              >
                <span>
                  {loading
                    ? isAr ? "جاري تسجيل الدخول..." : "Signing in..."
                    : isAr ? "تسجيل الدخول إلى بوابة العملاء" : "Sign in to Client Portal"}
                </span>
                <ArrowRight size={16} className={isAr ? "rotate-180" : ""} />
              </button>
            </form>
          </>
        ) : (
          <form onSubmit={handleRegister} noValidate className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#1C1C1C]">
                {isAr ? "الاسم الكامل *" : "Full Name *"}
              </label>
              <div className="relative">
                <User size={16} className="absolute start-3.5 top-1/2 -translate-y-1/2 text-[#8E8B85]" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={isAr ? "الاسم الكامل" : "Your full name"}
                  className="w-full ps-9 pe-4 py-3 bg-[#F8F7F5] border border-[#E5E3E0] rounded-xl text-xs text-[#1C1C1C] focus:outline-none focus:border-[#D10101] transition-colors"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#1C1C1C]">
                {isAr ? "البريد الإلكتروني *" : "Email address *"}
              </label>
              <div className="relative">
                <Mail size={16} className="absolute start-3.5 top-1/2 -translate-y-1/2 text-[#8E8B85]" />
                <input
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="w-full ps-9 pe-4 py-3 bg-[#F8F7F5] border border-[#E5E3E0] rounded-xl text-xs text-[#1C1C1C] focus:outline-none focus:border-[#D10101] transition-colors"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#1C1C1C]">
                {isAr ? "رقم الهاتف (اختياري)" : "Phone (optional)"}
              </label>
              <div className="relative">
                <Phone size={16} className="absolute start-3.5 top-1/2 -translate-y-1/2 text-[#8E8B85]" />
                <input
                  type="tel"
                  inputMode="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(sanitizePhoneInput(e.target.value))}
                  placeholder="+49 176 ..."
                  className="w-full ps-9 pe-4 py-3 bg-[#F8F7F5] border border-[#E5E3E0] rounded-xl text-xs text-[#1C1C1C] focus:outline-none focus:border-[#D10101] transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#1C1C1C]">
                {isAr ? "كلمة المرور (8 أحرف على الأقل) *" : "Password (min 8 chars) *"}
              </label>
              <div className="relative">
                <Lock size={16} className="absolute start-3.5 top-1/2 -translate-y-1/2 text-[#8E8B85]" />
                <input
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder={isAr ? "8 أحرف على الأقل" : "At least 8 characters"}
                  className="w-full ps-9 pe-4 py-3 bg-[#F8F7F5] border border-[#E5E3E0] rounded-xl text-xs text-[#1C1C1C] focus:outline-none focus:border-[#D10101] transition-colors"
                  required
                  minLength={8}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#1C1C1C]">
                {isAr ? "تأكيد كلمة المرور *" : "Confirm Password *"}
              </label>
              <div className="relative">
                <Lock size={16} className="absolute start-3.5 top-1/2 -translate-y-1/2 text-[#8E8B85]" />
                <input
                  type="password"
                  value={regPasswordConfirm}
                  onChange={(e) => setRegPasswordConfirm(e.target.value)}
                  placeholder={isAr ? "أعد كتابة كلمة المرور" : "Repeat your password"}
                  className="w-full ps-9 pe-4 py-3 bg-[#F8F7F5] border border-[#E5E3E0] rounded-xl text-xs text-[#1C1C1C] focus:outline-none focus:border-[#D10101] transition-colors"
                  required
                  minLength={8}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-full bg-[#D10101] hover:bg-[#B50000] disabled:opacity-60 text-white text-sm font-bold shadow-md transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2 mt-4"
            >
              <span>
                {loading
                  ? isAr ? "جاري إنشاء الحساب..." : "Creating account..."
                  : t("auth.register_tab")}
              </span>
              <ArrowRight size={16} className={isAr ? "rotate-180" : ""} />
            </button>
          </form>
        )}

        <div className="text-center pt-2 border-t border-[#E5E3E0]">
          <p className="text-xs text-[#8E8B85]">
            {isAr ? "تحتاج مساعدة؟ " : "Need help? "}
            <Link href="/contact" className="text-[#D10101] font-semibold hover:underline">
              {isAr ? "تواصل مع مكتبنا" : "Contact our office"}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
