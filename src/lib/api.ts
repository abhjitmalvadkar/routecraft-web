import axios from "axios";
import type {
  ApiResponse,
  PaginatedResponse,
  LoginResponse,
  Organization,
  User,
  Destination,
  Service,
  Quote,
  AgentMarkupConfig,
  AiResponse,
  AiMessage,
  DashboardStats,
  ItineraryDay,
} from "@/types";
import {
  mockAuthApi,
  mockAdminApi,
  mockOrgApi,
  mockAgentApi,
  mockAiApi,
} from "./mock-api";

// Set to true to use mock data (no backend needed)
const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK !== 'false';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1",
  headers: { "Content-Type": "application/json" },
});

// Request interceptor — attach JWT
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("routecraft-token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Response interceptor — handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("routecraft-token");
      localStorage.removeItem("routecraft-user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

function unwrap<T>(response: { data: ApiResponse<T> }): T {
  if (response.data.success && response.data.data !== null) {
    return response.data.data;
  }
  throw new Error(response.data.message || "Request failed");
}

// ─── AUTH ──────────────────────────────────────────────

const _authApi = {
  login: (email: string, password: string) =>
    api.post("/auth/login", { email, password }).then(unwrap<LoginResponse>),

  changePassword: (currentPassword: string, newPassword: string) =>
    api
      .post("/auth/change-password", { currentPassword, newPassword })
      .then(unwrap<LoginResponse>),
};

// ─── ADMIN (Super Admin) ──────────────────────────────

const _adminApi = {
  getDashboard: (timeFilter?: string) =>
    api
      .get("/admin/dashboard", { params: { timeFilter } })
      .then(unwrap<DashboardStats>),

  listOrgs: (params: {
    page?: number;
    limit?: number;
    search?: string;
    timeFilter?: string;
  }) =>
    api
      .get("/admin/orgs", { params })
      .then(unwrap<PaginatedResponse<Organization>>),

  createOrg: (data: { name: string; slug?: string; description?: string }) =>
    api.post("/admin/orgs", data).then(unwrap<Organization>),

  getOrg: (id: string) =>
    api.get(`/admin/orgs/${id}`).then(unwrap<Organization>),

  updateOrg: (
    id: string,
    data: { name?: string; slug?: string; description?: string }
  ) => api.put(`/admin/orgs/${id}`, data).then(unwrap<Organization>),

  updateOrgStatus: (id: string, isActive: boolean) =>
    api
      .patch(`/admin/orgs/${id}/status`, { isActive })
      .then(unwrap<Organization>),

  deleteOrg: (id: string) =>
    api.delete(`/admin/orgs/${id}`).then(unwrap<void>),

  createOrgAdmin: (
    orgId: string,
    data: { name: string; email: string }
  ) =>
    api
      .post(`/admin/orgs/${orgId}/admin`, data)
      .then(unwrap<{ user: User; tempPassword: string }>),

  getOrgUsers: (
    orgId: string,
    params: { page?: number; limit?: number; timeFilter?: string }
  ) =>
    api
      .get(`/admin/orgs/${orgId}/users`, { params })
      .then(unwrap<PaginatedResponse<User>>),

  getUserDashboard: (orgId: string, userId: string) =>
    api
      .get(`/admin/orgs/${orgId}/users/${userId}`)
      .then(unwrap<{ user: User; stats: DashboardStats; quotes: Quote[] }>),

  getQuoteDetail: (orgId: string, quoteId: string) =>
    api
      .get(`/admin/orgs/${orgId}/quotes/${quoteId}`)
      .then(unwrap<Quote>),
};

// ─── ORG (Org Admin) ──────────────────────────────────

const _orgApi = {
  getDashboard: (timeFilter?: string) =>
    api
      .get("/org/dashboard", { params: { timeFilter } })
      .then(
        unwrap<
          DashboardStats & {
            recentQuotes: Quote[];
            agentList: User[];
          }
        >
      ),

  // Destinations
  listDestinations: () =>
    api.get("/org/destinations").then(unwrap<Destination[]>),

  createDestination: (data: {
    name: string;
    country: string;
    description?: string;
  }) => api.post("/org/destinations", data).then(unwrap<Destination>),

  updateDestination: (
    id: string,
    data: { name?: string; country?: string; description?: string }
  ) => api.put(`/org/destinations/${id}`, data).then(unwrap<Destination>),

  deleteDestination: (id: string) =>
    api.delete(`/org/destinations/${id}`).then(unwrap<void>),

  // Services
  listServices: (params: {
    category?: string;
    destinationId?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) =>
    api
      .get("/org/services", { params })
      .then(unwrap<PaginatedResponse<Service>>),

  getService: (id: string) =>
    api.get(`/org/services/${id}`).then(unwrap<Service>),

  createService: (data: Partial<Service>) =>
    api.post("/org/services", data).then(unwrap<Service>),

  updateService: (id: string, data: Partial<Service>) =>
    api.put(`/org/services/${id}`, data).then(unwrap<Service>),

  deleteService: (id: string) =>
    api.delete(`/org/services/${id}`).then(unwrap<void>),

  // Settings
  getSettings: () =>
    api
      .get("/org/settings")
      .then(unwrap<{ name: string; slug: string; defaultQuoteValidity: number }>),

  updateSettings: (data: {
    name?: string;
    slug?: string;
    defaultQuoteValidity?: number;
  }) => api.put("/org/settings", data).then(unwrap<Organization>),

  // Agents
  listAgents: () =>
    api.get("/org/agents").then(unwrap<User[]>),

  getAgent: (id: string) =>
    api
      .get(`/org/agents/${id}`)
      .then(unwrap<{ agent: User; quotes: Quote[]; stats: DashboardStats }>),

  inviteAgent: (data: { name: string; email: string }) =>
    api
      .post("/org/agents/invite", data)
      .then(unwrap<{ user: User; tempPassword: string }>),

  deleteAgent: (id: string) =>
    api.delete(`/org/agents/${id}`).then(unwrap<void>),

  getAgentMarkup: (id: string) =>
    api.get(`/org/agents/${id}/markup`).then(unwrap<AgentMarkupConfig>),

  updateAgentMarkup: (
    id: string,
    options: { percentage: number; flagged: boolean }[]
  ) =>
    api
      .put(`/org/agents/${id}/markup`, { options })
      .then(unwrap<AgentMarkupConfig>),

  // Quotes (org-level)
  listQuotes: (params: {
    status?: string;
    timeFilter?: string;
    page?: number;
    limit?: number;
  }) =>
    api
      .get("/org/quotes", { params })
      .then(unwrap<PaginatedResponse<Quote>>),

  getQuote: (id: string) =>
    api.get(`/org/quotes/${id}`).then(unwrap<Quote>),

  approveQuote: (id: string) =>
    api.patch(`/org/quotes/${id}/approve`).then(unwrap<Quote>),

  reworkQuote: (id: string, comment: string) =>
    api.patch(`/org/quotes/${id}/rework`, { comment }).then(unwrap<Quote>),

  getApprovals: () =>
    api.get("/org/approvals").then(unwrap<Quote[]>),

  // Org admin creating quotes
  createQuote: (data: Partial<Quote>) =>
    api.post("/org/quotes", data).then(unwrap<Quote>),

  setQuotePricing: (
    id: string,
    data: {
      markupType: string;
      markupValue: number;
      pricingFormat: string;
      validUntil?: string;
    }
  ) => api.post(`/org/quotes/${id}/pricing`, data).then(unwrap<Quote>),

  sendQuote: (
    id: string,
    data: { email: string; personalNote?: string }
  ) => api.post(`/org/quotes/${id}/send`, data).then(unwrap<void>),

  downloadQuote: (id: string) =>
    api.get(`/org/quotes/${id}/download`, { responseType: "blob" }),
};

// ─── AGENT ────────────────────────────────────────────

const _agentApi = {
  getDashboard: (timeFilter?: string) =>
    api
      .get("/agent/dashboard", { params: { timeFilter } })
      .then(unwrap<DashboardStats & { recentQuotes: Quote[] }>),

  getMarkup: () =>
    api.get("/agent/markup").then(unwrap<AgentMarkupConfig>),

  browseCatalog: (params: {
    category?: string;
    destinationId?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) =>
    api
      .get("/agent/catalog", { params })
      .then(unwrap<PaginatedResponse<Service>>),

  getCatalogService: (serviceId: string) =>
    api.get(`/agent/catalog/${serviceId}`).then(unwrap<Service>),

  getAlternatives: (serviceId: string) =>
    api
      .get(`/agent/catalog/alternatives/${serviceId}`)
      .then(unwrap<Service[]>),

  // Quotes
  createQuote: (data: Partial<Quote>) =>
    api.post("/agent/quotes", data).then(unwrap<Quote>),

  listQuotes: (params: {
    status?: string;
    timeFilter?: string;
    page?: number;
    limit?: number;
  }) =>
    api
      .get("/agent/quotes", { params })
      .then(unwrap<PaginatedResponse<Quote>>),

  getQuote: (id: string) =>
    api.get(`/agent/quotes/${id}`).then(unwrap<Quote>),

  updateItinerary: (id: string, itinerary: ItineraryDay[]) =>
    api
      .put(`/agent/quotes/${id}/itinerary`, { itinerary })
      .then(unwrap<Quote>),

  setPricing: (
    id: string,
    data: {
      markupType: string;
      markupValue: number;
      pricingFormat: string;
      validUntil?: string;
    }
  ) => api.post(`/agent/quotes/${id}/pricing`, data).then(unwrap<Quote>),

  sendQuote: (
    id: string,
    data: { email: string; personalNote?: string }
  ) => api.post(`/agent/quotes/${id}/send`, data).then(unwrap<void>),

  downloadQuote: (id: string) =>
    api.get(`/agent/quotes/${id}/download`, { responseType: "blob" }),

  resendQuote: (id: string, email: string) =>
    api.post(`/agent/quotes/${id}/resend`, { email }).then(unwrap<void>),

  deleteQuote: (id: string) =>
    api.delete(`/agent/quotes/${id}`).then(unwrap<void>),
};

// ─── AI ───────────────────────────────────────────────

const _aiApi = {
  start: (message: string, orgId?: string) =>
    api
      .post("/ai/start", { message, orgId })
      .then(unwrap<AiResponse>),

  continue: (
    conversationHistory: AiMessage[],
    answer: string | Record<string, unknown>,
    orgId?: string
  ) =>
    api
      .post("/ai/continue", { conversationHistory, answer, orgId })
      .then(unwrap<AiResponse>),
};

// ─── UPLOAD ───────────────────────────────────────────

export const uploadApi = {
  uploadServicePhoto: (serviceId: string, file: File) => {
    const formData = new FormData();
    formData.append("photo", file);
    return api
      .post(`/upload/service-photo/${serviceId}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then(unwrap<{ path: string }>);
  },
};

// ─── MOCK-AWARE EXPORTS ──────────────────────────────
// When USE_MOCK is true, all API calls return dummy data.
// Set USE_MOCK = false once the backend is running.

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const authApi: typeof _authApi = USE_MOCK ? (mockAuthApi as any) : _authApi;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const adminApi: typeof _adminApi = USE_MOCK ? (mockAdminApi as any) : _adminApi;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const orgApi: typeof _orgApi = USE_MOCK ? (mockOrgApi as any) : _orgApi;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const agentApi: typeof _agentApi = USE_MOCK ? (mockAgentApi as any) : _agentApi;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const aiApi: typeof _aiApi = USE_MOCK ? (mockAiApi as any) : _aiApi;

export default api;
