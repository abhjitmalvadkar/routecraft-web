"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "./ThemeToggle";

export function PublicNavbar() {
  return (
    <header className="sticky top-0 z-50 h-16 border-b border-border bg-card">
      <div className="flex h-full items-center justify-between px-4 md:px-6 max-w-7xl mx-auto">
        <Link href="/" className="text-xl font-bold text-lavender-500">
          RouteCraft
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link href="/login">
            <Button variant="default" size="sm">Login</Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
