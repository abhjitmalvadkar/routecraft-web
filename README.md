# RouteCraft Web

**AI-powered travel quote creation platform for DMCs (Destination Management Companies).**

RouteCraft enables DMC organizations to onboard, manage their travel services, invite agents, and let those agents create professional travel quotes in seconds using AI-powered natural language.

## Overview

An agent types: *"Create a 5-day luxury Dubai trip for a couple"* — the AI generates a complete day-by-day itinerary using real services and vendor rates from the DMC's catalog. The agent reviews, edits, selects markup, and sends a polished quote — all within minutes.

### Business Model

- **RouteCraft (Super Admin)** — Platform owner, manages all DMC organizations
- **DMCs (Organizations)** — Manage services, rates, agents, and markup governance
- **Agents** — Create quotes using AI, apply markup, send to clients

## Tech Stack

| Technology | Purpose |
|---|---|
| Next.js 16 (App Router) | React framework |
| TypeScript | Type safety |
| Tailwind CSS v4 | Utility-first styling |
| shadcn/ui | Component library |
| DM Sans | Font family |
| Zustand | Global state (auth, theme) |
| TanStack Query | Server data fetching & caching |
| React Hook Form + Zod | Form handling & validation |
| Framer Motion | Animations |
| Axios | HTTP client with JWT interceptor |
| Lucide Icons | Icon set |

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Installation

```bash
git clone https://github.com/abhjitmalvadkar/routecraft-web.git
cd routecraft-web
npm install
```

### Environment Setup

Create `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
NEXT_PUBLIC_USE_MOCK=true
```

Set `NEXT_PUBLIC_USE_MOCK=false` when the backend is running.

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Build

```bash
npm run build
npm start
```

## Demo Credentials

When running in mock mode (`NEXT_PUBLIC_USE_MOCK=true`), use these accounts:

| Role | Email | Password |
|---|---|---|
| Super Admin | admin@routecraft.com | Admin@1234 |
| Org Admin | admin@desertdreams.ae | Demo@1234 |
| Agent | priya@desertdreams.ae | Demo@1234 |

## User Roles

### Super Admin (Platform Owner)

- Create and manage organizations (DMCs)
- Invite Org Admins and Agents into any organization
- View all organizations, users, quotes
- Create quotes inside any DMC
- Suspend/reactivate/delete organizations
- God mode — all permission checks pass

### Org Admin (DMC Manager)

- Manage service catalog (Hotels, Transfers, Activities, Meals)
- Manage destinations
- Invite and manage agents
- Configure agent markup (per-agent percentage options + approval flags)
- Approve or rework flagged quotes
- Create quotes with direct price editing
- Manage organization settings

### Agent (Quote Creator)

- Create quotes using AI-powered natural language
- View vendor rates (they work for the DMC)
- Select markup from configured options
- Edit AI-generated itineraries
- Send quotes via email / download as PDF
- View and manage own quotes

## Pages & Routes

### Public

| Route | Description |
|---|---|
| `/` | Landing page (redirects to login/dashboard) |
| `/login` | Login with demo credentials |
| `/change-password` | First-login password change |

### Super Admin

| Route | Description |
|---|---|
| `/admin/dashboard` | Organization list with filters, sorting, pagination |
| `/admin/orgs/new` | Create organization |
| `/admin/orgs/[id]` | Organization detail — user list |
| `/admin/orgs/[id]/edit` | Edit organization |
| `/admin/orgs/[id]/invite` | Invite user (Org Admin or Agent) |
| `/admin/orgs/[id]/add-admin` | Add Org Admin |
| `/admin/orgs/[id]/users/[userId]` | User dashboard |
| `/admin/orgs/[id]/quotes/[quoteId]` | Quote detail |
| `/admin/orgs/[id]/create-quote` | Create quote inside org |

### Org Admin

| Route | Description |
|---|---|
| `/org/dashboard` | Dashboard with approval queue, recent quotes |
| `/org/services` | Service catalog (Hotels, Transfers, Activities, Meals) |
| `/org/services/new` | Add service (category selector + form) |
| `/org/services/[id]` | Service detail |
| `/org/services/[id]/edit` | Edit service |
| `/org/destinations` | Manage destinations |
| `/org/agents` | Agent list |
| `/org/agents/invite` | Invite agent |
| `/org/agents/[id]` | Agent detail |
| `/org/agents/[id]/markup` | Configure agent markup |
| `/org/quotes` | All quotes with status tabs |
| `/org/quotes/[id]` | Quote detail (approve/rework) |
| `/org/approvals` | Approval queue |
| `/org/create-quote` | Create quote |
| `/org/settings` | Organization settings |

### Agent

