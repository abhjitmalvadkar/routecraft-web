export type Role = "SUPER_ADMIN" | "ORG_ADMIN" | "AGENT";
export type QuoteStatus =
  | "DRAFT"
  | "READY_FOR_PRICING"
  | "PENDING_APPROVAL"
  | "APPROVED"
  | "REWORK"
  | "SENT"
  | "DOWNLOADED";
export type ServiceCategory = "HOTELS" | "TRANSFERS" | "ACTIVITIES" | "MEALS";
export type RateUnit = "PER_ROOM_NIGHT" | "PER_VEHICLE" | "PER_PERSON";
export type PricingFormat = "full_package" | "itemized";
export type MarkupType = "percentage" | "custom";

export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: Role;
  orgId?: string;
  isActive: boolean;
  mustChangePassword: boolean;
  createdAt: string;
  updatedAt: string;
  organization?: Organization;
  markupConfig?: AgentMarkupConfig;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  description?: string;
  logo?: string;
  defaultQuoteValidity: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: {
    users: number;
    quotes: number;
    services: number;
  };
  orgAdmin?: User;
}

export interface Destination {
  id: string;
  orgId: string;
  name: string;
  country: string;
  description?: string;
  image?: string;
  isActive: boolean;
  createdAt: string;
  _count?: {
    services: number;
  };
}

export interface HotelMetadata {
  starRating: number;
  roomTypes: { type: string; vendorRate: number }[];
  mealPlan: string[];
  checkInTime: string;
  checkOutTime: string;
  address: string;
  amenities?: string[];
}

export interface TransferMetadata {
  pickupLocation: string;
  dropLocation: string;
  vehicleType: string;
  capacity: number;
  isShared: boolean;
}

export interface ActivityMetadata {
  duration: string;
  pickupPoint: string;
  inclusions: string[];
  exclusions?: string[];
  minGroupSize?: number;
  maxGroupSize?: number;
  ticketTypes?: { type: string; vendorRate: number }[];
  difficulty?: string;
  ageRestriction?: string;
}

export interface MealMetadata {
  mealType: string;
  cuisine?: string;
  duration?: string;
  location: string;
  inclusions: string[];
  exclusions?: string[];
}

export type ServiceMetadata =
  | HotelMetadata
  | TransferMetadata
  | ActivityMetadata
  | MealMetadata;

export interface Service {
  id: string;
  orgId: string;
  destinationId: string;
  name: string;
  description: string;
  category: ServiceCategory;
  photos: string[];
  vendorRate: number;
  rateUnit: RateUnit;
  isActive: boolean;
  metadata: ServiceMetadata;
  createdAt: string;
  updatedAt: string;
  destination?: Destination;
}

export interface MarkupOption {
  percentage: number;
  flagged: boolean;
}

export interface AgentMarkupConfig {
  id: string;
  agentId: string;
  options: MarkupOption[];
  createdAt: string;
  updatedAt: string;
}

export interface ReworkComment {
  from: string;
  role: Role;
  comment: string;
  timestamp: string;
}

export interface ItineraryService {
  serviceId: string;
  serviceName: string;
  category: ServiceCategory;
  quantity: number;
  vendorRate: number;
  rateUnit: RateUnit;
  subtotal: number;
  notes?: string | null;
  metadata?: ServiceMetadata;
  photos?: string[];
}

export interface ItineraryDay {
  dayNumber: number;
  date: string;
  city: string;
  services: ItineraryService[];
}

export interface Quote {
  id: string;
  orgId: string;
  createdById: string;
  name: string;
  status: QuoteStatus;
  bookingType?: string;
  passengerCount?: number;
  adultsCount?: number;
  childrenCount?: number;
  travelStartDate?: string;
  travelEndDate?: string;
  destinations: string[];
  itinerary: ItineraryDay[];
  vendorTotal?: number;
  markupType?: MarkupType;
  markupValue?: number;
  clientTotal?: number;
  pricingFormat?: PricingFormat;
  validUntil?: string;
  reworkComments: ReworkComment[];
  aiConversation: AiMessage[];
  createdAt: string;
  updatedAt: string;
  createdBy?: User;
  organization?: Organization;
}

export interface AiPromptOption {
  label: string;
  value: string;
  requiresInput?: boolean;
}

export interface AiPrompt {
  type: "prompt";
  question: string;
  options: AiPromptOption[];
  inputType:
    | "single_select"
    | "multi_select"
    | "number"
    | "date_range"
    | "text";
}

export interface AiItinerary {
  type: "itinerary";
  name: string;
  destinations: string[];
  travelStartDate: string;
  travelEndDate: string;
  adultsCount: number;
  childrenCount: number;
  days: ItineraryDay[];
  vendorTotal: number;
}

export type AiResponse = AiPrompt | AiItinerary;

export interface AiMessage {
  role: "user" | "assistant";
  content: string;
  parsedResponse?: AiResponse;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  error: { code: string; details?: unknown } | null;
  message: string | null;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface DashboardStats {
  totalOrgs?: number;
  totalAgents?: number;
  totalQuotes?: number;
  totalSentQuotes?: number;
  quotesThisMonth?: number;
  servicesCount?: number;
  pendingApprovals?: number;
  quotesPendingApproval?: number;
  quotesSent?: number;
}

export interface LoginResponse {
  token: string;
  user: User;
  needsPasswordChange: boolean;
}
