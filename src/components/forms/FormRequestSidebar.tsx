"use client";

import React from "react";
import { Check, Info, ShieldCheck } from "lucide-react";

export interface FormStepItem {
  number: number;
  title: string;
  summary?: string;
}

interface FormRequestSidebarProps {
  badge: string;
  currentStep: number;
  steps: FormStepItem[];
  notes?: string[];
}

export function FormRequestSidebar({
  badge,
  currentStep,
  steps,
  notes = [
    "Free and non-binding request",
    "Personal consultation from our licensed team",
    "Licensed broker under § 34c GewO",
  ],
}: FormRequestSidebarProps) {
  return (
    <aside className="space-y-6 lg:sticky lg:top-28">
      <div className="bg-white rounded-[28px] sm:rounded-[32px] p-6 sm:p-8 border border-[#E5E3E0] shadow-sm space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between pb-2 border-b border-[#E5E3E0]">
          <h3
            className="text-xl font-bold text-[#1C1C1C]"
            style={{ fontFamily: "var(--font-manrope)" }}
          >
            Your Request
          </h3>
          <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#FFF1F1] text-[#D10101]">
            {badge}
          </span>
        </div>

        {/* Steps List */}
        <div className="space-y-4">
          {steps.map((step) => {
            const isCompleted = step.number < currentStep;
            const isActive = step.number === currentStep;

            return (
              <div key={step.number} className="flex items-start gap-3.5">
                {/* Step Circle Indicator */}
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-bold transition-all ${
                    isCompleted
                      ? "bg-[#1C1C1C] text-white"
                      : isActive
                      ? "bg-[#D10101] text-white shadow-xs"
                      : "bg-[#F8F7F5] border border-[#E5E3E0] text-[#8E8B85]"
                  }`}
                >
                  {isCompleted ? <Check size={14} /> : step.number}
                </div>

                {/* Step Text Info */}
                <div className="space-y-0.5">
                  <h4
                    className={`text-sm font-bold leading-snug ${
                      isActive
                        ? "text-[#1C1C1C]"
                        : isCompleted
                        ? "text-[#1C1C1C]/80"
                        : "text-[#8E8B85]"
                    }`}
                  >
                    {step.title}
                  </h4>
                  {step.summary && (
                    <p className="text-xs text-[#8E8B85] leading-relaxed">
                      {step.summary}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Divider */}
        <div className="border-t border-[#E5E3E0] pt-4 space-y-3">
          {notes.map((note, idx) => (
            <div key={idx} className="flex items-start gap-2.5 text-xs text-[#6E6B68]">
              <Info size={15} className="text-[#D10101] shrink-0 mt-0.5" />
              <span className="leading-relaxed">{note}</span>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