| Route | Description |
|---|---|
| `/agent/dashboard` | Dashboard with create quote CTA |
| `/agent/create-quote` | AI-powered quote creation (hero feature) |
| `/agent/quotes` | My quotes with status tabs |
| `/agent/quotes/[id]` | Quote detail |
| `/agent/quotes/[id]/edit` | Edit quote (rework flow) |
| `/agent/quotes/[id]/pricing` | Markup, format, validity, client preview |
| `/agent/quotes/[id]/send` | Send via email / download PDF |

### Shared

| Route | Description |
|---|---|
| `/profile` | User profile (name, email, phone, change password) |

## Key Features

### AI Quote Creation (Hero Feature)

Three-phase flow:
1. **Input** — Agent types natural language request or clicks example prompts
2. **Follow-up Prompts** — AI asks structured questions one at a time (dates, hotel preference, activities, etc.)
3. **Itinerary Generated** — Day-by-day itinerary with real services, editable via UI

### Itinerary Display

Inspired by MakeMyTrip:
- Timeline-style day navigation on the left
- Service cards with category color-coding (Hotels=lavender, Transfers=mint, Activities=peach, Meals=red)
- Expandable details showing inclusions, exclusions, amenities, pickup points, etc.
- Edit actions (Change, Remove, Add to Day)

### Markup Governance

- Org Admin configures per-agent markup percentages
- Each percentage can be flagged (requires approval) or unflagged (direct send)
- "Custom" markup always requires approval
- Live client preview on pricing page

### Organization Lifecycle

```
Created (Pending Setup) -> Org Admin Logs In -> Active -> Suspended -> Reactivated / Deleted
```

### Quote Status Flow

```
Draft -> Ready for Pricing -> Sent / Downloaded
                           -> Pending Approval -> Approved -> Sent / Downloaded
                                                -> Rework -> Draft (cycle repeats)
```

## Design System

### Colors

- **Primary**: Lavender (#6C5CE7) — buttons, active states, links
- **Success**: Mint (#4CAF50) — approved, active badges
- **Warning**: Peach (#E67E22) — pending, flagged badges
- **Error**: Red (#E53E3E) — destructive actions
- **Neutral**: Fog (#F5F5F7) — backgrounds

### Dark Mode

Supported from day 1 with three-state toggle (Light / Dark / System).

### Responsive

- Mobile (<768px): Card view for tables, hamburger menu, stacked layouts
- Tablet (768-1024px): Adapted grids
- Desktop (>1024px): Full table views, side-by-side layouts

## Project Structure

```
src/
├── app/
│   ├── (public)/          # Login, change password, landing
│   ├── (dashboard)/       # All authenticated pages
│   │   ├── admin/         # Super Admin pages
│   │   ├── org/           # Org Admin pages
│   │   ├── agent/         # Agent pages
│   │   └── profile/       # Shared profile page
│   ├── layout.tsx         # Root layout (DM Sans, providers)
│   └── globals.css        # Tailwind config, lavender palette
├── components/
│   ├── ui/                # shadcn/ui components
│   ├── layout/            # Navbar, MobileMenu, ThemeToggle, Footer
│   ├── common/            # DataTable, MetricCard, StatusBadge, etc.
│   ├── ai/                # CreateQuotePage, AiPromptCard
│   ├── itinerary/         # ItineraryDisplay
│   └── quotes/            # QuoteDetailView
├── hooks/                 # TanStack Query hooks
├── lib/
│   ├── api.ts             # Axios client + mock switching
│   ├── mock-api.ts        # Mock API layer
│   ├── mock-data.ts       # Dummy data (13 orgs, 20 services, 14 quotes)
│   ├── constants.ts       # App constants
│   └── utils.ts           # Utility functions
├── stores/
│   ├── authStore.ts       # Zustand auth store
│   └── themeStore.ts      # Zustand theme store
└── types/
    └── index.ts           # All TypeScript types
```

## Mock Data

The app includes comprehensive mock data for development:
- **13 Organizations** — mix of Active, Pending Setup, and Suspended
- **4 Users** — Org Admin + 3 Agents (active and suspended)
- **20 Services** — 4 Hotels, 4 Transfers, 8 Activities, 4 Meals
- **14 Quotes** — all statuses represented (Draft, Sent, Approved, Pending, Rework, Downloaded)
- **3 Destinations** — Dubai, Abu Dhabi, Sharjah

## Backend Integration

When the backend (`routecraft-api`) is ready:

1. Set `NEXT_PUBLIC_USE_MOCK=false` in `.env.local`
2. Set `NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1`
3. The app will use real API calls via the Axios client

All API endpoints are pre-defined in `src/lib/api.ts`.

## License

Private — RouteCraft
