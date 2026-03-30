/**
 * Mock API layer — returns dummy data when the backend is not running.
 * Will be removed once the backend is built.
 */

import {
  mockSuperAdmin,
  mockOrgAdmin,
  mockAgent,
  mockOrg,
  mockOrgs,
  mockDestinations,
  mockServices,
  mockQuotes,
  mockMarkupConfig,
  mockAdminDashboard,
  mockOrgDashboard,
  mockAgentDashboard,
  mockUsers,
  mockItinerary,
} from "./mock-data";
import type { LoginResponse, AiResponse } from "@/types";

import { startOfWeek, startOfMonth, startOfQuarter, isAfter, parseISO } from "date-fns";

// Simulate network delay
const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms));

function filterByTime<T extends { createdAt: string }>(items: T[], timeFilter?: string): T[] {
  if (!timeFilter || timeFilter === "All Time") return items;
  const now = new Date();
  let cutoff: Date;
  if (timeFilter === "This Week") cutoff = startOfWeek(now, { weekStartsOn: 1 });
  else if (timeFilter === "This Month") cutoff = startOfMonth(now);
  else if (timeFilter === "This Quarter") cutoff = startOfQuarter(now);
  else if (timeFilter.startsWith("custom:")) {
    const [, fromStr] = timeFilter.split(":");
    cutoff = parseISO(fromStr);
    // For custom range, also check end date
    const toStr = timeFilter.split(":")[2];
    if (toStr) {
      const endDate = parseISO(toStr);
      return items.filter((item) => {
        const d = parseISO(item.createdAt);
        return isAfter(d, cutoff) && !isAfter(d, endDate);
      });
    }
  } else return items;
  return items.filter((item) => isAfter(parseISO(item.createdAt), cutoff));
}

function paginate<T>(items: T[], page = 1, limit = 12) {
  const start = (page - 1) * limit;
  return {
    items: items.slice(start, start + limit),
    total: items.length,
    page,
    limit,
    totalPages: Math.ceil(items.length / limit),
  };
}

// ─── AUTH ─────────────────────────────────────────────

export const mockAuthApi = {
  login: async (email: string, _password: string): Promise<LoginResponse> => {
    await delay();
    const user =
      email === "admin@routecraft.com" ? mockSuperAdmin :
      email === "admin@desertdreams.ae" ? mockOrgAdmin :
      email === "priya@desertdreams.ae" ? mockAgent : null;

    if (!user) throw new Error("Invalid credentials");
    return { token: "mock-jwt-token-" + user.role, user, needsPasswordChange: false };
  },

  changePassword: async () => {
    await delay();
    return { token: "mock-jwt-new-token", user: mockAgent, needsPasswordChange: false };
  },
};

// ─── ADMIN ────────────────────────────────────────────

export const mockAdminApi = {
  getDashboard: async () => { await delay(); return mockAdminDashboard; },
  listOrgs: async (params: { page?: number; limit?: number; search?: string; timeFilter?: string }) => {
    await delay();
    let filtered = mockOrgs;
    if (params.search) filtered = filtered.filter((o) => o.name.toLowerCase().includes(params.search!.toLowerCase()));
    filtered = filterByTime(filtered, params.timeFilter);
    return paginate(filtered, params.page, params.limit);
  },
  createOrg: async (data: { name: string; slug?: string }) => {
    await delay();
    return { ...mockOrg, id: "org-new-" + Date.now(), name: data.name, slug: data.slug || data.name.toLowerCase().replace(/\s+/g, "-") };
  },
  getOrg: async () => { await delay(); return mockOrg; },
  updateOrg: async () => { await delay(); return mockOrg; },
  updateOrgStatus: async () => { await delay(); return mockOrg; },
  deleteOrg: async () => { await delay(); },
  createOrgAdmin: async (_orgId: string, data: { name: string; email: string }) => {
    await delay();
    return { user: { ...mockOrgAdmin, name: data.name, email: data.email }, tempPassword: "Temp@1234" };
  },
  getOrgUsers: async (_orgId: string, params: { page?: number; limit?: number }) => {
    await delay();
    return paginate(mockUsers, params.page, params.limit);
  },
  getUserDashboard: async (_orgId: string, userId: string) => {
    await delay();
    const user = mockUsers.find((u) => u.id === userId) || mockAgent;
    return {
      user,
      stats: { totalQuotes: 4, totalSentQuotes: 1, quotesThisMonth: 2, quotesPendingApproval: 1 },
      quotes: mockQuotes.filter((q) => q.createdById === user.id),
    };
  },
  getQuoteDetail: async () => { await delay(); return mockQuotes[0]; },
};

// ─── ORG ──────────────────────────────────────────────

