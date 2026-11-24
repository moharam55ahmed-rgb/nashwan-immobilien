/**
 * Nashwan Immobilien — Full-Stack API Service Client
 * Connects Next.js Frontend to Laravel /api/v1 Endpoints
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

interface RequestOptions extends RequestInit {
  token?: string;
}

export async function fetchApi<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const url = endpoint.startsWith("http") ? endpoint : `${API_BASE_URL}${endpoint.startsWith("/") ? "" : "/"}${endpoint}`;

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
  type: "Buy" | "Rent";
  property_category: string;
  price: number;
  formatted_price: string;
  address: string;
  city: string;
  region: string;
  living_area: number;
  plot_area?: number;
  rooms: number;
  bedrooms?: number;
  bathrooms?: number;
  year_built?: number;
  condition?: string;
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

  getMyValuationRequests: async () => {
    return fetchApi<{ data: any[] }>("/user/valuation-requests");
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

  signExposeAgreement: async (id: string | number) => {
    return fetchApi<{ message: string }>(`/user/exposes/${id}/sign-agreement`, {
      method: "POST",
    });
  },

  downloadExposeUrl: (id: string | number) => {
    return `${API_BASE_URL}/user/exposes/${id}/download`;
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
  content: Record<string, any>;
  settings?: Record<string, any>;
  sort_order: number;
}

export interface CmsPageData {
  id: number;
  title: string;
  slug: string;
  template: string;
  status: string;
  seo: {
    meta_title: string;
    meta_description?: string;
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
      const res = await fetchApi<{ status: string; data: CmsPageData }>(`/cms/pages/${slug}${query}`);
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
};
