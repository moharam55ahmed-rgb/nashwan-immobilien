/**
 * Shared client-side input sanitization and strict validation helpers.
 */

export function sanitizePhoneInput(raw: string): string {
  const normalized = raw
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
  const hasPlus = normalized.trimStart().startsWith("+");
  const digits = normalized.replace(/\D/g, "").slice(0, 18);
  return (hasPlus ? "+" : "") + digits;
}

export function isValidPhone(value: string): boolean {
  const trimmed = value.trim();
  return /^\+?[0-9]{7,18}$/.test(trimmed);
}

export function isValidEmail(value: string): boolean {
  const trimmed = value.trim();
  return /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(trimmed);
}
