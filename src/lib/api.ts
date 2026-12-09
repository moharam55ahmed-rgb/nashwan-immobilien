/**
 * Nashwan Immobilien — Full-Stack API Service Client
 * Connects Next.js Frontend to Laravel /api/v1 Endpoints
 */

const envOrigin = (
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  (process.env.NEXT_PUBLIC_API_URL
    ? process.env.NEXT_PUBLIC_API_URL.replace(/\/api\/v1\/?$/, "")
    : "")
)
  .replace(/\/api\/v1\/?$/, "")
  .replace(/\/+$/, "");

const isLocalhostOrigin = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(envOrigin);

const BACKEND_ORIGIN =
  process.env.VERCEL && (!envOrigin || isLocalhostOrigin)
    ? "https://nashwan-api.qeemawebtest.site"
    : envOrigin || "http://127.0.0.1:8000";

const envApiUrl = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");
const isLocalhostApi = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(envApiUrl);

const SERVER_API_BASE_URL =
  process.env.VERCEL && (!envApiUrl || isLocalhostApi)
    ? `${BACKEND_ORIGIN}/api/v1`
    : (envApiUrl || `${BACKEND_ORIGIN}/api/v1`).replace("://localhost:8000", "://127.0.0.1:8000");

function getApiBaseUrl(): string {
  // In the browser, use same-origin /api/v1 (proxied to Laravel by next.config.ts)
  // so CORS or localhost vs 127.0.0.1 mismatches can never break submissions.
  if (typeof window !== "undefined") {
    return "/api/v1";
  }
  return SERVER_API_BASE_URL;
}

const API_BASE_URL = SERVER_API_BASE_URL;

interface RequestOptions extends RequestInit {
  token?: string;
}

export async function fetchApi<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const base = getApiBaseUrl();
  const url = endpoint.startsWith("http") ? endpoint : `${base}${endpoint.startsWith("/") ? "" : "/"}${endpoint}`;

  const headers: Record<string, string> = {
    Accept: "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  // Attach token from options or localStorage
  if (typeof window !== "undefined") {
    const savedToken = options.token || localStorage.getItem("nashwan_token");
    if (savedToken) {
      headers["Authorization"] = `Bearer ${savedToken}`;
    }
  }

  try {
    const res = await fetch(url, {
      cache: "no-store",
      ...options,
      headers,
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.message || `API error: ${res.statusText}`);
    }

    return await res.json();
  } catch (error) {
    console.warn(`[Nashwan API] Request to ${endpoint} failed:`, error);
    throw error;
  }
}

// ----------------- Authentication -----------------
export interface UserProfile {
  id: number;
  name: string;
  email: string;
  role: string;
  phone?: string;
  avatar_initials?: string;
  email_verified: boolean;
  notification_preferences?: Record<string, boolean>;
}

export interface AuthResponse {
  message: string;
  token: string;
  token_type: string;
  user: UserProfile;
}

export const authApi = {
  login: async (email: string, password: string): Promise<AuthResponse> => {
    const res = await fetchApi<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    if (typeof window !== "undefined" && res.token) {
      localStorage.setItem("nashwan_token", res.token);
      localStorage.setItem("nashwan_user", JSON.stringify(res.user));
    }
    return res;
  },

  register: async (data: { name: string; email: string; password: string; password_confirmation: string; phone?: string }): Promise<AuthResponse> => {
    const res = await fetchApi<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    });
    if (typeof window !== "undefined" && res.token) {
      localStorage.setItem("nashwan_token", res.token);
      localStorage.setItem("nashwan_user", JSON.stringify(res.user));
    }
    return res;
  },

  logout: async (): Promise<void> => {
    try {
      await fetchApi("/auth/logout", { method: "POST" });
    } finally {
      if (typeof window !== "undefined") {
        localStorage.removeItem("nashwan_token");
        localStorage.removeItem("nashwan_user");
      }
    }
  },

  getMe: async (): Promise<UserProfile> => {
    return fetchApi<UserProfile>("/auth/me");
  },
};

