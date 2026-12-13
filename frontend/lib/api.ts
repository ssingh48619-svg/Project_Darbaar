export function getApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "");
  if (configured) {
    return configured;
  }
  if (process.env.NODE_ENV !== "production") {
    return "http://localhost:5001/api";
  }
  return "";
}

interface RequestOptions extends RequestInit {
  token?: string;
}

async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    throw new Error(
      "Backend API is not configured (NEXT_PUBLIC_API_URL). Please verify deployment environment variables."
    );
  }

  const { token, headers, ...rest } = options;

  const config: RequestInit = {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    credentials: "include", // send cookies
  };

  const response = await fetch(`${baseUrl}${endpoint}`, config);

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    const error: any = new Error(errorBody.error || `Request failed with status ${response.status}`);
    error.data = errorBody;
    error.status = response.status;
    error.requiresOtp = errorBody.requiresOtp;
    error.email = errorBody.email;
    throw error;
  }

  return response.json();
}

export function getStoredToken(): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem("ravo_token") || localStorage.getItem("darbaar_token") || "";
}

export const darbaarApi = {
  // Authentication
  auth: {
    login: (credentials: { email: string; password: string }) =>
      request<{ success: boolean; token: string; user: any; error?: string; message?: string; requiresOtp?: boolean; email?: string }>("/auth/login", {
        method: "POST",
        body: JSON.stringify(credentials),
      }),
    register: (userData: any) =>
      request<{ success: boolean; requiresOtp?: boolean; email?: string; token?: string; user?: any; error?: string; message?: string }>("/auth/register", {
        method: "POST",
        body: JSON.stringify(userData),
      }),
    verifyOtp: (payload: { email: string; otp: string }) =>
      request<{ success: boolean; token: string; user: any; error?: string; message?: string }>("/auth/verify-otp", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    resendOtp: (payload: { email: string }) =>
      request<{ success: boolean; message: string; error?: string }>("/auth/resend-otp", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    forgotPassword: (payload: { email: string }) =>
      request<{ success: boolean; message: string; error?: string }>("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    resetPassword: (payload: { email: string; token: string; password: string }) =>
      request<{ success: boolean; message: string; error?: string }>("/auth/reset-password", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    getMe: (token?: string) =>
      request<{ success: boolean; user: any }>("/auth/me", { token }),
    updateMe: (
      payload: {
        fullName?: string;
        phone?: string;
        country?: string;
        preferredCurrency?: string;
        preferredSalon?: string;
      },
      token: string
    ) =>
      request<{ success: boolean; message: string; user: any }>("/auth/me", {
        method: "PATCH",
        body: JSON.stringify(payload),
        token,
      }),
    logout: () =>
      request<{ success: boolean; message: string }>("/auth/logout", {
        method: "POST",
      }),
  },

  // Curated Assets
  assets: {
    list: async (params?: Record<string, string | number | undefined>) => {
      const searchParams = new URLSearchParams();
      if (params) {
        for (const [key, value] of Object.entries(params)) {
          if (value !== undefined && value !== "" && value !== "all") {
            searchParams.set(key, String(value));
          }
        }
      }
      const queryStr = searchParams.toString();
      const query = queryStr ? `?${queryStr}` : "";

      if (typeof window !== "undefined" && !process.env.NEXT_PUBLIC_API_URL) {
        const res = await fetch(`/api/assets${query}`, { cache: "no-store" });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error || `Request failed with status ${res.status}`);
        }
        return data as {
          success: boolean;
          count: number;
          total: number;
          page: number;
          limit: number;
          totalPages: number;
          catalogueMeta?: {
            genuineCount: number;
            demonstrationCount: number;
            demoModeActive: boolean;
          };
          assets: any[];
        };
      }
      return request<{
        success: boolean;
        count: number;
        total: number;
        page: number;
        limit: number;
        totalPages: number;
        catalogueMeta?: {
          genuineCount: number;
          demonstrationCount: number;
          demoModeActive: boolean;
        };
        assets: any[];
      }>(`/assets${query}`);
    },
    getById: async (id: string) => {
      if (typeof window !== "undefined" && !process.env.NEXT_PUBLIC_API_URL) {
        const res = await fetch(`/api/assets/${encodeURIComponent(id)}`, { cache: "no-store" });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          const err: any = new Error(data.error || `Request failed with status ${res.status}`);
          err.status = res.status;
          throw err;
        }
        return data as { success: boolean; asset: any };
      }
      return request<{ success: boolean; asset: any }>(`/assets/${encodeURIComponent(id)}`);
    },
    getRelated: async (id: string) => {
      if (typeof window !== "undefined" && !process.env.NEXT_PUBLIC_API_URL) {
        const res = await fetch(`/api/assets/${encodeURIComponent(id)}/related`, {
          cache: "no-store",
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          const err: any = new Error(data.error || `Request failed with status ${res.status}`);
          err.status = res.status;
          throw err;
        }
        return data as { success: boolean; count: number; relatedAssets: any[] };
      }
      return request<{ success: boolean; count: number; relatedAssets: any[] }>(
        `/assets/${encodeURIComponent(id)}/related`
      );
    },
    create: (data: any, token: string) =>
      request<{ success: boolean; asset: any }>("/assets", {
        method: "POST",
        body: JSON.stringify(data),
        token,
      }),
    update: (id: string, data: any, token: string) =>
      request<{ success: boolean; asset: any }>(`/assets/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify(data),
        token,
      }),
  },

  // Consignments (Phase D)
  consignments: {
    create: (data: any, token: string) =>
      request<{
        success: boolean;
        message: string;
        duplicatePrevented?: boolean;
        notificationSent?: boolean;
        consignment: any;
      }>("/consignments", {
        method: "POST",
        body: JSON.stringify(data),
        token,
      }),
    getMy: (params?: { status?: string; page?: number; limit?: number }, token?: string) => {
      const sp = new URLSearchParams();
      if (params?.status && params.status !== "all") sp.set("status", params.status);
      if (params?.page) sp.set("page", String(params.page));
      if (params?.limit) sp.set("limit", String(params.limit));
      const q = sp.toString() ? `?${sp.toString()}` : "";
      return request<{
        success: boolean;
        total: number;
        page: number;
        limit: number;
        count: number;
        consignments: any[];
      }>(`/consignments/my${q}`, { token });
    },
    getById: (id: string, token: string) =>
      request<{ success: boolean; consignment: any }>(
        `/consignments/${encodeURIComponent(id)}`,
        { token }
      ),
    updateDraft: (id: string, data: any, token: string) =>
      request<{ success: boolean; message: string; consignment: any }>(
        `/consignments/${encodeURIComponent(id)}`,
        {
          method: "PATCH",
          body: JSON.stringify(data),
          token,
        }
      ),
    submitDraft: (id: string, token: string) =>
      request<{
        success: boolean;
        message: string;
        notificationSent?: boolean;
        consignment: any;
      }>(`/consignments/${encodeURIComponent(id)}/submit`, {
        method: "POST",
        token,
      }),
    transitionStatus: (
      id: string,
      payload: { status: string; note?: string; reason?: string; assignedAdvisorId?: string },
      token: string
    ) =>
      request<{
        success: boolean;
        message: string;
        notificationSent?: boolean;
        consignment: any;
      }>(`/consignments/${encodeURIComponent(id)}/status`, {
        method: "POST",
        body: JSON.stringify(payload),
        token,
      }),
    requestDocumentation: (
      id: string,
      payload: { message: string; moveToDocumentationRequired?: boolean },
      token: string
    ) =>
      request<{
        success: boolean;
        message: string;
        notificationSent?: boolean;
        consignment: any;
      }>(`/consignments/${encodeURIComponent(id)}/request-documentation`, {
        method: "POST",
        body: JSON.stringify(payload),
        token,
      }),
    listAdmin: (
      params: { status?: string; category?: string; search?: string; page?: number; limit?: number },
      token: string
    ) => {
      const sp = new URLSearchParams();
      if (params.status && params.status !== "all") sp.set("status", params.status);
      if (params.category && params.category !== "all") sp.set("category", params.category);
      if (params.search) sp.set("search", params.search);
      if (params.page) sp.set("page", String(params.page));
      if (params.limit) sp.set("limit", String(params.limit));
      const q = sp.toString() ? `?${sp.toString()}` : "";
      return request<{
        success: boolean;
        total: number;
        page: number;
        limit: number;
        totalPages: number;
        count: number;
        consignments: any[];
      }>(`/consignments${q}`, { token });
    },
  },

  // Valuation Proposals (Phase D)
  valuations: {
    create: (
      payload: {
        consignmentId: string;
        min: number;
        max: number;
        currency: string;
        methodology: string;
        notes?: string;
        specialistAssessmentStatus: "pending" | "completed";
        assignedSpecialist?: string;
      },
      token: string
    ) =>
      request<{
        success: boolean;
        message: string;
        notificationSent?: boolean;
        valuation: any;
      }>("/valuations", {
        method: "POST",
        body: JSON.stringify(payload),
        token,
      }),
    update: (id: string, payload: any, token: string) =>
      request<{ success: boolean; message: string; valuation: any }>(
        `/valuations/${encodeURIComponent(id)}`,
        {
          method: "PATCH",
          body: JSON.stringify(payload),
          token,
        }
      ),
    getMy: (token: string) =>
      request<{ success: boolean; count: number; valuations: any[] }>("/valuations/my", {
        token,
      }),
    listAdmin: (params: { page?: number; limit?: number }, token: string) => {
      const sp = new URLSearchParams();
      if (params.page) sp.set("page", String(params.page));
      if (params.limit) sp.set("limit", String(params.limit));
      const q = sp.toString() ? `?${sp.toString()}` : "";
      return request<{
        success: boolean;
        total: number;
        page: number;
        limit: number;
        count: number;
        valuations: any[];
      }>(`/valuations${q}`, { token });
    },
    respond: (
      id: string,
      payload: {
        decision: "accepted" | "declined" | "clarification_requested";
        note?: string;
      },
      token: string
    ) =>
      request<{
        success: boolean;
        message: string;
        notificationSent?: boolean;
        valuation: any;
      }>(`/valuations/${encodeURIComponent(id)}/decision`, {
        method: "POST",
        body: JSON.stringify(payload),
        token,
      }),
  },

  // Secure Private Documents (Phase D)
  documents: {
    upload: async (
      file: File,
      options: { documentType: string; consignmentId?: string },
      token: string
    ) => {
      const baseUrl = getApiBaseUrl();
      if (!baseUrl) {
        throw new Error("Backend API is not configured (NEXT_PUBLIC_API_URL).");
      }
      const formData = new FormData();
      formData.append("document", file);
      formData.append("documentType", options.documentType);
      if (options.consignmentId) {
        formData.append("consignmentId", options.consignmentId);
      }
      const res = await fetch(`${baseUrl}/documents/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        credentials: "include",
        body: formData,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Document upload failed with status ${res.status}`);
      }
      return data as { success: boolean; message: string; document: any };
    },
    getMy: (token: string) =>
      request<{ success: boolean; count: number; documents: any[] }>("/documents/my", {
        token,
      }),
    listAdmin: (params: { consignmentId?: string }, token: string) => {
      const q = params.consignmentId
        ? `?consignmentId=${encodeURIComponent(params.consignmentId)}`
        : "";
      return request<{ success: boolean; count: number; documents: any[] }>(
        `/documents/admin${q}`,
        { token }
      );
    },
    getAccessUrl: (id: string, token: string) =>
      request<{
        success: boolean;
        accessUrl: string;
        expiresInSeconds: number;
        document: any;
      }>(`/documents/${encodeURIComponent(id)}/access`, { token }),
    remove: (id: string, token: string) =>
      request<{ success: boolean; message: string }>(`/documents/${encodeURIComponent(id)}`, {
        method: "DELETE",
        token,
      }),
  },

  // Private Inquiries
  enquiries: {
    create: (data: any) =>
      request<{ success: boolean; message: string; enquiry: any }>("/enquiries", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    getMy: (token?: string) =>
      request<{ success: boolean; enquiries: any[] }>("/enquiries/my", { token }),
    getAll: (token: string) =>
      request<{ success: boolean; enquiries: any[] }>("/enquiries", { token }),
    updateStatus: (id: string, status: string, token: string, internalNotes?: string) =>
      request<{
        success: boolean;
        message: string;
        notificationSent?: boolean;
        enquiry: any;
      }>(`/enquiries/${id}`, {
        method: "PATCH",
        body: JSON.stringify(
          internalNotes !== undefined ? { status, internalNotes } : { status }
        ),
        token,
      }),
  },

  // Private Advisory
  advisory: {
    create: (data: any) =>
      request<{ success: boolean; message: string; mandate: any }>("/advisory", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    getMy: (token?: string) =>
      request<{ success: boolean; mandates: any[] }>("/advisory/my", { token }),
  },

  // Client Collection
  collection: {
    getMy: (token?: string) =>
      request<{ success: boolean; collection: any }>("/collections/my", { token }),
    add: (item: { assetId: string }, token: string) =>
      request<{ success: boolean; collection: any }>("/collections/items", {
        method: "POST",
        body: JSON.stringify(item),
        token,
      }),
    remove: (assetId: string, token: string) =>
      request<{ success: boolean; message: string; collection: any }>(
        `/collections/items/${encodeURIComponent(assetId)}`,
        {
          method: "DELETE",
          token,
        }
      ),
  },

  // Admin Directorate
  admin: {
    getOverview: (token: string) =>
      request<{ success: boolean; stats: any; recentAuditLogs: any[] }>("/admin/overview", {
        token,
      }),
    getUsers: (token: string) =>
      request<{ success: boolean; users: any[] }>("/admin/users", { token }),
    getAuditLogs: (
      token: string,
      params?:
        | number
        | {
            limit?: number;
            page?: number;
            actor?: string;
            action?: string;
            entityType?: string;
            startDate?: string;
            endDate?: string;
          }
    ) => {
      const sp = new URLSearchParams();
      if (typeof params === "number") {
        sp.set("limit", String(params));
      } else if (params) {
        if (params.limit) sp.set("limit", String(params.limit));
        if (params.page) sp.set("page", String(params.page));
        if (params.actor) sp.set("actor", params.actor);
        if (params.action) sp.set("action", params.action);
        if (params.entityType) sp.set("entityType", params.entityType);
        if (params.startDate) sp.set("startDate", params.startDate);
        if (params.endDate) sp.set("endDate", params.endDate);
      } else {
        sp.set("limit", "50");
      }
      return request<{ success: boolean; total: number; page?: number; auditLogs: any[] }>(
        `/admin/audit-logs?${sp.toString()}`,
        { token }
      );
    },
    updateUserPermissions: (
      userId: string,
      data: { role?: string; isKycVerified?: boolean },
      token: string
    ) =>
      request<{ success: boolean; message: string; user: any }>(
        `/admin/users/${userId}/permissions`,
        {
          method: "PATCH",
          body: JSON.stringify(data),
          token,
        }
      ),
  },

  // Media Vault & Artwork Upload (Cloudinary)
  media: {
    uploadArtwork: async (file: File, token?: string) => {
      const baseUrl = getApiBaseUrl();
      if (!baseUrl) {
        throw new Error("Backend API is not configured (NEXT_PUBLIC_API_URL).");
      }
      const formData = new FormData();
      formData.append("image", file);
      const res = await fetch(`${baseUrl}/upload/image`, {
        method: "POST",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: "include",
        body: formData,
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `Upload failed with status ${res.status}`);
      }
      return res.json();
    },
    deleteArtwork: (publicId: string, token: string) =>
      request<{ success: boolean; message: string }>(`/upload/image/${encodeURIComponent(publicId)}`, {
        method: "DELETE",
        token,
      }),
  },
};

