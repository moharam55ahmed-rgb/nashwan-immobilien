"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/ui/Logo";
import { Mail, Lock, ArrowRight, CheckCircle2 } from "lucide-react";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("name@example.com");
  const [password, setPassword] = useState("••••••••••••");
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      router.push("/account/property-requests");
    }, 600);
  };

  return (
    <div className="min-h-screen bg-[#F8F7F5] flex flex-col justify-center items-center px-4 sm:px-6 py-12 selection:bg-[#D10101] selection:text-white">
      {/* Brand Logo */}
      <div className="mb-8">
        <Link href="/">
          <Logo variant="light" width={200} height={50} />
        </Link>
      </div>

      {/* Sign In Card */}
      <div className="w-full max-w-md bg-white rounded-3xl border border-[#E5E3E0] shadow-xl p-8 sm:p-10 space-y-8">
        <div className="text-center space-y-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#D10101]">
            CLIENT PORTAL
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C]">
            Sign in to your account
          </h1>
          <p className="text-xs text-[#6E6B68]">
            Access your exposés, valuation reports, and viewing appointments.
          </p>
        </div>

        {/* Demo Fast Login Banner */}
        <div className="p-3.5 rounded-xl bg-[#DCFCE7]/60 border border-[#16A34A]/30 text-xs text-[#16A34A] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} />
            <span className="font-semibold">Demo credentials loaded</span>
          </div>
          <span className="text-[11px] underline cursor-pointer" onClick={() => router.push("/account/property-requests")}>
            Skip to Portal &rarr;
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#1C1C1C]">Email address</label>
            <div className="relative">
              <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8E8B85]" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-9 pr-4 py-3 bg-[#F8F7F5] border border-[#E5E3E0] rounded-xl text-xs text-[#1C1C1C] focus:outline-none focus:border-[#D10101] transition-colors"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-[#1C1C1C]">Password</label>
              <Link href="#" className="text-xs text-[#D10101] hover:underline">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8E8B85]" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-4 py-3 bg-[#F8F7F5] border border-[#E5E3E0] rounded-xl text-xs text-[#1C1C1C] focus:outline-none focus:border-[#D10101] transition-colors"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 rounded-full bg-[#D10101] hover:bg-[#B50000] text-white text-sm font-bold shadow-md transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2 mt-4"
          >
            <span>{loading ? "Signing in..." : "Sign in to Client Portal"}</span>
            <ArrowRight size={16} />
          </button>
        </form>

        <div className="text-center pt-2 border-t border-[#E5E3E0]">
          <p className="text-xs text-[#8E8B85]">
            Need help?{" "}
            <Link href="/contact" className="text-[#D10101] font-semibold hover:underline">
              Contact our office
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