// ----------------- Properties -----------------
export interface PropertyItem {
  id: number;
  slug: string;
  title: string;
  title_ar?: string | null;
  type: "Buy" | "Rent";
  property_category: string;
  property_category_ar?: string | null;
  price: number;
  formatted_price: string;
  formatted_price_ar?: string | null;
  address: string;
  address_ar?: string | null;
  city: string;
  city_ar?: string | null;
  region: string;
  region_ar?: string | null;
  living_area: number;
  plot_area?: number;
  rooms: number;
  bedrooms?: number;
  bathrooms?: number;
  year_built?: number;
  condition?: string;
  condition_ar?: string | null;
  heating_type?: string;
  heating_type_ar?: string | null;
  description?: string;
  description_ar?: string | null;
  has_basement?: boolean;
  has_garage?: boolean;
  has_balcony?: boolean;
  has_terrace?: boolean;
  has_elevator?: boolean;
  is_featured: boolean;
  images: Array<{ id: number; url: string; is_primary: boolean }>;
}

export const propertyApi = {
  getAll: async (params?: Record<string, string | number | boolean>): Promise<{ data: PropertyItem[] }> => {
    const query = params ? "?" + new URLSearchParams(params as any).toString() : "";
    return fetchApi<{ data: PropertyItem[] }>(`/properties${query}`);
  },

  getFeatured: async (): Promise<{ data: PropertyItem[] }> => {
    return fetchApi<{ data: PropertyItem[] }>("/properties/featured");
  },

  getBySlug: async (slug: string): Promise<{ data: PropertyItem }> => {
    return fetchApi<{ data: PropertyItem }>(`/properties/${slug}`);
  },
};

// ----------------- Multi-Step Forms & Client Portal -----------------
export const formApi = {
  submitValuation: async (formData: any): Promise<{ reference_no: string; message: string }> => {
    return fetchApi("/valuation-requests", {
      method: "POST",
      body: JSON.stringify(formData),
    });
  },

  submitSellOrRent: async (formData: any): Promise<{ reference_no: string; message: string }> => {
    return fetchApi("/property-requests", {
      method: "POST",
      body: JSON.stringify(formData),
    });
  },

  submitSearchRequest: async (formData: any): Promise<{ reference_no: string; message: string }> => {
    return fetchApi("/search-requests", {
      method: "POST",
      body: JSON.stringify(formData),
    });
  },

  submitInquiry: async (inquiryData: any): Promise<{ message: string }> => {
    return fetchApi("/inquiries", {
      method: "POST",
      body: JSON.stringify(inquiryData),
    });
  },

  submitAppointment: async (appointmentData: any): Promise<{ booking_reference: string; message: string; data: any }> => {
    return fetchApi("/appointments", {
      method: "POST",
      body: JSON.stringify(appointmentData),
    });
  },

  requestExposeAccess: async (propertyId: number): Promise<{ message: string; data: any }> => {
    return fetchApi("/exposes/request", {
      method: "POST",
      body: JSON.stringify({ property_id: propertyId }),
    });
  },

  uploadFile: async (file: File, category?: string): Promise<{ id: string; name: string; size: string; url: string }> => {
    const body = new FormData();
    body.append("file", file);
    if (category) body.append("category", category);

    return fetchApi("/uploads", {
      method: "POST",
      body,
    });
  },
};

