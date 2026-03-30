export const SERVICE_CATEGORIES = [
  "HOTELS",
  "TRANSFERS",
  "ACTIVITIES",
  "MEALS",
] as const;

export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<ServiceCategory, string> = {
  HOTELS: "Hotels",
  TRANSFERS: "Transfers",
  ACTIVITIES: "Activities",
  MEALS: "Meals",
};

export const CATEGORY_ICONS: Record<ServiceCategory, string> = {
  HOTELS: "Building2",
  TRANSFERS: "Car",
  ACTIVITIES: "MapPin",
  MEALS: "UtensilsCrossed",
};

export const QUOTE_STATUS_LABELS: Record<string, string> = {
  DRAFT: "Draft",
  READY_FOR_PRICING: "Ready",
  PENDING_APPROVAL: "Pending Approval",
  APPROVED: "Approved",
  REWORK: "Rework",
  SENT: "Sent",
  DOWNLOADED: "Downloaded",
};

export const QUOTE_STATUS_COLORS: Record<string, string> = {
  DRAFT: "bg-fog-200 text-text-secondary dark:bg-dark-tertiary dark:text-fog-300",
  READY_FOR_PRICING:
    "bg-lavender-50 text-lavender-700 dark:bg-lavender-900 dark:text-lavender-200",
  PENDING_APPROVAL:
    "bg-peach-50 text-peach-700 dark:bg-peach-800/30 dark:text-peach-400",
  APPROVED: "bg-mint-50 text-mint-700 dark:bg-mint-800/30 dark:text-mint-400",
  REWORK:
    "bg-peach-50 text-peach-700 dark:bg-peach-800/30 dark:text-peach-400",
  SENT: "bg-mint-50 text-mint-700 dark:bg-mint-800/30 dark:text-mint-400",
  DOWNLOADED:
    "bg-lavender-50 text-lavender-700 dark:bg-lavender-900 dark:text-lavender-200",
};

export const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: "Super Admin",
  ORG_ADMIN: "Org Admin",
  AGENT: "Agent",
};

export const ROLE_ROUTES: Record<string, string> = {
  SUPER_ADMIN: "/admin/dashboard",
  ORG_ADMIN: "/org/dashboard",
  AGENT: "/agent/dashboard",
};

export const ITEMS_PER_PAGE = 12;
export const MAX_QUOTE_VALIDITY_DAYS = 7;

export const RATE_UNIT_LABELS: Record<string, string> = {
  PER_ROOM_NIGHT: "per room/night",
  PER_VEHICLE: "per vehicle",
  PER_PERSON: "per person",
};

export const STAR_RATINGS = [3, 4, 5] as const;
export const VEHICLE_TYPES = ["sedan", "van", "bus", "luxury"] as const;
export const MEAL_TYPES = ["Breakfast", "Lunch", "Dinner", "Snack"] as const;
export const MEAL_PLANS = ["EP", "CP", "MAP", "AP"] as const;
