/**
 * Normalizes backend media / storage URLs so localhost origins never break
 * in production or proxied Next.js environments.
 */
export function normalizeMediaUrl(url?: string | null): string | null {
  if (!url || typeof url !== "string") return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith("data:") || trimmed.startsWith("blob:")) {
    return trimmed;
  }

  // Strip localhost / 127.0.0.1 origin so Next.js rewrites handle /storage/*
  const localhostMatch = trimmed.match(/^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?(\/.*)$/i);
  if (localhostMatch && localhostMatch[1]) {
    return localhostMatch[1];
  }

  if (trimmed.startsWith("/")) {
    return trimmed;
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  // Relative storage path like "local-contacts/avatar.jpg" or "storage/..."
  if (trimmed.startsWith("storage/")) {
    return `/${trimmed}`;
  }
  return `/storage/${trimmed.replace(/^\/+/, "")}`;
}