// ----------------- Client Portal Portal Layout & Tabs -----------------
export const portalApi = {
  getMyPropertyRequests: async () => {
    return fetchApi<{ metrics: { total: number; sell_requests: number; rent_out_requests: number }; data: any[] }>("/user/property-requests");
  },

  cancelPropertyRequest: async (id: string | number) => {
    return fetchApi<{ message: string; data: any }>(`/user/property-requests/${id}/cancel`, {
      method: "POST",
    });
  },

  getMyValuationRequests: async () => {
    return fetchApi<{ data: any[] }>("/user/valuation-requests");
  },

  cancelValuationRequest: async (reference: string | number) => {
    return fetchApi<{ message: string; data: any }>(`/user/valuation-requests/${reference}/cancel`, {
      method: "POST",
    });
  },

  getValuationResult: async (reference: string) => {
    return fetchApi<any>(`/valuation-requests/${reference}/result`);
  },

  downloadValuationPdfUrl: (reference: string) => {
    return `${API_BASE_URL}/valuation-requests/${reference}/pdf`;
  },

  getMySearchRequests: async () => {
    return fetchApi<{ data: any[] }>("/user/search-requests");
  },

  getMyExposes: async (status?: string) => {
    const query = status && status !== "all" ? `?status=${status}` : "";
    return fetchApi<{ metrics: { total: number; awaiting_signature: number; available: number }; data: any[] }>(`/user/exposes${query}`);
  },

  getMyExposeById: async (id: string | number) => {
    return fetchApi<{ data: any }>(`/user/exposes/${id}`);
  },

  signExposeAgreement: async (
    id: string | number,
    payload: {
      terms_accepted: boolean;
      commission_confirmed: boolean;
      signature_name: string;
      signature_data?: string;
    }
  ) => {
    return fetchApi<{ message: string; data?: any }>(`/user/exposes/${id}/sign-agreement`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  downloadExposeUrl: (id: string | number, fileIndex?: number) => {
    const base = `${getApiBaseUrl()}/user/exposes/${id}/download`;
    return typeof fileIndex === "number" ? `${base}?file_index=${fileIndex}` : base;
  },

  getSavedProperties: async () => {
    return fetchApi<{ ids: string[]; data: any[] }>("/user/saved-properties");
  },

  toggleSavedProperty: async (propertyId: string | number) => {
    return fetchApi<{ saved: boolean; property_id: string; ids: string[] }>(
      `/user/saved-properties/${propertyId}/toggle`,
      { method: "POST" }
    );
  },

  getMessages: async () => {
    return fetchApi<{ unread_count: number; data: any[] }>("/user/messages");
  },

  markMessageRead: async (id: string | number) => {
    return fetchApi<{ message: string }>(`/user/messages/${id}/read`, { method: "POST" });
  },

  getSignatureDocuments: async () => {
    return fetchApi<{ data: any[] }>("/user/signature-documents");
  },

  signSignatureDocument: async (
    id: string | number,
    payload: { signature_name: string; signature_data?: string; signed_pdf?: File | null }
  ) => {
    const formData = new FormData();
    formData.append("signature_name", payload.signature_name);
    if (payload.signature_data) {
      formData.append("signature_data", payload.signature_data);
    }
    if (payload.signed_pdf) {
      formData.append("signed_pdf", payload.signed_pdf);
    }
    return fetchApi<{ message: string; data: any }>(`/user/signature-documents/${id}/sign`, {
      method: "POST",
      body: formData,
    });
  },

  downloadSignatureDocumentUrl: (id: string | number, signed?: boolean) => {
    const base = `${getApiBaseUrl()}/user/signature-documents/${id}/download`;
    return signed ? `${base}?signed=1` : base;
  },

  getMyAppointments: async (filter?: string) => {
    const query = filter ? `?filter=${filter}` : "";
    return fetchApi<{ metrics: { total: number; upcoming: number; completed: number }; data: any[] }>(`/user/appointments${query}`);
  },

  getMyDocuments: async () => {
    return fetchApi<{ data: any[] }>("/user/documents");
  },

  getNotifications: async () => {
    return fetchApi<{ data: any[] }>("/user/notifications");
  },

  markNotificationsRead: async () => {
    return fetchApi("/user/notifications/mark-read", { method: "POST" });
  },

  updateProfile: async (data: { name: string; email: string; phone?: string }) => {
    return fetchApi("/user/profile", {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  updatePassword: async (data: { current_password: string; password: string; password_confirmation: string }) => {
    return fetchApi("/user/password", {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },
};

// ----------------- CMS & Global Settings -----------------
export interface CmsSection {
  id: number;
  section_type: string;
  title?: string;
  title_de?: string | null;
  title_ar?: string | null;
  content: Record<string, any>;
  content_de?: Record<string, any> | null;
  content_ar?: Record<string, any> | null;
  settings?: Record<string, any>;
  sort_order: number;
  is_active?: boolean;
}

export interface CmsPageData {
  id: number;
  title: string;
  title_de?: string | null;
  title_ar?: string | null;
  slug: string;
  template: string;
  status: string;
  seo: {
    meta_title: string;
    meta_title_de?: string | null;
    meta_title_ar?: string | null;
    meta_description?: string;
    meta_description_de?: string | null;
    meta_description_ar?: string | null;
    canonical_url?: string;
    og_image?: string;
    no_index: boolean;
    schema_markup?: Record<string, any>;
  };
  sections: CmsSection[];
  updated_at: string;
}

export const cmsApi = {
  getPage: async (slug: string, options?: { preview?: boolean }): Promise<CmsPageData | null> => {
    try {
      const query = options?.preview ? "?preview=1" : "";
      const res = await fetchApi<{ status: string; data: CmsPageData }>(`/cms/pages/${slug}${query}`, {
        cache: "no-store",
      });
      return res.data;
    } catch {
      return null;
    }
  },

  getAllPages: async () => {
    try {
      const res = await fetchApi<{ status: string; data: any[] }>("/cms/pages");
      return res.data;
    } catch {
      return [];
    }
  },

  getSettings: async () => {
    try {
      const res = await fetchApi<{ status: string; data: Record<string, Record<string, any>> }>("/settings");
      return res.data;
    } catch {
      return {};
    }
  },

  checkRedirect: async (path: string) => {
    try {
      const res = await fetchApi<{ status: string; redirect_to?: string; status_code?: number }>(`/redirects/check?path=${encodeURIComponent(path)}`);
      return res;
    } catch {
      return { status: "none" };
    }
  },

  getLocalContacts: async (): Promise<LocalContactItem[]> => {
    try {
      const res = await fetchApi<{ status: string; data: LocalContactItem[] }>("/local-contacts");
      return res.data || [];
    } catch {
      return [];
    }
  },

  getServiceFields: async (serviceKey: "valuation" | "sell_or_rent" | "search_request"): Promise<ServiceFormFieldItem[]> => {
    try {
      const res = await fetchApi<{ status: string; data: ServiceFormFieldItem[] }>(`/service-fields/${serviceKey}`);
      return res.data || [];
    } catch {
      return [];
    }
  },
};

export interface LocalContactItem {
  id: number;
  area_name: string;
  area_name_de?: string | null;
  area_name_ar?: string | null;
  agent_name: string;
  agent_name_de?: string | null;
  agent_name_ar?: string | null;
  agent_role: string;
  agent_role_de?: string | null;
  agent_role_ar?: string | null;
  agent_photo?: string | null;
  agent_photo_url?: string | null;
  initials?: string;
  phone: string;
  email: string;
  address?: string | null;
  address_de?: string | null;
  address_ar?: string | null;
  description?: string | null;
  description_de?: string | null;
  description_ar?: string | null;
  sort_order: number;
  is_active: boolean;
}

export interface ServiceFormFieldItem {
  id: number;
  service_key: string;
  step_number: number;
  section_title?: string | null;
  section_title_de?: string | null;
  section_title_ar?: string | null;
  field_key: string;
  label: string;
  label_de?: string | null;
  label_ar?: string | null;
  placeholder?: string | null;
  placeholder_de?: string | null;
  placeholder_ar?: string | null;
  helper_text?: string | null;
  helper_text_de?: string | null;
  helper_text_ar?: string | null;
  field_type: "text" | "number" | "textarea" | "select" | "yes_no" | "date";
  options?: string[] | null;
  options_de?: string[] | null;
  options_ar?: string[] | null;
  is_required: boolean;
  is_visible: boolean;
  is_custom: boolean;
  sort_order: number;
}
