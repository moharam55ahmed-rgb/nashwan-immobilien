"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Search,
  ArrowRight,
  Bell,
  CheckCircle2,
  ChevronDown,
  LayoutGrid,
  FileText,
  Calendar,
  Folder,
  Settings,
  LogOut,
  Home,
  SlidersHorizontal,
} from "lucide-react";
import { Logo } from "@/components/ui/Logo";

interface PropertyRequest {
  id: string;
  property: string;
  request: "Sell" | "Rent Out";
  propertyType: string;
  submitted: string;
  latestUpdate: string;
  isNew?: boolean;
}

const SAMPLE_REQUESTS: PropertyRequest[] = [
  {
    id: "1",
    property: "Wiesenweg 12, 68799 Reilingen",
    request: "Sell",
    propertyType: "Land / plot",
    submitted: "10.11.2026",
    latestUpdate: "Request received",
  },
  {
    id: "2",
    property: "Lindenstraße 8, 68766 Hockenheim",
    request: "Sell",
    propertyType: "Single-family house",
    submitted: "03.11.2026",
    latestUpdate: "Property visit arranged",
    isNew: true,
  },
  {
    id: "3",
    property: "Karlsruher Straße 21, 68766 Hockenheim",
    request: "Rent Out",
    propertyType: "Condominium",
    submitted: "21.10.2026",
    latestUpdate: "Document shared",
  },
];

