"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authApi, UserProfile } from "@/lib/api";
import {
  Bell,
  CheckCircle2,
  ChevronDown,
  LayoutGrid,
  Search,
  Home,
  SlidersHorizontal,
  FileText,
  Calendar,
  Folder,
  Settings,
  LogOut,
  Phone,
  Mail,
  Menu,
  X,
  Globe,
  ArrowLeft,
} from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { useLanguage } from "@/context/LanguageContext";

interface PortalLayoutProps {
  children: React.ReactNode;
  activeTab?:
    | "overview"
    | "search-requests"
    | "property-requests"
    | "valuation-requests"
    | "exposes"
    | "appointments"
    | "documents"
    | "settings";
}

let cachedPortalUser: UserProfile | null = null;
let hasVerifiedSession = false;

export function PortalLayout({ children, activeTab }: PortalLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { lang, toggleLang, t } = useLanguage();
  const isAr = lang === "ar";
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(cachedPortalUser);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const token = localStorage.getItem("nashwan_token");
    if (!token) {
      cachedPortalUser = null;
      hasVerifiedSession = false;
      window.location.href = "/auth/signin";
      return;
    }
    if (!cachedPortalUser) {
      try {
        const saved = localStorage.getItem("nashwan_user");
        if (saved) {
          cachedPortalUser = JSON.parse(saved);
          setUser(cachedPortalUser);
        }
      } catch {
        // ignore parse error
      }
    }
    if (!hasVerifiedSession) {
      hasVerifiedSession = true;
      authApi
        .getMe()
        .then((me) => {
          if (me && me.id) {
            cachedPortalUser = me;
            setUser(me);
            localStorage.setItem("nashwan_user", JSON.stringify(me));
          }
        })
        .catch((err: any) => {
          // Only sign out if the backend explicitly says Unauthenticated (401)
          const msg = String(err?.message || "").toLowerCase();
          if (msg.includes("unauthenticated") || msg.includes("401")) {
            cachedPortalUser = null;
            hasVerifiedSession = false;
            localStorage.removeItem("nashwan_token");
            localStorage.removeItem("nashwan_user");
            window.dispatchEvent(new Event("nashwan-auth-change"));
            window.location.href = "/auth/signin";
          } else {
            hasVerifiedSession = false;
          }
        });
    }
  }, [router]);

  const handleSignOut = async () => {
    cachedPortalUser = null;
    hasVerifiedSession = false;
    try {
      await authApi.logout();
    } catch {
      if (typeof window !== "undefined") {
        localStorage.removeItem("nashwan_token");
        localStorage.removeItem("nashwan_user");
      }
    }
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("nashwan-auth-change"));
      window.location.href = "/auth/signin";
      return;
    }
    router.replace("/auth/signin");
  };

  const displayName = user?.name || "Client";
  const displayEmail = user?.email || "";
  const displayInitials =
    user?.avatar_initials ||
    displayName
      .split(" ")
      .map((w) => w[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) ||
    "CL";

  // Determine current active tab from prop or pathname
  const currentTab =
    activeTab ||
    (pathname.includes("/valuation-requests")
      ? "valuation-requests"
      : pathname.includes("/exposes")
      ? "exposes"
      : pathname.includes("/appointments")
      ? "appointments"
      : pathname.includes("/search-requests")
      ? "search-requests"
      : pathname.includes("/documents")
      ? "documents"
      : pathname.includes("/settings")
      ? "settings"
      : pathname.includes("/overview")
      ? "overview"
      : "property-requests");

  const navItems = [
    {
      id: "overview",
      label: t("portal.overview"),
      href: "/account/overview",
      icon: LayoutGrid,
    },
    {
      id: "search-requests",
      label: t("portal.search_requests"),
      href: "/account/search-requests",
      icon: Search,
    },
    {
      id: "property-requests",
      label: t("portal.property_requests"),
      href: "/account/property-requests",
      icon: Home,
    },
    {
      id: "valuation-requests",
      label: t("portal.valuations"),
      href: "/account/valuation-requests",
      icon: SlidersHorizontal,
    },
    {
      id: "exposes",
      label: t("portal.exposes"),
      href: "/account/exposes",
      icon: FileText,
    },
    {
      id: "appointments",
      label: t("portal.appointments"),
      href: "/account/appointments",
      icon: Calendar,
    },
    {
      id: "documents",
      label: t("portal.documents"),
      href: "/account/documents",
      icon: Folder,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8F7F5] text-[#1C1C1C] flex flex-col selection:bg-[#D10101] selection:text-white">
      {/* Top Client Portal Bar (Image 1, 2, 3, 4, 6, 7, 8, 9) */}
      <header className="h-20 bg-white border-b border-[#E5E3E0] px-4 sm:px-8 lg:px-10 flex items-center justify-between sticky top-0 z-40">
        {/* Left: Logo & Greeting */}
        <div className="flex items-center gap-6 lg:gap-8">
          <Link href="/" className="shrink-0">
            <Logo variant="light" width={170} height={42} />
          </Link>
          <div className="hidden md:block ps-6 border-s border-[#E5E3E0]">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#8E8B85] block">
              {isAr ? "بوابة العملاء" : "CLIENT PORTAL"}
            </span>
            <h2 className="text-base lg:text-lg font-bold text-[#1C1C1C]">
              {isAr ? `أهلاً بك، ${displayName}` : `Welcome back, ${displayName}`}
            </h2>
          </div>
        </div>

        {/* Right: Back to Website, Language Toggle, Verified Badge, Notifications, User Profile */}
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Back to Website Button */}
          <Link
            href="/"
            className="flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full border border-[#E5E3E0] hover:border-[#1C1C1C] bg-white hover:bg-[#1C1C1C] text-[#1C1C1C] hover:text-white text-xs font-bold transition-colors"
            title={isAr ? "العودة للموقع الرئيسي" : "Back to Website"}
          >
            <ArrowLeft size={14} className={isAr ? "rotate-180" : ""} />
            <span className="hidden sm:inline">{isAr ? "العودة للرئيسية" : "Back to Website"}</span>
          </Link>

          {/* Language Switcher */}
          <button
            type="button"
            onClick={toggleLang}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#E5E3E0] hover:border-[#D10101] hover:text-[#D10101] bg-[#F8F7F5] text-[#1C1C1C] text-xs font-bold transition-colors cursor-pointer"
            title={isAr ? "Switch to English" : "التحويل للعربية"}
          >
            <Globe size={14} />
            <span>{isAr ? "EN" : "العربية"}</span>
          </button>

          {/* Email Verified Badge */}
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#16A34A]/30 bg-[#DCFCE7]/40 text-[#16A34A] text-xs font-semibold">
            <CheckCircle2 size={14} />
            <span>{isAr ? "البريد موثّق" : "Email verified"}</span>
          </div>

          {/* Notifications Button */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setIsNotificationsOpen(!isNotificationsOpen);
                setIsProfileOpen(false);
              }}
              className="w-10 h-10 rounded-full border border-[#E5E3E0] hover:bg-[#F8F7F5] flex items-center justify-center relative text-[#6E6B68] transition-colors cursor-pointer"
              aria-label="Notifications"
            >
              <Bell size={18} />
              <span className="w-2.5 h-2.5 rounded-full bg-[#D10101] absolute top-2 right-2 ring-2 ring-white" />
            </button>

            {/* Notifications Dropdown */}
            {isNotificationsOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-white border border-[#E5E3E0] rounded-2xl shadow-xl p-4 z-50 text-xs">
                <div className="flex items-center justify-between pb-3 border-b border-[#E5E3E0]">
                  <span className="font-bold text-sm text-[#1C1C1C]">Notifications</span>
                  <span className="text-[11px] text-[#D10101] font-semibold cursor-pointer">Mark all read</span>
                </div>
                <div className="divide-y divide-[#E5E3E0]/60 max-h-64 overflow-y-auto pt-2">
                  <div className="py-2.5 flex flex-col gap-1">
                    <span className="font-semibold text-[#1C1C1C]">Valuation Report Ready</span>
                    <span className="text-neutral-500 text-[11px]">Report for REF-0003 is available to download.</span>
                    <span className="text-neutral-400 text-[10px]">2 hours ago</span>
                  </div>
                  <div className="py-2.5 flex flex-col gap-1">
                    <span className="font-semibold text-[#1C1C1C]">Exposé Unlocked</span>
                    <span className="text-neutral-500 text-[11px]">Property Title B exposé is now available.</span>
                    <span className="text-neutral-400 text-[10px]">Yesterday</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* User Profile Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setIsProfileOpen(!isProfileOpen);
                setIsNotificationsOpen(false);
              }}
              className="flex items-center gap-2.5 sm:gap-3 pl-1 sm:pl-2 sm:border-l sm:border-[#E5E3E0] cursor-pointer"
            >
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#FEE2E2] text-[#B91C1C] font-bold text-xs sm:text-sm flex items-center justify-center">
                {displayInitials}
              </div>
              <div className="hidden sm:block text-left text-xs">
                <span className="font-bold text-[#1C1C1C] block">{displayName}</span>
                <span className="text-[#8E8B85]">{displayEmail}</span>
              </div>
              <ChevronDown size={14} className="text-[#8E8B85]" />
            </button>

            {/* Profile Dropdown */}
            {isProfileOpen && (
              <div className="absolute end-0 mt-2 w-56 bg-white border border-[#E5E3E0] rounded-2xl shadow-xl p-2 z-50 text-xs flex flex-col gap-1">
                <div className="px-3 py-2 border-b border-[#E5E3E0]/60">
                  <span className="font-bold text-[#1C1C1C] block">{displayName}</span>
                  <span className="text-neutral-400 text-[11px]">{displayEmail}</span>
                </div>
                <Link
                  href="/account/settings"
                  className="px-3 py-2 rounded-xl hover:bg-[#F8F7F5] flex items-center gap-2.5 text-[#1C1C1C] font-medium"
                >
                  <Settings size={15} className="text-[#6E6B68]" />
                  <span>{t("portal.settings")}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full text-start px-3 py-2 rounded-xl hover:bg-[#FFF1F1] text-[#D10101] flex items-center gap-2.5 font-medium cursor-pointer"
                >
                  <LogOut size={15} />
                  <span>{t("portal.sign_out")}</span>
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 text-[#6E6B68] hover:text-[#1C1C1C]"
            aria-label="Toggle Menu"
          >
            {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>

      {/* Main Container: Sidebar + Content */}
      <div className="flex-1 flex flex-col md:flex-row max-w-[1536px] w-full mx-auto">
        {/* Left Sidebar */}
        <aside
          className={`w-full md:w-64 bg-white border-e border-[#E5E3E0] p-6 space-y-6 shrink-0 ${
            isMobileMenuOpen ? "block" : "hidden md:block"
          }`}
        >
          {/* Prominent Back to Website Button in Sidebar */}
          <Link
            href="/"
            onClick={() => setIsMobileMenuOpen(false)}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#1C1C1C] hover:bg-[#D10101] text-white text-xs font-bold transition-colors shadow-xs"
          >
            <ArrowLeft size={14} className={isAr ? "rotate-180" : ""} />
            <span>{isAr ? "العودة للموقع الرئيسي" : "Back to Website"}</span>
          </Link>

          {/* Main Menu */}
          <div className="space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#8E8B85] px-3 block">
              {isAr ? "القائمة الرئيسية" : "MAIN MENU"}
            </span>
            <nav className="space-y-1 text-sm font-medium">
              {navItems.map((item) => {
                const isActive = currentTab === item.id;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-colors ${
                      isActive
                        ? "bg-[#FFF1F1] text-[#D10101] font-semibold"
                        : "text-[#6E6B68] hover:text-[#1C1C1C] hover:bg-[#F8F7F5]"
                    }`}
                  >
                    <Icon size={18} className={isActive ? "text-[#D10101]" : "text-[#8E8B85]"} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Account Menu */}
          <div className="space-y-2 pt-4 border-t border-[#E5E3E0]">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#8E8B85] px-3 block">
              {isAr ? "الحساب" : "ACCOUNT"}
            </span>
            <nav className="space-y-1 text-sm font-medium">
              <Link
                href="/account/settings"
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-colors ${
                  currentTab === "settings"
                    ? "bg-[#FFF1F1] text-[#D10101] font-semibold"
                    : "text-[#6E6B68] hover:text-[#1C1C1C] hover:bg-[#F8F7F5]"
                }`}
              >
                <Settings size={18} className={currentTab === "settings" ? "text-[#D10101]" : "text-[#8E8B85]"} />
                <span>{t("portal.settings")}</span>
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full text-start flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[#6E6B68] hover:text-[#D10101] hover:bg-[#FFF1F1] transition-colors cursor-pointer"
              >
                <LogOut size={18} className="text-[#8E8B85]" />
                <span>{t("portal.sign_out")}</span>
              </button>
            </nav>
          </div>

          {/* Need Assistance Card (Figma Authenticated) */}
          <div className="p-4 rounded-2xl bg-[#F8F7F5] border border-[#E5E3E0] flex flex-col gap-2.5 text-xs">
            <span className="font-bold text-[#1C1C1C]">{isAr ? "تحتاج مساعدة؟" : "Need assistance?"}</span>
            <a
              href="tel:+4917663262176"
              dir="ltr"
              className="flex items-center gap-2 text-neutral-600 hover:text-[#D10101] transition-colors font-medium"
            >
              <Phone size={14} className="text-[#8E8B85]" />
              <span>+49 176 63262176</span>
            </a>
            <a
              href="mailto:info@nashwan-immobilien.de"
              dir="ltr"
              className="flex items-center gap-2 text-neutral-600 hover:text-[#D10101] transition-colors break-all"
            >
              <Mail size={14} className="text-[#8E8B85]" />
              <span>info@nashwan-immobilien.de</span>
            </a>
          </div>
        </aside>

        {/* Content Viewport */}
        <main className="flex-1 p-6 sm:p-8 lg:p-10 min-w-0">{children}</main>
      </div>
    </div>
  );
}
