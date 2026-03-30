"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  MapPin,
  Users,
  FileText,
  AlertCircle,
  Settings,
  PlusCircle,
  LogOut,
  UserCircle,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { ROLE_LABELS, ROLE_ROUTES } from "@/lib/constants";
import { useAuthStore } from "@/stores/authStore";
import { ThemeToggle } from "./ThemeToggle";
import { MobileMenu } from "./MobileMenu";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
}

const NAV_ITEMS: Record<string, NavItem[]> = {
  SUPER_ADMIN: [],
  ORG_ADMIN: [
    { label: "Services", href: "/org/services", icon: Package },
    { label: "Destinations", href: "/org/destinations", icon: MapPin },
    { label: "Agents", href: "/org/agents", icon: Users },
    { label: "Quotes", href: "/org/quotes", icon: FileText },
    { label: "Approvals", href: "/org/approvals", icon: AlertCircle },
    { label: "Settings", href: "/org/settings", icon: Settings },
  ],
  AGENT: [
    { label: "Create Quote", href: "/agent/create-quote", icon: PlusCircle },
    { label: "My Quotes", href: "/agent/quotes", icon: FileText },
  ],
};

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();

  if (!user) return null;

  const items = NAV_ITEMS[user.role] || [];
  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <header className="sticky top-0 z-50 h-16 border-b border-border bg-card">
      <div className="flex h-full items-center justify-between px-4 md:px-6">
        {/* Logo — routes to dashboard */}
        <Link
          href={ROLE_ROUTES[user.role] || "/"}
          className="text-xl font-bold text-lavender-500"
        >
          RouteCraft
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {items.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/admin/dashboard" &&
                item.href !== "/org/dashboard" &&
                item.href !== "/agent/dashboard" &&
                pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-lavender-50 text-lavender-500 dark:bg-lavender-900/30 dark:text-lavender-400"
                    : "text-text-secondary hover:bg-fog-50 hover:text-foreground dark:hover:bg-dark-tertiary"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-2">
          <ThemeToggle />

          {/* User menu */}
          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-fog-50 dark:hover:bg-dark-tertiary transition-colors">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-lavender-100 text-lavender-700 text-xs dark:bg-lavender-900 dark:text-lavender-300">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden lg:block text-sm font-medium">
                  {user.name}
                </span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <div className="px-3 py-2">
                <p className="text-sm font-medium">{user.name}</p>
                <p className="text-xs text-muted-foreground">{user.email}</p>
                <Badge variant="secondary" className="mt-1 text-xs">
                  {ROLE_LABELS[user.role]}
                </Badge>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push("/profile")}>
                <UserCircle className="h-4 w-4" />
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={logout}
                className="text-red-500 focus:text-red-500"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Mobile menu */}
          <MobileMenu items={items} />
        </div>
      </div>
    </header>
  );
}
