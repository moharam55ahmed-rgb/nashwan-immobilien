"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  ArrowRight,
  CheckCircle2,
  Info,
  ChevronDown,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function ContactPage() {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    message: "",
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [selectedArea, setSelectedArea] = useState("Hockenheim");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName || !formData.email || !formData.message) return;
    setIsSubmitted(true);
  };

  const areas = [
    { name: "Hockenheim", address: "Hinter Den Bergen 14A, 68766 Hockenheim", desc: "Headquarters & Primary Brokerage" },
    { name: "Schwetzingen", address: "Local Service Territory", desc: "Residential & Historic Properties" },
    { name: "Walldorf / Wiesloch", address: "Local Service Territory", desc: "Commercial & Family Homes" },
    { name: "Ketsch", address: "Local Service Territory", desc: "Plots & Single-Family Homes" },
    { name: "Mannheim & Heidelberg", address: "Greater Metropolitan Region", desc: "Apartments & Urban Investments" },
  ];

  const currentAreaInfo = areas.find((a) => a.name === selectedArea) || areas[0];

  return (
    <div className="min-h-screen bg-[#F8F7F5] text-[#1C1C1C] flex flex-col justify-between selection:bg-[#D10101] selection:text-white">
      <Navbar />

      <main className="pt-32 sm:pt-36 pb-24 max-w-[1392px] w-full mx-auto px-6 md:px-8 flex-1">
        {/* Breadcrumb & Header */}
        <div className="mb-12">
          <div className="flex items-center gap-2 text-sm text-[#8E8B85] mb-4">
            <Link href="/" className="hover:text-[#1C1C1C] transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#1C1C1C] font-medium">Contact</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-10 border-b border-[#E5E3E0]">
            <div className="lg:col-span-8">
              <span className="text-xs font-bold uppercase tracking-wider text-[#D10101] block mb-3">
                Get in Touch
              </span>
              <h1
                className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-[#1C1C1C] leading-[1.05]"
                style={{ fontFamily: "var(--font-manrope)" }}
              >
                Let’s Start a <br />
                Conversation.
              </h1>
            </div>

            <div className="lg:col-span-4 pb-2">
              <p className="text-base sm:text-lg text-[#6E6B68] leading-relaxed">
                Contact Nashwan & Partner Immobilien for property inquiries, available listings,
                and consultation requests.
              </p>
            </div>
          </div>
        </div>

        {/* 01 — Contact Details & Message Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start mb-24">
          {/* Left Column: Direct Contact Info (lg:col-span-5) */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-6">
              <h3
                className="text-2xl font-bold text-[#1C1C1C]"
                style={{ fontFamily: "var(--font-manrope)" }}
              >
                Direct Contact
              </h3>
              <p className="text-sm text-[#6E6B68] leading-relaxed">
                We are available by phone, email, or for scheduled in-person consultations at our
                Hockenheim office.
              </p>
            </div>

            {/* Contact Cards */}
            <div className="space-y-4">
              {/* Office */}
              <div className="bg-white rounded-2xl p-6 border border-[#E5E3E0] flex items-start gap-4 shadow-sm">
                <div className="w-11 h-11 rounded-full bg-[#FFF1F1] text-[#D10101] flex items-center justify-center shrink-0">
                  <MapPin size={20} />
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#8E8B85] block mb-1">
                    Office
                  </span>
                  <p className="text-sm font-semibold text-[#1C1C1C] leading-snug">
                    Hinter Den Bergen 14A <br />
                    68766 Hockenheim, Germany
                  </p>
                </div>
              </div>

              {/* Phone */}
              <div className="bg-white rounded-2xl p-6 border border-[#E5E3E0] flex items-start gap-4 shadow-sm">
                <div className="w-11 h-11 rounded-full bg-[#FFF1F1] text-[#D10101] flex items-center justify-center shrink-0">
                  <Phone size={20} />
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#8E8B85] block mb-1">
                    Phone
                  </span>
                  <a
                    href="tel:+4917663262176"
                    className="text-base font-bold text-[#1C1C1C] hover:text-[#D10101] transition-colors"
                  >
                    +49 176 63262176
                  </a>
                  <p className="text-xs text-[#8E8B85] mt-0.5">Mon – Fri: 09:00 – 18:00</p>
                </div>
              </div>

              {/* Email */}
              <div className="bg-white rounded-2xl p-6 border border-[#E5E3E0] flex items-start gap-4 shadow-sm">
                <div className="w-11 h-11 rounded-full bg-[#FFF1F1] text-[#D10101] flex items-center justify-center shrink-0">
                  <Mail size={20} />
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#8E8B85] block mb-1">
                    Email
                  </span>
                  <a
                    href="mailto:info@nashwan-immobilien.de"
                    className="text-base font-bold text-[#1C1C1C] hover:text-[#D10101] transition-colors"
                  >
                    info@nashwan-immobilien.de
                  </a>
                  <p className="text-xs text-[#8E8B85] mt-0.5">We respond within 24 hours</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Contact Form (lg:col-span-7) */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-[32px] p-8 sm:p-12 border border-[#E5E3E0] shadow-sm">
              <div className="mb-8">
                <h3
                  className="text-2xl sm:text-3xl font-bold text-[#1C1C1C]"
                  style={{ fontFamily: "var(--font-manrope)" }}
                >
                  Send Us a Message
                </h3>
                <p className="text-sm text-[#6E6B68] mt-1.5">
                  Fill in your details below and we will get back to you promptly.
                </p>
              </div>

              {isSubmitted ? (
                <div className="bg-[#FFF1F1] border border-[#D10101]/20 rounded-2xl p-8 text-center space-y-4 animate-in fade-in zoom-in-95 duration-200">
                  <CheckCircle2 size={48} className="text-[#D10101] mx-auto" />
                  <h4 className="text-xl font-bold text-[#1C1C1C]">Message Sent Successfully</h4>
                  <p className="text-sm text-[#6E6B68] max-w-md mx-auto">
                    Thank you for reaching out, {formData.fullName}. Our team at Nashwan & Partner
                    Immobilien will review your inquiry and contact you shortly.
                  </p>
                  <button
                    onClick={() => {
                      setIsSubmitted(false);
                      setFormData({ fullName: "", email: "", phone: "", message: "" });
                    }}
                    className="mt-4 px-6 py-2.5 rounded-full bg-[#1C1C1C] text-white text-xs font-bold hover:bg-[#D10101] transition-colors"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Full Name & Email Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-[#6E6B68]">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.fullName}
                        onChange={(e) =>
                          setFormData({ ...formData, fullName: e.target.value })
                        }
                        placeholder="Your name"
                        className="w-full h-12 px-4 rounded-xl border border-[#E5E3E0] bg-[#F8F7F5] text-sm text-[#1C1C1C] placeholder-[#8E8B85] focus:outline-none focus:border-[#D10101] transition-colors"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-[#6E6B68]">
                        Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        placeholder="your@email.com"
                        className="w-full h-12 px-4 rounded-xl border border-[#E5E3E0] bg-[#F8F7F5] text-sm text-[#1C1C1C] placeholder-[#8E8B85] focus:outline-none focus:border-[#D10101] transition-colors"
                      />
                    </div>
                  </div>

                  {/* Phone Input */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-[#6E6B68]">
                      Phone (optional)
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                      placeholder="+49 ..."
                      className="w-full h-12 px-4 rounded-xl border border-[#E5E3E0] bg-[#F8F7F5] text-sm text-[#1C1C1C] placeholder-[#8E8B85] focus:outline-none focus:border-[#D10101] transition-colors"
                    />
                  </div>

                  {/* Message Textarea */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-[#6E6B68]">
                      Message *
                    </label>
                    <textarea
                      required
                      rows={5}
                      value={formData.message}
                      onChange={(e) =>
                        setFormData({ ...formData, message: e.target.value })
                      }
                      placeholder="How can we help you?"
                      className="w-full p-4 rounded-xl border border-[#E5E3E0] bg-[#F8F7F5] text-sm text-[#1C1C1C] placeholder-[#8E8B85] focus:outline-none focus:border-[#D10101] transition-colors resize-none"
                    />
                  </div>

                  {/* Privacy Notice Box */}
                  <div className="p-4 rounded-xl border border-[#E5E3E0] bg-[#F8F7F5] flex items-start gap-3 text-xs text-[#6E6B68]">
                    <Info size={16} className="text-[#D10101] shrink-0 mt-0.5" />
                    <span>
                      Please see our{" "}
                      <Link href="/privacy" className="text-[#1C1C1C] font-semibold underline">
                        Privacy Policy
                      </Link>{" "}
                      for information on how we handle your personal data.
                    </span>
                  </div>

                  {/* Form Actions */}
                  <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <span className="text-xs text-[#8E8B85]">* Required field</span>
                    <button
                      type="submit"
                      className="w-full sm:w-auto h-12 px-8 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-all active:scale-95"
                    >
                      <span>Send Message</span>
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* 02 — Area Selector: Find Your Local Contact */}
        <section className="mb-24 bg-white rounded-[32px] p-8 sm:p-12 border border-[#E5E3E0] shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#D10101]">
                Local Service Territory
              </span>
              <h3
                className="text-2xl sm:text-3xl font-bold text-[#1C1C1C]"
                style={{ fontFamily: "var(--font-manrope)" }}
              >
                Find Your Local Contact
              </h3>
              <p className="text-sm text-[#6E6B68] leading-relaxed">
                Select your municipality in the Rhein-Neckar-Kreis to view specialized coverage.
              </p>
            </div>

            <div className="lg:col-span-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <div className="relative flex-1">
                <select
                  value={selectedArea}
                  onChange={(e) => setSelectedArea(e.target.value)}
                  className="w-full h-12 pl-4 pr-10 rounded-xl border border-[#E5E3E0] bg-[#F8F7F5] text-sm font-semibold text-[#1C1C1C] appearance-none focus:outline-none focus:border-[#D10101] cursor-pointer"
                >
                  {areas.map((a) => (
                    <option key={a.name} value={a.name}>
                      {a.name}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={18}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8E8B85] pointer-events-none"
                />
              </div>

              <div className="p-4 rounded-xl bg-[#F8F7F5] border border-[#E5E3E0] flex-1">
                <span className="text-xs font-bold text-[#D10101] uppercase tracking-wider block">
                  {currentAreaInfo.name}
                </span>
                <p className="text-xs text-[#1C1C1C] font-medium mt-0.5">
                  {currentAreaInfo.address}
                </p>
                <p className="text-[11px] text-[#8E8B85] mt-1">{currentAreaInfo.desc}</p>
              </div>
            </div>
          </div>
        </section>

        {/* 03 — Location Map */}
        <section className="mb-24">
          <div className="mb-8">
            <span className="text-xs font-bold uppercase tracking-wider text-[#D10101] block mb-2">
              Our Office
            </span>
            <h2
              className="text-3xl sm:text-4xl font-bold text-[#1C1C1C]"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              Visit Us in Hockenheim.
            </h2>
            <p className="text-sm text-[#6E6B68] mt-1">
              Hinter Den Bergen 14A, 68766 Hockenheim, Germany
            </p>
          </div>

          <div className="relative w-full h-[440px] sm:h-[500px] rounded-[32px] overflow-hidden bg-[#EAE8E4] border border-[#E5E3E0] shadow-md">
            <Image
              src="/images/map-placeholder.png"
              alt="Location map of Nashwan & Partner in Hockenheim"
              fill
              className="object-cover"
            />

            {/* Office Pin in Center */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-2">
              <div className="w-12 h-12 rounded-full bg-[#D10101] text-white flex items-center justify-center shadow-2xl animate-bounce">
                <MapPin size={24} />
              </div>
              <div className="bg-white/95 backdrop-blur-md rounded-2xl px-5 py-3 shadow-xl border border-[#E5E3E0] text-center">
                <h4 className="text-sm font-bold text-[#1C1C1C]">
                  Nashwan & Partner Immobilien
                </h4>
                <p className="text-xs text-[#8E8B85]">
                  Hinter Den Bergen 14A, Hockenheim
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 04 — Consultation Band */}
        <section className="bg-[#1C1C1C] text-white rounded-[32px] p-8 sm:p-12 lg:p-14 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2">
            <h3
              className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight"
              style={{ fontFamily: "var(--font-manrope)" }}
            >
              Prefer to Talk in Person?
            </h3>
            <p className="text-neutral-400 text-sm sm:text-base">
              Book a free initial consultation with our office.
            </p>
          </div>

          <a
            href="tel:+4917663262176"
            className="h-12 px-8 rounded-full bg-white hover:bg-neutral-100 text-[#1C1C1C] text-sm font-bold flex items-center justify-center gap-2 shadow-lg transition-transform active:scale-95 shrink-0"
          >
            <span>Book a Consultation</span>
            <ArrowRight size={16} className="text-[#D10101]" />
          </a>
        </section>
      </main>

      {/* Spacer before footer */}
      <div className="h-24" />

      <Footer />
    </div>
  );
}
