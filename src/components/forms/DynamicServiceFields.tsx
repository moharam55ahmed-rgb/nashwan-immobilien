"use client";

import React, { useState, useEffect, useMemo } from "react";
import { cmsApi, ServiceFormFieldItem } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";

export interface ResolvedFieldConfig {
  label: string;
  labelWithStar: string;
  placeholder: string;
  helperText?: string;
  required: boolean;
  visible: boolean;
  options: string[];
}

export function useServiceFormConfig(
  serviceKey: "valuation" | "sell_or_rent" | "search_request"
) {
  const { lang, tr } = useLanguage();
  const [fields, setFields] = useState<ServiceFormFieldItem[]>([]);

  useEffect(() => {
    cmsApi.getServiceFields(serviceKey).then((rows) => {
      if (rows && rows.length > 0) {
        setFields(rows);
      }
    });
  }, [serviceKey]);

  const fieldMap = useMemo(() => {
    const map: Record<string, ServiceFormFieldItem> = {};
    for (const f of fields) {
      map[f.field_key] = f;
    }
    return map;
  }, [fields]);

  const getField = (
    key: string,
    fallback: {
      label: string;
      placeholder?: string;
      helperText?: string;
      required?: boolean;
      options?: string[];
    }
  ): ResolvedFieldConfig => {
    const cfg = fieldMap[key];
    const isAr = lang === "ar";
    const isDe = lang === "de";
    const label = isAr
      ? cfg?.label_ar || fallback.label || cfg?.label || ""
      : isDe
      ? cfg?.label_de || fallback.label || cfg?.label || ""
      : cfg?.label || fallback.label;
    const required = cfg !== undefined ? Boolean(cfg.is_required) : Boolean(fallback.required);
    const visible = cfg !== undefined ? Boolean(cfg.is_visible) : true;
    const placeholder = isAr
      ? cfg?.placeholder_ar || fallback.placeholder || cfg?.placeholder || ""
      : isDe
      ? cfg?.placeholder_de || fallback.placeholder || cfg?.placeholder || ""
      : cfg?.placeholder ?? fallback.placeholder ?? "";
    const helperText = isAr
      ? cfg?.helper_text_ar || fallback.helperText || cfg?.helper_text || undefined
      : isDe
      ? cfg?.helper_text_de || fallback.helperText || cfg?.helper_text || undefined
      : cfg?.helper_text ?? fallback.helperText;
    const options =
      isAr && cfg?.options_ar && cfg.options_ar.length > 0
        ? cfg.options_ar
        : isDe && cfg?.options_de && cfg.options_de.length > 0
        ? cfg.options_de
        : cfg?.options && cfg.options.length > 0
        ? cfg.options
        : fallback.options || [];

    return {
      label,
      labelWithStar: required ? `${label} *` : label,
      placeholder,
      helperText,
      required,
      visible,
      options,
    };
  };

  const getCustomFieldsForStep = (stepNumber: number): ServiceFormFieldItem[] => {
    return fields
      .filter((f) => f.is_custom && f.is_visible && f.step_number === stepNumber)
      .sort((a, b) => a.sort_order - b.sort_order);
  };

  const getAllVisibleCustomFields = (): ServiceFormFieldItem[] => {
    return fields
      .filter((f) => f.is_custom && f.is_visible)
      .sort((a, b) => a.step_number - b.step_number || a.sort_order - b.sort_order);
  };

  const validateCustomStep = (
    stepNumber: number,
    values: Record<string, string>
  ): Record<string, string> => {
    const errs: Record<string, string> = {};
    for (const f of getCustomFieldsForStep(stepNumber)) {
      if (f.is_required) {
        const val = (values[f.field_key] ?? "").trim();
        if (!val) {
          const fLabel =
            lang === "ar"
              ? f.label_ar || f.label
              : lang === "de"
              ? f.label_de || f.label
              : f.label;
          errs[`custom_${f.field_key}`] = tr(
            `${fLabel} ist erforderlich`,
            `${fLabel} is required`,
            `${fLabel} مطلوب`
          );
        }
      }
    }
    return errs;
  };

  const buildCustomPayload = (values: Record<string, string>): Record<string, string> | undefined => {
    const out: Record<string, string> = {};
    for (const f of getAllVisibleCustomFields()) {
      const val = (values[f.field_key] ?? "").trim();
      if (val !== "") {
        out[f.label] = val;
      }
    }
    return Object.keys(out).length > 0 ? out : undefined;
  };

  return {
    fields,
    getField,
    getCustomFieldsForStep,
    getAllVisibleCustomFields,
    validateCustomStep,
    buildCustomPayload,
  };
}

interface CustomQuestionsBlockProps {
  fields: ServiceFormFieldItem[];
  values: Record<string, string>;
  errors: Record<string, string>;
  onChange: (fieldKey: string, value: string) => void;
}