export default function MyPropertyRequestsPage() {
  const [filterType, setFilterType] = useState<"All" | "Sell" | "Rent Out">("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("Newest First");

  const filteredRequests = SAMPLE_REQUESTS.filter((req) => {
    if (filterType !== "All" && req.request !== filterType) return false;
    if (
      searchQuery &&
      !req.property.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !req.propertyType.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-[#F8F7F5] text-[#1C1C1C] flex flex-col selection:bg-[#D10101] selection:text-white">
      {/* Top Client Portal Bar (Image 13) */}
      <header className="h-20 bg-white border-b border-[#E5E3E0] px-6 sm:px-10 flex items-center justify-between sticky top-0 z-40">
        {/* Left: Logo & Greeting */}
        <div className="flex items-center gap-8">
          <Link href="/" className="shrink-0">
            <Logo />
          </Link>
          <div className="hidden md:block pl-6 border-l border-[#E5E3E0]">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#8E8B85] block">
              CLIENT PORTAL
            </span>
            <h2 className="text-lg font-bold text-[#1C1C1C]">
              Welcome back, Marwa Elsodany
            </h2>
          </div>
        </div>

        {/* Right: Verified Badge, Notifications, User Profile */}
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#16A34A]/30 bg-[#DCFCE7]/40 text-[#16A34A] text-xs font-semibold">
            <CheckCircle2 size={14} />
            <span>Email verified</span>
          </div>

          <button
            type="button"
            className="w-10 h-10 rounded-full border border-[#E5E3E0] hover:bg-[#F8F7F5] flex items-center justify-center relative text-[#6E6B68] transition-colors"
          >
            <Bell size={18} />
            <span className="w-2 h-2 rounded-full bg-[#D10101] absolute top-2.5 right-2.5" />
          </button>

          <div className="flex items-center gap-3 pl-2 sm:border-l sm:border-[#E5E3E0]">
            <div className="w-10 h-10 rounded-full bg-[#FEE2E2] text-[#B91C1C] font-bold text-sm flex items-center justify-center">
              ME
            </div>
            <div className="hidden sm:block text-left text-xs">
              <span className="font-bold text-[#1C1C1C] block">Marwa Elsodany</span>
              <span className="text-[#8E8B85]">name@example.com</span>
            </div>
            <ChevronDown size={14} className="text-[#8E8B85]" />
          </div>
        </div>
      </header>

      {/* Main Layout: Sidebar + Content */}
      <div className="flex-1 flex flex-col md:flex-row max-w-[1536px] w-full mx-auto">
        {/* Left Sidebar */}
        <aside className="w-full md:w-64 bg-white border-r border-[#E5E3E0] p-6 space-y-8 shrink-0">
          {/* Main Menu */}
          <div className="space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#8E8B85] px-3 block">
              MAIN MENU
            </span>
            <nav className="space-y-1 text-sm font-medium">
              <Link
                href="/account/property-requests"
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[#6E6B68] hover:text-[#1C1C1C] hover:bg-[#F8F7F5] transition-colors"
              >
                <LayoutGrid size={18} />
                <span>Overview</span>
              </Link>
              <Link
                href="/account/property-requests"
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[#6E6B68] hover:text-[#1C1C1C] hover:bg-[#F8F7F5] transition-colors"
              >
                <Search size={18} />
                <span>My Search Requests</span>
              </Link>
              <Link
                href="/account/property-requests"
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-[#FFF1F1] text-[#D10101] font-semibold transition-colors"
              >
                <Home size={18} />
                <span>My Property Requests</span>
              </Link>
              <Link
                href="/services/valuation"
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[#6E6B68] hover:text-[#1C1C1C] hover:bg-[#F8F7F5] transition-colors"
              >
                <SlidersHorizontal size={18} />
                <span>My Valuation Requests</span>
              </Link>
              <Link
                href="/account/property-requests"
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[#6E6B68] hover:text-[#1C1C1C] hover:bg-[#F8F7F5] transition-colors"
              >
                <FileText size={18} />
                <span>My Property Exposés</span>
              </Link>
              <Link
                href="/account/property-requests"
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[#6E6B68] hover:text-[#1C1C1C] hover:bg-[#F8F7F5] transition-colors"
              >
                <Calendar size={18} />
                <span>My Appointments</span>
              </Link>
              <Link
                href="/account/property-requests"
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[#6E6B68] hover:text-[#1C1C1C] hover:bg-[#F8F7F5] transition-colors"
              >
                <Folder size={18} />
                <span>My Documents</span>
              </Link>
            </nav>
          </div>

          {/* Account Menu */}
          <div className="space-y-2 pt-4 border-t border-[#E5E3E0]">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#8E8B85] px-3 block">
              ACCOUNT
            </span>
            <nav className="space-y-1 text-sm font-medium">
              <Link
                href="/account/property-requests"
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[#6E6B68] hover:text-[#1C1C1C] hover:bg-[#F8F7F5] transition-colors"
              >
                <Settings size={18} />
                <span>Account Settings</span>
              </Link>
              <Link
                href="/"
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[#6E6B68] hover:text-[#D10101] hover:bg-[#FFF1F1] transition-colors"
              >
                <LogOut size={18} />
                <span>Sign Out</span>
              </Link>
            </nav>
          </div>
        </aside>

        {/* Content Area */}
        <main className="flex-1 p-6 sm:p-10 space-y-8">
          {/* Header Row: Title & Action & Stats */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <h1
                className="text-3xl font-bold tracking-tight text-[#1C1C1C]"
                style={{ fontFamily: "var(--font-manrope)" }}
              >
                My Property Requests
              </h1>
              <p className="text-sm text-[#6E6B68]">
                Follow the requests you have submitted to our office to sell or rent out your property.
              </p>
              <div className="pt-2">
                <Link
                  href="/services/sell-or-rent"
                  className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-sm font-bold shadow-sm transition-all"
                >
                  <span>Submit New Property Request</span>
                  <ArrowRight size={15} />
                </Link>
              </div>
            </div>

            {/* 3 Stats Counters */}
            <div className="bg-white rounded-2xl border border-[#E5E3E0] p-4 flex items-center divide-x divide-[#E5E3E0] shadow-xs">
              <div className="px-5 text-left space-y-0.5">
                <span className="text-xs text-[#8E8B85]">Total Requests</span>
                <span className="text-2xl font-bold text-[#1C1C1C] block">03</span>
              </div>
              <div className="px-5 text-left space-y-0.5">
                <span className="text-xs text-[#8E8B85]">Sell Requests</span>
                <span className="text-2xl font-bold text-[#1C1C1C] block">02</span>
              </div>
              <div className="px-5 text-left space-y-0.5">
                <span className="text-xs text-[#8E8B85]">Rent Out Requests</span>
                <span className="text-2xl font-bold text-[#1C1C1C] block">01</span>
              </div>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="bg-white rounded-2xl border border-[#E5E3E0] p-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-xs">
            {/* Search */}
            <div className="w-full md:w-80 space-y-1">
              <span className="text-xs font-semibold text-[#1C1C1C]">Search</span>
              <div className="relative">
                <Search
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8E8B85]"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by address or location"
                  className="w-full h-10 pl-9 pr-4 rounded-xl border border-[#E5E3E0] text-xs text-[#1C1C1C] placeholder:text-[#8E8B85] focus:outline-none focus:border-[#D10101]"
                />
              </div>
            </div>

            {/* Request Filter Tabs */}
            <div className="space-y-1 self-start md:self-auto">
              <span className="text-xs font-semibold text-[#1C1C1C]">Request</span>
              <div className="flex items-center gap-2">
                {(["All", "Sell", "Rent Out"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setFilterType(t)}
                    className={`h-10 px-4 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      filterType === t
                        ? "bg-[#1C1C1C] text-white"
                        : "bg-[#F8F7F5] hover:bg-[#EAE8E4] text-[#6E6B68]"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Sort by */}
            <div className="space-y-1 self-start md:self-auto">
              <span className="text-xs font-semibold text-[#1C1C1C]">Sort by</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="h-10 px-4 rounded-xl border border-[#E5E3E0] bg-white text-xs text-[#1C1C1C] focus:outline-none focus:border-[#D10101]"
              >
                <option>Newest First</option>
                <option>Oldest First</option>
              </select>
            </div>
          </div>

          {/* Requests Table */}
          <div className="bg-white rounded-2xl border border-[#E5E3E0] shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF9F7] border-b border-[#E5E3E0] text-[#8E8B85] font-bold uppercase tracking-wider">
                  <tr>
                    <th className="py-4 px-6">PROPERTY</th>
                    <th className="py-4 px-6">REQUEST</th>
                    <th className="py-4 px-6">PROPERTY TYPE</th>
                    <th className="py-4 px-6">SUBMITTED</th>
                    <th className="py-4 px-6">LATEST UPDATE</th>
                    <th className="py-4 px-6 text-right">ACTION</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E3E0] text-[#1C1C1C]">
                  {filteredRequests.map((req) => (
                    <tr key={req.id} className="hover:bg-[#FAF9F7] transition-colors">
                      <td className="py-4 px-6 font-semibold">{req.property}</td>
                      <td className="py-4 px-6">{req.request}</td>
                      <td className="py-4 px-6 text-[#6E6B68]">{req.propertyType}</td>
                      <td className="py-4 px-6 text-[#6E6B68]">{req.submitted}</td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <span>{req.latestUpdate}</span>
                          {req.isNew && (
                            <span className="px-2 py-0.5 rounded-full bg-[#EAE8E4] text-[#1C1C1C] text-[10px] font-bold">
                              • New
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <button
                          type="button"
                          onClick={() => alert(`Details for ${req.property}`)}
                          className="text-[#D10101] hover:text-[#B50000] font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <span>View Details</span>
                          <ArrowRight size={13} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