export const mockOrgApi = {
  getDashboard: async () => { await delay(); return mockOrgDashboard; },
  listDestinations: async () => { await delay(); return mockDestinations; },
  createDestination: async (data: { name: string; country: string; description?: string }) => {
    await delay();
    return { id: "dest-new-" + Date.now(), orgId: mockOrg.id, ...data, isActive: true, createdAt: new Date().toISOString(), _count: { services: 0 } };
  },
  updateDestination: async () => { await delay(); return mockDestinations[0]; },
  deleteDestination: async () => { await delay(); },
  listServices: async (params: { category?: string; destinationId?: string; search?: string; page?: number; limit?: number }) => {
    await delay();
    let filtered = mockServices;
    if (params.category) filtered = filtered.filter((s) => s.category === params.category);
    if (params.destinationId) filtered = filtered.filter((s) => s.destinationId === params.destinationId);
    if (params.search) filtered = filtered.filter((s) => s.name.toLowerCase().includes(params.search!.toLowerCase()));
    return paginate(filtered, params.page, params.limit);
  },
  getService: async (id: string) => { await delay(); return mockServices.find((s) => s.id === id) || mockServices[0]; },
  createService: async () => { await delay(); return mockServices[0]; },
  updateService: async () => { await delay(); return mockServices[0]; },
  deleteService: async () => { await delay(); },
  getSettings: async () => { await delay(); return { name: mockOrg.name, slug: mockOrg.slug, defaultQuoteValidity: mockOrg.defaultQuoteValidity }; },
  updateSettings: async () => { await delay(); return mockOrg; },
  listAgents: async (params?: { page?: number; limit?: number }) => {
    await delay();
    const agents = mockUsers.filter((u) => u.role === "AGENT");
    if (params?.page) return paginate(agents, params.page, params.limit);
    return agents;
  },
  getAgent: async () => {
    await delay();
    return { agent: mockAgent, quotes: mockQuotes.filter((q) => q.createdById === mockAgent.id), stats: { totalQuotes: 4, quotesSent: 1, quotesPendingApproval: 1 } };
  },
  inviteAgent: async (data: { name: string; email: string }) => {
    await delay();
    return { user: { ...mockAgent, name: data.name, email: data.email, id: "agent-new-" + Date.now() }, tempPassword: "Agent@1234" };
  },
  deleteAgent: async () => { await delay(); },
  getAgentMarkup: async () => { await delay(); return mockMarkupConfig; },
  updateAgentMarkup: async () => { await delay(); return mockMarkupConfig; },
  listQuotes: async (params: { status?: string; page?: number; limit?: number }) => {
    await delay();
    let filtered = mockQuotes;
    if (params.status) filtered = filtered.filter((q) => q.status === params.status);
    return paginate(filtered, params.page, params.limit);
  },
  getQuote: async (id: string) => { await delay(); return mockQuotes.find((q) => q.id === id) || mockQuotes[0]; },
  approveQuote: async (id: string) => { await delay(); const q = mockQuotes.find((q) => q.id === id) || mockQuotes[0]; return { ...q, status: "APPROVED" as const }; },
  reworkQuote: async (id: string, comment: string) => {
    await delay();
    const q = mockQuotes.find((q) => q.id === id) || mockQuotes[0];
    return { ...q, status: "REWORK" as const, reworkComments: [...q.reworkComments, { from: "Ahmed Al Rashid", role: "ORG_ADMIN" as const, comment, timestamp: new Date().toISOString() }] };
  },
  getApprovals: async () => { await delay(); return mockQuotes.filter((q) => q.status === "PENDING_APPROVAL"); },
  createQuote: async () => { await delay(); return mockQuotes[0]; },
  setQuotePricing: async () => { await delay(); return mockQuotes[0]; },
  sendQuote: async () => { await delay(); },
  downloadQuote: async () => { await delay(); return { data: new Blob(["mock pdf"]) }; },
};

// ─── AGENT ────────────────────────────────────────────

export const mockAgentApi = {
  getDashboard: async () => { await delay(); return mockAgentDashboard; },
  getMarkup: async () => { await delay(); return mockMarkupConfig; },
  browseCatalog: async (params: { category?: string; page?: number; limit?: number }) => {
    await delay();
    let filtered = mockServices;
    if (params.category) filtered = filtered.filter((s) => s.category === params.category);
    return paginate(filtered, params.page, params.limit);
  },
  getCatalogService: async (id: string) => { await delay(); return mockServices.find((s) => s.id === id) || mockServices[0]; },
  getAlternatives: async () => { await delay(); return mockServices.slice(0, 3); },
  createQuote: async () => { await delay(); return mockQuotes[0]; },
  listQuotes: async (params: { status?: string; page?: number; limit?: number }) => {
    await delay();
    let filtered = mockQuotes.filter((q) => q.createdById === mockAgent.id);
    if (params.status) filtered = filtered.filter((q) => q.status === params.status);
    return paginate(filtered, params.page, params.limit);
  },
  getQuote: async (id: string) => { await delay(); return mockQuotes.find((q) => q.id === id) || mockQuotes[0]; },
  updateItinerary: async () => { await delay(); return mockQuotes[0]; },
  setPricing: async () => { await delay(); return { ...mockQuotes[0], status: "READY_FOR_PRICING" as const }; },
  sendQuote: async () => { await delay(); },
  downloadQuote: async () => { await delay(); return { data: new Blob(["mock pdf"]) }; },
  resendQuote: async () => { await delay(); },
  deleteQuote: async () => { await delay(); },
};

// ─── AI ───────────────────────────────────────────────

export const mockAiApi = {
  start: async (): Promise<AiResponse> => {
    await delay(800);
    return {
      type: "prompt",
      question: "When are they traveling?",
      options: [
        { label: "April 2026", value: "2026-04" },
        { label: "May 2026", value: "2026-05" },
        { label: "June 2026", value: "2026-06" },
        { label: "Other", value: "custom", requiresInput: true },
      ],
      inputType: "single_select",
    };
  },
  continue: async (_history: unknown, _answer: unknown): Promise<AiResponse> => {
    await delay(1000);
    // After a few prompts, return an itinerary
    return {
      type: "itinerary",
      name: "Dubai 3D2N Romantic Escape — Apr 2026",
      destinations: ["Dubai"],
      travelStartDate: "2026-04-15",
      travelEndDate: "2026-04-17",
      adultsCount: 2,
      childrenCount: 0,
      days: mockItinerary,
      vendorTotal: 390,
    };
  },
};