export function CustomQuestionsBlock({
  fields,
  values,
  errors,
  onChange,
}: CustomQuestionsBlockProps) {
  const { lang, pick, t, tr } = useLanguage();
  if (!fields || fields.length === 0) return null;

  // Group custom fields by section_title while preserving order
  const groups: Array<{ title: string; items: ServiceFormFieldItem[] }> = [];
  for (const field of fields) {
    const title =
      pick(
        field.section_title?.trim() || t("svc.additional_questions"),
        field.section_title_ar?.trim(),
        field.section_title_de?.trim()
      ) || t("svc.additional_questions");
    const existing = groups.find((g) => g.title === title);
    if (existing) {
      existing.items.push(field);
    } else {
      groups.push({ title, items: [field] });
    }
  }

  return (
    <>
      {groups.map((group) => (
        <div
          key={group.title}
          className="bg-white rounded-[32px] p-6 sm:p-10 border border-[#E5E3E0] shadow-sm space-y-6"
        >
          <h3
            className="text-2xl font-semibold text-[#1C1C1C] tracking-tight"
            style={{ fontFamily: "var(--font-manrope)" }}
          >
            {group.title}
          </h3>

          <div className="space-y-5">
            {group.items.map((field) => {
              const errKey = `custom_${field.field_key}`;
              const errMsg = errors[errKey];
              const val = values[field.field_key] ?? "";
              const fLabel = pick(field.label, field.label_ar, field.label_de);
              const fPlaceholder = pick(field.placeholder || "", field.placeholder_ar, field.placeholder_de);
              const fHelper = pick(field.helper_text || "", field.helper_text_ar, field.helper_text_de);
              const fOptions =
                lang === "ar" && field.options_ar && field.options_ar.length > 0
                  ? field.options_ar
                  : lang === "de" && field.options_de && field.options_de.length > 0
                  ? field.options_de
                  : field.options || [];

              if (field.field_type === "yes_no") {
                return (
                  <div
                    key={field.field_key}
                    className="space-y-2 py-3 border-b border-[#F0EEEB] last:border-b-0"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <span className="text-sm font-medium text-[#1C1C1C] block">
                          {fLabel}
                          {field.is_required ? " *" : ""}
                        </span>
                        {fHelper && (
                          <span className="text-xs text-[#8E8B85]">{fHelper}</span>
                        )}
                      </div>
                      <div className="inline-flex rounded-full p-1 bg-[#EDEDEB] w-48 sm:w-52 h-11 shrink-0">
                        {(["Yes", "No"] as const).map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => onChange(field.field_key, opt)}
                            className={`flex-1 flex items-center justify-center text-sm font-medium rounded-full transition-all cursor-pointer ${
                              val === opt
                                ? "bg-white text-[#1C1C1C] shadow-xs font-semibold"
                                : "text-[#5A5855] hover:text-[#1C1C1C]"
                            }`}
                          >
                            {opt === "Yes" ? t("common.yes") : t("common.no")}
                          </button>
                        ))}
                      </div>
                    </div>
                    {errMsg && <p className="text-xs text-[#D10101] font-medium">{errMsg}</p>}
                  </div>
                );
              }

              return (
                <div key={field.field_key} className="space-y-2">
                  <label className="text-sm font-medium text-[#1C1C1C] block">
                    {fLabel}
                    {field.is_required ? " *" : ""}
                  </label>

                  {field.field_type === "textarea" ? (
                    <textarea
                      rows={4}
                      value={val}
                      onChange={(e) => onChange(field.field_key, e.target.value)}
                      placeholder={fPlaceholder || tr("Ihre Antwort eingeben...", "Enter your answer...", "أدخل إجابتك...")}
                      className={`w-full p-4 rounded-xl border bg-white text-sm text-[#1C1C1C] placeholder:text-[#8E8B85] focus:outline-none transition-colors resize-none ${
                        errMsg
                          ? "border-[#D10101] bg-[#FFF1F1]"
                          : "border-[#E5E3E0] focus:border-[#D10101]"
                      }`}
                    />
                  ) : field.field_type === "select" ? (
                    <select
                      value={val}
                      onChange={(e) => onChange(field.field_key, e.target.value)}
                      className={`w-full h-12 px-4 rounded-xl border bg-white text-sm text-[#1C1C1C] focus:outline-none transition-colors ${
                        errMsg
                          ? "border-[#D10101] bg-[#FFF1F1]"
                          : "border-[#E5E3E0] focus:border-[#D10101]"
                      }`}
                    >
                      <option value="">{fPlaceholder || tr("Option auswählen", "Select an option", "اختر خياراً")}</option>
                      {fOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={
                        field.field_type === "number"
                          ? "number"
                          : field.field_type === "date"
                          ? "date"
                          : "text"
                      }
                      value={val}
                      onChange={(e) => onChange(field.field_key, e.target.value)}
                      placeholder={fPlaceholder || tr("Details eingeben...", "Enter details...", "أدخل التفاصيل...")}
                      className={`w-full h-12 px-4 rounded-xl border bg-white text-sm text-[#1C1C1C] placeholder:text-[#8E8B85] focus:outline-none transition-colors ${
                        errMsg
                          ? "border-[#D10101] bg-[#FFF1F1]"
                          : "border-[#E5E3E0] focus:border-[#D10101]"
                      }`}
                    />
                  )}

                  {fHelper && (
                    <p className="text-xs text-[#8E8B85]">{fHelper}</p>
                  )}
                  {errMsg && <p className="text-xs text-[#D10101] font-medium">{errMsg}</p>}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </>
  );
}
